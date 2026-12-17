// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: yellow; icon-glyph: bell;

// Gong: Stundenplan-Widgets für WebUntis. Inoffiziell, nicht mit der Untis GmbH verbunden.
// Diese Datei wird aus src/ gebaut (node build.mjs).

const VERSION = "1.1.0";
const REPO = "LeviiiCraft/gong-untis-widget";

// Farben für Fächer: [hell, dunkel, dunkle Schrift]
const PALETTE = [
  ["#FF6A63", "#DC2F3E"], ["#FF9550", "#E8591C"], ["#FFD84A", "#FBB016", true], ["#7CCB4B", "#3E9A2B"],
  ["#22BFA9", "#0B8C7D"], ["#3DB4F7", "#1682CF"], ["#4F86FF", "#2450DB"], ["#7A78FF", "#4B43D6"],
  ["#A77BFF", "#7340E0"], ["#FF7AB2", "#D93A82"], ["#B9835A", "#885636"], ["#A3968A", "#776B60"],
  ["#7E9689", "#566B5F"], ["#7F93B5", "#566B90"], ["#66748E", "#434E64"],
];
const ICONS = [
  "book.fill", "text.book.closed.fill", "character.book.closed.fill", "quote.bubble.fill", "globe.europe.africa.fill", "x.squareroot",
  "function", "flask.fill", "testtube.2", "atom", "leaf.fill", "building.columns.fill", "map.fill", "cpu.fill",
  "chevron.left.forwardslash.chevron.right", "desktopcomputer", "music.note", "paintpalette.fill", "figure.run", "bubble.left.and.bubble.right.fill",
  "heart.fill", "eurosign.circle.fill", "theatermasks.fill", "person.3.fill", "hammer.fill", "star.fill",
];
// Erkennung von Fächern: [Muster, Name, Kurzname, Farbe, Symbol]. Geprüft wird "kürzel|langname" in Kleinbuchstaben
const RULES = [
  [/chem.*(lab|prakt|üb)|^ch?e?-?lü/, "Chemie Labor", "Labor", 4, "testtube.2"],
  [/hard/, "IT-Hardware", "IT-HW", 14, "cpu.fill"],
  [/soft/, "IT-Software", "IT-SW", 13, "chevron.left.forwardslash.chevron.right"],
  [/gemeinschaftsk|^g-?gk\b|^ggk/, "GGK", "GGK", 10, "building.columns.fill"],
  [/deutsch|^(d|de|deu)\b/, "Deutsch", "Deutsch", 0, "text.book.closed.fill"],
  [/mathe|^(m|ma|mat)\b/, "Mathe", "Mathe", 6, "x.squareroot"],
  [/englis|^(e|en|eng)\b/, "Englisch", "Englisch", 2, "globe.europe.africa.fill"],
  [/franz|^(f|fr|frz)\b/, "Französisch", "Franz.", 7, "quote.bubble.fill"],
  [/latein|^(l|lat)\b/, "Latein", "Latein", 11, "character.book.closed.fill"],
  [/spanis|^(spa|span)\b/, "Spanisch", "Spanisch", 1, "quote.bubble.fill"],
  [/chemie|^(c|ch|che)\b/, "Chemie", "Chemie", 5, "flask.fill"],
  [/physik|^(ph|phy)\b/, "Physik", "Physik", 8, "atom"],
  [/biolog|^(b|bi|bio)\b/, "Biologie", "Bio", 3, "leaf.fill"],
  [/geschicht|^(g|ge|ges|gesch)\b/, "Geschichte", "Gesch.", 10, "building.columns.fill"],
  [/geogra|erdkunde|^(geo|ek|gwk)\b/, "Geographie", "Geo", 3, "map.fill"],
  [/politi|sozialk|^(pol|powi|sk|gk|wbs)\b/, "Politik", "Politik", 1, "person.3.fill"],
  [/wirtschaft|^(wi|wir|bwl|vwl|rw)\b/, "Wirtschaft", "Wirt.", 13, "eurosign.circle.fill"],
  [/informatik|^(inf|if|info|it)\b/, "Informatik", "Info", 14, "desktopcomputer"],
  [/ethik|philos|^(eth|et|pp)\b/, "Ethik", "Ethik", 11, "bubble.left.and.bubble.right.fill"],
  [/relig|^(rel|rk|rev|ev|kr|er)\b/, "Religion", "Reli", 11, "heart.fill"],
  [/musik|^(mu|mus)\b/, "Musik", "Musik", 9, "music.note"],
  [/kunst|^(bk|ku|kun|be)\b/, "Kunst", "Kunst", 9, "paintpalette.fill"],
  [/sport|^(s|sp|spo|bsp)\b/, "Sport", "Sport", 12, "figure.run"],
  [/technik|werken|^(te|nwt|aes)\b/, "Technik", "Technik", 14, "hammer.fill"],
  [/psycho|^(psy|pu)\b/, "Psychologie", "Psycho", 9, "heart.fill"],
  [/theater|^(dsp|th)\b/, "Theater", "Theater", 0, "theatermasks.fill"],
];

const TAGS = { cancel: "Entfällt", exam: "Klausur", room: "Neuer Raum", subst: "Geändert", shift: "Verlegt", add: "Zusatz", event: "Termin" };
const VIEWS = { jetzt: "Jetzt", tag: "Tag", woche: "Woche", countdown: "Countdown", ausfall: "Ausfälle", klausur: "Klausuren" };
const DEFAULTS = { small: "jetzt", medium: "tag", large: "woche", extraLarge: "woche" };

// Designs: [Name, Verlauf oben, Verlauf unten]. "auto" folgt hell und dunkel von iOS
const THEMES = {
  auto: ["Automatisch", "#F4F6FA", "#151922"],
  hell: ["Hell", "#FFFFFF", "#EEF1F7"],
  dunkel: ["Dunkel", "#1B1F2A", "#101319"],
  schwarz: ["Schwarz", "#000000", "#000000"],
  mitternacht: ["Mitternacht", "#2B3A8C", "#0B1030"],
  ozean: ["Ozean", "#0E7C9B", "#0A2A4A"],
  wald: ["Wald", "#2F7A56", "#0E2B25"],
  abendrot: ["Abendrot", "#E0564A", "#4A1D4F"],
};

const DEFAULT_SETTINGS = {
  school: null, person: null, demo: false, blocked: false, ready: false,
  subjects: {}, teachers: {}, views: {}, push: { changes: true, evening: true, hour: 19 }, updates: true,
};

// ---------- Datum ----------
const DAYS = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const MONTHS = ["Jan", "Feb", "März", "Apr", "Mai", "Juni", "Juli", "Aug", "Sep", "Okt", "Nov", "Dez"];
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
const dayName = i => `${DAYS[weekday(i)]}, ${i % 100}. ${MONTHS[Math.floor(i / 100) % 100 - 1]}`;
function dayLabel(i, today) {
  const n = dayDiff(today, i);
  return n === 0 ? "Heute" : n === 1 ? "Morgen" : dayName(i);
}
const inDays = n => n === 0 ? "heute" : n === 1 ? "morgen" : `in ${n} Tagen`;
const duration = m => m < 60 ? `${m} Min.` : `${Math.floor(m / 60)} Std.${m % 60 ? ` ${m % 60} Min.` : ""}`;
const clip = (str, n) => str.length > n ? str.slice(0, n - 1).trim() + "…" : str;
const details = (...l) => l.filter(Boolean).join(" · ");
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// ---------- Speicher ----------
// Login liegt im iOS-Schlüsselbund, Einstellungen und geladener Plan als Dateien nur auf diesem Gerät
const KEY_USER = "gong-user", KEY_PASS = "gong-pass";
const fm = FileManager.local();
const file = name => fm.joinPath(fm.documentsDirectory(), name);
const FILES = { settings: file("gong-settings.json"), cache: file("gong-cache.json") };
function readJSON(path, fallback) {
  try { if (fm.fileExists(path)) return { ...fallback, ...JSON.parse(fm.readString(path)) }; } catch (e) { console.warn(String(e)); }
  return { ...fallback };
}
const emptyCache = () => ({ weeks: {}, names: {}, holidays: [], seen: null, full: {}, ok: 0, holidaysAt: 0 });
let S = readJSON(FILES.settings, JSON.parse(JSON.stringify(DEFAULT_SETTINGS)));
let store = readJSON(FILES.cache, emptyCache());
const saveSettings = () => fm.writeString(FILES.settings, JSON.stringify(S));
const saveCache = () => fm.writeString(FILES.cache, JSON.stringify(store));
const hasLogin = () => S.demo || (Keychain.contains(KEY_USER) && Keychain.contains(KEY_PASS) && !!S.school);

// ---------- WebUntis ----------
const base = () => `https://${S.school.server}/WebUntis`;
const cookie = sid => `JSESSIONID=${sid}; schoolname="_${Data.fromString(S.school.login).toBase64String()}"`;

async function post(url, body, headers = {}) {
  const r = new Request(url);
  r.method = "POST";
  r.timeoutInterval = 15;
  r.headers = { "Content-Type": "application/json", Accept: "application/json", ...headers };
  r.body = typeof body === "string" ? body : JSON.stringify(body);
  return { json: await r.loadJSON(), response: r.response || {} };
}
async function get(url, headers) {
  const r = new Request(url);
  r.timeoutInterval = 15;
  r.headers = { Accept: "application/json", ...headers };
  return await r.loadJSON();
}
const rpc = async (method, params, sid) =>
  (await post(`${base()}/jsonrpc.do?school=${encodeURIComponent(S.school.login)}`, { id: "gong", jsonrpc: "2.0", method, params }, sid ? { Cookie: cookie(sid) } : {})).json;

