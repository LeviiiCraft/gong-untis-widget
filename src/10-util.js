// ---------- Datum ----------
const toInt = d => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
const toDate = (i, t = 1200) => new Date(Math.floor(i / 10000), Math.floor(i / 100) % 100 - 1, i % 100, Math.floor(t / 100), t % 100);
const addDays = (i, n) => { const d = toDate(i); d.setDate(d.getDate() + n); return toInt(d); };
const weekday = i => toDate(i).getDay();
const monday = i => addDays(i, -((weekday(i) + 6) % 7));
const dayDiff = (a, b) => Math.round((toDate(b) - toDate(a)) / 864e5);
const iso = i => `${String(i).slice(0, 4)}-${String(i).slice(4, 6)}-${String(i).slice(6)}`;
const mins = t => Math.floor(t / 100) * 60 + t % 100;
const hm = t => `${String(Math.floor(t / 100)).padStart(2, "0")}:${String(t % 100).padStart(2, "0")}`;
function isoWeek(i) {
  const d = toDate(i);
  d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7);
  const first = new Date(d.getFullYear(), 0, 4, 12);
  return 1 + Math.round(((d - first) / 864e5 - 3 + (first.getDay() + 6) % 7) / 7);
}
function dayName(i) {
  const [days, months] = SPOKEN ? LONG_NAMES[LANG] || LONG_NAMES.en : [DAYS, MONTHS], m = months[Math.floor(i / 100) % 100 - 1];
  return LANG === "de" ? `${days[weekday(i)]}, ${i % 100}. ${m}` : `${days[weekday(i)]}, ${m} ${i % 100}`;
}
const shortDate = i => LANG === "de" ? `${i % 100}.${Math.floor(i / 100) % 100}.` : `${Math.floor(i / 100) % 100}/${i % 100}`;
function dayLabel(i, today) {
  const n = dayDiff(today, i);
  return n === 0 ? tr("Heute") : n === 1 ? tr("Morgen") : dayName(i);
}
const inDays = n => n === 0 ? tr("heute") : n === 1 ? tr("morgen") : tr("in {n} Tagen", { n });
const days = n => n === 1 ? tr("1 Tag") : tr("{n} Tage", { n });
function duration(m) {
  if (SPOKEN) {
    const h = Math.floor(m / 60), r = m % 60, hours = h === 1 ? tr("1 Stunde") : tr("{h} Stunden", { h }), mins = r === 1 ? tr("1 Minute") : tr("{m} Minuten", { m: r });
    return !h ? mins : !r ? hours : tr("{a} und {b}", { a: hours, b: mins });
  }
  return m < 60 ? tr("{m} Min.", { m }) : tr("{h} Std.", { h: Math.floor(m / 60) }) + (m % 60 ? " " + tr("{m} Min.", { m: m % 60 }) : "");
}
const clip = (str, n) => str.length > n ? str.slice(0, n - 1).trim() + "…" : str;
const details = (...l) => l.filter(Boolean).join(" · ");
const plural = (n, one, many) => `${n} ${n === 1 ? tr(one) : tr(many)}`;

// ---------- Speicher ----------
// Login liegt im iOS-Schlüsselbund, Einstellungen und geladener Plan als Dateien nur auf diesem Gerät
const KEY_USER = "gong-user", KEY_PASS = "gong-pass", KEY_DEVICE = "gong-device";
let KEY_TOKEN = "gong-token";
const fm = FileManager.local();
const file = name => fm.joinPath(fm.documentsDirectory(), name);
const FILES = { settings: file("gong-settings.json"), cache: file("gong-cache.json"), extra: file("gong-extra.json") };
function readJSON(path, fallback) {
  try { if (fm.fileExists(path)) return { ...fallback, ...JSON.parse(fm.readString(path)) }; } catch (e) { console.warn(String(e)); }
  return { ...fallback };
}
const emptyCache = () => ({ weeks: {}, names: {}, holidays: [], seen: null, full: {}, ok: 0, holidaysAt: 0 });
// Hausaufgaben, Nachrichten und Abwesenheiten liegen getrennt, damit der Plan-Cache klein bleibt
const emptyExtra = () => ({ homework: [], news: [], inbox: [], absences: [], at: {}, seen: null });
const defaults = () => JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
function loadSettings() {
  const s = readJSON(FILES.settings, defaults()), d = defaults();
  for (const k of ["push", "look"]) s[k] = { ...d[k], ...(s[k] || {}) };
  return s;
}
let S = loadSettings();
let store = readJSON(FILES.cache, emptyCache());
let extra = readJSON(FILES.extra, emptyExtra());
setLang(S.lang);
// Zeigt Gong gerade ein anderes Kind, bleibt gespeichert, wessen Plan sonst gilt
const saveSettings = () => fm.writeString(FILES.settings, JSON.stringify({ ...S, ...(MAIN || {}) }));
const saveCache = () => { fm.writeString(FILES.cache, JSON.stringify(store)); fm.writeString(FILES.extra, JSON.stringify(extra)); };

