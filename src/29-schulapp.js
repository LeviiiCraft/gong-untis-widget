// ---------- DieSchulApp ----------
// Inoffiziell: Gong fragt dasselbe ab wie die Webseite dieschulapp.de/app. Eine Schule mit type "schulapp" läuft hierüber.
// Das neue Stundenplan-Modul von IServ ist dieselbe App, deshalb liest iservLessons in 28-iserv.js die Stunden von beiden.
// Noch mit keinem echten Konto bestätigt, deshalb gibt es DieSchulApp nur in der Beta.
const isApp = () => !!S.school && S.school.type === "schulapp";
const APP_HOST = "www.dieschulapp.de", APP_API = `https://${APP_HOST}/api/1.0/`;
const appOdd = (step, status) => new Error(tr("DieSchulApp hat anders geantwortet als erwartet ({w}).", { w: `${step}, ${status}` }));

// Alle Schulen haben dieselbe Adresse und ein Verzeichnis gibt es nicht. Deshalb reicht der Name der App
const appFromText = text => /(^|[^a-z])(die)?\s*schul-?app([^a-z]|$)/i.test(String(text)) && !/iserv/i.test(String(text)) ? { type: "schulapp", server: APP_HOST, login: "schulapp", name: "DieSchulApp", address: "dieschulapp.de" } : null;

// Weiterleitungen folgt Gong nicht, damit Passwort und Cookies nur an dieschulapp.de gehen
async function appCall(jar, path, body = null) {
  const r = new Request(APP_API + path), cookies = Object.entries(jar).map(([k, v]) => `${k}=${v}`).join("; ");
  r.method = body ? "PUT" : "GET";
  r.timeoutInterval = 15;
  r.onRedirect = () => null;
  r.headers = { Accept: "application/json, text/plain, */*", "Content-Type": "application/json", ...(cookies ? { Cookie: cookies } : {}) };
  if (body) r.body = JSON.stringify(body);
  const text = await r.loadString(), status = (r.response && r.response.statusCode) || 200;
  for (const c of (r.response && r.response.cookies) || []) if (c && c.name) { if (c.value && c.value !== "deleted") jar[c.name] = c.value; else delete jar[c.name]; }
  if (status === 429) throw new Error(tr("DieSchulApp bekommt gerade zu viele Anfragen. Versuch es in ein paar Minuten noch mal."));
  let data = null;
  try { data = JSON.parse(text); } catch (e) {}
  return { status, data };
}
async function appSession(user, pass) {
  const jar = {}, r = await appCall(jar, "admin/login/", { user, password: pass });
  if (r.status === 401 || r.status === 403) throw new Error("LOGIN");
  if (r.status === 202) throw new Error(tr("Dein Konto bei DieSchulApp verlangt einen zweiten Faktor. Das kann Gong noch nicht."));
  if (r.status !== 200) throw appOdd("Anmeldung", r.status);
  return { schulapp: true, jar, type: 5, id: 1 };
}
const appSave = ({ schulapp, jar, type, id, plan }) => Keychain.set(KEY_TOKEN, JSON.stringify({ schulapp, jar, type, id, plan }));
// Eine abgelaufene Sitzung meldet DieSchulApp mit 403. Dann einmal neu anmelden, auch wenn mehrere Abfragen gleichzeitig laufen
async function appGet(session, path) {
  const lost = r => r.status === 401 || r.status === 403, round = session.round || 0, r = await appCall(session.jar, path);
  // Direkt nach der Anmeldung heißt 403, dass die Schule das nicht freigegeben hat
  if (!lost(r) || session.fresh) return r;
  if ((session.round || 0) === round) {
    session.renew = session.renew || appSession(Keychain.get(KEY_USER), Keychain.get(KEY_PASS)).then(s => { session.jar = s.jar; session.round = round + 1; appSave(session); }).finally(() => { session.renew = null; });
    await session.renew;
  }
  return await appCall(session.jar, path);
}

