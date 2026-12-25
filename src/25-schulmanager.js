// ---------- Schulmanager Online ----------
// Inoffiziell: dieselben Abfragen wie die Webseite login.schulmanager-online.de. Eine Schule mit type "sm" läuft hierüber.
const SM_HOST = "login.schulmanager-online.de";
const isSM = () => !!S.school && S.school.type === "sm";
const portal = () => isSM() ? "Schulmanager" : isSdui() ? "Sdui" : isLanis() ? LANIS : isIserv() ? "IServ" : isEdu() ? "EduPage" : isApp() ? "DieSchulApp" : "WebUntis";
// Die Webseite schickt hier ihre Versionsnummer mit, der Server nimmt auch diesen Platzhalter
const SM_BUNDLE = "0000000000";

async function smPost(path, body, jwt = "") {
  const r = new Request(`https://${SM_HOST}/api/${path}`);
  r.method = "POST";
  r.timeoutInterval = 15;
  r.headers = { "Content-Type": "application/json", Accept: "application/json", ...(jwt ? { Authorization: `Bearer ${jwt}` } : {}) };
  r.body = JSON.stringify(body);
  const text = await r.loadString(), status = (r.response && r.response.statusCode) || 200;
  if (status === 401) return { status };
  let json = null;
  try { json = JSON.parse(text); } catch (e) {}
  if (status >= 400 || !json) throw new Error(tr("Schulmanager antwortet gerade nicht richtig (Fehler {n}).", { n: status }));
  return { status, json };
}

// Mit Bindestrich findet Schulmanager oft nichts ("Goethe-Gymnasium"), mit Leerzeichen beides
async function smSchools(text) {
  const query = text.replace(/[-–]+/g, " ").replace(/\s+/g, " ").trim();
  const { json } = await smPost("calls", { bundleVersion: SM_BUNDLE, requests: [{ moduleName: null, endpointName: "find-schools", parameters: { query } }] });
  const list = json && json.results && json.results[0] && json.results[0].data;
  return (Array.isArray(list) ? list : []).filter(s => s && s.id && s.name).slice(0, 25)
    .map(s => ({ type: "sm", id: s.id, server: SM_HOST, login: "", name: s.name, address: [s.street, [s.zipcode, s.city].filter(Boolean).join(" ")].filter(Boolean).join(", ") }));
}

// Fehler, bei denen die App noch etwas wissen muss: CODE = Zwei-Faktor-Code, WAHL = welches Konto oder Kind
const smAsk = (list, what) => Object.assign(new Error("WAHL"), { list, what });
const readKey = k => { try { return Keychain.contains(k) ? JSON.parse(Keychain.get(k)) : null; } catch (e) { return null; } };
// Nach der Anmeldung eines Elternkontos wartet die Sitzung hier, bis das Kind gewählt ist
let smPending = null;

async function smLogin(user, pass, code = "") {
  const { id, userId, child } = S.school;
  if (child && smPending && smPending.user === user && smPending.pass === pass) return smSession(smPending.json);
  const { status, json } = await smPost("login", {
    emailOrUsername: user, password: pass, mobileApp: !!code, twoFactorCode: code || null,
    userId: userId || null, institutionId: userId ? null : id || null,
  });
  if (status === 401) throw new Error(code ? "CODE" : "LOGIN");
  if (Array.isArray(json.multipleAccounts)) throw smAsk(json.multipleAccounts.map(a => ({ id: a.id, name: String(a.label || a.id) })), "userId");
  if (json.requireTwoFactorEmailCode || json.requireTOTP) throw new Error("CODE");
  json.device = (code && json.userDevice) || null;
  smPending = { user, pass, json };
  return smSession(json);
}
// Mit Zwei-Faktor-Code angemeldete Geräte merkt sich Schulmanager, danach geht es ohne Passwort und Code
async function smDeviceLogin(device) {
  const { status, json } = await smPost("login-with-user-device", { device, reason: "detected-logged-out" });
  if (status === 401) { Keychain.remove(KEY_DEVICE); throw new Error("CODE"); }
  json.device = json.userDevice || device;
  return smSession(json);
}
function smSession(json) {
  if (!json.jwt) throw new Error(tr("Schulmanager antwortet gerade nicht richtig (Fehler {n}).", { n: "JWT" }));
  const u = json.user || {}, parents = (u.associatedParents || []).map(p => p && p.student);
  const students = (parents.some(Boolean) ? parents : [u.associatedStudent, ...(u.associatedStudents || [])]).filter(s => s && s.id);
  // Lehrerkonto: eigener Plan. Hat die Lehrkraft auch Kinder an der Schule, fragt die App beim Anmelden, sonst bleibt es beim bisherigen Plan
  const teacher = (u.associatedTeachers || []).find(t => t && t.id), own = { id: "selbst", name: tr("Mein eigener Plan") };
  if (!students.length && !teacher) throw new Error(tr("Schulmanager hat dich angemeldet, aber an deinem Konto hängt kein Stundenplan. Frag deine Schule, ob es verknüpft ist."));
  const name = s => [s.firstname, s.lastname].filter(Boolean).join(" ") || String(s.id);
  const both = teacher && students.length, me = teacher && (!students.length || S.school.child === "selbst");
  if (students.length > 1 || (both && (S.school.child || !S.person))) askChild([...(both ? [own] : []), ...students.map(s => ({ id: s.id, name: name(s) }))]);
  const s = me ? teacher : students.length > 1 ? students.find(x => x.id === S.school.child) : students[0];
  if (!s) throw new Error(tr("Kein persönlicher Stundenplan gefunden"));
  const session = { sm: true, jwt: json.jwt, id: s.id, ...(me ? { type: 2, teacher: { id: s.id, abbreviation: s.abbreviation, firstname: s.firstname, lastname: s.lastname } }
    : { type: 5, student: { id: s.id, firstname: s.firstname, lastname: s.lastname, sex: s.sex, classId: s.classId } }) };
  Keychain.set(KEY_TOKEN, JSON.stringify(session));
  // Ein Gerät gehört genau zu einem Konto, das alte darf nach einem Wechsel nicht bleiben
  if (json.device) Keychain.set(KEY_DEVICE, JSON.stringify(json.device));
  else if (Keychain.contains(KEY_DEVICE)) Keychain.remove(KEY_DEVICE);
  smPending = null;
  return session;
}
const smFresh = () => { const d = readKey(KEY_DEVICE); return d ? smDeviceLogin(d) : smLogin(Keychain.get(KEY_USER), Keychain.get(KEY_PASS)); };
// Die letzte Sitzung weiterverwenden, damit sich nicht jedes Widget neu anmeldet
const smOpen = async () => readKey(KEY_TOKEN) || await smFresh();