// Schulsuche, dieselbe wie in der Untis-App
async function searchSchools(query) {
  const { json } = await post("https://mobile.webuntis.com/ms/schoolquery2", { id: "gong", jsonrpc: "2.0", method: "searchSchool", params: [{ search: query }] });
  if (json.error) return json.error.code === -6003 ? { many: true, list: [] } : { list: [] };
  return { list: ((json.result && json.result.schools) || []).slice(0, 25).map(s => ({ server: s.server, login: s.loginName, name: s.displayName, address: s.address || "" })) };
}
// Adresse aus dem Browser, z. B. https://schule.webuntis.com/WebUntis/?school=meine-schule#/basic/login
function schoolFromURL(text) {
  const m = String(text).trim().match(/^(?:https:\/\/)?([a-z0-9-]+\.webuntis\.com)(?:[/?#]|$)/i);
  if (!m) return null;
  const q = text.match(/[?&]school=([^&#]+)/), server = m[1].toLowerCase();
  const login = q ? decodeURIComponent(q[1].replace(/\+/g, " ")) : server.split(".")[0];
  return { server, login, name: login, address: server };
}

async function login(user, pass) {
  const j = await rpc("authenticate", { user, password: pass, client: "Gong" });
  let sid = j.result && j.result.sessionId, person = sid ? { id: j.result.personId, type: j.result.personType } : null;
  if (!sid) {
    if (j.error && j.error.code === -8504) throw new Error("LOGIN");
    if (j.error && j.error.code === -8500) throw new Error("SCHULE");
    // Zweiter Weg: das Anmeldeformular der Webseite
    const form = Object.entries({ school: S.school.login, j_username: user, j_password: pass, token: "" }).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");
    const { json, response } = await post(`${base()}/j_spring_security_check`, form, { "Content-Type": "application/x-www-form-urlencoded" });
    const c = (response.cookies || []).find(x => x.name === "JSESSIONID");
    if (json.state !== "SUCCESS" || !c) throw new Error("LOGIN");
    sid = c.value;
  }
  if (!person || ![2, 5].includes(person.type) || !(person.id > 0)) person = S.person || await whoAmI(sid);
  return { sid, ...person };
}
// Für Eltern und Schulen ohne JSON-RPC: eigene oder erste Kinder-ID aus den App-Daten lesen
async function whoAmI(sid) {
  const r = new Request(`${base()}/api/token/new`);
  r.timeoutInterval = 15;
  r.headers = { Cookie: cookie(sid) };
  const token = await r.loadString();
  const d = await get(`${base()}/api/rest/view/v1/app/data`, { Cookie: cookie(sid), Authorization: `Bearer ${token}` });
  const u = d.user || {}, child = (u.students || [])[0];
  if (child && child.id) return { id: child.id, type: 5 };
  if (u.person && u.person.id) return { id: u.person.id, type: (u.roles || []).includes("TEACHER") ? 2 : 5 };
  throw new Error("Kein persönlicher Stundenplan gefunden");
}

async function fetchWeek(session, mon) {
  const j = await get(`${base()}/api/public/timetable/weekly/data?elementType=${session.type}&elementId=${session.id}&date=${iso(mon)}&formatId=1`, { Cookie: cookie(session.sid) });
  const data = j && j.data && j.data.result && j.data.result.data;
  if (!data || !data.elementPeriods) throw new Error("Untis hat keinen Stundenplan geschickt");
  return parseWeek(data, session.id);
}

function parseWeek(data, id) {
  const names = {};
  for (const e of data.elements || []) {
    names[e.type + "/" + e.id] = e.name;
    if (e.type === 3) store.names[e.name] = e.longName || e.name;
  }
  return (data.elementPeriods[id] || []).map(p => {
    const join = t => (p.elements || []).filter(e => e.type === t && e.id).map(e => names[t + "/" + e.id] || "").filter(Boolean).join(", ");
    const is = p.is || {}, state = p.cellState || "";
    const kind = is.cancelled || /CANCEL/.test(state) ? "cancel"
      : is.event ? "event" : is.exam || p.exam ? "exam"
      : is.shift || state === "SHIFT" ? "shift" : is.additional || state === "ADDITIONAL" ? "add"
      : is.roomSubstitution || state === "ROOMSUBSTITUTION" ? "room"
      : is.substitution || /SUBST/.test(state) ? "subst" : "std";
    const move = p.rescheduleInfo && !p.rescheduleInfo.isSource ? p.rescheduleInfo : null;
    return {
      d: p.date, s: p.startTime, e: p.endTime, subj: join(3), teacher: join(2), room: join(4), kind,
      text: p.substText || p.periodText || p.periodInfo || (kind === "event" ? p.lessonText : "") || "",
      fd: move ? move.date : 0, fs: move ? move.startTime : 0,
    };
  });
}

// Lädt diese und nächste Woche frisch, dazu Vergleichswochen für die Ausfall-Erkennung
async function update(today, all, ready) {
  const cur = monday(today), stamp = Date.now();
  const session = S.demo ? null : ready || await login(Keychain.get(KEY_USER), Keychain.get(KEY_PASS));
  if (session) S.person = { id: session.id, type: session.type };
  const load = async mon => { store.weeks[mon] = { t: stamp, p: S.demo ? parseWeek(demoWeek(mon, cur), 1) : await fetchWeek(session, mon) }; };
  await Promise.all([load(cur), load(addDays(cur, 7))]);

  const todo = [];
  for (const n of [2, 3, 4, 5, 6, 7, 8, -1, -2, -3, -4, -5, -6]) {
    const mon = addDays(cur, n * 7), w = store.weeks[mon];
    const stale = !w || (n > 0 ? stamp - w.t > 3 * 864e5 : w.t < toDate(addDays(mon, 5)).getTime());
    if (stale) todo.push(mon);
  }
  await Promise.all(todo.slice(0, all ? 20 : 4).map(mon => load(mon).catch(() => {})));
  for (const k of Object.keys(store.weeks)) if (Number(k) < addDays(cur, -49)) delete store.weeks[k];

  if (stamp - store.holidaysAt > 864e5) {
    try {
      const list = S.demo ? demoHolidays(cur) : (await rpc("getHolidays", {}, session.sid)).result || [];
      store.holidays = list.map(h => ({ a: h.startDate, b: h.endDate, name: h.longName || h.name })).filter(h => h.b >= today).sort((x, y) => x.a - y.a).slice(0, 12);
    } catch (e) {}
    store.holidaysAt = stamp;
  }
  store.ok = stamp;
  if (session) { try { await rpc("logout", {}, session.sid); } catch (e) {} }
}

// ---------- Demo ----------
// Erfundener Stundenplan im Format von WebUntis, zum Ausprobieren und Testen
function demoWeek(mon, cur) {
  const plan = {
    1: [[800, "D", "Deutsch", "Wb", "204"], [950, "M", "Mathematik", "Kl", "112"], [1135, "BIO", "Biologie", "Fa", "B03"]],
    2: [[800, "E", "Englisch", "Ro", "204"], [950, "PH", "Physik", "Ad", "P01"], [1135, "G", "Geschichte", "Wb", "204"], [1400, "SPO", "Sport", "Ha", "Halle"]],
    3: [[950, "M", "Mathematik", "Kl", "112"], [1135, "INF", "Informatik", "Ad", "PC2"], [1400, "BK", "Kunst", "Li", "K1"]],
    4: [[800, "CH", "Chemie", "Fa", "C02"], [950, "E", "Englisch", "Ro", "204"], [1135, "D", "Deutsch", "Wb", "204"], [1400, "MU", "Musik", "Li", "M1"]],
    5: [[800, "GEO", "Geographie", "Ha", "201"], [950, "M", "Mathematik", "Kl", "112"], [1135, "ETH", "Ethik", "Ro", "118"]],
  };
  const ids = {}, elements = [], out = [], n = dayDiff(cur, mon) / 7;
  const el = (type, name, longName) => {
    const k = type + name;
    if (!ids[k]) { ids[k] = elements.length + 1; elements.push({ type, id: ids[k], name, longName: longName || name }); }
    return { type, id: ids[k], orgId: 0, state: "REGULAR" };
  };
  if (n === 3 || n === 4) return { elementPeriods: {}, elements };
  const half = t => { const m = mins(t) + 45; return Math.floor(m / 60) * 100 + m % 60; };
  for (let day = 1; day <= 5; day++) for (const [s, code, long, t, room] of plan[day]) {
    const date = addDays(mon, day - 1), k = `${n}/${day}/${s}`, extra = {};
    if (["0/2/1400", "0/4/1135", "1/1/800", "1/3/1400"].includes(k)) continue;
    if (k === "0/3/1135" || k === "1/2/950") Object.assign(extra, { cellState: "ROOMSUBSTITUTION", is: { roomSubstitution: true } });
    if (k === "0/4/950" || k === "1/4/800") Object.assign(extra, { cellState: "SUBSTITUTION", is: { substitution: true }, substText: "Aufgaben im Heft" });
    if (k === "1/2/800" || k === "2/5/950" || k === "5/1/950") Object.assign(extra, { cellState: "EXAM", is: { exam: true }, exam: { id: 1 } });
    for (const a of [s, half(s)]) out.push({
      date, startTime: a, endTime: half(a), cellState: "STANDARD", is: { standard: true },
      elements: [el(2, t), el(3, code, long), el(4, extra.cellState === "ROOMSUBSTITUTION" ? "A1" + day : room)], ...extra,
    });
  }
  return { elementPeriods: { 1: out }, elements };
}
const demoHolidays = cur => [{ startDate: addDays(cur, 19), endDate: addDays(cur, 34), longName: "Ferien" }];

// ---------- Fächer ----------
function guessSubject(code) {
  const long = store.names[code] || code, key = `${code}|${long}`.toLowerCase();
  for (const [test, name, short, color, icon] of RULES) if (test.test(key) || test.test(long.toLowerCase())) return { name, short, color, icon };
  let hash = 0;
  for (const c of code) hash = (hash * 31 + c.charCodeAt(0)) % 997;
  return { name: long.length <= 18 ? long : code, short: code.slice(0, 8), color: hash % PALETTE.length, icon: "book.fill" };
}
// Fach einer Stunde: eigene Einstellungen gehen vor
function subject(p) {
  if (!p.subj) {
    const name = p.text || "Termin";
    return { name: clip(name, 22), short: clip(name.split(/[ -]/)[0], 9), color: 8, icon: "star.fill" };
  }
  return { ...guessSubject(p.subj), ...(S.subjects[p.subj] || {}) };
}
const teacher = p => p.teacher.split(", ").map(t => S.teachers[t] || t).join(", ");

// ---------- Plan eines Tages ----------
const overlaps = (a, b) => a.s < b.e && b.s < a.e;
const periods = d => { const w = store.weeks[monday(d)]; return w ? w.p.filter(p => p.d === d) : []; };
const holidayOn = d => store.holidays.find(h => h.a <= d && d <= h.b) || null;

// Viele Schulen löschen ausgefallene Stunden einfach aus dem Plan. Deshalb der Vergleich mit den
// Wochen gleicher Parität (gerade/ungerade KW): Was davor und danach im Plan steht, gilt als regulär.
function regular(d) {
  const mon = monday(d), offset = dayDiff(mon, d), parity = isoWeek(mon) % 2;
  const side = dir => Object.keys(store.weeks).map(Number)
    .filter(m => (dir < 0 ? m < mon : m > mon) && isoWeek(m) % 2 === parity)
    .sort((x, y) => dir * (x - y))
    .map(m => periods(addDays(m, offset)).filter(p => p.subj && !["event", "add", "shift"].includes(p.kind)))
    .filter(l => l.length).slice(0, 3);
  const past = side(-1), future = side(1);
  const has = (weeks, p) => weeks.some(l => l.some(q => q.s === p.s && q.subj === p.subj));
  const found = new Map();
  for (const l of [...future, ...past]) for (const p of l) {
    const k = p.s + p.subj;
    if (!found.has(k) && (!past.length || has(past, p)) && (!future.length || has(future, p))) found.set(k, p);
  }
  return [...found.values()];
}

let planCache = {};
const planDay = d => planCache[d] || (planCache[d] = makeDay(d));
function makeDay(d) {
  const real = periods(d), live = real.filter(p => p.kind !== "cancel");
  if (!real.length) return [];
  const gone = real.filter(p => p.kind === "cancel" && !live.some(q => overlaps(p, q)));
  const movedAway = p => Object.values(store.weeks).some(w => w.p.some(q => q.fd === d && q.fs === p.s && q.subj === p.subj));
  for (const p of regular(d)) {
    if (real.some(q => overlaps(p, q)) || movedAway(p)) continue;
    gone.push({ ...p, d, kind: "cancel", text: "" });
  }
  const out = [];
  for (const p of [...live, ...gone].sort((a, b) => a.s - b.s || a.e - b.e)) {
    const same = out.find(q => q.kind === p.kind && q.subj === p.subj && q.text === p.text &&
      (p.kind === "event" ? p.s <= q.e : q.room === p.room && q.teacher === p.teacher && mins(p.s) - mins(q.e) >= 0 && mins(p.s) - mins(q.e) <= 10));
    if (same) same.e = Math.max(same.e, p.e);
    else out.push({ ...p });
  }
  return out;
}

const active = l => l.filter(p => p.kind !== "cancel");
function nextSchoolDay(from) {
  for (let i = 0; i < 62; i++) { const d = addDays(from, i); if (active(planDay(d)).length) return d; }
  return 0;
}
function upcoming(today, t, days, test) {
  const out = [];
  for (let i = 0; i < days; i++) {
    const d = addDays(today, i);
    out.push(...planDay(d).filter(p => test(p) && (d !== today || p.e > t)).map(p => ({ ...p, d })));
  }
  return out;
}

function buildView(now) {
  planCache = {};
  const today = toInt(now), t = now.getHours() * 100 + now.getMinutes(), todays = active(planDay(today));
  const day = todays.some(p => p.e > t) ? today : nextSchoolDay(addDays(today, 1));
  const list = day ? planDay(day) : [], open = day === today ? list.filter(p => p.e > t) : list, next = active(open)[0] || null;
  const running = !!next && day === today && next.s <= t;
  return { now, today, t, day, list, open, next, running, exam: upcoming(today, t, 60, p => p.kind === "exam")[0] || null, holiday: store.holidays.find(h => h.b >= today) || null };
}
const isPast = (view, p) => view.day === view.today && p.e <= view.t;
const runs = (view, d, p) => d === view.today && p.s <= view.t && p.e > view.t && p.kind !== "cancel";

// ---------- Zeitraster ----------
// Aus den Stunden aller geladenen Wochen: kurze Pausen bleiben sichtbar, lange werden gekürzt
function timeGrid() {
  const spans = [...new Set(Object.values(store.weeks).flatMap(w => w.p.filter(p => p.kind !== "event").map(p => mins(p.s) * 10000 + mins(p.e))))]
    .map(x => [Math.floor(x / 10000), x % 10000]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (!spans.length) spans.push([480, 570], [590, 680], [695, 785]);
  const blocks = [];
  for (const [a, b] of spans) {
    const last = blocks[blocks.length - 1];
    if (last && a <= last[1]) last[1] = Math.max(last[1], b); else blocks.push([a, b]);
  }
  const raster = [];
  let pos = 0;
  blocks.forEach(([a, b], i) => {
    if (i) pos += Math.min(9, 4 + (a - blocks[i - 1][1]) * 0.25);
    raster.push([a, pos], [b, pos += b - a]);
  });
  const place = m => {
    if (m <= raster[0][0]) return 0;
    const i = raster.findIndex(([x]) => x >= m);
    if (i < 0) return 1;
    const [a, p] = raster[i - 1], [b, q] = raster[i];
    return (p + (m - a) / (b - a || 1) * (q - p)) / pos;
  };
  // Zeilen für die kompakten Wochen: etwa Doppelstunden, höchstens fünf
  const rows = [];
  for (const [a, b] of spans) {
    const r = rows[rows.length - 1];
    if (!r || a - r[1] >= 8 || (a >= r[1] && r[1] - r[0] >= 80)) rows.push([a, b]);
    else if (a >= r[1] || b - r[0] <= 100) r[1] = Math.max(r[1], b);
  }
  while (rows.length > 4) {
    let best = 0;
    for (let i = 1; i < rows.length - 1; i++) if (rows[i + 1][1] - rows[i][0] <= rows[best + 1][1] - rows[best][0]) best = i;
    rows.splice(best, 2, [rows[best][0], rows[best + 1][1]]);
  }
  return { place, marks: blocks.map(b => b[0]), rows };
}

// ---------- Mitteilungen ----------
async function push(title, body, id, date) {
  const n = new Notification();
  n.title = title;
  n.body = body;
  n.threadIdentifier = "gong";
  n.scriptName = Script.name();
  if (id) n.identifier = id;
  if (date) n.setTriggerDate(date);
  await n.schedule();
}
function describe(p) {
  const n = subject(p).name;
  return p.kind === "cancel" ? `${n} entfällt`
    : p.kind === "exam" ? `Klausur ${n}`
    : p.kind === "room" ? `${n} in ${p.room}`
    : p.kind === "shift" ? `${n} verlegt auf ${hm(p.s)}`
    : p.kind === "add" ? `${n} zusätzlich${p.room ? ", " + p.room : ""}`
    : p.kind === "event" ? n : `${n} geändert${p.room ? ", " + p.room : ""}`;
}

async function notify(view) {
  const { today, t } = view, first = !store.seen, seen = store.seen || {}, fresh = {}, full = {}, end = addDays(monday(today), 13);
  for (let d = today; d <= end; d = addDays(d, 1)) {
    const list = planDay(d), lines = [];
    if (list.length) full[d] = 1;
    for (const p of list) {
      if (p.kind === "std" || (d === today && p.e <= t)) continue;
      const key = [d, p.s, p.subj, p.kind, p.room, p.text].join("|");
      fresh[key] = 1;
      if (!seen[key]) lines.push(`${hm(p.s)} ${describe(p)}${p.text && p.kind !== "event" ? ` (${p.text})` : ""}`);
    }
    if (first || !S.push.changes) continue;
    if (!list.length && store.full[d]) await push(dayName(d), "Es ist kein Unterricht mehr eingetragen.");
    else if (lines.length) await push(`${dayLabel(d, today)}: ${lines.length === 1 ? "1 Änderung" : `${lines.length} Änderungen`}`, lines.join("\n"));
    for (const key of Object.keys(seen)) {
      const [kd, ks, code, kind] = key.split("|");
      if (Number(kd) !== d || kind !== "cancel" || fresh[key]) continue;
      if (list.some(p => p.kind !== "cancel" && p.subj === code && p.s <= Number(ks) && p.e > Number(ks) && (d !== today || p.e > t)))
        await push(`${dayLabel(d, today)}: doch Unterricht`, `${hm(Number(ks))} ${subject({ subj: code }).name} findet statt.`);
    }
  }
  store.seen = fresh;
  store.full = full;
  await planEvening(view);
}
// Erinnerung am Vorabend, nur wenn am nächsten Schultag etwas anders ist
async function planEvening(view) {
  await Notification.removePending(["gong-abend"]);
  const next = nextSchoolDay(addDays(view.today, 1));
  if (!S.push.evening || !next) return;
  const special = planDay(next).filter(p => p.kind !== "std"), real = active(planDay(next)), at = toDate(addDays(next, -1), S.push.hour * 100);
  if (special.length && at > view.now)
    await push(`Morgen ${hm(real[0].s)} bis ${hm(Math.max(...real.map(p => p.e)))}`, special.map(describe).join(", "), "gong-abend", at);
}

// ---------- Zeichnen ----------
// Alle Ansichten laufen über diese Helfer. Sie erzeugen echte Widgets oder HTML für die Vorschau in der App.
let HTML = null;   // null = echtes Widget, sonst { dark }
let T = null;

const css = (hex, a = 1) => { const n = parseInt(hex.slice(1), 16); return { css: `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})` }; };
const paint = (hex, a = 1) => HTML ? css(hex, a) : new Color(hex, a);
const WHITE = (a = 1) => paint("#FFFFFF", a), DARK = (a = 1) => paint("#2B1D00", a);

function setTheme(name) {
  const theme = THEMES[name] || THEMES.auto, auto = name === "auto", colorful = !["auto", "hell", "dunkel", "schwarz"].includes(name);
  const pick = (l, d) => auto ? (HTML ? css(HTML.dark ? d : l) : Color.dynamic(new Color(l), new Color(d))) : paint(name === "hell" ? l : d);
  const on = (a, l, d) => colorful ? WHITE(a) : pick(l, d), black = name === "schwarz";
  T = {
    ground: auto ? pick(theme[1], theme[2]) : null, top: paint(theme[1]), bottom: paint(theme[2]), badge: colorful ? paint(theme[2]) : pick("#FFFFFF", "#12151C"),
    text: pick("#12151C", "#FFFFFF"), dim: on(0.68, "#667085", "#98A1B3"), faint: on(0.1, "#E3E7EF", black ? "#1B1D22" : "#262B38"),
    card: on(0.14, "#FFFFFF", black ? "#15171B" : "#232836"),
    red: colorful ? paint("#FFC2C0") : pick("#D0203A", "#FF6B74"), redSoft: colorful ? (name === "abendrot" ? paint("#2A0010", 0.4) : paint("#FF5A68", 0.3)) : pick("#FFE3E5", "#43222A"),
    green: colorful ? paint("#B9F7D3") : pick("#0B7F48", "#4ADE91"), greenSoft: on(0.14, "#DAF5E6", "#173A2B"),
    gold: colorful ? paint("#FFE08A") : pick("#8A5A00", "#FFD15C"), goldSoft: on(0.14, "#FFEFC7", "#42351A"),
    violet: colorful ? paint("#E3D4FF") : pick("#6A35DB", "#C0A0FF"), violetSoft: on(0.14, "#EBE1FF", "#33275A"),
  };
}

const font = (native, weight) => s => HTML ? { s, weight } : Font[native](s);
const F = {
  heavy: font("heavyRoundedSystemFont", 800), bold: font("boldRoundedSystemFont", 700),
  semi: font("semiboldRoundedSystemFont", 600), med: font("mediumRoundedSystemFont", 500),
};

function gradient(a, b) {
  if (HTML) return { css: `linear-gradient(135deg,${a.css},${b.css})` };
  const g = new LinearGradient();
  g.colors = [a, b];
  g.locations = [0, 1];
  g.startPoint = new Point(0, 0);
  g.endPoint = new Point(1, 1);
  return g;
}
const colorsOf = p => PALETTE[subject(p).color] || PALETTE[0];
const fill = p => gradient(paint(colorsOf(p)[0]), paint(colorsOf(p)[1]));
const inkOf = p => colorsOf(p)[2] ? DARK : WHITE;
function ground(w) {
  if (T.ground) w.backgroundColor = T.ground;
  else w.backgroundGradient = gradient(T.top, T.bottom);
}

// Gegenstück zu ListWidget und WidgetStack für die Vorschau
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
class Box {
  constructor(v) { this.v = v; this.kids = []; }
  addStack() { const b = new Box(false); this.kids.push(b); return b; }
  addSpacer(n) { this.kids.push({ html: () => `<s style="flex:${n === undefined || n === null ? "1 1 0" : `0 0 ${n}px`}"></s>` }); }
  addText(str) {
    const t = { html: () => `<b class="t" data-m="${t.minimumScaleFactor || 1}" style="font-size:${t.font.s}px;font-weight:${t.font.weight};color:${t.textColor.css}">${esc(str)}</b>` };
    this.kids.push(t);
    return t;
  }
  addIcon(name, size, color) { this.kids.push({ html: () => `<i class="sf" style="width:${size}px;height:${size}px;background:${color.css};-webkit-mask-image:var(--${iconVar(name)});mask-image:var(--${iconVar(name)})"></i>` }); }
  layoutVertically() { this.v = true; }
  centerAlignContent() { this.center = true; }
  setPadding(...p) { this.pad = p; }
  html(extra = "", cls = "") {
    const z = this.size, st = [`flex-direction:${this.v ? "column" : "row"}`, `align-items:${this.v ? "stretch" : this.center ? "center" : "flex-start"}`, extra];
    if (z && z.width) st.push(`width:${z.width}px;flex-shrink:0`);
    if (z && z.height) st.push(`height:${z.height}px;flex-shrink:0`);
    if (this.backgroundColor) st.push(`background:${this.backgroundColor.css}`);
    if (this.backgroundGradient) st.push(`background:${this.backgroundGradient.css}`);
    if (this.backgroundImage) st.push(`background:${this.backgroundImage.css} center/contain no-repeat`);
    if (this.cornerRadius) st.push(`border-radius:${this.cornerRadius}px`);
    if (this.borderWidth) st.push(`box-shadow:inset 0 0 0 ${this.borderWidth}px ${this.borderColor.css}`);
    if (this.pad) st.push(`padding:${this.pad.map(x => x + "px").join(" ")}`);
    return `<u class="${cls}${z && z.width ? " fix" : ""}" style="${st.filter(Boolean).join(";")}">${this.kids.map(k => k.html()).join("")}</u>`;
  }
}
const iconVar = name => "sf-" + name.replace(/\./g, "-");

function txt(parent, str, f, color, scale = 0.75) {
  const x = parent.addText(String(str));
  x.font = f;
  x.textColor = color;
  x.lineLimit = 1;
  x.minimumScaleFactor = scale;
  return x;
}
function icon(parent, name, size, color) {
  if (HTML) return parent.addIcon(name, size, color);
  const s = SFSymbol.named(name) || SFSymbol.named("book.fill");
  s.applyFont(Font.semiboldSystemFont(size));
  const x = parent.addImage(s.image);
  x.imageSize = new Size(size, size);
  x.tintColor = color;
}
function stack(parent, { w = 0, h = 0, v = false, radius = 0, bg = null, grad = null, pad = null, center = true, image = null } = {}) {
  const s = parent.addStack();
  if (v) s.layoutVertically();
  if (center) s.centerAlignContent();
  if (w || h) s.size = HTML ? { width: w, height: h } : new Size(w, h);
  if (radius) s.cornerRadius = radius;
  if (bg) s.backgroundColor = bg;
  if (grad) s.backgroundGradient = grad;
  if (image) s.backgroundImage = image;
  if (pad) s.setPadding(...pad);
  return s;
}
function centered(parent, w, draw) {
  const s = stack(parent, { w });
  s.addSpacer();
  draw(s);
  s.addSpacer();
}
function border(s, width, color) { s.borderWidth = width; s.borderColor = color; }
function bar(parent, width, share, on, off, height = 6) {
  const s = stack(parent, { w: width, h: height, radius: height / 2, bg: off });
  stack(s, { w: Math.max(height, Math.round(width * Math.min(1, share))), h: height, radius: height / 2, bg: on }).addSpacer();
  s.addSpacer();
}
// Ring mit runden Enden. Scriptable kennt keine Bögen, deshalb aus vielen Punkten
function ring(size, width, share, from, to, track) {
  const r = (size - width) / 2, c = size / 2, n = 240, upto = share > 0 ? Math.round(n * Math.min(1, share)) : -1;
  if (HTML) {
    const L = 2 * Math.PI * r, circle = (color, dash) => `<circle cx='${c}' cy='${c}' r='${r}' fill='none' stroke='${color}' stroke-width='${width}' stroke-linecap='round' ${dash}/>`;
    const arc = share > 0 ? `<g transform='rotate(-90 ${c} ${c})'>${circle("url(#g)", `stroke-dasharray='${L * share} ${L}'`)}</g>` : "";
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${size} ${size}'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop stop-color='${from}'/><stop offset='1' stop-color='${to}'/></linearGradient></defs>${circle(track.css, "")}${arc}</svg>`;
    return { css: `url(&quot;data:image/svg+xml,${encodeURIComponent(svg)}&quot;)` };
  }
  const g = new DrawContext();
  g.size = new Size(size, size);
  g.opaque = false;
  g.respectScreenScale = true;
  g.setStrokeColor(track);
  g.setLineWidth(width);
  g.strokeEllipse(new Rect(width / 2, width / 2, size - width, size - width));
  const mix = (x, y, k) => Math.round(parseInt(x, 16) + (parseInt(y, 16) - parseInt(x, 16)) * k).toString(16).padStart(2, "0");
  for (let i = 0; i <= upto; i++) {
    const a = i / n * 2 * Math.PI - Math.PI / 2, k = i / n;
    g.setFillColor(new Color("#" + [1, 3, 5].map(j => mix(from.slice(j, j + 2), to.slice(j, j + 2), k)).join("")));
    g.fillEllipse(new Rect(c + r * Math.cos(a) - width / 2, c + r * Math.sin(a) - width / 2, width, width));
  }
  return g.getImage();
}
function tile(parent, p, size, soft = null) {
  const off = p.kind === "cancel", s = stack(parent, { w: size, h: size, radius: size * 0.3, ...(soft ? { bg: soft } : off ? { bg: T.redSoft } : { grad: fill(p) }) });
  s.addSpacer();
  icon(s, off ? "xmark" : subject(p).icon, Math.round(size * 0.52), off ? T.red : inkOf(p)());
  s.addSpacer();
}
function pill(parent, str, fg, bg, size = 11) {
  txt(stack(parent, { radius: size * 0.85, bg, pad: [3, 7, 3, 7] }), str, F.semi(size), fg, 0.8);
}
const tone = kind => kind === "cancel" ? [T.red, T.redSoft] : kind === "exam" ? [T.gold, T.goldSoft] : kind === "event" ? [T.violet, T.violetSoft] : [T.green, T.greenSoft];

// Widget-Maße je iPhone, eher knapp gerechnet
function sizes(family) {
  const s = Device.screenSize(), w = Math.min(s.width, s.height);
  const [a, b, c] = w >= 428 ? [168, 360, 378] : w >= 414 ? [165, 352, 370] : w >= 390 ? [158, 338, 354] : w >= 375 ? [152, 324, 338] : [141, 292, 311];
  return family === "small" ? [a, a] : family === "medium" ? [b, a] : [b, c];
}

// ---------- Ansichten ----------
function stand(view) {
  const d = new Date(store.ok), clock = hm(d.getHours() * 100 + d.getMinutes());
  return toInt(d) === view.today ? clock : `${DAYS[d.getDay()]} ${clock}`;
}
function title(w, main, sub, view) {
  const h = stack(w);
  txt(h, main, F.heavy(17), T.text);
  if (sub) {
    h.addSpacer(6);
    txt(h, sub, F.med(12), T.dim);
  }
  h.addSpacer();
  if (view.now.getTime() - store.ok > 3 * 36e5) pill(h, "Stand " + stand(view), T.red, T.redSoft, 10);
  return h;
}
const lost = n => plural(n, "Ausfall", "Ausfälle");

// ----- Jetzt -----
function nowBlock(parent, view, width, badge, big = false) {
  const p = view.next, s = subject(p), ink = inkOf(p), gone = view.open.filter(q => q.kind === "cancel").length;
  const top = stack(parent), t = stack(top, { w: badge, h: badge, radius: badge * 0.32, bg: ink(0.2) });
  t.addSpacer();
  icon(t, s.icon, Math.round(badge * 0.54), ink());
  t.addSpacer();
  top.addSpacer();
  const note = TAGS[p.kind] || (gone ? lost(gone) : "");
  if (note) pill(top, note, ink(), ink(0.2), 11);
  parent.addSpacer();
  const wait = view.day === view.today && !view.running ? mins(p.s) - mins(view.t) : 0;
  txt(parent, view.running ? "Jetzt" : wait && wait <= 60 ? `Gleich, in ${wait} Min.` : dayLabel(view.day, view.today), F.semi(12), ink(0.8));
  txt(parent, s.name, F.heavy(big ? 36 : 23), ink(), 0.5);
  txt(parent, details(p.room, teacher(p)) || p.text || " ", F.med(13), ink(0.9), 0.7);
  parent.addSpacer(8);
  if (view.running) {
    bar(parent, width, (mins(view.t) - mins(p.s)) / (mins(p.e) - mins(p.s)), ink(0.95), ink(0.25));
    parent.addSpacer(5);
  }
  const b = stack(parent);
  txt(b, view.running ? `noch ${mins(p.e) - mins(view.t)} Min.` : hm(p.s), F.semi(12), ink());
  b.addSpacer();
  txt(b, `bis ${hm(p.e)}`, F.med(12), ink(0.8));
}
// Zeile unter dem großen Jetzt-Block: Stunde, Schluss oder Vorschau auf den nächsten Schultag
function nowRow(parent, ink, width, height, { sym, name, sub, right, dim = false, strong = false }) {
  const r = stack(parent, { w: width, h: height, radius: 12, bg: ink(dim ? 0.08 : strong ? 0.26 : 0.17), pad: [0, 10, 0, 10] });
  icon(r, sym, 14, ink(dim ? 0.6 : 1));
  r.addSpacer(8);
  const m = stack(r, { v: true, center: false });
  txt(m, name, F.semi(13), ink(dim ? 0.65 : 1));
  txt(m, sub || " ", F.med(10.5), ink(dim ? 0.65 : 0.8), 0.7);
  r.addSpacer(6);
  r.addSpacer();
  txt(r, right, F.semi(12), ink(dim ? 0.6 : 0.9));
}
function nowRows(view, max) {
  const rows = [], lesson = (q, label) => q.kind === "cancel"
    ? { sym: "xmark", name: subject(q).name, sub: details(label, "entfällt"), right: hm(q.s), dim: true }
    : { sym: subject(q).icon, name: subject(q).name, sub: details(label, q.room || clip(q.text, 18), teacher(q)), right: hm(q.s) };
  for (const q of view.open.filter(q => q !== view.next)) rows.push(lesson(q));
  if (rows.length >= max) return rows.slice(0, max);
  const held = active(view.list), last = held.length ? Math.max(...held.map(q => q.e)) : view.next.e;
  const left = view.day === view.today ? mins(last) - mins(view.t) : 0;
  rows.push({ sym: "checkmark.circle.fill", name: "Schluss", sub: left > 0 ? `in ${duration(left)}` : dayLabel(view.day, view.today), right: hm(last), strong: true });
  const d = nextSchoolDay(addDays(view.day, 1));
  if (d) for (const q of active(planDay(d))) {
    if (rows.length >= max) break;
    rows.push(lesson(q, dayLabel(d, view.today)));
  }
  return rows;
}
function viewNow(w, view, family) {
  const p = view.next, ink = inkOf(p), [W, H] = sizes(family), badge = H < 150 ? 24 : 34;
  w.backgroundGradient = fill(p);
  w.setPadding(14, 14, 14, 14);
  if (family === "small") return nowBlock(w, view, W - 28, badge);
  if (family !== "medium") {
    // Groß: oben die aktuelle Stunde, darunter der Rest des Tages, Schluss und der nächste Schultag
    const rh = 44, top = Math.max(150, Math.min(180, H - 28 - 12 - (3 * rh + 12))), max = Math.max(1, Math.floor((H - 28 - top - 12 + 6) / (rh + 6)));
    nowBlock(stack(w, { v: true, w: W - 28, h: top, center: false }), view, W - 28, badge, true);
    w.addSpacer(12);
    nowRows(view, max).forEach((r, i) => { if (i) w.addSpacer(6); nowRow(w, ink, W - 28, rh, r); });
    w.addSpacer();
    return;
  }
  const rest = view.open.filter(q => q !== p), list = rest.slice(0, 3);
  const row = stack(w, { center: false }), lw = Math.round((W - 28) * 0.45);
  nowBlock(stack(row, { v: true, w: lw, h: H - 28, center: false }), view, lw, badge);
  row.addSpacer(14);
  const rw = W - 28 - lw - 14, right = stack(row, { v: true, w: rw, h: H - 28, center: false });
  if (!list.length) {
    const d = nextSchoolDay(addDays(view.day, 1));
    right.addSpacer();
    icon(right, "checkmark.circle.fill", 26, ink());
    right.addSpacer(6);
    txt(right, "Danach Schluss", F.bold(15), ink());
    if (d) txt(right, `${dayLabel(d, view.today)} ab ${hm(active(planDay(d))[0].s)}`, F.med(12), ink(0.8));
    right.addSpacer();
    return;
  }
  const rh = Math.min(40, Math.floor((H - 40) / 3));
  list.forEach((q, i) => {
    if (i) right.addSpacer(6);
    const off = q.kind === "cancel", r = stack(right, { w: rw, h: rh, radius: 12, bg: ink(off ? 0.08 : 0.17), pad: [0, 10, 0, 10] });
    icon(r, off ? "xmark" : subject(q).icon, 14, ink(off ? 0.6 : 1));
    r.addSpacer(8);
    const m = stack(r, { v: true, center: false });
    txt(m, subject(q).short, F.semi(13), ink(off ? 0.65 : 1));
    txt(m, off ? "entfällt" : q.room || clip(q.text, 14) || " ", F.med(10.5), ink(off ? 0.65 : 0.8));
    r.addSpacer();
    txt(r, hm(q.s), F.semi(12), ink(off ? 0.6 : 0.9));
  });
  right.addSpacer();
}

// ----- Tag -----
function viewDay(w, view, family) {
  const [W, H] = sizes(family), P = 14, real = active(view.list), near = dayDiff(view.today, view.day) < 2;
  // Bei vielen Einzelstunden fallen zuerst die vergangenen weg
  const keep = family === "medium" ? 6 : 8, list = view.list.length > keep ? view.list.slice(Math.min(view.list.length - keep, view.list.filter(p => isPast(view, p)).length)).slice(0, keep) : view.list;
  ground(w);
  w.setPadding(P, P, P, P);
  if (family === "small") {
    txt(w, near ? dayLabel(view.day, view.today) : dayName(view.day), F.heavy(16), T.text);
    w.addSpacer(7);
    for (const p of view.open.slice(0, Math.floor((H - 2 * P - 26) / 20))) {
      const r = stack(w, { w: W - 2 * P, h: 20 }), off = p.kind === "cancel";
      stack(r, { w: 4, h: 14, radius: 2, ...(off ? { bg: T.red } : { grad: fill(p) }) }).addSpacer();
      r.addSpacer(7);
      txt(r, subject(p).short, F.semi(13), off ? T.dim : T.text);
      r.addSpacer();
      txt(r, off ? "entfällt" : hm(p.s), F.med(11.5), off ? T.red : T.dim);
    }
    w.addSpacer();
    return;
  }
  const head = title(w, near ? dayLabel(view.day, view.today) : dayName(view.day), `${hm(real[0].s)} bis ${hm(Math.max(...real.map(p => p.e)))}`, view);
  const gone = view.list.filter(p => p.kind === "cancel").length;
  if (gone) pill(head, lost(gone), T.red, T.redSoft, 11);
  w.addSpacer(family === "medium" ? 10 : 12);

  if (family === "medium") {
    const g = list.length > 5 ? 5 : 6, n = Math.max(3, list.length), cw = Math.floor((W - 2 * P - (n - 1) * g) / n), ch = H - 2 * P - 32, row = stack(w, { center: false });
    list.forEach((p, i) => {
      if (i) row.addSpacer(g);
      const off = p.kind === "cancel", past = isPast(view, p), ink = inkOf(p), main = off ? T.dim : past ? T.text : ink(), sub = off || past ? T.dim : ink(0.88);
      const c = stack(row, { v: true, w: cw, h: ch, radius: 13, center: false, pad: [9, 8, 8, 5], ...(off ? { bg: T.faint } : past ? { bg: paint(colorsOf(p)[1], 0.4) } : { grad: fill(p) }) });
      if (runs(view, view.day, p)) border(c, 2.5, T.text);
      const top = stack(c);
      icon(top, off ? "xmark" : subject(p).icon, 15, off ? T.red : main);
      top.addSpacer();
      if (!off && TAGS[p.kind]) stack(top, { w: 7, h: 7, radius: 3.5, bg: main }).addSpacer();
      c.addSpacer();
      txt(c, subject(p).short, F.bold(12.5), main, 0.65);
      txt(c, off ? "entfällt" : p.room || " ", F.med(11), off ? T.red : sub, 0.6);
      c.addSpacer(3);
      txt(c, hm(p.s), F.semi(10.5), sub, 0.8);
    });
    w.addSpacer();
    return;
  }
  const g = list.length > 6 ? 5 : 7, rh = Math.min(60, Math.floor((H - 2 * P - 34 - (list.length - 1) * g) / list.length));
  list.forEach((p, i) => {
    if (i) w.addSpacer(g);
    const off = p.kind === "cancel", now = runs(view, view.day, p), past = isPast(view, p), ink = inkOf(p), two = rh >= 36;
    const r = stack(w, { w: W - 2 * P, h: rh, radius: Math.min(15, rh * 0.32), pad: [0, 10, 0, 12], ...(now ? { grad: fill(p) } : { bg: off || past ? T.faint : T.card }) });
    tile(r, p, Math.min(34, rh - 10), now ? ink(0.22) : null);
    r.addSpacer(11);
    const m = stack(r, { v: true, center: false });
    txt(m, subject(p).name, F.bold(two ? 15 : 14), now ? ink() : off || past ? T.dim : T.text);
    if (two) txt(m, off ? `${hm(p.s)} bis ${hm(p.e)}` : clip(details(p.room, teacher(p), p.kind === "event" ? "" : p.text), TAGS[p.kind] ? 21 : 36) || " ", F.med(11.5), now ? ink(0.88) : T.dim, 0.85);
    r.addSpacer(8);
    r.addSpacer();
    if (TAGS[p.kind]) pill(r, TAGS[p.kind], ...(now ? [ink(), ink(0.22)] : tone(p.kind)), 10.5);
    if (off && two) return;
    r.addSpacer(9);
    const z = stack(r, { v: true, center: false });
    txt(z, hm(p.s), F.bold(13), now ? ink() : past || off ? T.dim : T.text);
    if (two) txt(z, hm(p.e), F.med(11.5), now ? ink(0.85) : T.dim);
  });
  w.addSpacer();
}

// ----- Woche -----
const weekDays = view => { const mon = monday(view.day || view.today); return [0, 1, 2, 3, 4].map(i => addDays(mon, i)); };
function freeBlock(parent, w, h, radius, d, words) {
  const b = stack(parent, { w, h, radius, bg: T.faint });
  b.addSpacer();
  if (words) txt(b, holidayOn(d) ? "Ferien" : "frei", F.med(11), T.dim, 0.7);
  b.addSpacer();
}
function weekGrid(parent, view, width, height) {
  const axis = 30, g = 4, cw = Math.floor((width - axis - 4 * g) / 5), head = 40, body = height - head, grid = timeGrid(), y = m => Math.round(grid.place(m) * body);
  const row = stack(parent, { center: false }), ax = stack(row, { v: true, w: axis, h: height, center: false });
  ax.addSpacer(head + 2);
  const marks = grid.marks.filter((m, i, l) => !i || y(m) - y(l[i - 1]) >= 12);
  marks.forEach((m, i) => {
    const b = stack(ax, { v: true, w: axis, h: (i < marks.length - 1 ? y(marks[i + 1]) : body - 2) - y(m), center: false });
    txt(b, hm(Math.floor(m / 60) * 100 + m % 60), F.med(9), T.dim);
    b.addSpacer();
  });
  weekDays(view).forEach((d, i) => {
    if (i) row.addSpacer(g);
    const today = d === view.today, list = planDay(d), c = stack(row, { v: true, w: cw, h: height, center: false });
    const hd = stack(c, { w: cw, h: head });
    hd.addSpacer();
    const badge = stack(hd, { v: true, w: 34, h: 35, radius: 11, bg: today ? T.text : null });
    badge.addSpacer();
    centered(badge, 34, l => txt(l, DAYS[i + 1], F.semi(9.5), today ? T.badge : T.dim));
    centered(badge, 34, l => txt(l, d % 100, F.heavy(14), today ? T.badge : T.text));
    badge.addSpacer();
    hd.addSpacer();
    if (!list.length) return freeBlock(c, cw, body, 10, d, true);
    let pos = 0;
    for (const p of list) {
      const y0 = y(mins(p.s)), h = Math.max(9, y(mins(p.e)) - y0 - 3), s = subject(p);
      if (y0 < pos) continue;
      if (y0 > pos) c.addSpacer(y0 - pos);
      pos = y0 + h;
      const off = p.kind === "cancel", past = d < view.today || (today && p.e <= view.t), ink = inkOf(p), tall = h >= 33;
      const b = stack(c, { v: true, w: cw, h, radius: Math.min(9, h * 0.38), center: false, pad: [tall ? 5 : 0, 6, 0, 3], ...(off ? { bg: T.redSoft } : { grad: fill(p) }) });
      if (runs(view, d, p)) border(b, 2, T.text);
      const main = off ? T.red : ink(past ? 0.75 : 1);
      if (!tall) b.addSpacer();
      const l = stack(b);
      if (off && !tall) { icon(l, "xmark", 8, T.red); l.addSpacer(3); }
      txt(l, s.short, F.bold(h < 16 ? 9 : 11), main, 0.6);
      l.addSpacer();
      if (!off && TAGS[p.kind] && !tall) { stack(l, { w: 5, h: 5, radius: 2.5, bg: ink() }).addSpacer(); l.addSpacer(2); }
      if (tall) {
        txt(b, off ? "entfällt" : clip(p.room, 10) || " ", F.med(9.5), off ? T.red : ink(past ? 0.7 : 0.9), 0.6);
        if (!off && TAGS[p.kind] && h >= 41) txt(b, p.kind === "room" ? "Raum neu" : TAGS[p.kind], F.bold(9), ink(past ? 0.7 : 0.95), 0.6);
      }
      b.addSpacer();
    }
    c.addSpacer();
  });
}
// Kompakte Woche als Tabelle, kurze Stunden stehen nebeneinander
function weekTable(parent, view, width, height, words) {
  const g = words ? 4 : 3, cw = Math.floor((width - 4 * g) / 5), head = words ? 17 : 14, { rows } = timeGrid(), n = rows.length;
  const rh = Math.floor((height - head - (n - 1) * g) / n), row = stack(parent, { center: false });
  weekDays(view).forEach((d, i) => {
    if (i) row.addSpacer(g);
    const today = d === view.today, list = planDay(d), c = stack(row, { v: true, w: cw, h: height, center: false }), hd = stack(c, { w: cw, h: head }), size = words ? 11 : 9.5;
    hd.addSpacer();
    txt(hd, words ? `${DAYS[i + 1]} ${d % 100}` : DAYS[i + 1], (today ? F.heavy : F.semi)(size), today ? T.text : T.dim);
    hd.addSpacer();
    const whole = list.find(p => mins(p.e) - mins(p.s) > 240), full = n * rh + (n - 1) * g;
    if (!list.length) return freeBlock(c, cw, full, words ? 9 : 5, d, words);
    if (whole) {
      const b = stack(c, { w: cw, h: full, radius: words ? 9 : 5, grad: fill(whole) });
      b.addSpacer();
      if (words) txt(b, subject(whole).short, F.bold(11), inkOf(whole)(), 0.6);
      b.addSpacer();
      return;
    }
    rows.forEach(([from, to], k) => {
      if (k) c.addSpacer(g);
      const part = list.filter(p => (k === 0 || mins(p.s) >= from) && (k === n - 1 || mins(p.s) < rows[k + 1][0])).slice(0, 3), line = stack(c, { w: cw, h: rh });
      if (!part.length) return void line.addSpacer();
      const pw = Math.floor((cw - (part.length - 1) * 2) / part.length);
      part.forEach((p, j) => {
        if (j) line.addSpacer(2);
        const off = p.kind === "cancel", past = d < view.today || (today && p.e <= view.t), alone = part.length < 2, s = subject(p);
        const b = stack(line, { w: pw, h: rh, radius: words ? 7 : 4, ...(off ? { bg: T.redSoft } : { grad: fill(p) }) });
        if (runs(view, d, p)) border(b, words ? 2 : 1.5, T.text);
        b.addSpacer();
        if (words && off) icon(b, "xmark", alone ? 8 : 10, T.red);
        if (words && off && alone) b.addSpacer(3);
        if (words && (alone || !off)) txt(b, alone ? s.short : s.short.replace(/^IT-/, "").slice(0, part.length > 2 ? 2 : 3), F.bold(11), off ? T.red : inkOf(p)(past ? 0.75 : 1), 0.6);
        b.addSpacer();
      });
    });
  });
}
function viewWeek(w, view, family) {
  const [W, H] = sizes(family), P = family === "small" ? 12 : 13, days = weekDays(view), [mon, , , , fri] = days;
  const gone = days.flatMap(planDay).filter(p => p.kind === "cancel").length;
  ground(w);
  w.setPadding(P, P, P, P);
  if (family === "small") {
    const h = stack(w, { w: W - 2 * P });
    txt(h, `KW ${isoWeek(mon)}`, F.heavy(14), T.text);
    h.addSpacer();
    if (gone) pill(h, `${gone}×`, T.red, T.redSoft, 10);
    w.addSpacer(6);
    weekTable(w, view, W - 2 * P, H - 2 * P - 26, false);
  } else if (family === "medium") weekTable(w, view, W - 2 * P, H - 2 * P, true);
  else {
    const h = title(w, `KW ${isoWeek(mon)}`, `${mon % 100}. bis ${fri % 100}. ${MONTHS[Math.floor(fri / 100) % 100 - 1]}`, view), foot = view.exam ? 30 : 0;
    if (gone) pill(h, lost(gone), T.red, T.redSoft, 11);
    w.addSpacer(8);
    weekGrid(w, view, W - 2 * P, H - 2 * P - 30 - (foot ? foot + 8 : 0));
    if (foot) {
      w.addSpacer(8);
      const f = stack(w, { w: W - 2 * P, h: foot, radius: 10, bg: T.goldSoft, pad: [0, 10, 0, 10] });
      icon(f, "pencil.and.list.clipboard", 13, T.gold);
      f.addSpacer(7);
      txt(f, `Klausur ${subject(view.exam).name}`, F.bold(12), T.gold);
      f.addSpacer();
      txt(f, `${inDays(dayDiff(view.today, view.exam.d))}, ${hm(view.exam.s)}`, F.semi(12), T.gold);
    }
  }
  w.addSpacer();
}

// ----- Countdown -----
function countdownFacts(view, family) {
  const { today, t } = view, list = active(planDay(today)), out = [];
  const first = list.length ? list[0].s : 0, last = list.length ? Math.max(...list.map(p => p.e)) : 0;
  let main;
  if (list.length && t < last) {
    const started = t >= first, left = mins(started ? last : first) - mins(t);
    main = { share: started ? (mins(t) - mins(first)) / (mins(last) - mins(first)) : 0, value: `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`, unit: "Std.", label: started ? "bis Schluss" : "bis Beginn", note: hm(started ? last : first) };
  } else {
    const d = view.day, n = d ? dayDiff(today, d) : 0;
    main = { share: 1, value: "Frei", unit: "", label: d ? `bis ${n === 1 ? "morgen" : dayName(d)}` : "", note: d ? hm(active(planDay(d))[0].s) : "" };
  }
  const wd = weekday(today), hol = view.holiday;
  if (wd > 0 && wd < 6 && !(hol && hol.a <= addDays(today, 6 - wd))) out.push(["sun.max.fill", "Wochenende", 6 - wd === 1 ? "morgen" : `${6 - wd} Tage`, T.green, T.greenSoft]);
  if (hol) out.push(["airplane", family === "medium" ? "Ferien" : clip(hol.name, 20), hol.a <= today ? `bis ${hol.b % 100}.${Math.floor(hol.b / 100) % 100}.` : dayDiff(today, hol.a) === 1 ? "morgen" : `${dayDiff(today, hol.a)} Tage`, T.violet, T.violetSoft]);
  if (view.exam) { const n = dayDiff(today, view.exam.d); out.push(["pencil.and.list.clipboard", family === "medium" ? "Klausur" : `Klausur ${subject(view.exam).name}`, n < 2 ? inDays(n) : `${n} Tage`, T.gold, T.goldSoft]); }
  return { main, out };
}
function viewCountdown(w, view, family) {
  const [W, H] = sizes(family), P = 14, { main, out } = countdownFacts(view, family), big = family !== "small" && family !== "medium";
  ground(w);
  w.setPadding(P, P, P, P);
  const size = big ? Math.min(190, H - 2 * P - out.length * 46 - 10) : H - 2 * P, row = stack(w, { center: !big, v: big });
  const draw = host => {
    const r = stack(host, { v: true, w: size, h: size, image: ring(size, big ? 17 : 12, main.share, "#FFD84A", "#FF7A3D", T.faint) });
    r.addSpacer();
    centered(r, size, l => txt(l, main.value, F.heavy(big ? 42 : 27), T.text, 0.6));
    centered(r, size, l => { l.addSpacer(16); txt(l, main.label, F.semi(big ? 14 : 11), T.dim, 0.6); l.addSpacer(16); });
    if (main.note) centered(r, size, l => txt(l, main.note, F.semi(big ? 14 : 11), T.dim, 0.7));
    r.addSpacer();
  };
  if (family === "small") return centered(row, W - 2 * P, draw);
  if (big) centered(row, W - 2 * P, draw); else draw(row);
  row.addSpacer(big ? 12 : 14);
  const lw = big ? W - 2 * P : W - 2 * P - size - 14, side = stack(row, { v: true, w: lw, h: big ? 0 : size, center: false });
  const rh = big ? 40 : Math.min(40, Math.floor((size - 12) / 3));
  if (!big) side.addSpacer();
  out.forEach(([sym, name, value, fg, bg], i) => {
    if (i) side.addSpacer(6);
    const r = stack(side, { w: lw, h: rh, radius: 12, bg, pad: [0, 10, 0, 10] });
    icon(r, sym, 14, fg);
    r.addSpacer(8);
    txt(r, name, F.semi(13), T.text, 0.65);
    r.addSpacer(6);
    r.addSpacer();
    txt(r, value, F.bold(13), fg, 0.7);
  });
  side.addSpacer();
  if (big) w.addSpacer();
}

// ----- Ausfälle und Klausuren -----
function listRow(w, view, p, width, height, exams) {
  const off = p.kind === "cancel", r = stack(w, { w: width, h: height, radius: 13, bg: T.card, pad: [0, 9, 0, 10] });
  tile(r, p, Math.min(32, height - 10));
  r.addSpacer(10);
  const m = stack(r, { v: true, center: false }), n = dayDiff(view.today, p.d);
  txt(m, subject(p).name, F.bold(14), T.text);
  txt(m, details(`${n < 2 ? dayLabel(p.d, view.today) : dayName(p.d)}, ${hm(p.s)}`, off ? "" : p.room), F.med(11), T.dim, 0.8);
  r.addSpacer(6);
  r.addSpacer();
  if (exams) pill(r, n < 2 ? inDays(n) : `${n} Tage`, T.gold, T.goldSoft, 11);
  else pill(r, TAGS[p.kind], ...tone(p.kind), 10.5);
}
function viewList(w, view, family, exams) {
  const [W, H] = sizes(family), P = 14;
  const list = upcoming(view.today, view.t, exams ? 60 : 14, p => exams ? p.kind === "exam" : !["std", "exam", "event"].includes(p.kind));
  const gone = list.filter(p => p.kind === "cancel"), first = exams ? list[0] : gone[0] || list[0];
  ground(w);
  w.setPadding(P, P, P, P);
  if (!first) {
    w.addSpacer();
    icon(w, exams ? "party.popper.fill" : "checkmark.circle.fill", 30, T.green);
    w.addSpacer(8);
    txt(w, exams ? "Keine Klausur" : "Alles normal", F.heavy(17), T.text);
    txt(w, exams ? "nichts eingetragen" : "nächste 2 Wochen", F.med(12), T.dim);
    w.addSpacer();
    return;
  }
  if (family === "small") {
    const n = dayDiff(view.today, first.d), top = stack(w, { w: W - 2 * P }), count = exams ? n : gone.length || list.length;
    txt(top, exams ? "Klausur" : gone.length ? "Ausfälle" : "Änderungen", F.bold(14), exams ? T.gold : gone.length ? T.red : T.green);
    top.addSpacer();
    tile(top, first, 28);
    w.addSpacer();
    txt(w, exams && n < 2 ? (n ? "Morgen" : "Heute") : count, F.heavy(exams && n < 2 ? 30 : 42), T.text, 0.6);
    if (exams && n > 1) txt(w, "Tage", F.semi(12), T.dim);
    w.addSpacer(3);
    txt(w, subject(first).name, F.bold(15), T.text);
    txt(w, `${n < 2 ? dayLabel(first.d, view.today) : dayName(first.d)}, ${hm(first.s)}`, F.med(12), T.dim);
    return;
  }
  const medium = family === "medium", head = title(w, exams ? "Klausuren" : medium ? "Ausfälle" : "Ausfälle und Änderungen", "", view);
  if (!exams && gone.length) pill(head, lost(gone.length), T.red, T.redSoft, 11);
  if (!exams && medium) list.sort((a, b) => (b.kind === "cancel") - (a.kind === "cancel"));
  w.addSpacer(9);
  if (exams && !medium) {
    // Groß: die nächste Klausur hervorgehoben, darunter die weiteren
    const hero = 104, rh = 46, room = H - 2 * P - 31 - hero - 10, max = Math.max(0, Math.floor((room + 6) / (rh + 6)));
    examHero(w, view, first, W - 2 * P, hero);
    w.addSpacer(10);
    list.slice(1, 1 + max).forEach((p, i) => { if (i) w.addSpacer(6); listRow(w, view, p, W - 2 * P, rh, true); });
    if (list.length === 1) centered(w, W - 2 * P, l => txt(l, "Sonst nichts in den nächsten 8 Wochen", F.med(12), T.dim));
    w.addSpacer();
    return;
  }
  const max = medium ? 2 : 6, rh = Math.min(50, Math.floor((H - 2 * P - 31 - (max - 1) * 6) / max));
  list.slice(0, max).forEach((p, i) => { if (i) w.addSpacer(6); listRow(w, view, p, W - 2 * P, rh, exams); });
  w.addSpacer();
}
function examHero(w, view, p, width, height) {
  const n = dayDiff(view.today, p.d), h = stack(w, { w: width, h: height, radius: 18, bg: T.goldSoft, pad: [0, 16, 0, 14] });
  const left = stack(h, { v: true, w: n < 2 ? 92 : 66, center: false });
  txt(left, n < 2 ? (n ? "Morgen" : "Heute") : n, F.heavy(n < 2 ? 24 : 44), T.gold, 0.6);
  if (n > 1) txt(left, "Tage", F.semi(13), T.gold);
  h.addSpacer(10);
  const m = stack(h, { v: true, center: false });
  txt(m, "Nächste Klausur", F.semi(11.5), T.gold);
  txt(m, subject(p).name, F.heavy(20), T.text, 0.6);
  txt(m, details(`${dayName(p.d)}, ${hm(p.s)}`, p.room), F.med(12), T.dim, 0.75);
  h.addSpacer(8);
  h.addSpacer();
  tile(h, p, 40);
}

// ----- Sperrbildschirm -----
function lockWidget(w, view, family) {
  const p = view.next, s = subject(p), when = view.day === view.today ? "" : DAYS[weekday(view.day)] + " ";
  if (family === "accessoryInline") return void w.addText(`${when}${hm(p.s)} ${s.short} ${p.room}`.trim());
  const line = (str, f) => { const x = w.addText(str); x.font = f; x.lineLimit = 1; x.minimumScaleFactor = 0.6; return x; };
  if (family === "accessoryCircular") {
    w.addAccessoryWidgetBackground = true;
    line(s.short, F.bold(12)).centerAlignText();
    line(hm(p.s), F.med(12)).centerAlignText();
    return;
  }
  const gone = view.open.filter(q => q.kind === "cancel"), after = active(view.open)[1];
  line(s.name, F.bold(16));
  line(`${when}${hm(p.s)} bis ${hm(p.e)}  ${p.room}`, F.med(13));
  line(gone.length ? `${subject(gone[0]).name} entfällt${gone.length > 1 ? ` +${gone.length - 1}` : ""}` : after ? `Dann ${subject(after).name}` : "Danach Schluss", F.med(13));
}

// Parameter wie "woche ozean" geht vor der Auswahl in der App
function chosen(family, param) {
  const words = String(param || "").toLowerCase().split(/[\s,]+/), saved = S.views[family] || {};
  const alias = { "ausfälle": "ausfall", "änderungen": "ausfall", klausuren: "klausur", heute: "tag" };
  const find = map => words.map(x => alias[x] || x).find(x => Object.keys(map).includes(x));
  return { view: find(VIEWS) || saved.view || DEFAULTS[family] || "tag", theme: find(THEMES) || saved.theme || "auto" };
}
function drawWidget(w, view, family, choice) {
  const lock = family.startsWith("accessory");
  setTheme(choice.theme);
  const message = !hasLogin() || !S.ready && !HTML ? "Öffne Gong in Scriptable, um es einzurichten"
    : S.blocked ? "Anmeldung abgelehnt. Öffne Gong und melde dich neu an"
    : !store.ok ? "WebUntis ist gerade nicht erreichbar"
    : !view.next ? "Kein Unterricht eingetragen" : "";
  if (message) {
    if (!lock) {
      ground(w);
      w.setPadding(16, 16, 16, 16);
      icon(w, "bell.fill", 26, T.gold);
      w.addSpacer(8);
    }
    const x = w.addText(message);
    x.font = F.semi(lock ? 12 : 14);
    if (!lock) x.textColor = T.text;
  } else if (lock) lockWidget(w, view, family);
  else ({ jetzt: viewNow, tag: viewDay, woche: viewWeek, countdown: viewCountdown, ausfall: (a, b, c) => viewList(a, b, c, false), klausur: (a, b, c) => viewList(a, b, c, true) })[choice.view](w, view, family);
}
function createWidget(view, family, choice) {
  const w = new ListWidget();
  drawWidget(w, view, family, choice);
  // Nächster Stundenwechsel, spätestens nach 15 bzw. 45 Minuten. iOS entscheidet am Ende selbst
  const busy = view.now.getDay() % 6 !== 0 && view.t >= 600 && view.t < 1700, limit = view.now.getTime() + (busy ? 15 : 45) * 60e3;
  const turn = view.day === view.today ? view.open.flatMap(p => [p.s, p.e]).map(t => toDate(view.today, t).getTime() + 5e3).filter(t => t > view.now.getTime()) : [];
  w.refreshAfterDate = new Date(Math.min(limit, ...turn));
  return w;
}
function previewHTML(view, family, choice, dark) {
  const [w, h] = sizes(family), b = new Box(true);
  HTML = { dark };
  try {
    drawWidget(b, view, family, choice);
    return { w, h, html: b.html(`width:${w}px;height:${h}px`, "widget") };
  } finally { HTML = null; }
}

const APP_HTML = "<!doctype html>\n<html lang=\"de\"><head><meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover\">\n<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none';style-src 'unsafe-inline';script-src 'unsafe-inline' 'unsafe-eval';img-src data:\">\n<title>Gong</title>\n<style>/*ICONS*/</style>\n<style>\n:root{color-scheme:light dark;--bg:#F3F4F0;--card:#FFFFFF;--text:#14161B;--dim:#666C78;--line:#E2E4DE;--soft:#E9EBE5;--accent:#FFC93C;--on:#2B1D00;--red:#C81E3A;--redsoft:#FFE3E6;--green:#0B7F48;--greensoft:#DDF4E6;--gold:#805300;--goldsoft:#FFEFC4;--violet:#6A35DB;--violetsoft:#EBE1FF;--sheet:#FFFFFF;--spring:cubic-bezier(.2,.9,.25,1.15)}\n@media(prefers-color-scheme:dark){:root{--bg:#0E1014;--card:#1A1D24;--text:#FFFFFF;--dim:#9BA2B0;--line:#2A2E38;--soft:#242832;--red:#FF7A82;--redsoft:#41212A;--green:#4ADE91;--greensoft:#17382A;--gold:#FFD15C;--goldsoft:#41341A;--violet:#C3A6FF;--violetsoft:#33275A;--sheet:#1D2028}}\n*{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent}\nhtml,body{height:100%;background:var(--bg);overflow:hidden}\nbody{font:500 16px/1.35 ui-rounded,\"SF Pro Rounded\",-apple-system,system-ui,\"Nunito Variable\",sans-serif;color:var(--text);-webkit-user-select:none;user-select:none}\nbutton,input{font:inherit;color:inherit;border:0;background:none;outline-offset:3px}\nbutton{cursor:pointer}input{-webkit-user-select:text;user-select:text}\n:focus-visible{outline:3px solid var(--accent)}\n.sf{display:inline-block;flex-shrink:0;-webkit-mask:center/contain no-repeat;mask:center/contain no-repeat;background:currentColor;width:20px;height:20px}\n#app{height:100%;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top)}\nmain{flex:1;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;padding:22px 20px 32px}\nh1{font-size:34px;line-height:1.1;font-weight:800;letter-spacing:-.4px;text-wrap:balance}\nh2{font-size:19px;font-weight:700;margin:28px 0 10px}\np{color:var(--dim);text-wrap:pretty}h1+p{margin-top:8px}\n.in{animation:in .42s var(--spring) both}@keyframes in{from{opacity:0;transform:translateY(14px)}}\n.cta{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:54px;border-radius:18px;background:var(--accent);color:var(--on);font-weight:700;font-size:17px;transition:transform .18s var(--spring)}\n.cta:active,.tap:active{transform:scale(.97)}.cta[disabled]{opacity:.45}\n.ghost{background:none;color:var(--text);min-height:48px}\n.foot{padding:10px 20px calc(14px + env(safe-area-inset-bottom))}\n.card{background:var(--card);border-radius:22px;padding:16px}.card+.card{margin-top:10px}\n.row{display:flex;align-items:center;gap:12px}.grow{flex:1;min-width:0}.cut{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.small{font-size:13.5px;color:var(--dim)}.b{font-weight:700}\n.tile{width:42px;height:42px;border-radius:13px;display:grid;place-items:center;color:#fff;flex-shrink:0}.tile .sf{width:22px;height:22px}\n.tag{font-size:12.5px;font-weight:700;padding:4px 9px;border-radius:10px;white-space:nowrap}\n.k-cancel{background:var(--redsoft);color:var(--red)}.k-exam{background:var(--goldsoft);color:var(--gold)}.k-event{background:var(--violetsoft);color:var(--violet)}.k-room,.k-subst,.k-shift,.k-add{background:var(--greensoft);color:var(--green)}\n.err{background:var(--redsoft);color:var(--red);border-radius:16px;padding:12px 14px;font-weight:600;font-size:15px;margin-top:12px}\n/* Willkommen */\n.hero{position:relative;height:min(46vh,380px);margin:-22px -20px 24px;overflow:hidden;-webkit-mask:linear-gradient(#000 72%,transparent);mask:linear-gradient(#000 72%,transparent)}\n.hero div{position:absolute;inset:-30px -40px auto;display:grid;grid-template-columns:repeat(5,1fr);gap:9px;transform:rotate(-9deg) scale(1.08)}\n.hero i{display:block;border-radius:15px;animation:drop .7s var(--spring) both}@keyframes drop{from{opacity:0;transform:translateY(-70px) scale(.8)}}\n.logo{width:68px;height:68px;border-radius:21px;background:var(--accent);color:var(--on);display:grid;place-items:center;margin-bottom:16px}.logo .sf{width:36px;height:36px;transform-origin:50% 12%}\n.ringing .sf{animation:ring 1.1s ease-in-out infinite}@keyframes ring{0%,100%{transform:rotate(0)}20%{transform:rotate(16deg)}45%{transform:rotate(-13deg)}70%{transform:rotate(7deg)}}\n/* Assistent */\n.steps{display:flex;align-items:center;gap:6px;padding:14px 20px 0}.steps button{width:40px;height:40px;margin-left:-10px;display:grid;place-items:center}\n.steps span{flex:1;height:6px;border-radius:3px;background:var(--soft);overflow:hidden}.steps span:after{content:\"\";display:block;height:100%;width:0;background:var(--accent);border-radius:3px;transition:width .5s var(--spring)}.steps span.on:after{width:100%}\n.field{display:flex;align-items:center;gap:10px;background:var(--card);border-radius:18px;padding:0 16px;margin-top:10px;border:2px solid transparent}.field:focus-within{border-color:var(--accent)}\n.field input{flex:1;min-width:0;height:54px;outline:none;font-size:17px;font-weight:600}.field input::placeholder{color:var(--dim);font-weight:500}.field .sf{color:var(--dim)}\n.list{display:flex;flex-direction:column;gap:8px;margin-top:14px}.item{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:var(--card);border-radius:18px;padding:12px 14px;transition:transform .18s var(--spring)}\n.load{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30px}\n/* Schalter */\n.sw{width:54px;height:32px;border-radius:16px;background:var(--line);position:relative;flex-shrink:0;transition:background .25s}.sw:after{content:\"\";position:absolute;width:26px;height:26px;border-radius:13px;background:#fff;top:3px;left:3px;transition:transform .28s var(--spring)}.sw[aria-checked=true]{background:#2FBF71}.sw[aria-checked=true]:after{transform:translateX(22px)}\n.step{width:40px;height:40px;border-radius:13px;background:var(--soft);display:grid;place-items:center}.step .sf{width:16px;height:16px}\n/* Segmente */\n.seg{display:flex;background:var(--soft);border-radius:15px;padding:4px;margin:16px 0}.seg button{flex:1;min-height:38px;border-radius:11px;font-weight:700;font-size:15px;color:var(--dim)}.seg button[aria-pressed=true]{background:var(--card);color:var(--text)}\n/* Plan */\n.days{display:flex;gap:6px;overflow-x:auto;margin:18px -20px 18px;padding:2px 20px;scrollbar-width:none;scroll-snap-type:x proximity}.days::-webkit-scrollbar,.car::-webkit-scrollbar,.sws::-webkit-scrollbar{display:none}\n.day{flex:0 0 52px;height:66px;border-radius:17px;background:var(--card);display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;scroll-snap-align:center;transition:transform .18s var(--spring)}.day small{font-size:12px;font-weight:600;color:var(--dim)}.day strong{font-size:19px;font-weight:800;line-height:1.2}\n.day[aria-pressed=true]{background:var(--text);color:var(--bg)}.day[aria-pressed=true] small{color:inherit;opacity:.7}.day:after{content:\"\";width:6px;height:6px;border-radius:3px;position:absolute;bottom:6px}.day.c:after{background:var(--red)}.day.x:after{background:#E8A400}.day.m:after{background:#2FBF71}\n.day.gap{margin-left:14px}\n.les{display:flex;gap:12px;margin-bottom:8px}.les time{width:44px;flex-shrink:0;padding-top:13px;font-weight:700;font-size:14.5px;font-variant-numeric:tabular-nums;text-align:right}.les time small{display:block;font-weight:500;font-size:12.5px;color:var(--dim)}\n.les .card{flex:1;min-width:0;padding:12px 14px;border-radius:19px}.les.past{opacity:.5}.les.run .card{color:#fff;background:linear-gradient(135deg,var(--a),var(--b))}.les.run.dk .card{color:#2B1D00}.les.run .small,.les.run .tag{color:inherit;opacity:.92}.les.run .tag{background:rgba(255,255,255,.24)}.les.run .tile{background:rgba(255,255,255,.22)!important;color:inherit}\n.les.off .name{text-decoration:line-through;text-decoration-thickness:2px;color:var(--dim)}.les.off .card{background:none;border:2px dashed var(--line);padding:10px 12px}\n.pbar{height:6px;border-radius:3px;background:rgba(255,255,255,.28);margin-top:12px;overflow:hidden}.pbar i{display:block;height:100%;border-radius:3px;background:currentColor}.gaprow{margin:0 0 8px 56px;font-size:13px;color:var(--dim);font-weight:600}\n.empty{text-align:center;padding:54px 20px}.empty .sf{width:46px;height:46px;color:var(--green);margin-bottom:12px}\n.ban{display:flex;gap:10px;align-items:center;background:var(--goldsoft);color:var(--gold);border-radius:17px;padding:12px 14px;font-weight:700;margin-bottom:14px}\n.ban.new{width:100%;background:var(--greensoft);color:var(--green)}.notes{margin-top:14px;padding-left:20px;color:var(--dim)}.notes li{padding:3px 0}\n/* Widget-Vorschau */\n.car{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -20px;padding:6px 20px 10px;scrollbar-width:none}.car figure{scroll-snap-align:center;flex-shrink:0}.car figcaption{text-align:center;font-weight:700;margin-top:10px;color:var(--dim)}.car figure[aria-current=true] figcaption{color:var(--text)}\n.shot{overflow:hidden;border-radius:26px;box-shadow:0 8px 22px rgba(10,14,25,.16)}\n.widget,.widget u{display:flex;min-width:0;text-decoration:none;box-sizing:border-box}.widget{transform-origin:0 0;overflow:hidden;border-radius:24px}.widget s{display:block;text-decoration:none;min-width:0;min-height:0}.widget .t{white-space:nowrap;flex-shrink:0;line-height:1.2;font-family:ui-rounded,\"SF Pro Rounded\",-apple-system,\"Nunito Variable\",sans-serif}.widget .fix{overflow:hidden}\n.sws{display:flex;gap:10px;overflow-x:auto;margin:0 -20px;padding:4px 20px;scrollbar-width:none}.swatch{flex:0 0 66px;text-align:center;font-size:12px;font-weight:600;color:var(--dim)}.swatch i{display:block;height:50px;border-radius:16px;margin-bottom:5px;border:3px solid var(--bg);outline:2px solid var(--line)}.swatch[aria-pressed=true]{color:var(--text)}.swatch[aria-pressed=true] i{outline:3px solid var(--accent)}\ncode{font:600 14px ui-monospace,Menlo,monospace;background:var(--soft);padding:3px 8px;border-radius:8px;-webkit-user-select:all;user-select:all}\nol{padding:0;list-style:none;counter-reset:n}ol li{counter-increment:n;display:flex;gap:12px;padding:9px 0}ol li:before{content:counter(n);flex:0 0 28px;height:28px;border-radius:10px;background:var(--accent);color:var(--on);display:grid;place-items:center;font-weight:800;font-size:14px}\n/* Tabs und Blatt */\nnav{display:flex;padding:8px 10px calc(8px + env(safe-area-inset-bottom));background:var(--card);border-top:1px solid var(--line)}nav button{flex:1;min-height:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:11.5px;font-weight:700;color:var(--dim)}nav button .sf{width:23px;height:23px}nav button[aria-current=page]{color:var(--text)}nav button[aria-current=page] .sf{background:var(--text)}\n.veil{position:fixed;inset:0;background:rgba(5,8,14,.5);display:flex;align-items:flex-end;animation:fade .2s both;z-index:9}@keyframes fade{from{opacity:0}}\n.sheet{width:100%;max-height:88%;overflow-y:auto;background:var(--sheet);border-radius:30px 30px 0 0;padding:22px 20px calc(22px + env(safe-area-inset-bottom));animation:up .4s var(--spring) both}@keyframes up{from{transform:translateY(60%)}}\n.sheet .field{background:var(--soft)}.cols{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:9px;margin-top:10px}.cols button{aspect-ratio:1;border-radius:14px;display:grid;place-items:center;background:var(--soft)}.cols button[aria-pressed=true]{outline:3px solid var(--text);outline-offset:2px}\n.toast{position:fixed;left:20px;right:20px;bottom:calc(92px + env(safe-area-inset-bottom));background:var(--text);color:var(--bg);border-radius:17px;padding:14px 16px;font-weight:700;text-align:center;animation:in .35s var(--spring) both;z-index:12}\n.danger{color:var(--red);font-weight:700}\n@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}\n</style></head><body><div id=\"app\"></div>\n<script>\n// Brücke zum Script: call() schickt eine Aktion, die Antwort kommt über Gong.reply\nconst queue=[],pending={};let waiter=null,ids=0;\nwindow.Gong={next(cb){queue.length?cb(queue.shift()):waiter=cb},reply(id,data){const f=pending[id];delete pending[id];f&&f(data)}};\nconst call=(t,data={})=>new Promise(r=>{const id=++ids;pending[id]=r;const m=JSON.stringify({...data,id,t});if(waiter){const w=waiter;waiter=null;w(m)}else queue.push(m)});\nconst $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],app=$(\"#app\");\nconst esc=s=>String(s??\"\").replace(/[&<>\"']/g,c=>\"&#\"+c.charCodeAt(0)+\";\");\nconst ico=n=>{const v=\"--sf-\"+n.replace(/\\./g,\"-\");return `<i class=\"sf\" aria-hidden=\"true\" style=\"-webkit-mask-image:var(${v});mask-image:var(${v})\"></i>`};\nconst grad=(a,b)=>`background:linear-gradient(135deg,${a},${b})`;\nconst isDark=()=>matchMedia(\"(prefers-color-scheme:dark)\").matches;\nlet A=null,tab=\"plan\",day=0,step=\"\",pick={school:null,user:\"\",family:\"medium\",view:\"tag\",theme:\"auto\"},timer=0;\nconst on=(sel,fn,ev=\"click\")=>$$(sel).forEach(e=>e.addEventListener(ev,x=>fn(e,x)));\nconst toast=t=>{$(\".toast\")?.remove();const e=document.createElement(\"div\");e.className=\"toast\";e.setAttribute(\"role\",\"status\");e.textContent=t;document.body.append(e);setTimeout(()=>e.remove(),2600)};\n/* ---------- Assistent ---------- */\nconst STEPS=[\"school\",\"login\",\"subjects\",\"push\",\"widget\",\"done\"];\nconst bar=(back)=>`<div class=\"steps\"><button id=\"back\" aria-label=\"Zurück\">${ico(\"chevron.left\")}</button>${STEPS.map(s=>`<span class=\"${STEPS.indexOf(s)<=STEPS.indexOf(step)?\"on\":\"\"}\"></span>`).join(\"\")}</div>`;\nfunction go(s){step=s;({welcome,school,login,subjects:wizSubjects,push:wizPush,widget:wizWidget,done})[s]();const m=$(\"main\");if(m)m.scrollTop=0}\nfunction wizard(body,foot,back){app.innerHTML=bar()+`<main class=\"in\">${body}</main><div class=\"foot\">${foot}</div>`;on(\"#back\",()=>go(back))}\nfunction welcome(){\nconst c=A.palette,order=[5,6,2,0,4,0,9,5,3,6,2,4,8,10,1,6,3,0,5,12,1,7,4,2,9];\napp.innerHTML=`<main><div class=\"hero\" aria-hidden=\"true\"><div>${order.map((n,i)=>`<i style=\"height:${[92,60,92,74,60][(i*3+(i/5|0))%5]}px;${grad(...c[n])};animation-delay:${i*32}ms\"></i>`).join(\"\")}</div></div>\n<div class=\"in\" style=\"animation-delay:.35s\"><div class=\"logo\">${ico(\"bell.fill\")}</div><h1>Gong</h1><p style=\"font-size:18px\">Dein Untis-Stundenplan auf dem Home-Bildschirm. Mit Ausfällen, Klausuren und Countdown bis Schluss.</p></div></main>\n<div class=\"foot\"><button class=\"cta\" id=\"start\">Einrichten</button><button class=\"cta ghost\" id=\"demo\">Erst mal mit Beispieldaten ansehen</button></div>`;\non(\"#start\",()=>go(\"school\"));\non(\"#demo\",async()=>{loading(\"Einen Moment\");A=await call(\"demo\");A=await call(\"finish\");tab=\"plan\";day=0;home()});\n}\nfunction loading(text,sub=\"\"){app.innerHTML=`<div class=\"load\"><div class=\"logo ringing\">${ico(\"bell.fill\")}</div><h1 style=\"font-size:26px\">${text}</h1><p>${sub}</p></div>`}\nfunction school(){\nwizard(`<h1>Auf welche Schule gehst du?</h1><p>Such nach Name oder Ort.</p>\n<label class=\"field\">${ico(\"magnifyingglass\")}<input id=\"q\" type=\"search\" placeholder=\"z. B. Goethe-Gymnasium\" autocomplete=\"off\" autocorrect=\"off\" aria-label=\"Schule suchen\"></label>\n<div id=\"res\" class=\"list\" aria-live=\"polite\"></div><button class=\"cta ghost\" id=\"url\" style=\"margin-top:8px\">${ico(\"link\")} Adresse stattdessen eingeben</button>`,\"\",\"welcome\");\n$(\".foot\").remove();\nconst show=list=>{$(\"#res\").innerHTML=list.map((s,i)=>`<button class=\"item tap in\" data-i=\"${i}\" style=\"animation-delay:${i*25}ms\"><span class=\"tile\" style=\"${grad(...A.palette[6])}\">${ico(\"building.2.fill\")}</span><span class=\"grow\"><span class=\"b\" style=\"display:block\">${esc(s.name)}</span><span class=\"small\">${esc(s.address)}</span></span>${ico(\"chevron.right\")}</button>`).join(\"\");on(\"#res .item\",e=>{pick.school=list[e.dataset.i];go(\"login\")})};\nconst note=t=>$(\"#res\").innerHTML=`<p style=\"padding:8px 4px\">${t}</p>`;\nlet last=0;\non(\"#q\",e=>{clearTimeout(timer);const q=e.value.trim();if(q.length<3)return note(q?\"Noch etwas genauer, mindestens 3 Buchstaben.\":\"\");\ntimer=setTimeout(async()=>{const n=++last;note(\"Suche …\");const r=await call(\"search\",{q});if(n!==last||step!==\"school\")return;\nr.error?note(esc(r.error)+\" Du kannst auch die Adresse eingeben.\"):r.many?note(\"Zu viele Treffer. Gib noch den Ort dazu ein.\"):r.list.length?show(r.list):note(\"Nichts gefunden. Versuch es nur mit dem Ort oder gib die Adresse ein.\")},450)},\"input\");\non(\"#url\",()=>sheet(`<h1 style=\"font-size:26px\">Adresse eingeben</h1><p>Öffne WebUntis im Browser und kopier die Adresse hierher.</p><label class=\"field\">${ico(\"link\")}<input id=\"u\" placeholder=\"schule.webuntis.com\" autocapitalize=\"off\" autocorrect=\"off\" inputmode=\"url\" aria-label=\"Adresse\"></label><div id=\"ue\"></div><button class=\"cta\" id=\"ok\" style=\"margin-top:16px\">Weiter</button>`,()=>{\non(\"#ok\",async()=>{const r=await call(\"url\",{q:$(\"#u\").value});if(r.error)return $(\"#ue\").innerHTML=`<div class=\"err\">${esc(r.error)}</div>`;pick.school=r;closeSheet();go(\"login\")})}));\n}\nfunction login(error){\nconst s=pick.school;\nwizard(`<h1>Melde dich an</h1><p>Mit den gleichen Daten wie bei WebUntis.</p>\n<div class=\"item\" style=\"margin-top:16px\"><span class=\"tile\" style=\"${grad(...A.palette[6])}\">${ico(\"building.2.fill\")}</span><span class=\"grow\"><span class=\"b\">${esc(s.name)}</span><br><span class=\"small\">${esc(s.server)}</span></span></div>\n<form id=\"f\"><label class=\"field\">${ico(\"person.crop.circle.fill\")}<input id=\"user\" placeholder=\"Benutzername\" autocapitalize=\"off\" autocorrect=\"off\" autocomplete=\"username\" value=\"${esc(pick.user)}\" aria-label=\"Benutzername\"></label>\n<label class=\"field\">${ico(\"lock.fill\")}<input id=\"pass\" type=\"password\" placeholder=\"Passwort\" autocomplete=\"current-password\" aria-label=\"Passwort\"><button type=\"button\" id=\"eye\" aria-label=\"Passwort anzeigen\">${ico(\"eye.fill\")}</button></label><button hidden></button></form>\n${typeof error===\"string\"?`<div class=\"err\" role=\"alert\">${esc(error)}</div>`:\"\"}\n<p class=\"small\" style=\"margin-top:16px\">Dein Passwort bleibt im Schlüsselbund dieses iPhones. Gong schickt es nur an ${esc(s.server)}.</p>`,`<button class=\"cta\" id=\"ok\">Anmelden</button>`,\"school\");\non(\"#eye\",e=>{const p=$(\"#pass\"),h=p.type===\"password\";p.type=h?\"text\":\"password\";e.innerHTML=ico(h?\"eye.slash.fill\":\"eye.fill\")});\nconst run=async()=>{const user=$(\"#user\").value.trim(),pass=$(\"#pass\").value;if(!user||!pass)return login(\"Gib Benutzername und Passwort ein.\");pick.user=user;\nloading(\"Hole deinen Stundenplan\",\"Das dauert beim ersten Mal ein paar Sekunden.\");const r=await call(\"login\",{school:s,user,pass});\nif(r.error)return login(r.error);A=r;if(A.ready){home();toast(\"Angemeldet\")}else go(\"subjects\")};\non(\"#ok\",run);on(\"#f\",(e,x)=>{x.preventDefault();run()},\"submit\");\n}\nconst subjectRow=s=>{const c=A.palette[s.color]||A.palette[0];return `<button class=\"item tap\" data-code=\"${esc(s.code)}\"><span class=\"tile\" style=\"${grad(c[0],c[1])};${c[2]?\"color:#2B1D00\":\"\"}\">${ico(s.icon)}</span><span class=\"grow\"><span class=\"b cut\" style=\"display:block\">${esc(s.name)}</span><span class=\"small\">${esc(s.code)}</span></span>${ico(\"chevron.right\")}</button>`};\nconst bindSubjects=after=>on(\"[data-code]\",e=>editSubject(A.subjects.find(s=>s.code===e.dataset.code),after));\nfunction wizSubjects(){\nwizard(`<h1>${A.subjects.length?\"Deine Fächer\":\"Noch keine Fächer\"}</h1><p>${A.subjects.length?\"Gong hat Namen, Farben und Symbole vorgeschlagen. Tippe auf ein Fach, um es zu ändern.\":\"In deinem Plan steht gerade nichts. Sobald Stunden eingetragen sind, tauchen sie hier auf.\"}</p><div class=\"list\">${A.subjects.map(subjectRow).join(\"\")}</div>`,`<button class=\"cta\" id=\"ok\">Passt so</button>`,\"login\");\nbindSubjects(()=>{const y=$(\"main\").scrollTop;wizSubjects();$(\"main\").scrollTop=y});on(\"#ok\",()=>go(\"push\"));\n}\nfunction editSubject(s,after){\nconst d={...s};\nconst draw=()=>{const c=A.palette[d.color];sheet(`<div class=\"row\"><span class=\"tile\" style=\"width:60px;height:60px;border-radius:19px;${grad(c[0],c[1])};${c[2]?\"color:#2B1D00\":\"\"}\">${ico(d.icon)}</span><div class=\"grow\"><h1 class=\"cut\" style=\"font-size:26px\">${esc(d.name)||\"Fach\"}</h1><p class=\"cut\">${esc(s.code)}${s.long!==s.code?\", \"+esc(s.long):\"\"}</p></div></div>\n<label class=\"field\"><input id=\"n\" value=\"${esc(d.name)}\" maxlength=\"24\" placeholder=\"Name\" aria-label=\"Name\"></label><label class=\"field\"><input id=\"k\" value=\"${esc(d.short)}\" maxlength=\"9\" placeholder=\"Kurz, für kleine Widgets\" aria-label=\"Kurzname\"></label>\n<div class=\"cols\">${A.palette.map((p,i)=>`<button data-c=\"${i}\" aria-label=\"Farbe ${i+1}\" aria-pressed=\"${i===d.color}\" style=\"${grad(p[0],p[1])}\"></button>`).join(\"\")}</div>\n<div class=\"cols\" style=\"margin-top:18px\">${A.icons.map(n=>`<button data-i=\"${n}\" aria-label=\"Symbol ${n}\" aria-pressed=\"${n===d.icon}\">${ico(n)}</button>`).join(\"\")}</div>\n<button class=\"cta\" id=\"save\" style=\"margin-top:20px\">Speichern</button>${s.own?`<button class=\"cta ghost\" id=\"reset\">Vorschlag wiederherstellen</button>`:\"\"}`,()=>{\nconst keep=()=>{d.name=$(\"#n\").value;d.short=$(\"#k\").value};\non(\"[data-c]\",e=>{keep();d.color=+e.dataset.c;const y=$(\".sheet\").scrollTop;draw();$(\".sheet\").scrollTop=y});on(\"[data-i]\",e=>{keep();d.icon=e.dataset.i;const y=$(\".sheet\").scrollTop;draw();$(\".sheet\").scrollTop=y});\nconst save=async name=>{A=await call(\"saveSubject\",{code:s.code,name,short:d.short.trim(),color:d.color,icon:d.icon});closeSheet();after()};\non(\"#save\",()=>{keep();save(d.name.trim()||s.name)});on(\"#reset\",()=>save(\"\"))},!!$(\".sheet\"))};\ndraw();\n}\nconst toggle=(id,title,sub,val)=>`<div class=\"card row\"><div class=\"grow\"><div class=\"b\">${title}</div><div class=\"small\">${sub}</div></div><button class=\"sw\" role=\"switch\" aria-checked=\"${val}\" aria-label=\"${title}\" data-k=\"${id}\"></button></div>`;\nconst pushHTML=()=>`${toggle(\"changes\",\"Ausfälle und Änderungen\",\"Sobald dein Widget etwas Neues entdeckt\",A.push.changes)}${toggle(\"evening\",\"Erinnerung am Vorabend\",\"Nur wenn am nächsten Schultag etwas anders ist\",A.push.evening)}\n${A.push.evening?`<div class=\"card row\"><div class=\"grow b\">Uhrzeit</div><button class=\"step\" data-h=\"-1\" aria-label=\"Früher\">${ico(\"minus\")}</button><div class=\"b\" style=\"width:58px;text-align:center\">${A.push.hour}:00</div><button class=\"step\" data-h=\"1\" aria-label=\"Später\">${ico(\"plus\")}</button></div>`:\"\"}`;\nfunction bindPush(after){on(\"[data-k]\",async e=>{A=await call(\"savePush\",{...A.push,[e.dataset.k]:e.getAttribute(\"aria-checked\")!==\"true\"});after()});on(\"[data-h]\",async e=>{A=await call(\"savePush\",{...A.push,hour:A.push.hour+ +e.dataset.h});after()})}\nfunction wizPush(){\nwizard(`<h1>Weißt du Bescheid, bevor du losfährst?</h1><p>Gong meldet sich nur, wenn sich wirklich etwas ändert.</p>\n<div class=\"card row\" style=\"margin:18px 0\"><span class=\"tile\" style=\"background:var(--accent);color:var(--on)\">${ico(\"bell.fill\")}</span><div class=\"grow\"><div class=\"b\">Morgen: 1 Änderung</div><div class=\"small\">08:00 Mathe entfällt</div></div></div>${pushHTML()}`,`<button class=\"cta\" id=\"ok\">${A.push.changes||A.push.evening?\"Mitteilungen erlauben\":\"Weiter ohne Mitteilungen\"}</button>`,\"subjects\");\nbindPush(wizPush);on(\"#ok\",async()=>{if(A.push.changes||A.push.evening)await call(\"testPush\");go(\"widget\")});\n}\n/* ---------- Widget-Galerie ---------- */\nconst SIZES={small:\"Klein\",medium:\"Mittel\",large:\"Groß\"};\nconst galleryHTML=use=>`<div class=\"seg\" role=\"group\" aria-label=\"Größe\">${Object.entries(SIZES).map(([k,v])=>`<button data-f=\"${k}\" aria-pressed=\"${k===pick.family}\">${v}</button>`).join(\"\")}</div><div class=\"car\" id=\"car\"></div>${use?`<button class=\"cta\" id=\"use\" style=\"margin-top:10px\"></button>`:\"\"}\n<h2 style=\"margin-top:${use?24:14}px\">Design</h2><div class=\"sws\">${Object.entries(A.names.themes).map(([k,[n,a,b]])=>`<button class=\"swatch\" data-t=\"${k}\" aria-pressed=\"${k===pick.theme}\"><i style=\"${k===\"auto\"?`background:linear-gradient(115deg,${a} 50%,${b} 50%)`:grad(a,b)}\"></i>${n}</button>`).join(\"\")}</div>`;\nfunction fit(root){$$(\".t\",root).forEach(t=>{const f=t.closest(\".fix,.widget\"),lim=()=>{const r=f.getBoundingClientRect(),z=r.width/f.offsetWidth||1;return t.getBoundingClientRect().right>r.right-parseFloat(getComputedStyle(f).paddingRight)*z+.5||f.scrollWidth>f.clientWidth+.5};const s0=parseFloat(t.style.fontSize),min=s0*t.dataset.m;let s=s0;while(s>min&&lim())t.style.fontSize=(s=Math.max(min,s*.96))+\"px\"})}\nasync function drawCar(keep){\nconst list=await call(\"gallery\",{family:pick.family,theme:pick.theme,dark:isDark()}),car=$(\"#car\");if(!car)return;\nconst room=Math.min(innerWidth-56,420),z=pick.family===\"small\"?1.12:Math.min(1.08,room/list[0].w),x=car.scrollLeft;\ncar.innerHTML=list.map(p=>`<figure data-v=\"${p.view}\" aria-current=\"${p.view===pick.view}\"><div class=\"shot\" style=\"width:${p.w*z}px;height:${p.h*z}px;border-radius:${24*z}px\"><div style=\"transform:scale(${z});transform-origin:0 0;width:${p.w}px\">${p.html}</div></div><figcaption>${A.names.views[p.view]}</figcaption></figure>`).join(\"\");\nfit(car);\nconst cur=$(`[data-v=${pick.view}]`,car);if(keep)car.scrollLeft=x;else if(cur)car.scrollLeft=cur.offsetLeft-(car.clientWidth-cur.offsetWidth)/2;\nlet w=0;car.onscroll=()=>{cancelAnimationFrame(w);w=requestAnimationFrame(()=>{const m=car.scrollLeft+car.clientWidth/2;let b=null,d=1e9;$$(\"figure\",car).forEach(f=>{const k=Math.abs(f.offsetLeft+f.offsetWidth/2-m);if(k<d){d=k;b=f}});\nconst end=car.scrollLeft+car.clientWidth>=car.scrollWidth-4,start=car.scrollLeft<=4,all=$$(\"figure\",car);if(end)b=all[all.length-1];else if(start)b=all[0];select(b)})};\n$$(\"figure\",car).forEach(f=>f.onclick=()=>{f.scrollIntoView({behavior:\"smooth\",inline:\"center\",block:\"nearest\"});select(f)});\nfunction select(f){if(!f||f.dataset.v===pick.view)return;pick.view=f.dataset.v;$$(\"figure\",car).forEach(g=>g.setAttribute(\"aria-current\",g===f));refreshPick()}\nrefreshPick();\n}\nfunction refreshPick(){const s=A.views[pick.family],same=s.view===pick.view&&s.theme===pick.theme,b=$(\"#use\");if(b){b.textContent=same?`Aktiv für ${SIZES[pick.family]}`:`${A.names.views[pick.view]} für ${SIZES[pick.family]} verwenden`;b.disabled=same}else if(!same){clearTimeout(timer);const{family,view,theme}=pick;s.view=view;s.theme=theme;timer=setTimeout(async()=>{A=await call(\"saveView\",{family,view,theme})},250)}const c=$(\"#param\");if(c)c.textContent=pick.view+(pick.theme===\"auto\"?\"\":\" \"+pick.theme)}\nfunction bindGallery(){\non(\"[data-f]\",async e=>{if(!$(\"#use\")&&timer){clearTimeout(timer);A=await call(\"saveView\",{family:pick.family,view:pick.view,theme:pick.theme})}pick.family=e.dataset.f;Object.assign(pick,A.views[pick.family]);$$(\"[data-f]\").forEach(b=>b.setAttribute(\"aria-pressed\",b===e));$$(\"[data-t]\").forEach(b=>b.setAttribute(\"aria-pressed\",b.dataset.t===pick.theme));drawCar()});\non(\"[data-t]\",e=>{pick.theme=e.dataset.t;$$(\"[data-t]\").forEach(b=>b.setAttribute(\"aria-pressed\",b===e));drawCar(true)});\non(\"#use\",async()=>{A=await call(\"saveView\",{family:pick.family,view:pick.view,theme:pick.theme});refreshPick();toast(`Gespeichert für ${SIZES[pick.family]}`)});\ndrawCar();\n}\nconst HOWTO=`<ol><li><span>Halte deinen Home-Bildschirm gedrückt, tippe oben auf „Bearbeiten“ und dann auf „Widget hinzufügen“.</span></li><li><span>Such nach Scriptable und wähle eine Größe.</span></li><li><span>Halte das neue Widget gedrückt, tippe auf „Widget bearbeiten“ und wähle bei Script „Gong“.</span></li></ol>`;\nfunction wizWidget(){\nObject.assign(pick,A.views[pick.family]);\nwizard(`<h1>Such dir deinen Look aus</h1><p>Wisch durch die Ansichten. Jede Größe kann anders aussehen.</p>${galleryHTML()}`,`<button class=\"cta\" id=\"ok\">Weiter</button>`,\"push\");\nbindGallery();on(\"#ok\",async()=>{A=await call(\"saveView\",{family:pick.family,view:pick.view,theme:pick.theme});go(\"done\")});\n}\nfunction done(){wizard(`<div class=\"logo ringing\" style=\"margin-top:12px\">${ico(\"bell.fill\")}</div><h1>Fast geschafft</h1><p>Jetzt noch das Widget auf den Home-Bildschirm legen:</p><div class=\"card\" style=\"margin-top:16px\">${HOWTO}</div>`,`<button class=\"cta\" id=\"ok\">Zu meinem Stundenplan</button>`,\"widget\");on(\"#ok\",async()=>{A=await call(\"finish\");tab=\"plan\";home()})}\n/* ---------- App ---------- */\nconst TABS={plan:[\"Plan\",\"calendar\"],widgets:[\"Widgets\",\"square.grid.2x2.fill\"],subjects:[\"Fächer\",\"book.fill\"],more:[\"Mehr\",\"gearshape.fill\"]};\nfunction home(){\nstep=\"\";clearTimeout(timer);\napp.innerHTML=`<main></main><nav aria-label=\"Bereiche\">${Object.entries(TABS).map(([k,[n,i]])=>`<button data-tab=\"${k}\" ${k===tab?'aria-current=\"page\"':\"\"}>${ico(i)}${n}</button>`).join(\"\")}</nav>`;\non(\"[data-tab]\",e=>{tab=e.dataset.tab;$(\".toast\")?.remove();home()});\n({plan,widgets,subjects,more})[tab]();\n}\nconst kindOf=d=>d.list.some(p=>p.kind===\"cancel\")?\"c\":d.list.some(p=>p.kind===\"exam\")?\"x\":d.list.some(p=>p.tag)?\"m\":\"\";\nfunction plan(){\nif(!A.days.some(d=>d.d===day))day=A.day;\nconst d=A.days.find(x=>x.d===day)||A.days[0],m=$(\"main\"),min=t=>+t.slice(0,2)*60+ +t.slice(3);\nif(!d){m.innerHTML=`<div class=\"empty\">${ico(\"calendar\")}<h1 style=\"font-size:26px\">Noch kein Plan</h1><p>Sobald deine Schule Stunden einträgt, stehen sie hier.</p></div>`;return}\nlet prev=0;const held=d.list.filter(p=>p.kind!==\"cancel\"),span=held.length?`${held[0].s} bis ${held.map(p=>p.e).sort().pop()}`:\"\";const rows=d.list.map((p,i)=>{const off=p.kind===\"cancel\",gap=prev&&!off?min(p.s)-prev:0;if(!off)prev=Math.max(prev,min(p.e));\nreturn (gap>=40?`<div class=\"gaprow\">${gap>=60?Math.floor(gap/60)+\" Std. \":\"\"}${gap%60?gap%60+\" Min. \":\"\"}frei</div>`:\"\")+`<div class=\"les in ${p.past?\"past\":\"\"} ${off?\"off\":\"\"} ${p.run>=0?\"run\":\"\"} ${p.dark?\"dk\":\"\"}\" style=\"--a:${p.c1};--b:${p.c2};animation-delay:${i*35}ms\"><time>${p.s}<small>${p.e}</small></time><div class=\"card\"><div class=\"row\"><span class=\"tile\" style=\"${off?\"background:var(--redsoft);color:var(--red)\":grad(p.c1,p.c2)+(p.dark?\";color:#2B1D00\":\"\")}\">${ico(off?\"xmark\":p.icon)}</span><div class=\"grow\"><div class=\"b cut name\" style=\"font-size:17px\">${esc(p.name)}</div><div class=\"small cut\">${esc([p.room,p.teacher].filter(Boolean).join(\" · \"))}</div></div>${p.tag?`<span class=\"tag k-${p.kind}\">${p.tag}</span>`:\"\"}</div>${p.text?`<div class=\"small\" style=\"margin-top:8px\">${esc(p.text)}</div>`:\"\"}${p.run>=0?`<div class=\"pbar\"><i style=\"width:${p.run*100}%\"></i></div><div class=\"small\" style=\"margin-top:6px\">noch ${p.left} Min.</div>`:\"\"}</div></div>`}).join(\"\");\nm.innerHTML=`<div class=\"row\"><div class=\"grow\"><h1>${esc(d.title)}</h1><p>${esc(d.d===A.today&&A.facts?A.facts:[span,d.full.split(\" · \")[d.title===d.full.split(\" · \")[0]?1:0]].filter(Boolean).join(\" · \"))}</p></div><button class=\"step\" id=\"re\" aria-label=\"Aktualisieren\" style=\"width:46px;height:46px;background:var(--card)\">${ico(\"arrow.clockwise\")}</button></div>\n<div class=\"days\">${A.days.map((x,i)=>`<button class=\"day tap ${kindOf(x)} ${i&&x.label===\"Mo\"?\"gap\":\"\"}\" data-d=\"${x.d}\" aria-pressed=\"${x.d===d.d}\" aria-label=\"${esc(x.full)}\"><small>${x.label}</small><strong>${x.n}</strong></button>`).join(\"\")}</div>\n${A.update?`<button class=\"ban new tap\" id=\"upd\">${ico(\"sparkles\")}<span class=\"grow\" style=\"text-align:left\">Gong ${esc(A.update.version)} ist da</span><span class=\"b\" style=\"text-decoration:underline\">Ansehen</span></button>`:\"\"}\n${A.demo?`<div class=\"ban\">${ico(\"sparkles\")}<span class=\"grow\">Das sind Beispieldaten.</span><button class=\"b\" id=\"real\" style=\"text-decoration:underline\">Anmelden</button></div>`:\"\"}${A.exam?`<div class=\"ban\">${ico(\"pencil.and.list.clipboard\")}<span>${esc(A.exam)}</span></div>`:\"\"}\n${rows||`<div class=\"empty in\">${ico(d.holiday?\"airplane\":\"checkmark.circle.fill\")}<h1 style=\"font-size:26px\">${esc(d.holiday||\"Kein Unterricht\")}</h1><p>${d.holiday?\"Genieß die freie Zeit.\":\"Für diesen Tag steht nichts im Plan.\"}</p></div>`}\n<p class=\"small\" style=\"text-align:center;margin-top:18px\">${A.stand?\"Stand \"+esc(A.stand):\"Noch nicht geladen\"}</p>`;\nconst cur=$(\".day[aria-pressed=true]\"),strip=$(\".days\");if(cur)strip.scrollLeft=cur.offsetLeft-strip.clientWidth/2+26;\non(\"[data-d]\",e=>{const x=strip.scrollLeft;day=+e.dataset.d;plan();const t=$(\".days\"),c=$(\".day[aria-pressed=true]\");t.scrollLeft=Math.max(Math.min(x,c.offsetLeft-20),c.offsetLeft+72-t.clientWidth)});\non(\"#real\",()=>go(\"school\"));on(\"#upd\",updateSheet);\non(\"#re\",async e=>{e.firstChild.style.animation=\"spin 1s linear infinite\";const r=await call(\"refresh\");A=r;if(tab===\"plan\"&&!step)plan();toast(r.error||\"Aktualisiert\")});\n}\nfunction widgets(){\nObject.assign(pick,A.views[pick.family]);\n$(\"main\").innerHTML=`<h1>Widgets</h1>${galleryHTML(true)}\n<h2>Hinzufügen</h2><div class=\"card\">${HOWTO}</div><h2>Mehrere Ansichten gleichzeitig</h2><div class=\"card\"><p>Schreib bei „Widget bearbeiten“ ins Feld Parameter, was genau dieses Widget zeigen soll. Für deine Auswahl:</p><p style=\"margin-top:10px\"><code id=\"param\"></code></p></div>`;\nbindGallery();\n}\nfunction subjects(){\n$(\"main\").innerHTML=`<h1>Fächer</h1><p>Tippe auf ein Fach für Name, Farbe und Symbol.</p><div class=\"list\">${A.subjects.map(subjectRow).join(\"\")}</div>${A.teachers.length?`<h2>Lehrkräfte</h2><p>Gib den Kürzeln Namen, dann stehen sie auch in den Widgets.</p><div class=\"list\">${A.teachers.map(t=>`<label class=\"field\" style=\"margin:0\"><span class=\"b\" style=\"width:52px\">${esc(t.code)}</span><input data-p=\"${esc(t.code)}\" value=\"${esc(t.name)}\" placeholder=\"Name\" maxlength=\"24\" aria-label=\"Name für ${esc(t.code)}\"></label>`).join(\"\")}</div>`:\"\"}`;\nconst again=()=>{const y=$(\"main\").scrollTop;subjects();$(\"main\").scrollTop=y};bindSubjects(again);\non(\"[data-p]\",async e=>{A=await call(\"saveTeacher\",{code:e.dataset.p,name:e.value.trim()})},\"change\");\n}\nfunction more(){\n$(\"main\").innerHTML=`<h1>Mehr</h1><h2>Konto</h2><div class=\"card row\"><span class=\"tile\" style=\"${grad(...A.palette[6])}\">${ico(\"building.2.fill\")}</span><div class=\"grow\"><div class=\"b cut\">${A.demo?\"Beispieldaten\":esc(A.school?.name)}</div><div class=\"small cut\">${A.demo?\"Kein Konto verbunden\":esc(A.user)}</div></div><button class=\"b\" id=\"re\" style=\"padding:10px\">${A.demo?\"Anmelden\":\"Ändern\"}</button></div>\n<h2>Mitteilungen</h2><div id=\"ph\">${pushHTML()}</div><button class=\"cta ghost\" id=\"test\">${ico(\"bell.fill\")} Test-Mitteilung schicken</button>\n<h2>Pünktlich am Morgen</h2><div class=\"card\"><p>iOS entscheidet selbst, wann Widgets neu laden. Mit einer Automation prüft Gong den Plan zu einer festen Zeit:</p><ol style=\"margin-top:8px\"><li><span>Öffne die App Kurzbefehle und tippe auf „Automation“.</span></li><li><span>Wähle „Tageszeit“, zum Beispiel 6:30, und „Sofort ausführen“.</span></li><li><span>Füge „Run Script“ von Scriptable hinzu, wähle Gong und trage als Parameter <code>check</code> ein.</span></li></ol></div>\n<h2>Updates</h2><div class=\"card row\"><span class=\"tile\" style=\"background:var(--accent);color:var(--on)\">${ico(\"bell.fill\")}</span><div class=\"grow\"><div class=\"b\">Gong ${esc(A.version)}</div><div class=\"small\">${A.update?`Version ${esc(A.update.version)} ist verfügbar`:\"Du hast die neueste Version\"}</div></div>${A.update?`<button class=\"b\" id=\"upd\" style=\"padding:10px\">Ansehen</button>`:`<button class=\"step\" id=\"look\" aria-label=\"Nach Updates suchen\" style=\"background:var(--soft)\">${ico(\"arrow.clockwise\")}</button>`}</div>\n${toggle(\"updates\",\"Automatisch nachsehen\",\"Fragt höchstens zweimal am Tag bei GitHub nach\",A.updates).replace('data-k=\"updates\"','data-u=\"1\"')}\n<h2>Datenschutz</h2><div class=\"card\"><p>Gong hat keinen Server. Dein Login liegt im Schlüsselbund, dein Plan nur auf diesem iPhone. Dein Plan und dein Login gehen ausschließlich an WebUntis. Für Updates fragt Gong bei GitHub nach der neuesten Versionsnummer, ohne Daten von dir mitzuschicken.</p></div>\n<div class=\"list\"><button class=\"item tap\" id=\"bug\">${ico(\"questionmark.circle.fill\")}<span class=\"grow b\">Problem melden</span>${ico(\"chevron.right\")}</button><button class=\"item tap\" id=\"gh\">${ico(\"star.fill\")}<span class=\"grow b\">Gong auf GitHub</span>${ico(\"chevron.right\")}</button></div>\n<button class=\"cta ghost danger\" id=\"out\" style=\"margin-top:18px\">${ico(\"trash.fill\")} ${A.demo?\"Beispieldaten löschen\":\"Abmelden und alles löschen\"}</button><p class=\"small\" style=\"text-align:center;margin-top:10px\">Gong ${esc(A.version)}. Inoffiziell, nicht mit der Untis GmbH verbunden.</p>`;\nconst again=()=>{const y=$(\"main\").scrollTop;more();$(\"main\").scrollTop=y};bindPush(again);\non(\"#upd\",updateSheet);on(\"#bug\",()=>call(\"open\",{what:\"issue\"}));on(\"#gh\",()=>call(\"open\",{what:\"home\"}));\non(\"[data-u]\",async e=>{A=await call(\"saveUpdates\",{on:e.getAttribute(\"aria-checked\")!==\"true\"});again()});\non(\"#look\",async e=>{e.firstChild.style.animation=\"spin 1s linear infinite\";const r=await call(\"checkUpdate\",{force:true});A=r;if(tab===\"more\"&&!step)again();toast(r.error||(A.update?`Gong ${A.update.version} ist verfügbar`:\"Du hast die neueste Version\"))});\non(\"#test\",async()=>{await call(\"testPush\");toast(\"Mitteilung ist unterwegs\")});\non(\"#re\",()=>{if(A.demo||!A.school)return go(\"school\");pick.school=A.school;pick.user=A.user;go(\"login\")});\non(\"#out\",()=>sheet(`<h1 style=\"font-size:26px\">Wirklich alles löschen?</h1><p>Login, Fächer, Designs und der gespeicherte Plan werden von diesem iPhone entfernt.</p><button class=\"cta\" id=\"yes\" style=\"margin-top:18px;background:var(--red);color:var(--bg)\">Alles löschen</button><button class=\"cta ghost\" id=\"no\">Abbrechen</button>`,()=>{on(\"#no\",closeSheet);on(\"#yes\",async()=>{A=await call(\"logout\");closeSheet();go(\"welcome\")})}));\n}\nfunction updateSheet(){\nconst u=A.update;if(!u)return;\nsheet(`<div class=\"logo\">${ico(\"sparkles\")}</div><h1 style=\"font-size:26px\">Gong ${esc(u.version)}</h1><p>Du hast ${esc(A.version)}. Deine Einstellungen und dein Login bleiben erhalten.</p>\n${u.notes.length?`<ul class=\"notes\">${u.notes.map(n=>`<li>${esc(n)}</li>`).join(\"\")}</ul>`:\"\"}<div id=\"ue\"></div>\n<button class=\"cta\" id=\"go\" style=\"margin-top:18px\">Jetzt installieren</button><button class=\"cta ghost\" id=\"log\">Alle Änderungen ansehen</button>`,()=>{\non(\"#log\",()=>call(\"open\",{what:\"changes\"}));\non(\"#go\",async e=>{e.disabled=true;e.textContent=\"Lädt …\";const r=await call(\"install\");\nif(r.error){e.disabled=false;e.textContent=\"Noch mal versuchen\";return $(\"#ue\").innerHTML=`<div class=\"err\">${esc(r.error)}</div>`}\nsheet(`<div class=\"logo ringing\">${ico(\"checkmark\")}</div><h1 style=\"font-size:26px\">Installiert</h1><p>Schließ Gong und öffne es neu, dann läuft Version ${esc(r.installed)}. Deine Widgets nehmen sie beim nächsten Laden von selbst.</p><button class=\"cta\" id=\"ok\" style=\"margin-top:18px\">OK</button>`,()=>on(\"#ok\",closeSheet),true)})});\n}\nfunction sheet(html,bind,still){$(\".veil\")?.remove();const v=document.createElement(\"div\");v.className=\"veil\";v.innerHTML=`<div class=\"sheet\" role=\"dialog\" aria-modal=\"true\" ${still?'style=\"animation:none\"':\"\"}>${html}</div>`;if(still)v.style.animation=\"none\";v.onclick=e=>e.target===v&&closeSheet();document.body.append(v);bind()}\nconst closeSheet=()=>$(\".veil\")?.remove();\ndocument.head.insertAdjacentHTML(\"beforeend\",\"<style>@keyframes spin{to{transform:rotate(360deg)}}</style>\");\nmatchMedia(\"(prefers-color-scheme:dark)\").addEventListener(\"change\",()=>$(\"#car\")&&drawCar(true));\n// Der Anfangszustand wird vom Script eingesetzt, damit die Seite beim Einblenden nicht warten muss\nconst START=/*START*/null;\naddEventListener(\"pointerdown\",()=>{const m=JSON.stringify({t:\"touched\"});if(waiter){const w=waiter;waiter=null;w(m)}else queue.push(m)},{once:true});\n(async()=>{A=START||await call(\"state\");\nif(!A.ready)return go(\"welcome\");\nhome();\nif(A.blocked){pick.school=A.school;pick.user=A.user;step=\"login\";return login(\"WebUntis hat die Anmeldung abgelehnt. Hast du dein Passwort geändert?\")}\nawait new Promise(r=>setTimeout(r,1500));\nconst r=await call(\"refresh\");if(!r.error){A=r;if(tab===\"plan\"&&!step&&!$(\".veil\"))plan()}else toast(r.error);\nconst u=await call(\"checkUpdate\",{force:false});if(u.update&&!A.update){A=u;if(!step&&!$(\".veil\"))home()}})();\n<\/script></body></html>\n";

// ---------- App ----------
// Die Oberfläche ist eine lokale HTML-Seite (src/app.html). Sie lädt nichts aus dem Netz nach.
const UI_SYMBOLS = ["xmark", "checkmark", "checkmark.circle.fill", "party.popper.fill", "pencil.and.list.clipboard", "bell.fill", "sun.max.fill", "airplane",
  "calendar", "square.grid.2x2.fill", "gearshape.fill", "arrow.clockwise", "chevron.right", "chevron.left", "magnifyingglass", "lock.fill", "eye.fill", "eye.slash.fill",
  "building.2.fill", "link", "sparkles", "person.crop.circle.fill", "trash.fill", "plus", "minus", "questionmark.circle.fill", "house.fill"];
function iconCSS() {
  const out = [];
  for (const name of [...new Set([...ICONS, ...UI_SYMBOLS])]) {
    const s = SFSymbol.named(name) || SFSymbol.named("book.fill");
    s.applyFont(Font.semiboldSystemFont(60));
    out.push(`--${iconVar(name)}:url(data:image/png;base64,${Data.fromPNG(s.image).toBase64String()})`);
  }
  return `:root{${out.join(";")}}`;
}

function appState() {
  const view = buildView(new Date()), { today, t } = view, mon = monday(nextSchoolDay(today) || today);
  const lesson = (d, p) => {
    const s = subject(p), c = PALETTE[s.color] || PALETTE[0];
    return { s: hm(p.s), e: hm(p.e), name: s.name, icon: s.icon, c1: c[0], c2: c[1], dark: !!c[2], room: p.room, teacher: teacher(p), text: p.kind === "event" ? "" : p.text,
      kind: p.kind, tag: TAGS[p.kind] || "", past: d < today || (d === today && p.e <= t), run: runs(view, d, p) ? (mins(t) - mins(p.s)) / (mins(p.e) - mins(p.s)) : -1, left: mins(p.e) - mins(t) };
  };
  const days = [];
  for (let d = monday(today); days.length < 15 && d <= addDays(mon, 11); d = addDays(d, 1)) {
    if (weekday(d) % 6 === 0 && !planDay(d).length) continue;
    const h = holidayOn(d);
    days.push({ d, label: DAYS[weekday(d)], n: d % 100, title: dayLabel(d, today), full: `${dayName(d)} · KW ${isoWeek(d)}`, holiday: h ? h.name : "", list: planDay(d).map(p => lesson(d, p)) });
  }
  const codes = [...new Set(Object.values(store.weeks).flatMap(w => w.p.map(p => p.subj)))].filter(Boolean).sort();
  const people = [...new Set(Object.values(store.weeks).flatMap(w => w.p.flatMap(p => p.teacher.split(", "))))].filter(x => x && !/^-+$/.test(x)).sort();
  const facts = store.ok && view.next ? countdownLine(view) : "";
  return {
    version: VERSION, ready: S.ready, demo: S.demo, blocked: S.blocked, loggedIn: hasLogin(), school: S.school, user: S.demo ? "Demo" : Keychain.contains(KEY_USER) ? Keychain.get(KEY_USER) : "",
    today, day: view.day || today, facts, stand: store.ok ? stand(view) : "", days, exam: view.exam ? `Klausur ${subject(view.exam).name} ${inDays(dayDiff(today, view.exam.d))}` : "",
    subjects: codes.map(code => ({ code, long: store.names[code] || code, own: !!S.subjects[code], ...subject({ subj: code }) })),
    teachers: people.map(code => ({ code, name: S.teachers[code] || "" })), push: S.push,
    views: Object.fromEntries(["small", "medium", "large"].map(f => [f, chosen(f, "")])),
    names: { views: VIEWS, themes: THEMES }, palette: PALETTE, icons: ICONS,
    update: store.latest && newer(store.latest.version, VERSION) ? store.latest : null, updates: S.updates !== false,
  };
}
// ---------- Updates ----------
// Fragt höchstens zweimal am Tag bei GitHub, ob es eine neue Version gibt. Installiert wird nur auf Knopfdruck
const RAW = `https://raw.githubusercontent.com/${REPO}/main/`;
function newer(a, b) {
  const x = String(a).split(".").map(Number), y = String(b).split(".").map(Number);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
}
async function checkUpdate(force) {
  if (!force && (S.updates === false || Date.now() - (store.latestAt || 0) < 12 * 36e5)) return;
  const r = new Request(RAW + "version.json");
  r.timeoutInterval = 10;
  const j = await r.loadJSON();
  if (j && /^\d+\.\d+\.\d+$/.test(j.version)) store.latest = { version: j.version, notes: (Array.isArray(j.notes) ? j.notes : []).slice(0, 6).map(n => String(n).slice(0, 120)) };
  store.latestAt = Date.now();
  saveCache();
}
async function installUpdate() {
  const r = new Request(RAW + "Gong.js");
  r.timeoutInterval = 30;
  const code = await r.loadString(), m = code.match(/^const VERSION = "(\d+\.\d+\.\d+)";$/m);
  if (!code.startsWith("// Variables used by Scriptable.") || !m || !code.includes("Script.complete()")) throw new Error("Das Update kam nicht vollständig an. Versuch es später noch mal.");
  if (!newer(m[1], VERSION)) throw new Error("Du hast schon die neueste Version.");
  const path = module.filename, files = path.includes("/Mobile Documents/") ? FileManager.iCloud() : FileManager.local();
  files.writeString(path, code);
  return m[1];
}

function countdownLine(view) {
  const { today, t } = view, list = active(planDay(today));
  if (!list.length || t >= Math.max(...list.map(p => p.e))) return `Weiter geht es ${view.day === addDays(today, 1) ? "morgen" : dayName(view.day)} um ${hm(view.next.s)}`;
  return t < list[0].s ? `Beginn in ${duration(mins(list[0].s) - mins(t))}` : `Schluss in ${duration(mins(Math.max(...list.map(p => p.e))) - mins(t))}`;
}
const explain = e => {
  const m = String((e && e.message) || e);
  return m === "LOGIN" ? "Benutzername oder Passwort stimmt nicht." : m === "SCHULE" ? "Diese Schule kennt der Untis-Server nicht. Prüfe die Adresse."
    : /offline|internet|timed|connection|netzwerk|zeit/i.test(m) ? "Keine Verbindung zu WebUntis. Prüfe dein Internet und versuch es noch mal." : m;
};

const ACTIONS = {
  async state() { return appState(); },
  async search({ q }) { return await searchSchools(q); },
  async url({ q }) { return schoolFromURL(q) || { error: "Das ist keine WebUntis-Adresse. Sie sieht etwa so aus: schule.webuntis.com" }; },
  async login({ school, user, pass }) {
    if (!/^[a-z0-9-]+\.webuntis\.com$/i.test(school.server)) return { error: "Unbekannter Server." };
    const before = S.school, other = !before || before.server !== school.server || (Keychain.contains(KEY_USER) && Keychain.get(KEY_USER) !== user);
    S.school = school;
    S.demo = false;
    if (other) S.person = null;
    try {
      const session = await login(user, pass);
      Keychain.set(KEY_USER, user);
      Keychain.set(KEY_PASS, pass);
      S.blocked = false;
      if (other) store = emptyCache();
      await update(toInt(new Date()), true, session);
      await notify(buildView(new Date()));
    } catch (e) {
      if (!hasLogin()) S.school = before;
      return { error: explain(e) };
    } finally { saveSettings(); saveCache(); }
    return appState();
  },
  async demo() {
    Object.assign(S, { demo: true, blocked: false });
    store = emptyCache();
    await update(toInt(new Date()), true);
    store.seen = {};
    saveSettings();
    saveCache();
    return appState();
  },
  async refresh() {
    const error = await refresh(true);
    return { ...appState(), error: error ? explain(error) : "" };
  },
  async gallery({ family, theme, dark }) {
    const view = buildView(new Date());
    return Object.keys(VIEWS).map(v => ({ view: v, ...previewHTML(view, family, { view: v, theme }, dark) }));
  },
  async saveView({ family, view, theme }) { S.views[family] = { view, theme }; saveSettings(); return appState(); },
  async saveSubject({ code, name, short, color, icon }) {
    if (!name) delete S.subjects[code];
    else S.subjects[code] = { name: name.slice(0, 24), short: (short || name).slice(0, 9), color, icon };
    saveSettings();
    return appState();
  },
  async saveTeacher({ code, name }) { if (name) S.teachers[code] = name.slice(0, 24); else delete S.teachers[code]; saveSettings(); return appState(); },
  async savePush(p) {
    S.push = { changes: !!p.changes, evening: !!p.evening, hour: Math.min(22, Math.max(15, p.hour)) };
    saveSettings();
    if (store.ok) await planEvening(buildView(new Date()));
    return appState();
  },
  async testPush() { await push("Gong ist bereit", "So sehen deine Mitteilungen aus."); return {}; },
  async checkUpdate({ force }) {
    try { await checkUpdate(!!force); } catch (e) { if (force) return { ...appState(), error: explain(e) }; }
    return appState();
  },
  async install() { return { installed: await installUpdate() }; },
  async saveUpdates({ on }) { S.updates = !!on; saveSettings(); return appState(); },
  // Nur feste Adressen, die Seite kann keine eigene Adresse öffnen
  async open({ what }) { Safari.open(`https://github.com/${REPO}${what === "issue" ? "/issues/new/choose" : what === "changes" ? "/blob/main/CHANGELOG.md" : ""}`); return {}; },
  async finish() { S.ready = true; saveSettings(); return appState(); },
  async logout() {
    for (const k of [KEY_USER, KEY_PASS]) if (Keychain.contains(k)) Keychain.remove(k);
    for (const f of Object.values(FILES)) if (fm.fileExists(f)) fm.remove(f);
    Notification.removePending(["gong-abend"]);
    S = { ...JSON.parse(JSON.stringify(DEFAULT_SETTINGS)), start: { ok: true, tries: 0 } };
    saveSettings();
    store = emptyCache();
    return appState();
  },
};

const pause = ms => new Promise(done => Timer.schedule(ms, false, done));
// Werte sicher in die Seite einsetzen
const inline = value => JSON.stringify(value).replace(/</g, "\\u003c").replace(/[\u2028\u2029]/g, "");

// Während Scriptable die Seite einblendet, darf kein JavaScript ausgewertet werden, sonst bleibt der Bildschirm weiß.
// Deshalb steckt der Anfangszustand schon im HTML, und Antworten warten, bis die Seite sicher steht.
const SETTLE = 1200;
async function runApp() {
  const web = new WebView(), closed = { closed: true };
  const html = APP_HTML.replace("/*ICONS*/", () => iconCSS()).replace("/*START*/null", () => inline(appState()));
  const listen = () => web.evaluateJavaScript("Gong.next(completion)", true);
  // Hat beim letzten Start niemand die Seite berührt, war sie wohl leer: dann die andere Reihenfolge versuchen
  const start = S.start || { ok: false, tries: 0 }, presentFirst = !start.ok && start.tries % 2 === 1;
  S.start = { ok: start.ok, tries: start.ok ? 0 : start.tries + 1 };
  saveSettings();

  let done, waiting;
  if (presentFirst) {
    done = web.present(true).then(() => closed);
    await pause(SETTLE);
    await web.loadHTML(html);
    waiting = listen();
  } else {
    await web.loadHTML(html);
    waiting = listen();
    done = web.present(true).then(() => closed);
  }
  const steady = pause(SETTLE);

  try {
    for (;;) {
      const raw = await Promise.race([done, waiting]);
      if (raw === closed) return;
      const { id, t, ...data } = JSON.parse(raw);
      await steady;
      if (t === "touched") {
        if (!S.start || !S.start.ok) { S.start = { ok: true, tries: 0 }; saveSettings(); }
      } else {
        let reply;
        try { reply = ACTIONS[t] ? await ACTIONS[t](data) : { error: "Unbekannte Aktion" }; } catch (e) { console.error(String(e)); reply = { error: explain(e) }; }
        if (await Promise.race([done, web.evaluateJavaScript(`Gong.reply(${id}, ${inline(reply)}); "ok"`)]) === closed) return;
      }
      waiting = listen();
    }
  } catch (e) {
    console.error(String(e));
    const a = new Alert();
    a.title = "Gong wurde unterbrochen";
    a.message = `${(e && e.message) || e}\n\nStarte das Script noch mal. Passiert es wieder, melde diesen Text bitte auf github.com/${REPO}/issues`;
    a.addCancelAction("OK");
    await a.presentAlert();
  }
}

// ---------- Start ----------
async function refresh(all) {
  if (!hasLogin() || S.blocked) return "";
  try {
    await update(toInt(new Date()), all);
    await notify(buildView(new Date()));
    saveSettings();
    saveCache();
    return "";
  } catch (e) {
    console.warn(String(e));
    // Nach einem falschen Passwort nicht weiter probieren, sonst sperrt Untis das Konto
    if (e.message === "LOGIN") { S.blocked = true; saveSettings(); }
    return e.message || String(e);
  }
}

// Mehrere Widgets laden oft kurz nacheinander. Nur das erste fragt WebUntis, die anderen nehmen den frischen Plan
const FRESH = 4 * 60e3;
if (config.runsInWidget) {
  const family = config.widgetFamily || "medium";
  if (Date.now() - store.ok > FRESH) await refresh(false);
  Script.setWidget(createWidget(buildView(new Date()), family, chosen(family, args.widgetParameter)));
} else if (args.shortcutParameter || config.runsWithSiri) {
  await refresh(false);   // Kurzbefehle-Automation: nur prüfen und melden
} else {
  await runApp();
}
Script.complete();
