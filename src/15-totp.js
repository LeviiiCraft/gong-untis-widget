// ---------- Einmalcode ----------
// Wer sich bei WebUntis über Microsoft, IServ oder mit Zwei-Faktor anmeldet, hat im Profil einen Schlüssel für die Untis-App.
// Daraus entsteht wie in der App alle 30 Sekunden ein Code (TOTP, RFC 6238). Scriptable hat dafür nichts eingebaut.
function sha1(bytes) {
  const rol = (x, n) => (x << n) | (x >>> (32 - n)), bits = bytes.length * 8, m = [...bytes, 0x80];
  while (m.length % 64 !== 56) m.push(0);
  for (let i = 7; i >= 0; i--) m.push(Math.floor(bits / 2 ** (8 * i)) & 255);
  let h = [0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476, 0xC3D2E1F0];
  for (let o = 0; o < m.length; o += 64) {
    const w = [];
    for (let i = 0; i < 80; i++) w[i] = i < 16 ? (m[o + i * 4] << 24) | (m[o + i * 4 + 1] << 16) | (m[o + i * 4 + 2] << 8) | m[o + i * 4 + 3] : rol(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
    let [a, b, c, d, e] = h;
    for (let i = 0; i < 80; i++) {
      const [f, k] = i < 20 ? [(b & c) | (~b & d), 0x5A827999] : i < 40 ? [b ^ c ^ d, 0x6ED9EBA1] : i < 60 ? [(b & c) | (b & d) | (c & d), 0x8F1BBCDC] : [b ^ c ^ d, 0xCA62C1D6];
      const t = (rol(a, 5) + f + e + k + w[i]) | 0;
      e = d; d = c; c = rol(b, 30); b = a; a = t;
    }
    h = [h[0] + a, h[1] + b, h[2] + c, h[3] + d, h[4] + e].map(x => x | 0);
  }
  return h.flatMap(x => [24, 16, 8, 0].map(n => (x >>> n) & 255));
}
function totp(secret, ms) {
  let buf = 0, n = 0;
  const key = [];
  for (const c of String(secret).toUpperCase().replace(/[\s=-]/g, "")) {
    const v = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c);
    if (v < 0) throw new Error("LOGIN");
    buf = ((buf << 5) | v) & 4095; n += 5;
    if (n >= 8) { n -= 8; key.push((buf >> n) & 255); }
  }
  const pad = x => Array.from({ length: 64 }, (_, i) => (key[i] || 0) ^ x), step = Math.floor(ms / 30000);
  const time = [7, 6, 5, 4, 3, 2, 1, 0].map(i => Math.floor(step / 2 ** (8 * i)) & 255);
  const h = sha1([...pad(0x5c), ...sha1([...pad(0x36), ...time])]), o = h[19] & 15;
  return String((((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 1e6).padStart(6, "0");
}
// Inhalt des QR-Codes: untis://setschool?url=…&school=…&user=…&key=…
function keyFromLink(text) {
  if (!/^untis:\/\//i.test(text)) return null;
  const q = {};
  for (const part of text.split("?").slice(1).join("?").split("&")) { const [k, v = ""] = part.split("="); try { q[k] = decodeURIComponent(v.replace(/\+/g, " ")); } catch (e) {} }
  const server = String(q.url || "").replace(/^https?:\/\//, "").replace(/\/.*$/, "").toLowerCase();
  return q.key && q.user && q.school && server ? { server, login: q.school, user: q.user, key: q.key } : null;
}