// ---------- Mehrere Kinder ----------
// Ein Elternkonto kann mehrere Kinder haben. S.kids sind alle, S.school.child ist das Kind, das die App normalerweise zeigt.
// Für ein anderes Kind tauscht useKid Plan, Zwischenspeicher und Sitzung aus. Login und Einstellungen gelten für alle
let MAIN = null, KID = "", KIDS = null;
const kidFiles = id => { const k = String(id).replace(/[^\w-]/g, "_"); return { token: `gong-token-${k}`, cache: file(`gong-cache-${k}.json`), extra: file(`gong-extra-${k}.json`) }; };
const reload = () => { store = readJSON(FILES.cache, emptyCache()); extra = readJSON(FILES.extra, emptyExtra()); };
function useMain() {
  if (!MAIN) return;
  Object.assign(S, MAIN);
  MAIN = null;
  KID = "";
  KEY_TOKEN = "gong-token";
  Object.assign(FILES, { cache: file("gong-cache.json"), extra: file("gong-extra.json") });
  reload();
}
function useKid(id) {
  useMain();
  const kid = S.kids.find(k => String(k.id) === String(id));
  if (!MULTI || S.demo || !S.school || !kid || String(S.school.child) === String(id)) return;
  const f = kidFiles(id), { weg, ...school } = S.school;
  MAIN = { school: S.school, person: S.person };
  KID = String(id);
  // Bei WebUntis reicht die Nummer des Kindes, die anderen Portale suchen den Plan über school.child. weg sind Kurse des ersten Kindes
  Object.assign(S, { school: { ...school, child: kid.id }, person: school.type ? null : { id: kid.id, type: 5 } });
  KEY_TOKEN = f.token;
  FILES.cache = f.cache;
  FILES.extra = f.extra;
  reload();
}
// Portale melden hier alle Kinder. Ist noch keins gewählt, fragt die App
function askChild(list) {
  KIDS = list;
  if (!list.some(k => k.id === S.school.child)) throw smAsk(list, "child");
}
// Manche Portale nennen den Nachnamen zuerst. Was nur bei einem Kind vorkommt, ist deshalb der Vorname
const kidWords = k => k.id === "selbst" ? ["selbst"] : String(k.name).toLowerCase().split(/[\s,]+/).filter(w => w && !VIEWS[w] && !THEMES[w] && !S.kids.some(o => o !== k && String(o.name).toLowerCase().split(/[\s,]+/).includes(w)));
const kidParam = k => kidWords(k)[0] || `kind${S.kids.indexOf(k) + 1}`;
const kidLabel = k => k.id === "selbst" ? tr("Ich") : String(k.name).split(/[\s,]+/).find(w => w.toLowerCase() === kidWords(k)[0]) || tr("Kind {n}", { n: S.kids.indexOf(k) + 1 });
// Sucht in einem Parameter oder einer Frage nach einem Kind: "tag tom", "kind2" oder "was hat Tom morgen". rest ist der Text ohne den Namen
function findKid(text) {
  if (S.demo || S.kids.length < 2) return null;
  const words = String(text || "").toLowerCase().split(/[\s,?!.„“"]+/).filter(Boolean);
  for (const [i, w] of words.entries()) {
    const n = (w.match(/^kind(\d)$/) || [])[1] || (w === "kind" && /^\d$/.test(words[i + 1]) ? words[i + 1] : 0);
    const kid = n ? S.kids[n - 1] : S.kids.find(k => kidWords(k).some(x => x === w || x + "s" === w));
    if (kid) return { kid, rest: words.filter((x, j) => j !== i && !(n && w === "kind" && j === i + 1)).join(" ") };
  }
  return null;
}
// Der Name des Kindes, das gerade gezeigt wird. Leer, wenn es nur eins gibt
const shownKid = () => !MULTI || S.demo || !S.school || S.kids.length < 2 ? null : S.kids.find(k => String(k.id) === String(S.school.child)) || null;
// Ohne MULTI darf ein Widget oder eine Frage für ein anderes Kind nie still den Plan des ersten zeigen. true, wenn genau das passieren würde
const otherKid = text => { const hit = !MULTI && findKid(text); return !!hit && String(hit.kid.id) !== String(S.school && S.school.child); };
const kidsInUse = () => S.kids.filter(k => fm.fileExists(kidFiles(k.id).cache));
// Vor einer neuen Anmeldung und beim Löschen: nichts von den Kindern bleibt zurück
async function forgetKids(kids) {
  for (const k of kids) {
    const f = kidFiles(k.id), { planned } = readJSON(f.cache, {});
    if (fm.fileExists(f.cache)) await safely(() => Notification.removePending(["gong-abend", "gong-morgen", ...(planned || [])].map(x => `${x}-${k.id}`)));
    for (const x of [f.cache, f.extra]) if (fm.fileExists(x)) fm.remove(x);
    if (Keychain.contains(f.token)) Keychain.remove(f.token);
  }
}

const hasLogin = () => S.demo || (Keychain.contains(KEY_USER) && Keychain.contains(KEY_PASS) && !!S.school);
