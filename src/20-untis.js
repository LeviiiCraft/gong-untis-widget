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

// Sucht gleichzeitig in allen Portalen. Fällt eins aus oder braucht es zu lange, reichen die Treffer der anderen
const SEARCH_WAIT = 3000, SEARCH_PORTALS = ["WebUntis", "Schulmanager", "Sdui", "Schulportal Hessen"];
async function askPortals(query) {
  const got = [], started = Date.now();
  const ask = async f => {
    try { return await f(query); } catch (e) {
      // iOS verliert manchmal die Verbindung, wenn Scriptable gerade erst nach vorn kommt. Dann klappt es beim zweiten Mal
      if (Date.now() - started > SEARCH_WAIT) throw e;
      return await f(query);
    }
  };
  await new Promise(done => {
    let late = false;
    const all = [untisSchools, smSchools, sduiSchools, lanisSchools], hits = r => !!r && ((r.list || r).length > 0 || !!r.many);
    const check = () => { if (got.filter(Boolean).length === all.length || (late && got.some(hits))) done(); };
    all.forEach((f, i) => ask(f).catch(error => ({ error })).then(r => { got[i] = r; check(); }));
    Timer.schedule(SEARCH_WAIT, false, () => { late = true; check(); });
  });
  const a = got[0] || {}, found = SEARCH_PORTALS.map((p, i) => { const r = got[i], l = i ? r : r && r.list; return Array.isArray(l) ? l : []; }), list = [];
  for (let i = 0; i < Math.max(...found.map(l => l.length)); i++) list.push(...found.map(l => l[i]).filter(Boolean));
  const missing = SEARCH_PORTALS.filter((p, i) => !got[i] || got[i].error);
  return { list, many: !!a.many && !list.length, more: !!a.many, missing, error: missing.length === SEARCH_PORTALS.length ? a.error : null };
}
// Abkürzungen wie GHS kennt kein Portal. Gibt es zur ganzen Eingabe nichts, hilft oft das letzte eigene Wort, meistens der Ort
const SCHOOL_WORD = /schulen?$|gymnasium$|kolleg$|^(gym|am|an|der|die|das|dem|den|im|in|bei|und|für|von|zu|zum|zur|str|straße|sankt|bad)$/i;
async function searchSchools(query) {
  const first = await askPortals(query);
  if (first.error) return { error: tr("Gerade antwortet kein Portal ({w}). Versuch es gleich noch mal.", { w: clip(String(first.error.message || first.error), 90) }) };
  if (first.list.length || first.many) return first;
  const words = query.split(/[\s,]+/).filter(Boolean), own = words.filter(w => w.length > 3 && !/\d/.test(w) && !SCHOOL_WORD.test(w)).reverse();
  if (words.length < 2) return first;
  for (const word of own.slice(0, 2)) {
    const r = await askPortals(word);
    if (r.list.length) return { ...r, word };
  }
  return first;
}
// dieselbe Suche wie in der Untis-App
async function untisSchools(query) {
  const { json } = await post("https://schoolsearch.webuntis.com/schoolquery2", { id: "gong", jsonrpc: "2.0", method: "searchSchool", params: [{ search: query }] });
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

// Name der Fremdanmeldung, die die Schule auf ihrer WebUntis-Seite anbietet, sonst "". Mit ihr gibt es oft kein WebUntis-Passwort.
// Der Knopftext kann auch da stehen, wenn die Anmeldung ausgeschaltet ist, deshalb zählt nur der Schalter
async function ssoName() {
  try {
    const r = new Request(`${base()}/?school=${encodeURIComponent(S.school.login)}`);
    r.timeoutInterval = 8;
    const html = await r.loadString();
    if (/"ssoOidc":\s*true/.test(html)) {
      const m = html.match(/"oidcProviderLabel":\s*("(?:[^"\\]|\\.)*")/), label = m ? JSON.parse(m[1]) : "";
      return label.replace(/^(anmelden mit|login mit|log ?in with|sign in with)\s+/i, "").trim().slice(0, 40) || "OpenID";
    }
    return /"ssoOffice365":\s*true/.test(html) ? "Microsoft" : /"ssoSamlProviders":\s*\[\s*[^\]\s]/.test(html) ? "SAML" : "";
  } catch (e) { return ""; }
}

// Schlüssel für die Untis-App statt Passwort, siehe 15-totp.js
async function keyLogin(user, key) {
  const now = Date.now(), { json, response } = await post(`${base()}/jsonrpc_intern.do?m=getUserData2017&school=${encodeURIComponent(S.school.login)}&v=i2.2`,
    { id: "gong", jsonrpc: "2.0", method: "getUserData2017", params: [{ auth: { clientTime: now, user, otp: totp(key, now) } }] });
  if (json.error) {
    const c = json.error.code;
    throw new Error(c === -8524 ? "UHR" : c === -8500 ? "SCHULE" : c <= -8500 && c > -8600 ? "LOGIN" : json.error.message || "WebUntis " + c);
  }
  const c = (response.cookies || []).find(x => x.name === "JSESSIONID");
  if (!c) throw new Error(tr("WebUntis hat keine Sitzung geöffnet"));
  return { sid: c.value, user, ...(S.person || await whoAmI(c.value)) };
}
// Gastzugang wie "Anonym anmelden" in der Untis-App. Er zeigt nur, was die Schule öffentlich freigegeben hat.
// Benutzername und Einmalcode sind dafür bei allen Schulen gleich
const GUEST = "#anonymous#";
async function guestLogin() {
  const { json, response } = await post(`${base()}/jsonrpc_intern.do?m=getUserData2017&school=${encodeURIComponent(S.school.login)}&v=i2.2`,
    { id: "gong", jsonrpc: "2.0", method: "getUserData2017", params: [{ auth: { clientTime: Date.now(), user: GUEST, otp: 100170 } }] });
  const c = (response.cookies || []).find(x => x.name === "JSESSIONID");
  if (json.error || !c) throw new Error(json.error && json.error.code === -8500 ? "SCHULE" : json.error && json.error.code === -8524 ? "UHR" : "GAST");
  // Ein Gast hat keinen eigenen Plan, also immer den einer Klasse. Beim ersten Mal hängt die Liste zur Auswahl am Fehler
  const person = S.person && S.person.type === 1 ? S.person : await findClass(c.value, GUEST, 0, new Error(tr("Deine Schule zeigt ohne Konto keine Klassen.")));
  return { sid: c.value, user: GUEST, klasse: 0, guest: true, ...person };
}
async function login(user, pass) {
  if (S.school.auth === "guest") return await guestLogin();
  if (S.school.auth === "key") return await keyLogin(user, pass);
  const j = await rpc("authenticate", { user, password: pass, client: "Gong" });
  let sid = j.result && j.result.sessionId, person = sid ? { id: j.result.personId, type: j.result.personType } : null;
  const klasse = (sid && j.result.klasseId) || 0;
  if (!sid) {
    // Ohne Passwort lehnt JSON-RPC vielleicht auch dann ab, wenn das Formular geht
    if (j.error && j.error.code === -8504 && !S.school.nopass) throw new Error("LOGIN");
    if (j.error && j.error.code === -8500) throw new Error("SCHULE");
    // Zweiter Weg: das Anmeldeformular der Webseite
    const form = Object.entries({ school: S.school.login, j_username: user, j_password: pass, token: "" }).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");
    const { json, response } = await post(`${base()}/j_spring_security_check`, form, { "Content-Type": "application/x-www-form-urlencoded" });
    const c = (response.cookies || []).find(x => x.name === "JSESSIONID");
    if (json.state !== "SUCCESS" || !c) throw new Error("LOGIN");
    sid = c.value;
  }
  // Ein Login ohne Passwort gehört der ganzen Schule. Was Untis dazu nennt, ist also nicht der eigene Plan, deshalb gleich nach der Klasse fragen
  if (S.school.nopass && !S.person) {
    const found = await findClass(sid, user, 0, new Error(tr("Kein persönlicher Stundenplan gefunden"))).catch(e => { if (e.classes.length) throw e; return klasse > 0 ? { id: klasse, type: 1 } : null; });
    if (found) return { sid, user, klasse: 0, ...found };
  }
  // Hat jemand ein Kind gewählt, gilt das und nicht, was Untis bei der Anmeldung nennt
  if (S.school.child) person = S.person;
  // Hat schon einmal nur der Klassenplan funktioniert, gleich wieder den nehmen
  if (S.person && S.person.type === 1 && !(person && person.type === 2)) person = S.person;
  if (!person || ![1, 2, 5].includes(person.type) || !(person.id > 0)) person = S.person || await whoAmI(sid).catch(e => { if (e.message === "WAHL") throw e; return findClass(sid, user, klasse, e); });
  return { sid, user, klasse, ...person };
}
// Gemeinsamer Login einer ganzen Klasse: Er hat keinen eigenen Plan, also gilt der Plan der Klasse.
// Nennt Untis sie nicht, heißt das Konto meist wie die Klasse. Sonst hängt die Liste der Klassen am Fehler
async function findClass(sid, user, klasse, error) {
  if (klasse > 0) return { id: klasse, type: 1 };
  let list = (await rpc("getKlassen", {}, sid).catch(() => ({}))).result || [];
  if (!list.length) {
    const j = await get(`${base()}/api/public/timetable/weekly/pageconfig?type=1`, { Cookie: cookie(sid) }).catch(() => null);
    list = (j && j.data && Array.isArray(j.data.elements) && j.data.elements) || [];
  }
  list = list.filter(k => k && k.id > 0 && k.name);
  const flat = s => String(s || "").toLowerCase().replace(/[\s_-]+/g, "");
  const hit = list.find(k => flat(k.name) === flat(user)) || list.find(k => flat(k.longName) === flat(user)) || (list.length === 1 ? list[0] : null);
  if (hit) return { id: hit.id, type: 1 };
  error.classes = list.map(k => ({ id: k.id, name: String(k.name) })).sort((a, b) => a.name.localeCompare(b.name, "de", { numeric: true }));
  if (!list.length) error.message += ` ${tr("Eine Klasse zu diesem Konto war auch nicht zu finden.")}`;
  throw error;
}
// Für Eltern und Schulen ohne JSON-RPC: eigene Nummer oder die des Kindes aus den App-Daten lesen
// Manche Schnittstellen wollen zusätzlich einen Token, den es für die laufende Sitzung gibt
async function bearer(sid) {
  const r = new Request(`${base()}/api/token/new`);
  r.timeoutInterval = 15;
  r.headers = { Cookie: cookie(sid) };
  return await r.loadString();
}
async function whoAmI(sid) {
  const d = await get(`${base()}/api/rest/view/v1/app/data`, { Cookie: cookie(sid), Authorization: `Bearer ${await bearer(sid)}` });
  const u = d.user || {}, kids = (Array.isArray(u.students) ? u.students : []).filter(s => s && s.id).map((s, i) => ({ id: s.id, name: String(s.displayName || s.name || "").trim() || tr("Kind {n}", { n: i + 1 }) }));
  if (kids.length > 1) { if (MULTI || ACC) askChild(kids); else { KIDS = kids; if (!S.school.child) S.school = { ...S.school, child: kids[0].id }; } }
  if (kids.length) return { id: (kids.find(k => k.id === S.school.child) || kids[0]).id, type: 5 };
  if (u.person && u.person.id) return { id: u.person.id, type: (u.roles || []).includes("TEACHER") ? 2 : 5 };
  throw new Error(tr("Kein persönlicher Stundenplan gefunden"));
}

async function fetchWeek(session, mon) {
  if (session.sm) return await smWeek(session, mon);
  if (session.sdui) return await sduiWeek(session, mon);
  if (session.lanis) return await lanisWeek(session, mon);
  if (session.iserv) return await iservWeek(session, mon);
  if (session.edupage) return await eduWeek(session, mon);
  if (session.schulapp) return await appWeek(session, mon);
  const j = await get(`${base()}/api/public/timetable/weekly/data?elementType=${session.type}&elementId=${session.id}&date=${iso(mon)}&formatId=1`, { Cookie: cookie(session.sid) });
  const data = j && j.data && j.data.result && j.data.result.data;
  if (!data || !data.elementPeriods) {
    const other = await rpcWeek(session, mon).catch(() => null);
    if (other) return other;
    // Den Grund von Untis mit anzeigen, sonst lässt sich von außen nicht helfen
    const x = (j && j.data && j.data.error) || {}, why = (x.data && x.data.messageKey) || x.messageKey || (j && (j.errorCode || j.errorMessage)) || "leer";
    throw Object.assign(new Error(`${tr("Untis hat keinen Stundenplan geschickt")} (${clip(String(why), 60)}, ${session.type})`), { noPlan: true });
  }
  return parseWeek(data, session.id);
}

// Zweiter Weg zum Plan über JSON-RPC, falls eine Schule die Wochenansicht sperrt. Eine Abfrage reicht für alle Wochen
async function rpcWeek(session, mon) {
  const key = `${session.type}/${session.id}`, cur = monday(toInt(new Date())), from = addDays(cur, -42), to = addDays(cur, 62);
  const load = async (a, b) => {
    const fields = ["id", "name", "longname"];
    const r = await rpc("getTimetable", { options: { element: { id: session.id, type: session.type }, startDate: a, endDate: b, showInfo: true, showSubstText: true, showLsText: true,
      teacherFields: ["id", "name"], subjectFields: fields, roomFields: ["id", "name"] } }, session.sid);
    return Array.isArray(r.result) ? r.result : null;
  };
  session.rpc = session.rpc || {};
  // Über das Schuljahr hinaus lehnt Untis ab, dann nur die eine Woche. Ein ganz leerer Plan zählt als keiner
  const all = await (session.rpc[key] = session.rpc[key] || load(from, to)), list = all || await load(mon, addDays(mon, 6));
  return list && list.length ? parseRpc(list.filter(p => p.date >= mon && p.date <= addDays(mon, 6))) : null;
}
function parseRpc(list) {
  const join = l => (l || []).map(e => e.name).filter(Boolean).join(", ");
  return list.map(p => {
    for (const e of p.su || []) if (e.name) store.names[e.name] = e.longname || e.name;
    const subj = join(p.su), moved = [...(p.te || []), ...(p.su || [])].some(e => e.orgid), room = (p.ro || []).some(e => e.orgid);
    const kind = p.code === "cancelled" ? "cancel" : p.lstype === "ex" ? "exam" : !subj && (p.lstext || p.info) ? "event"
      : moved ? "subst" : room ? "room" : p.code === "irregular" ? "subst" : "std";
    return { d: p.date, s: p.startTime, e: p.endTime, subj, teacher: join(p.te), room: join(p.ro), kind, text: p.substText || p.info || (kind === "event" ? p.lstext : "") || "", fd: 0, fs: 0 };
  });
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
    // FREE: manche Schulen tragen Entfall als "unterrichtsfrei" ein
    const kind = is.cancelled || is.free || /CANCEL|FREE/.test(state) ? "cancel"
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
// quick: für Siri nur diese und nächste Woche, damit die Antwort in wenigen Sekunden kommt. quick.extras nennt, was zusätzlich geladen wird
async function update(today, all, ready, quick = null) {
  if (isOwnPlan()) return ownUpdate(today);
  const cur = monday(today), stamp = Date.now();
  const session = S.demo ? null : ready || await (isSM() ? smOpen() : isSdui() ? sduiOpen() : isLanis() ? lanisOpen() : isIserv() ? iservOpen() : isEdu() ? eduOpen() : isApp() ? appOpen() : login(Keychain.get(KEY_USER), Keychain.get(KEY_PASS)));
  if (session) session.all = !!all;
  if (session && session.sdui) sduiReady(session);
  // Im Schulportal kommen alle Wochen aus einer Abfrage, deshalb jedes Mal alle
  const lanis = !!session && !!session.lanis, untis = !!session && !session.sm && !session.sdui && !session.iserv && !session.edupage && !session.schulapp && !lanis;
  const load = async mon => { store.weeks[mon] = { t: stamp, p: S.demo ? parseWeek(demoWeek(mon, cur), 1) : await fetchWeek(session, mon) }; };
  // Manche Schulen geben nur eine der beiden Wochen frei, dann reicht die
  const both = async () => {
    const failed = (await Promise.allSettled([load(cur), load(addDays(cur, 7))])).filter(r => r.status === "rejected").map(r => r.reason);
    const hard = failed.find(e => !e.noPlan) || (failed.length === 2 && failed[0]);
    if (hard) throw hard;
  };
  try { await both(); } catch (e) {
    // Ein eigener Plan, der schon einmal ging, wird nie durch den der Klasse ersetzt. S.person allein beweist das nicht,
    // denn bis 1.4.1 stand es schon vor dem ersten geladenen Plan fest
    if (!e.noPlan || (KID && !ACC) || session.type === 2 || (store.ok && S.person && S.person.type !== 1)) throw e;
    const found = await findClass(session.sid, session.user, session.klasse, e);
    if (session.type === 1 && session.id === found.id) throw e;
    Object.assign(session, found);
    await both();
  }
  if (session) S.person = { id: session.id, type: session.type };
  if (session && KIDS && !ACC) S.kids = KIDS;
  KIDS = null;

  const todo = [];
  if (!quick) for (const n of [2, 3, 4, 5, 6, 7, 8, -1, -2, -3, -4, -5, -6]) {
    const mon = addDays(cur, n * 7), w = store.weeks[mon];
    const stale = !w || (lanis && n > 0) || (n > 0 ? stamp - w.t > 3 * 864e5 : w.t < toDate(addDays(mon, 5)).getTime());
    if (stale) todo.push(mon);
  }
  await Promise.all(todo.slice(0, all || lanis ? 20 : 4).map(mon => load(mon).catch(() => {})));
  for (const k of Object.keys(store.weeks)) if (Number(k) < addDays(cur, -49)) delete store.weeks[k];

  if (!quick && stamp - store.holidaysAt > 864e5) {
    try {
      const list = S.demo ? demoHolidays(cur) : lanis ? lanisFree(today).map(h => ({ startDate: h.a, endDate: h.b, name: h.name })) : session.sm || session.sdui || session.iserv || session.edupage || session.schulapp ? [] : (await rpc("getHolidays", {}, session.sid)).result || [];
      store.holidays = list.map(h => ({ a: h.startDate, b: h.endDate, name: h.longName || h.name })).filter(h => h.b >= today).sort((x, y) => x.a - y.a).slice(0, 12);
    } catch (e) {}
    store.holidaysAt = stamp;
  }
  // Bei Sdui, IServ, EduPage und DieSchulApp kommen Ferien mit dem Stundenplan, schon bekannte aus nicht neu geladenen Wochen bleiben
  if (session && (session.sdui || session.iserv || session.edupage || session.schulapp)) store.holidays = sduiHolidays([...store.holidays, ...(session.free || [])], today);
  if (session && session.sm) await smExtras(session, all, quick && (quick.extras || []));
  else if (untis && !session.guest) await fetchExtras(session, today, all, quick && (quick.extras || []));
  else if (S.demo && all) extra = { ...demoExtras(today), seen: extra.seen };
  store.ok = stamp;
  if (untis) { try { await rpc("logout", {}, session.sid); } catch (e) {} }
}

// ---------- Mehr aus Untis ----------
// Hausaufgaben, Nachrichten des Tages, Posteingang und Abwesenheiten. Jede Abfrage darf scheitern,
// denn nicht jede Schule schaltet alles frei. Dann bleibt der letzte Stand.
const strip = html => String(html || "").replace(/<br\s*\/?>|<\/p>|<\/li>/gi, "\n").replace(/<[^>]+>/g, "")
  .replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&")
  .replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
const EXTRA_EVERY = { homework: 30 * 60e3, news: 30 * 60e3, inbox: 30 * 60e3, absences: 12 * 36e5, grades: 36e5, calendar: 12 * 36e5 };
function parseHomework(d, kid = 0) {
  if (!d || !Array.isArray(d.homeworks)) return [];
  // Eltern bekommen die Hausaufgaben aller Kinder, records nennt zu jeder die Nummern der Kinder
  const other = new Set(!kid ? [] : (Array.isArray(d.records) ? d.records : []).filter(r => r && Array.isArray(r.elementIds) && r.elementIds.length && !r.elementIds.includes(kid)).map(r => r.homeworkId));
  const lessons = {};
  for (const l of d.lessons || []) lessons[l.id] = l;
  return d.homeworks.filter(h => h && h.dueDate && !other.has(h.id)).map(h => ({
    id: h.id, date: h.date || 0, due: h.dueDate, subj: String((lessons[h.lessonId] || {}).subject || ""),
    text: clip(strip(h.text), 400), remark: clip(strip(h.remark), 200), done: !!h.completed,
  })).sort((a, b) => a.due - b.due).slice(0, 40);
}
const parseNews = d => ((d && d.messagesOfDay) || []).slice(0, 10).map(m => ({ id: m.id, subject: clip(strip(m.subject), 80), text: clip(strip(m.text), 600) }));
const parseInbox = d => ((d && d.incomingMessages) || []).slice(0, 20).map(m => ({
  id: m.id, subject: clip(strip(m.subject), 80), preview: clip(strip(m.contentPreview), 200), from: (m.sender && m.sender.displayName) || "", at: String(m.sentDateTime || ""), read: !!m.isMessageRead,
}));
const parseAbsences = d => ((d && d.absences) || []).map(a => ({
  a: a.startDate, b: a.endDate, s: a.startTime, e: a.endTime, reason: clip(strip(a.reason), 40), text: clip(strip(a.text), 120), ok: !!a.isExcused, status: clip(strip(a.excuseStatus), 30),
})).sort((x, y) => y.a - x.a || y.s - x.s).slice(0, 60);

async function fetchExtras(session, today, all, only = null) {
  const h = { Cookie: cookie(session.sid) }, now = Date.now();
  const jobs = {
    homework: async () => { extra.homework = parseHomework((await get(`${base()}/api/homeworks/lessons?startDate=${addDays(today, -7)}&endDate=${addDays(today, 28)}`, h)).data, (ACC ? S.school.child : S.kids.length > 1) ? session.id : 0); },
    news: async () => { extra.news = parseNews((await get(`${base()}/api/public/news/newsWidgetData?date=${today}`, h)).data); },
    inbox: async () => { extra.inbox = parseInbox(await get(`${base()}/api/rest/view/v1/messages`, { ...h, Authorization: `Bearer ${await bearer(session.sid)}` })); },
    absences: async () => {
      if (session.type !== 5) return;
      extra.absences = parseAbsences((await get(`${base()}/api/classreg/absences/students?startDate=${addDays(today, -300)}&endDate=${today}&studentId=${session.id}&excuseStatusId=-1`, h)).data);
    },
    // Widgets zeigen keine Noten und sollen nicht darauf warten, gradesLater sieht danach nach
    ...(canGrades() && !config.runsInWidget ? { grades: () => untisLoadGrades(session, today) } : {}),
    ...(canCalendar() && !config.runsInWidget ? { calendar: () => untisLoadCalendar(session, today) } : {}),
  };
  await Promise.all(Object.entries(jobs).filter(([k]) => (!only || only.includes(k)) && (all || now - (extra.at[k] || 0) > EXTRA_EVERY[k]))
    .map(([k, run]) => run().then(() => { extra.at[k] = now; }, e => console.warn(`${k}: ${e}`))));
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
const demoHolidays = cur => [{ startDate: addDays(cur, 19), endDate: addDays(cur, 34), longName: tr("Ferien") }];
function demoExtras(today) {
  const day = n => nextSchoolDayFrom(today, n), t = Date.now();
  return {
    homework: [
      { id: 1, date: addDays(today, -2), due: day(1), subj: "M", text: tr("Buch S. 84, Aufgaben 3 bis 6"), remark: "", done: false },
      { id: 2, date: addDays(today, -1), due: day(3), subj: "E", text: tr("Vokabeln Unit 4 lernen"), remark: "", done: false },
      { id: 3, date: addDays(today, -6), due: addDays(today, -1), subj: "D", text: tr("Erörterung fertig schreiben"), remark: "", done: true },
    ],
    news: [{ id: 1, subject: tr("Wandertag"), text: tr("Am Freitag ist Wandertag. Treffpunkt 8:00 am Haupteingang.") }],
    inbox: [{ id: 1, subject: tr("Elternsprechtag"), preview: tr("Die Anmeldung für den Elternsprechtag ist jetzt offen."), from: "Sekretariat", at: new Date(t - 36e5).toISOString(), read: false }],
    absences: [
      { a: addDays(today, -23), b: addDays(today, -23), s: 800, e: 1305, reason: tr("Krankheit"), text: "", ok: true, status: tr("entschuldigt") },
      { a: addDays(today, -9), b: addDays(today, -9), s: 950, e: 1120, reason: tr("Arzttermin"), text: "", ok: false, status: tr("offen") },
    ],
    grades: [["M", 8, "2+", "Klausur", tr("Funktionen")], ["M", 30, "3", "Test", ""], ["D", 12, "2", "Klausur", tr("Erörterung")], ["E", 5, "1-", "Mündlich", ""], ["E", 26, "2", "Vokabeltest", ""]]
      .map(([subj, ago, value, name, text]) => ({ subj, d: addDays(today, -ago), value, name: tr(name), text, src: "liste" })).sort((a, b) => b.d - a.d),
    // Der Plan der Beispieldaten kennt die nächsten Prüfungen schon, hier kommt eine weit entfernte dazu
    exams: [{ d: day(48), s: 800, e: 930, subj: "D", name: tr("Klausur"), text: tr("Erörterung"), room: "204" }],
    calendar: { names: [tr("Schuljahreskalender")], off: false, error: "", list: [
      { title: tr("Tag der offenen Tür"), place: tr("Aula"), a: day(2), b: day(2), s: 1400, e: 1700 },
      { title: tr("Projektwoche"), place: "", a: day(5), b: day(9), s: 0, e: 0 },
      { title: tr("Elternsprechtag"), place: "", a: day(12), b: day(12), s: 0, e: 0 },
    ].map(x => ({ cal: tr("Schuljahreskalender"), ...x })) },
    at: {},
  };
}
// Werktag in n Schultagen ohne Wochenende, nur für Beispieldaten
function nextSchoolDayFrom(d, n) {
  while (n > 0) { d = addDays(d, 1); if (weekday(d) % 6) n--; }
  return d;
}