async function smCalls(session, requests) {
  const body = { bundleVersion: SM_BUNDLE, requests: requests.map(([moduleName, endpointName, parameters]) => ({ moduleName, endpointName, parameters })) };
  const sent = session.jwt;
  let r = await smPost("calls", body, sent);
  if (r.status === 401) {
    // Abgelaufen: einmal neu anmelden, auch wenn mehrere Wochen gleichzeitig laden
    if (session.jwt === sent) {
      session.renew = session.renew || smFresh().then(s => { session.jwt = s.jwt; }).finally(() => { session.renew = null; });
      await session.renew;
    }
    r = await smPost("calls", body, session.jwt);
    if (r.status === 401) throw new Error(tr("Schulmanager antwortet gerade nicht richtig (Fehler {n}).", { n: 401 }));
  }
  return (r.json.results || []).map(x => x && (!x.status || x.status === 200) ? x.data : null);
}

async function smWeek(session, mon) {
  const range = { start: iso(mon), end: iso(addDays(mon, 6)) }, { teacher } = session, { id, classId } = session.student || {};
  const [lessons, hours, exams] = await smCalls(session, [
    ["schedules", "get-actual-lessons", { ...(teacher ? { teacher } : { student: session.student }), ...range }],
    ["schedules", "get-class-hours", teacher ? {} : { classId }],
    // Klausuren gibt es über diese Abfrage nur für Schüler
    ...(teacher ? [] : [["exams", "get-exams", { student: { id }, ...range }]]),
  ]);
  if (!Array.isArray(lessons)) throw new Error(tr("Schulmanager hat keinen Stundenplan geschickt"));
  return smParse(lessons, hours, exams, !!teacher);
}

