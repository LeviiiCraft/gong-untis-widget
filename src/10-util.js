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
const KEY_USER = "gong-user", KEY_PASS = "gong-pass", KEY_TOKEN = "gong-token", KEY_DEVICE = "gong-device";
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
const saveSettings = () => fm.writeString(FILES.settings, JSON.stringify(S));
const saveCache = () => { fm.writeString(FILES.cache, JSON.stringify(store)); fm.writeString(FILES.extra, JSON.stringify(extra)); };
const hasLogin = () => S.demo || (Keychain.contains(KEY_USER) && Keychain.contains(KEY_PASS) && !!S.school);