// Wessen Plan: der eigene oder der eines Kindes, und welche Kurse dazugehören
async function appFind(session) {
  const [me, set] = await Promise.all([appGet(session, `users/me?${iservQuery({ fields: ISERV_ME })}`), appGet(session, "school-settings/").catch(() => ({ status: 0 }))]);
  if (me.status !== 200 || !me.data || typeof me.data !== "object") throw appOdd("Konto", me.status);
  const rights = (Array.isArray(set.data) ? set.data[0] : set.data) || {}, kids = iservList(me.data.children), { child } = S.school;
  const people = kids.map(k => ({ id: String(k.id), name: [k.forename, k.surname].filter(Boolean).join(" ") || String(k.displayname || k.id) }));
  if (people.length > 1 && !people.some(p => p.id === child)) throw smAsk(people, "child");
  const who = kids.length ? kids.find(k => String(k.id) === child) || kids[0] : me.data;
  const list = iservList(who.courses).length ? who.courses : [who.mainCourse], courses = [...new Set(iservList(list).map(c => Number(c.id)).filter(n => n > 0))].sort((a, b) => a - b);
  // Für die Diagnose: nur Aufbau und Anzahl, keine Namen, Fächer oder Räume
  store.appLog = { konto: `${me.status}, Rechte ${set.status} ${rights.timetable_availableForGuardiansAndStudents}/${rights.substitutions_availableForGuardiansAndStudents}, Kurse ${courses.length}, Kinder ${kids.length}` };
  if (rights.timetable_availableForGuardiansAndStudents === false) throw new Error(tr("Deine Schule hat den Stundenplan in DieSchulApp nicht freigegeben."));
  if (!courses.length) throw new Error(tr("In DieSchulApp ist dir noch kein Kurs zugeordnet."));
  session.plan = { courses, subs: rights.substitutions_availableForGuardiansAndStudents !== false, child: kids.length ? Number(who.id) : 0, at: Date.now() };
}
async function appLogin(user, pass) {
  const session = Object.assign(await appSession(user, pass), { fresh: true });
  await appFind(session);
  appSave(session);
  return session;
}
async function appOpen() {
  const s = readKey(KEY_TOKEN), session = s && s.schulapp && s.jar ? s : await appSession(Keychain.get(KEY_USER), Keychain.get(KEY_PASS));
  // Kurse ändern sich selten, spätestens im neuen Schuljahr
  if (!session.plan || Date.now() - session.plan.at > 3 * 864e5) { await appFind(session); appSave(session); }
  return session;
}

// Eine Woche im selben Format wie parseWeek bei WebUntis
async function appWeek(session, mon) {
  const { courses, subs, child } = session.plan;
  const r = await appGet(session, `current-timetable/?${iservQuery({ date: iso(mon), week: "true", substitutions: String(subs), filterBy: `courseSubject.course:in(${courses.join("|")})` })}`);
  if (r.status !== 200 || !r.data || typeof r.data !== "object") throw new Error(`${tr("DieSchulApp hat keinen Stundenplan geschickt")} (${r.status})`);
  const free = iservList(r.data.vacations).map(v => ({ a: iservDay(v.startDate), b: iservDay(v.endDate), name: String(v.name || tr("Ferien")) })).filter(v => v.a && v.b >= v.a);
  session.free = [...(session.free || []), ...free];
  // Eltern bekommen die Stunden nach Kindern sortiert
  const mine = child && Array.isArray(r.data.students) ? r.data.students.filter(s => s && s.student && Number(s.student.id) === child) : [];
  const data = mine.length ? { students: mine } : r.data, raw = iservEntries(data), list = iservLessons(data, mon), out = [], count = {};
  for (const l of list) {
    const kind = l.mark || "std", was = l.was && l.was !== l.subj ? tr("statt {f}", { f: l.was }) : "";
    count[kind] = (count[kind] || 0) + 1;
    if (!(l.e > l.s) || free.some(h => h.a <= l.d && l.d <= h.b)) continue;
    if (l.subj && !store.names[l.subj]) store.names[l.subj] = iservText(l.long) || l.subj;
    out.push({ d: l.d, s: l.s, e: l.e, subj: l.subj, teacher: l.teacher, room: l.room, kind, text: [was, l.note].filter(Boolean).join("\n") || (l.subj || kind === "cancel" ? "" : tr("Vertretung")), fd: 0, fs: 0 });
  }
  const log = store.appLog = store.appLog || {}, add = (k, v) => { log[k] = [...new Set(`${log[k] || ""} ${v}`.split(" "))].filter(Boolean).slice(0, 80).join(" "); };
  add("felder", iservFields(raw));
  add("arten", raw.map(e => String(e.substitutionType || "")).filter(x => /^[\w-]{1,30}$/.test(x)).join(" "));
  log.wochen = { ...log.wochen, [mon]: `${raw.length}/${list.length} ${JSON.stringify(count)} übernommen ${out.length}` };
  for (const k of Object.keys(log.wochen)) if (Number(k) < addDays(toInt(new Date()), -14)) delete log.wochen[k];
  return out.sort((a, b) => a.d - b.d || a.s - b.s);
}