const smDay = s => Number(String(s || "").slice(0, 10).replace(/-/g, "")) || 0;
const smTime = s => { const m = String(s || "").match(/^(\d{1,2}):(\d{2})/); return m ? Number(m[1]) * 100 + Number(m[2]) : -1; };
// Bringt Stunden, Uhrzeiten und Klausuren in dasselbe Format wie parseWeek bei WebUntis
// Im Plan einer Lehrkraft steht die Klasse dort, wo sonst die Lehrkraft steht
const smTeaches = () => isSM() && !!S.person && S.person.type === 2;
function smParse(lessons, hours, exams, teaches = false) {
  const byId = {};
  for (const h of Array.isArray(hours) ? hours : []) byId[h.id] = h;
  // Uhrzeiten können je Wochentag anders sein, Index 0 ist Sonntag
  const time = (hour, d, key) => {
    const h = (hour && byId[hour.id]) || hour || {};
    return smTime((h[key + "ByDay"] || [])[weekday(d)] || h[key]);
  };
  const info = l => {
    const s = (l && l.subject) || {}, subj = String(s.abbreviation || (l && l.subjectLabel) || s.name || "").trim();
    if (subj) store.names[subj] = s.name || subj;
    return { subj, room: ((l && l.room) || {}).name || "", teacher: (teaches ? ((l && l.classes) || []).map(x => x && x.name) : ((l && l.teachers) || []).map(x => x.abbreviation || x.lastname)).filter(Boolean).join(", ") };
  };
  let missing = 0;
  const out = [];
  for (const l of lessons) {
    const d = smDay(l && l.date);
    if (!d) continue;
    const s = time(l.classHour, d, "from"), e = time(l.classHour, d, "until");
    if (s < 0 || e < 0) { missing++; continue; }
    const before = (l.originalLessons || [])[0] || null, now = l.actualLesson || null, text = clip(strip(l.comment), 200);
    const base = { d, s, e, fd: 0, fs: 0 };
    if (l.event || l.type === "event") {
      const label = clip(strip((l.event || {}).text) || text || tr("Termin"), 200);
      const last = out.find(p => p.kind === "event" && p.d === d && p.text === label && s >= p.s && mins(s) - mins(p.e) <= 30);
      if (last) last.e = Math.max(last.e, e);
      else out.push({ ...base, subj: "", teacher: "", room: "", kind: "event", text: label });
    } else if (l.type === "cancelledLesson" || l.isCancelled || !now) {
      if (before || now) out.push({ ...base, ...info(before || now), kind: "cancel", text });
    } else {
      const a = info(now), b = before && info(before);
      const kind = b ? (a.subj === b.subj && a.teacher === b.teacher && a.room !== b.room ? "room" : "subst")
        : l.type === "changedLesson" || l.isSubstitution ? "subst" : l.isNew || (l.type && l.type !== "regularLesson") ? "add" : "std";
      out.push({ ...base, ...a, kind, text });
    }
  }
  if (missing && !out.length) throw new Error(tr("Schulmanager hat keine Uhrzeiten zu den Stunden geschickt"));
  for (const x of Array.isArray(exams) ? exams : []) {
    const d = smDay(x && x.date);
    if (!d) continue;
    const i = info(x), text = clip(strip(x.comment) || (x.type || {}).name || "", 200);
    const s = time(x.startClassHour, d, "from"), e = time(x.endClassHour || x.startClassHour, d, "until");
    const live = out.filter(p => p.d === d && p.kind !== "cancel" && p.kind !== "event");
    const same = live.filter(p => p.subj === i.subj && (s < 0 || (p.s < e && s < p.e)));
    if (same.length) for (const p of same) Object.assign(p, { kind: "exam", text: text || p.text });
    // Steht die Stunde nicht im Plan, eigener Eintrag. Ohne Uhrzeit gilt der Beginn des Schultags
    else if (s >= 0 && e > s) out.push({ d, s, e, ...i, subj: i.subj || String(x.subjectText || ""), kind: "exam", text, fd: 0, fs: 0 });
    else if (live.length) { const f = live.reduce((a, b) => (b.s < a.s ? b : a)); out.push({ d, s: f.s, e: f.e, ...i, subj: i.subj || String(x.subjectText || ""), kind: "exam", text, fd: 0, fs: 0 }); }
  }
  return out;
}

// Schulmanager nennt nur den Tag, an dem die Hausaufgabe aufgegeben wurde. Fällig ist sie für Gong in der nächsten Stunde des Fachs
function smHomework(data) {
  const list = Array.isArray(data) ? data : (data && data.homeworks) || [];
  const all = Object.values(store.weeks).flatMap(w => w.p).filter(p => p.subj && p.kind !== "cancel");
  return list.map(h => {
    const date = smDay(h && h.date), text = clip(strip(h && h.homework), 400);
    if (!date || !text) return null;
    const label = String((h.subject && (h.subject.abbreviation || h.subject.name)) || h.subject || "").trim();
    const subj = store.names[label] ? label : Object.keys(store.names).find(k => store.names[k] === label) || label;
    const next = all.filter(p => p.subj === subj && p.d > date).map(p => p.d);
    let id = 7;
    for (const c of `${date}|${label}|${text}`) id = (id * 31 + c.charCodeAt(0)) % 2147483647;
    return { id, date, due: next.length ? Math.min(...next) : addDays(date, 7), subj, text, remark: tr("Aufgegeben am {d}", { d: dayName(date) }), done: false };
  }).filter(Boolean).sort((a, b) => a.due - b.due).slice(-40);
}
async function smExtras(session, all, only) {
  if (session.teacher || (only && !only.includes("homework")) || !(all || Date.now() - (extra.at.homework || 0) > EXTRA_EVERY.homework)) return;
  try {
    const [data] = await smCalls(session, [["classbook", "get-homework", { student: { id: session.id } }]]);
    if (data) extra.homework = smHomework(data);
    extra.at.homework = Date.now();
  } catch (e) { console.warn(`homework: ${e}`); }
}
