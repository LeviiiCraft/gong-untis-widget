// ---------- IServ ----------
// Inoffiziell: Gong fragt dasselbe ab wie die Webseite der Schule. Eine Schule mit type "iserv" läuft hierüber.
// Wege und Felder nach dem freien Projekt Ranzenpost (github.com/githuber110/ranzenpost). Dafür gilt:
//   MIT License
//
//   Copyright (c) 2026 githuber110
//
//   Permission is hereby granted, free of charge, to any person obtaining a copy
//   of this software and associated documentation files (the "Software"), to deal
//   in the Software without restriction, including without limitation the rights
//   to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
//   copies of the Software, and to permit persons to whom the Software is
//   furnished to do so, subject to the following conditions:
//
//   The above copyright notice and this permission notice shall be included in all
//   copies or substantial portions of the Software.
//
//   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
//   IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
//   FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
//   AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
//   LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
//   OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
//   SOFTWARE.
// IServ hat zwei Stundenplan-Module: das neue, bunte aus der Schul-App ("app") und das alte, schlichte ("alt").
// Noch mit keinem echten Konto bestätigt, deshalb findet Gong IServ-Adressen nur in der Beta.
const isIserv = () => !!S.school && S.school.type === "iserv";
const ISERV_HOST = /^(?=.{4,253}$)(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;
const ISERV_API = "/iserv/dieschulapp/api/1.0/", ISERV_ALT = "/iserv/time-table/";
const iservQuery = o => Object.entries(o).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");

// ----- Anfragen -----
// Ein Verweis auf derselben Seite, ausgeschrieben. JavaScript in Scriptable kennt kein URL
function iservLink(to, from) {
  to = String(to || "").trim();
  if (/^[a-z][a-z0-9+.-]*:/i.test(to)) return to;
  const [, root, path] = from.match(/^(https:\/\/[^/?#]+)([^?#]*)/);
  return to.startsWith("//") ? `https:${to}` : to.startsWith("/") ? root + to : to.startsWith("?") ? root + path + to : to ? root + path.replace(/[^/]*$/, "") + to : from;
}
const iservHostOf = url => ((String(url).match(/^https:\/\/([a-z0-9.-]+)(?:[/?#]|$)/i) || [])[1] || "").toLowerCase();
const iservPath = url => url.replace(/^https:\/\/[^/]+|[?#].*$/g, "");
// Wohin eine Zwischenseite sofort weiterleitet. Was nur ohne JavaScript gilt oder erst nach Minuten neu lädt, zählt nicht
function iservRefresh(text) {
  if (!/http-equiv=["']?refresh/i.test(text)) return "";
  const doc = parseHTML(text.replace(/<noscript[\s\S]*?<\/noscript\s*>/gi, "")), n = nodes(doc, k => k.tag === "meta" && /^refresh$/i.test(k.attr["http-equiv"] || ""))[0];
  const m = n && !nodes(doc, k => k.attr.name === "_password").length && (n.attr.content || "").match(/^\s*[0-5](?:\.\d+)?\s*[;,]\s*url\s*=\s*['"]?([^'"]+)/i);
  return m ? m[1].trim() : "";
}
// Weiterleitungen folgt Gong selbst, damit Passwort und Cookies nie an einen anderen Server gehen.
// anyHost nur für die Suche nach der Adresse, da ist noch nichts Geheimes im Spiel
async function iservGo(url, jar, { form = null, json = false, anyHost = false } = {}) {
  const home = iservHostOf(url);
  for (let i = 0; i < 12; i++) {
    const host = iservHostOf(url);
    if (!ISERV_HOST.test(host) || (host !== home && !anyHost)) throw new Error(tr("IServ leitet zu einer fremden Anmeldung weiter ({w}). Das kann Gong noch nicht.", { w: clip(host || "?", 60) }));
    const r = new Request(url), cookies = Object.entries(jar).map(([k, v]) => `${k}=${v}`).join("; ");
    let to = "";
    r.method = form ? "POST" : "GET";
    r.timeoutInterval = anyHost ? 8 : 15;
    r.onRedirect = next => { to = next.url; return null; };
    r.headers = { Accept: json ? "application/json" : "text/html,*/*", ...(form ? { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" } : {}), ...(cookies ? { Cookie: cookies } : {}) };
    if (form) r.body = Object.entries(form).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join("&");
    const text = await r.loadString(), status = (r.response && r.response.statusCode) || 200;
    for (const c of (r.response && r.response.cookies) || []) if (c && c.name) { if (c.value && c.value !== "deleted") jar[c.name] = c.value; else delete jar[c.name]; }
    if (status === 429) throw new Error(tr("IServ bekommt gerade zu viele Anfragen. Versuch es in ein paar Minuten noch mal."));
    // Nach der Anmeldung leitet IServ einmal über die Seite selbst weiter statt über den Server
    if (!to && !json) to = iservRefresh(text);
    if (!to) return { status, text, url };
    url = iservLink(to, url).replace(/#.*$/, "");
    form = null;
  }
  throw iservOdd("Umleitung", { status: 0 });
}
const iservOdd = (step, r) => new Error(tr("IServ hat anders geantwortet als erwartet ({w}).", { w: `${step}, ${r.status}` }));
// Ein Formular samt versteckter Felder. has entscheidet, welches gemeint ist
function iservForm(page, has) {
  for (const f of nodes(parseHTML(page.text), n => n.tag === "form")) {
    const fields = {};
    for (const n of nodes(f, k => k.tag === "input" && !!k.attr.name && !/^(submit|button)$/i.test(k.attr.type || ""))) fields[n.attr.name] = n.attr.value || "";
    if (has(fields)) return { action: iservLink(f.attr.action, page.url), fields };
  }
  return null;
}
const iservLoginForm = page => iservForm(page, f => "_password" in f);
const iservCodeForm = page => iservForm(page, f => "otp" in f || Object.keys(f).some(k => k.startsWith("two_factor_login_form[")));

// Die Anmeldeseite. Scriptable merkt sich Cookies offenbar auch selbst: Ist von vorher noch jemand angemeldet, zeigt IServ kein Formular.
// Dann erst abmelden, damit nie die alte Sitzung für ein anderes Konto gilt. Die zweite Adresse löscht auch „Angemeldet bleiben“
async function iservStart(host, opts = {}) {
  let jar = {}, page = await iservGo(`https://${host}/iserv/`, jar, opts);
  if (page.status === 200 && !iservLoginForm(page) && iservPath(page.url).startsWith("/iserv/")) {
    const home = `https://${iservHostOf(page.url)}/iserv/`;
    for (const path of ["app/logout", "auth/logout?finished=1"]) await iservGo(home + path, jar, opts).catch(() => {});
    jar = {};
    page = await iservGo(home, jar, opts);
  }
  return { jar, page, form: iservLoginForm(page) };
}

// Ein Verzeichnis aller Schulen gibt es bei IServ nicht. Gong nimmt die Adresse oder die IServ-Mailadresse, vorname.nachname@schule.de
async function iservFromURL(text) {
  const host = String(text).trim().toLowerCase().replace(/^https?:\/\//, "").replace(/[/?#].*$/, "").replace(/^.*@/, "");
  if (!ISERV_HOST.test(host) || /(^|\.)webuntis\.com$/.test(host)) return null;
  for (const h of [host, ...(/^(www|iserv)\./.test(host) ? [] : [`iserv.${host}`]), ...(host.startsWith("www.") ? [host.slice(4), `iserv.${host.slice(4)}`] : [])]) {
    const start = await iservStart(h, { anyHost: true }).catch(() => null);
    if (start && start.form && iservPath(start.page.url).startsWith("/iserv/")) { const server = iservHostOf(start.page.url); return { type: "iserv", server, login: server, name: server, address: "IServ" }; }
  }
  return null;
}

// ----- Anmelden -----
async function iservSession(user, pass, code = "") {
  const host = S.school.server, { jar, page: start, form } = await iservStart(host);
  if (!form) throw iservOdd("Anmeldung", start);
  const send = (f, more) => iservGo(f.action, jar, { form: { ...f.fields, ...more, ...("_remember_me" in f.fields ? { _remember_me: "on" } : {}) } });
  // Wer die Mailadresse eingibt, meint den Teil davor
  let page = await send(form, { _username: user.replace(/@.*$/, ""), _password: pass });
  if (page.status >= 500) throw iservOdd("Anmeldung", page);
  const two = iservCodeForm(page);
  if (two) {
    if (!code) throw new Error("CODE");
    const digits = Object.fromEntries(code.split("").map((c, i) => [`two_factor_login_form[two_factor_code_digit_${i + 1}]`, c]).filter(([k]) => k in two.fields));
    page = await send(two, { ...digits, ...("otp" in two.fields ? { otp: code } : {}) });
    if (iservCodeForm(page) || iservLoginForm(page)) throw new Error("CODE");
  } else if (iservLoginForm(page)) {
    const text = wordsOf(parseHTML(page.text)).toLowerCase();
    if (/gesperrt|zu viele|locked/.test(text)) throw new Error(tr("IServ hat dein Konto nach zu vielen Versuchen kurz gesperrt. Warte ein paar Minuten."));
    if (/standardpasswort/.test(text)) throw new Error(tr("Du hast in IServ noch das Startpasswort. Ändere es zuerst auf der Seite deiner Schule."));
    throw new Error("LOGIN");
  }
  if (!jar.IServSession) throw iservOdd("Sitzung", page);
  return { iserv: true, host, jar, type: 5, id: 1 };
}
function iservSave(session) {
  const { iserv, host, jar, type, id, plan } = session;
  if (!session.setup) Keychain.set(KEY_TOKEN, JSON.stringify({ iserv, host, jar, type, id, plan }));
}
// Abgelaufen: Mit dem gemerkten Cookie öffnet IServ meist ohne Passwort eine neue Sitzung, das erspart auch den Zwei-Faktor-Code
async function iservRenew(session) {
  const page = await iservGo(`https://${session.host}/iserv/`, session.jar);
  if (iservLoginForm(page) || iservCodeForm(page)) {
    // Beim Einrichten steht im Schlüsselbund womöglich noch das Konto eines anderen Portals, das darf nie hierher
    if (session.setup) throw iservOdd("Sitzung", page);
    session.jar = (await iservSession(Keychain.get(KEY_USER), Keychain.get(KEY_PASS))).jar;
  }
  iservSave(session);
}
// Eine Seite oder Abfrage aus IServ. Ist die Sitzung abgelaufen, einmal erneuern, auch wenn mehrere Abfragen gleichzeitig laufen
async function iservGet(session, path, json = true) {
  const url = `https://${session.host}${path}`, lost = r => r.status === 401 || !!iservLoginForm(r), round = session.round || 0;
  let r = await iservGo(url, session.jar, { json });
  if (lost(r)) {
    if ((session.round || 0) === round) {
      session.renew = session.renew || iservRenew(session).then(() => { session.round = round + 1; }).finally(() => { session.renew = null; });
      await session.renew;
    }
    r = await iservGo(url, session.jar, { json });
    if (lost(r)) throw iservOdd(iservPath(url).replace("/iserv/", ""), r);
  }
  let data = null;
  if (json && r.status === 200) try { data = JSON.parse(r.text); } catch (e) {}
  return { status: r.status, data, text: r.text, path: iservPath(r.url) };
}

// Beim Einrichten kommen mehrere Fragen nacheinander. Dafür meldet sich Gong nur einmal an, ein Zwei-Faktor-Code gilt auch nur einmal
let iservPending = null;
async function iservLogin(user, pass, code = "") {
  const key = JSON.stringify([S.school.server, user, pass]);
  if (!iservPending || iservPending.key !== key || Date.now() > iservPending.until) {
    iservPending = null;
    iservPending = { key, until: Date.now() + 10 * 60e3, session: Object.assign(await iservSession(user, pass, code), { setup: true }) };
  }
  const { session } = iservPending;
  try {
    await iservFind(session);
    const { plan } = session, { zeiten, weg } = S.school, weeks = await iservProbe(session);
    const seen = weeks.flatMap(w => [...w.plain, ...w.cur]).map(l => l.n);
    if (plan.kind === "alt" && !Object.keys(plan.slots).length && !zeiten) throw smAsk(Array.from({ length: Math.min(14, Math.max(8, ...seen)) }, (_, i) => ({ id: i + 1, name: String(i + 1) })), "zeiten");
    const extra = iservParallel(weeks);
    if (extra.length && !weg) throw smAsk(extra, "weg");
    const pairs = S.school.wechsel ? [] : iservPairs(weeks, plan.slots);
    if (pairs.length) throw smAsk(pairs, "wechsel");
  } catch (e) {
    // Gelingt der Rest nicht, beim nächsten Versuch frisch anfangen
    if (e.message !== "WAHL") iservPending = null;
    throw e;
  }
  iservPending = null;
  session.setup = false;
  iservSave(session);
  return session;
}
async function iservOpen() {
  const s = readKey(KEY_TOKEN), session = s && s.iserv && s.jar && s.host === S.school.server ? s : await iservSession(Keychain.get(KEY_USER), Keychain.get(KEY_PASS));
  // Noch nirgends Stunden gefunden, zum Beispiel in den Ferien: ab und zu noch mal in beiden Modulen nachsehen
  if (!session.plan || (!session.plan.found && Date.now() - session.plan.at > 6 * 36e5)) await iservFind(session);
  iservSave(session);
  return session;
}

// ----- Welches Modul? -----
const iservList = x => Array.isArray(x) ? x.filter(e => e && typeof e === "object") : [];
const iservClock = s => { const m = String(s || "").match(/^(\d{1,2}):(\d\d)/); return m ? Number(m[1]) * 100 + Number(m[2]) : 0; };
const ISERV_ME = ["id", "displayname", "forename", "surname", "roles", "mainCourse", "mainCourse.id", "courses", "courses.id", "children", "children.id", "children.displayname", "children.forename", "children.surname",
  "children.mainCourse", "children.mainCourse.id", "children.courses", "children.courses.id"].join(",");
async function iservFind(session) {
  if (session.setup && session.plan && session.childOf === S.school.child) return;
  const soft = p => p.catch(e => { if (["LOGIN", "CODE"].includes(e.message)) throw e; return { status: 0, data: null, text: "", path: "", why: e }; });
  const [me, set, slotList, alt] = await Promise.all([
    soft(iservGet(session, `${ISERV_API}users/me?${iservQuery({ fields: ISERV_ME })}`)), soft(iservGet(session, `${ISERV_API}school-settings/`)),
    soft(iservGet(session, `${ISERV_API}timetable-slots/?${iservQuery({ filterBy: "type:is(lesson)" })}`)), soft(iservGet(session, ISERV_ALT, false))]);
  if ([me, set, slotList, alt].every(r => !r.status)) throw me.why;
  const { child } = S.school, rights = (Array.isArray(set.data) ? set.data[0] : set.data) || {}, self = me.data && typeof me.data === "object" ? me.data : {}, kids = iservList(self.children);
  const ids = u => [...new Set([...iservList(u.courses).map(c => Number(c.id)), ...(iservList(u.courses).length ? [] : [Number((u.mainCourse || {}).id)])].filter(n => n > 0))].sort((a, b) => a - b);
  const slots = Object.fromEntries(iservList(slotList.data).map(s => [Number(s.number), [iservClock(s.startTime), iservClock(s.endTime)]]).filter(([n, t]) => n >= 0 && t[1] > t[0]));
  const page = parseHTML(alt.text), altOK = alt.status === 200 && alt.path.startsWith(ISERV_ALT) && nodes(page, n => /^timetable-/.test(n.attr.id || "")).length > 0;
  const options = nodes(page, n => n.tag === "select" && n.attr.id === "timetable-filter-child-select").flatMap(n => nodes(n, o => o.tag === "option" && !!o.attr.value)).map(o => ({ id: o.attr.value, name: wordsOf(o) }));
  const appOK = me.status === 200 && rights.timetable_availableForGuardiansAndStudents !== false && (kids.length ? kids : [self]).some(u => ids(u).length);
  // Für die Diagnose: nur Aufbau und Anzahl, keine Namen, Fächer oder Räume
  const log = session.log = { app: `${me.status}, Rechte ${set.status} ${rights.timetable_availableForGuardiansAndStudents}/${rights.substitutions_availableForGuardiansAndStudents}, Kurse ${ids(self).length}, Kinder ${kids.length}, Zeiten ${slotList.status} ${Object.keys(slots).length}`,
    alt: `${alt.status}, ${altOK ? "erkannt" : "nicht erkannt"}, Kinder ${options.length}`, versuche: [] };
  const people = appOK && kids.length ? kids.map(k => ({ id: String(k.id), name: [k.forename, k.surname].filter(Boolean).join(" ") || String(k.displayname || k.id) })) : altOK ? options : [];
  if (people.length > 1) askChild(people);
  const who = people.length ? people.find(p => p.id === child) || people[0] : null, tries = [];
  const user = appOK && kids.length ? kids.find(k => String(k.id) === who.id) : self;
  if (appOK && ids(user).length) tries.push({ kind: "app", courses: ids(user), subs: rights.substitutions_availableForGuardiansAndStudents === true });
  // Beide Module kennen ein Kind unter verschiedenen Nummern, der Name verbindet sie. Lieber kein Plan als der vom Geschwisterkind
  const words = s => String(s).toLowerCase().split(/[\s,]+/).filter(Boolean).sort().join(" "), same = who && (options.find(o => o.id === who.id) || options.find(o => words(o.name) === words(who.name)) || (people.length === 1 && options.length === 1 ? options[0] : null));
  if (altOK && (!options.length || same || !who)) tries.push({ kind: "alt", child: same ? same.id : "" });
  if (!tries.length) throw new Error(`${tr("In IServ ist kein Stundenplan freigeschaltet, den Gong lesen kann.")} (${me.status}, ${set.status}, ${alt.status})`);
  let found = null;
  for (const t of tries) {
    Object.assign(session, { plan: { ...t, slots, at: Date.now(), found: false }, raw: {} });
    const n = await iservProbe(session).then(w => w.reduce((sum, x) => sum + x.cur.length + x.plain.length, 0), e => { log.versuche.push(`${t.kind}: ${clip(String(e.message || e), 80)}`); t.error = e; return -1; });
    if (n >= 0) log.versuche.push(`${t.kind}: ${n}`);
    if (n > 0) { session.plan.found = true; found = session.plan; break; }
  }
  if (!found) {
    const open = tries.find(t => !t.error);
    if (!open) throw tries[0].error;
    const { error, ...plan } = open;
    Object.assign(session, { plan: { ...plan, slots, at: Date.now(), found: false }, raw: {} });
  }
  session.childOf = child;
}
// Mehrere Wochen, damit auch in kurzen Ferien etwas zu sehen ist
const iservProbe = session => Promise.all([0, 7, 14, 21].map(n => iservRaw(session, addDays(monday(toInt(new Date())), n))));

// ----- Stunden lesen -----
// Eine Woche: cur ist der Plan mit Vertretungen, plain der reguläre, changes die einzelnen Änderungen des alten Moduls
function iservRaw(session, mon) {
  session.raw = session.raw || {};
  return session.raw[mon] = session.raw[mon] || (session.plan.kind === "app" ? iservApp : iservAlt)(session, mon);
}
function iservFail(session, mon, r) {
  // Vielleicht hat die Schule das Modul gewechselt, dann beim nächsten Laden neu suchen. Ferne Wochen dürfen fehlen
  if (mon === monday(toInt(new Date()))) { Object.assign(session.plan, { found: false, at: 0 }); iservSave(session); }
  return new Error(`${tr("IServ hat keinen Stundenplan geschickt")} (${session.plan.kind}, ${r.status})`);
}
async function iservApp(session, mon) {
  const { courses, subs } = session.plan;
  const ask = s => iservGet(session, `${ISERV_API}current-timetable/?${iservQuery({ date: iso(mon), week: "true", substitutions: String(s), filterBy: `courseSubject.course:in(${courses.join("|")})` })}`);
  const [r, regular] = await Promise.all([ask(!!subs), subs ? ask(false).catch(() => ({})) : {}]);
  if (!r.data || typeof r.data !== "object") throw iservFail(session, mon, r);
  const free = iservList(r.data.vacations).map(v => ({ a: iservDay(v.startDate), b: iservDay(v.endDate), name: String(v.name || tr("Ferien")) })).filter(v => v.a && v.b >= v.a);
  session.free = [...(session.free || []), ...free];
  const raw = iservEntries(r.data);
  return { cur: iservLessons(r.data, mon), plain: regular.data ? iservLessons(regular.data, mon) : [], changes: [], free, log: { felder: iservFields(raw) } };
}
const iservEntries = d => (Array.isArray(d.students) ? iservList(d.students).flatMap(s => iservList(s.entries)) : iservList(d.entries));
function iservLessons(data, mon) {
  const seen = new Set(), out = [];
  for (const e of iservEntries(data)) {
    // Bei einem Ausfall steht die eigentliche Stunde in originalTimeTableEntry
    const mark = iservMark(e), first = e.originalTimeTableEntry || {}, x = mark === "cancel" && first.courseSubject ? first : e, c = x.courseSubject || {}, subj = c.subject || {}, slot = e.timeTableSlot || first.timeTableSlot || {}, n = Number(slot.number);
    const date = iservDay(e.date), at = e.weekday ?? first.weekday, day = date ? dayDiff(mon, date) : at === undefined || at === null ? -1 : Number(at), key = `${e.id}/${day}/${n}/${mark}`;
    if (!(day >= 0 && day < 7) || !(n >= 0) || (e.id && seen.has(key))) continue;
    seen.add(key);
    const code = String(subj.acronym || subj.name || "").trim();
    out.push({ d: addDays(mon, day), n, s: iservClock(slot.startTime), e: iservClock(slot.endTime), subj: iservText(code), long: String(subj.name || ""), teacher: iservList(c.teachers).map(t => String(t.externalId || t.surname || t.displayname || "").trim()).filter(Boolean).sort().join(", "),
      room: iservText((x.room || {}).name), group: String((c.course || {}).name || ""), id: e.id || "", course: c.id || "", mark,
      was: iservText((((first.courseSubject || {}).subject) || {}).acronym || (((first.courseSubject || {}).subject) || {}).name), note: clip(strip(String(e.message || e.displayText || "")), 200) });
  }
  return out;
}
// DieSchulApp nennt die Art in substitutionType. Fehlt das Feld, achtet Gong auf alles, dessen Name danach klingt
const ISERV_OFF = /cancel|entf[aä]ll|ausfall|dropped/i, ISERV_NEW = /substitut|vertret/i;
function iservMark(e) {
  let mark = "";
  const type = e && typeof e.substitutionType === "string" ? e.substitutionType : "", parts = (e && e.changedParts) || {};
  if (type) return /cancel|school-event|class-absence/.test(type) ? "cancel" : type === "created" ? "add" : parts.room && !parts.subject && !parts.teachers ? "room" : "subst";
  for (const [k, v] of Object.entries(e || {})) {
    if (!v || (typeof v === "object" && !Object.keys(v).length)) continue;
    const says = typeof v === "string" && (ISERV_NEW.test(k) || /type|status|state|kind/i.test(k)) ? v : "";
    if (ISERV_OFF.test(k) || ISERV_OFF.test(says) || (ISERV_NEW.test(k) && typeof v === "object" && iservMark(v) === "cancel")) return "cancel";
    if (ISERV_NEW.test(k) || ISERV_NEW.test(says)) mark = "subst";
  }
  return mark;
}
// Feldnamen zwei Ebenen tief, für die Diagnose. Inhalte bleiben draußen
const iservFields = list => [...new Set(list.flatMap(e => Object.entries(e).flatMap(([k, v]) => [k, ...(v && typeof v === "object" && !Array.isArray(v) ? Object.keys(v).map(x => `${k}.${x}`) : [])])))].filter(k => /^[a-z_][\w.-]{0,60}$/i.test(k)).slice(0, 60).join(" ");
const iservDay = s => { const a = String(s || "").match(/^(\d{4})-(\d\d)-(\d\d)/), b = String(s || "").match(/^(\d\d?)\.(\d\d?)\.(\d{4})/); return a ? Number(a[1] + a[2] + a[3]) : b ? Number(b[3]) * 10000 + Number(b[2]) * 100 + Number(b[1]) : 0; };
// Untis schreibt für "leer" gern Striche oder Fragezeichen
const iservText = s => { const x = String(s === null || s === undefined ? "" : s).trim(); return /^[-+?–—\s]*$/.test(x) ? "" : x; };

async function iservAlt(session, mon) {
  const { child } = session.plan, day = d => iso(d).split("-").reverse().join(".");
  const filter = { startDate: day(mon), endDate: day(addDays(mon, 6)), classes: [], teachers: [], rooms: [], ...(child ? { child } : {}) };
  const r = await iservGet(session, `${ISERV_ALT}data?${iservQuery({ filter: JSON.stringify(filter), ...(child ? { childId: child } : {}) })}`), data = r.data && r.data.data;
  if (!data || !Array.isArray(data.timetable)) throw iservFail(session, mon, r);
  const read = l => iservList(l).map(x => ({ d: iservDay(x.date), n: x.period === null || x.period === undefined || x.period === "" ? -1 : Number(x.period), s: 0, e: 0, subj: iservText(x.subject), teacher: iservText(x.teacher), room: iservText(x.room), group: String(x.class || ""), id: x.id || "", course: "", mark: "" }))
    .filter(l => l.d >= mon && l.d <= addDays(mon, 6) && l.n >= 0);
  const changes = iservList(r.data["plain-changes"]).concat(iservList(data["orphan-changes"]));
  return { cur: read(data.timetable), plain: read(r.data["plain-timetable"]), changes, free: [], log: { felder: iservFields(data.timetable.slice(0, 50)), änderungen: iservFields(changes), arten: [...new Set(changes.flatMap(c => [].concat(c.change_types || c.type || [])).map(String))].filter(x => /^[\w-]{1,20}$/.test(x)).join(" ") } };
}

// ----- Änderungen erkennen -----
const iservTeachers = s => s.split(/,\s*/).filter(Boolean).sort().join();
function iservKind(now, old) {
  if (!old) return "add";
  return now.subj !== old.subj || iservTeachers(now.teacher) !== iservTeachers(old.teacher) ? "subst" : now.room !== old.room ? "room" : "std";
}
// Vergleicht den Plan mit Vertretungen mit dem regulären: gleiche Stunde suchen, erst genau, dann immer lockerer
function iservRows({ cur, plain, changes }, app) {
  const same = cur.map(now => ({ now, old: now, kind: "std", text: "" }));
  let rows = same;
  if (plain.length && cur.length) {
    const left = [...plain], rules = [(a, b) => a.id && a.id === b.id, (a, b) => a.course && a.course === b.course, (a, b) => a.subj === b.subj && a.teacher === b.teacher && a.room === b.room, (a, b) => a.subj === b.subj && a.teacher === b.teacher,
      (a, b) => a.subj === b.subj && a.room === b.room, (a, b) => a.subj === b.subj, () => true];
    rows = cur.map(now => ({ now, old: null, text: "" }));
    for (const rule of rules) for (const r of rows) {
      const i = r.old ? -1 : left.findIndex(o => o.d === r.now.d && o.n === r.now.n && rule(r.now, o));
      if (i >= 0) r.old = left.splice(i, 1)[0];
    }
    for (const r of rows) { if (r.old && !r.now.subj) r.now = { ...r.now, subj: r.old.subj, long: r.old.long }; r.kind = iservKind(r.now, r.old); }
    rows.push(...left.map(old => ({ now: old, old, kind: "cancel", text: "" })));
    // Weicht mehr als die Hälfte ab, passen die beiden Pläne nicht zusammen, etwa nach einem Stundenplanwechsel
    if (app && rows.filter(r => r.kind !== "std").length * 2 > Math.max(cur.length, plain.length)) rows = same;
  }
  const marked = rows.filter(r => r.now.mark);
  if (marked.length * 2 <= rows.length) for (const r of marked) { if (r.now.mark === "cancel") r.kind = "cancel"; else if (r.kind === "std") r.kind = r.now.mark; }
  return cur.length || app ? iservApply(rows, changes) : rows;
}
// Das alte Modul nennt jede Änderung noch mal einzeln, mit Hinweistext und manchmal, bevor sie im Plan steht
function iservApply(rows, changes) {
  const groups = v => [].concat(v || []).flatMap(x => String(x).split(/[,;]/)).map(x => x.trim()).filter(Boolean), meet = (a, b) => !a.length || !b.length || a.some(x => b.includes(x)), shown = [...new Set(rows.flatMap(r => groups(r.now.group)))];
  for (const c of [...changes].sort((a, b) => String(a.updated || "").localeCompare(String(b.updated || "")))) {
    const d = iservDay(c.date), a = Number(c.periodStart || c.period), b = Math.min(a + 15, Math.max(a, Number(c.periodEnd) || a)), long = "origSubject" in c || "substitutionSubject" in c;
    const old = iservText(long ? c.origSubject : c.subject), by = iservText(long ? c.origTeacher : c.teacher), at = iservText(long ? c.origRoom : c.room), text = clip(strip(c.text), 200);
    const next = { subj: iservText(c.substitutionSubject), teacher: iservText(c.substitutionTeacher), room: iservText(c.substitutionRoom) };
    const off = [].concat(c.change_types || [], c.type || []).some(x => ISERV_OFF.test(x)) || (long && !next.subj && !next.teacher && !next.room);
    if (!d || !(a >= 0)) continue;
    for (let n = a; n <= b; n++) {
      const slot = rows.filter(r => r.now.d === d && r.now.n === n);
      if (!old) {
        if (next.subj && !off && meet(groups(c.substitutionClass), shown) && !slot.some(r => r.now.subj === next.subj)) rows.push({ now: { d, n, s: 0, e: 0, group: "", ...next }, old: null, kind: "add", text });
        else for (const r of slot.filter(r => r.now.subj === next.subj)) r.text = r.text || text;
        continue;
      }
      let hit = slot.filter(r => [r.old, r.now].some(l => l && l.subj === old && (!by || !l.teacher || l.teacher === by)) && meet(groups(c.origClass || c.class), groups((r.old || r.now).group)));
      if (hit.length > 1) hit = hit.filter(r => at && (r.old || r.now).room === at);
      if (hit.length !== 1) continue;
      const r = hit[0], was = r.old || r.now;
      r.text = [...new Set([...r.text.split("\n"), text])].filter(Boolean).join("\n");
      if (off) { r.kind = "cancel"; continue; }
      if (!long) { if (r.kind === "std") r.kind = "subst"; continue; }
      // Nennt die Schule nicht, wer vertritt, steht dort lieber niemand als die falsche Lehrkraft
      const hidden = "substitutionTeacher" in c && !next.teacher && ((next.subj && next.subj !== old) || !next.room || next.room === at);
      r.now = { ...r.now, long: "", ...Object.fromEntries(Object.entries(next).filter(([, v]) => v)), ...(hidden ? { teacher: "" } : {}) };
      const kind = iservKind(r.now, was);
      r.kind = kind === "std" || hidden ? "subst" : kind;
    }
  }
  return rows;
}

// ----- Kurse und Uhrzeiten -----
const iservKey = l => `${l.subj}|${l.teacher}`;
// Zwei Lehrkräfte zusammen in einer Stunde stehen in IServ als zwei Einträge
const iservTeam = (a, b) => a.subj === b.subj && !!a.room && a.room === b.room;
// Kurse zur gleichen Zeit, Woche für Woche verglichen: Was sich nur abwechselt, ist nicht gleichzeitig
function iservParallel(weeks) {
  const found = {};
  for (const w of weeks) {
    const list = w.plain.length ? w.plain : w.cur;
    for (const l of list) {
      if (!l.subj || !list.some(o => o.d === l.d && o.n === l.n && o.subj && iservKey(o) !== iservKey(l) && !iservTeam(o, l))) continue;
      const f = found[iservKey(l)] = found[iservKey(l)] || { id: iservKey(l), name: l.subj, teacher: l.teacher, at: new Set() };
      f.at.add(`${(weekday(l.d) + 6) % 7}${String(l.n).padStart(2, "0")}`);
    }
  }
  return Object.values(found).map(f => ({ id: f.id, name: f.name, sub: [f.teacher, [...f.at].sort().slice(0, 6).map(x => `${DAYS[(Number(x[0]) + 1) % 7]} ${Number(x.slice(1))}.`).join(", ")].filter(Boolean).join(" · ") })).sort((a, b) => a.name.localeCompare(b.name));
}
// Wer zwei Fächer zur selben Zeit gewählt hat, hat sie meist im Wechsel. IServ sagt nicht, welches wann dran ist, deshalb fragt Gong
// nach dem nächsten Schultag, an dem beide im Plan stehen: { wd, s, e, d, when, subs }
function iservPairs(weeks, slots) {
  const today = toInt(new Date()), weg = new Set(S.school.weg || []), times = iservTimes(slots), free = weeks.flatMap(w => w.free), found = {};
  const lessons = weeks.flatMap(w => (w.plain.length ? w.plain : w.cur)).filter(l => l.subj && l.d >= today && !weg.has(iservKey(l)) && !free.some(h => h.a <= l.d && l.d <= h.b));
  for (const l of lessons.sort((a, b) => a.d - b.d || a.n - b.n)) {
    const subs = [...new Set(lessons.filter(o => o.d === l.d && o.n === l.n).map(o => o.subj))].sort(), t = l.e > l.s ? [l.s, l.e] : times(l.n), key = `${weekday(l.d)}|${subs.join("|")}`, f = found[key];
    if (subs.length !== 2 || !t) continue;
    if (!f) found[key] = { wd: weekday(l.d), s: t[0], e: t[1], d: l.d, when: dayName(l.d), subs };
    else if (f.d === l.d) f.e = Math.max(f.e, t[1]);
  }
  return Object.values(found);
}
// Uhrzeiten aus der Schul-App, sonst die eingetragenen. Für Stunden darüber hinaus rechnet Gong mit 45 Minuten und 5 Minuten Pause
function iservTimes(slots) {
  const known = { ...Object.fromEntries((Array.isArray(S.school.zeiten) ? S.school.zeiten : []).map((t, i) => [i + 1, t])), ...slots }, ns = Object.keys(known).map(Number).sort((a, b) => a - b), clock = m => Math.floor(m / 60) * 100 + m % 60;
  return n => {
    if (known[n]) return known[n];
    if (!ns.length) return null;
    const below = ns.filter(x => x < n).pop(), start = below === undefined ? mins(known[ns[0]][0]) - (ns[0] - n) * 50 : mins(known[below][1]) + 5 + (n - below - 1) * 50;
    return start >= 0 && start + 45 < 1440 ? [clock(start), clock(start + 45)] : null;
  };
}

// Eine Woche im selben Format wie parseWeek bei WebUntis
async function iservWeek(session, mon) {
  const { plan } = session, raw = await iservRaw(session, mon), rows = iservRows(raw, plan.kind === "app"), times = iservTimes(plan.slots), weg = new Set(S.school.weg || []), free = [...raw.free, ...(session.free || []), ...store.holidays];
  // Eine zusätzliche Stunde gehört zu einem abgewählten Kurs, wenn es das Fach sonst nur dort gibt
  const mine = new Set(rows.filter(r => r.old && !weg.has(iservKey(r.old))).map(r => r.old.subj)), other = new Set([...weg].map(k => k.split("|")[0]));
  const out = [], count = {};
  for (const { now, old, kind, text } of rows) {
    const t = now.e > now.s ? [now.s, now.e] : times(now.n);
    // Was sich mit einem anderen Fach abwechselt, bleibt, auch wenn der Kurs beim Einrichten abgewählt wurde
    if ((old ? weg.has(iservKey(old)) : other.has(now.subj) && !mine.has(now.subj)) && !(t && swapsAt(now.d, t[0], t[1]).some(w => w.subs.includes(now.subj)))) continue;
    count[kind] = (count[kind] || 0) + 1;
    // Der Plan selbst weiß nichts von Ferien
    if (!t || free.some(h => h.a <= now.d && now.d <= h.b)) continue;
    if (now.subj && !store.names[now.subj]) store.names[now.subj] = (now.long && iservText(now.long)) || now.subj;
    const team = out.find(o => o.d === now.d && o.s === t[0] && o.e === t[1] && o.kind === kind && now.subj && iservTeam(o, now));
    if (team) { team.teacher = [...new Set([...team.teacher.split(", "), ...now.teacher.split(", ")])].filter(Boolean).join(", "); team.text = team.text || text; continue; }
    out.push({ d: now.d, s: t[0], e: t[1], subj: now.subj, teacher: now.teacher, room: now.room, kind, text: text || (now.subj ? "" : tr("Vertretung")), fd: 0, fs: 0, ...(old && old.subj !== now.subj ? { was: old.subj } : {}) });
  }
  const log = store.iservLog = { ...store.iservLog, ...session.log, modul: plan.kind };
  // Seltene Felder stehen nur in Wochen mit Vertretungen, deshalb über alle Wochen sammeln
  for (const [k, v] of Object.entries(raw.log)) log[k] = [...new Set(`${log[k] || ""} ${v}`.split(" "))].filter(Boolean).slice(0, 80).join(" ");
  log.wochen = { ...log.wochen, [mon]: `${raw.cur.length}/${raw.plain.length}/${raw.changes.length} ${JSON.stringify(count)} übernommen ${out.length}` };
  for (const k of Object.keys(log.wochen)) if (Number(k) < addDays(toInt(new Date()), -14)) delete log.wochen[k];
  return out.sort((a, b) => a.d - b.d || a.s - b.s);
}
