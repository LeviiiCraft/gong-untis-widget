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
