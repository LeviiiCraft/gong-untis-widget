// ---------- Sdui ----------
// Inoffiziell: dieselben Abfragen wie die Webseite sdui.app. Eine Schule mit type "sdui" läuft hierüber.
// Noch mit keinem echten Konto bestätigt, deshalb findet die Schulsuche Sdui nur in der Beta.
const SDUI_HOST = "api.sdui.app";
const isSdui = () => !!S.school && S.school.type === "sdui";

async function sduiCall(path, { token = "", body = null } = {}) {
  const r = new Request(`https://${SDUI_HOST}/v1/${path}`);
  r.method = body ? "POST" : "GET";
  r.timeoutInterval = 15;
  r.headers = { Accept: "application/json", ...(body ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) };
  if (body) r.body = JSON.stringify(body);
  const text = await r.loadString(), status = (r.response && r.response.statusCode) || 200;
  let json = null;
  try { json = JSON.parse(text); } catch (e) {}
  const errors = json && json.meta && Array.isArray(json.meta.errors) ? json.meta.errors : [];
  return { status, ok: status < 400 && !!json && json.status === "SUCCESS", data: json && json.data, why: clip(strip(errors.map(String).join(" ")), 100) || String(status) };
}
const sduiError = r => new Error(tr("Sdui antwortet gerade nicht richtig ({w}).", { w: r.why }));

async function sduiSchools(text) {
  const r = await sduiCall(`leads?search=${encodeURIComponent(text.trim())}`);
  if (!r.ok) throw sduiError(r);
  return (Array.isArray(r.data) ? r.data : []).filter(s => s && s.slink && s.name && s.has_sdui !== false).slice(0, 25)
    .map(s => ({ type: "sdui", id: s.id, server: SDUI_HOST, login: s.slink, name: s.name, address: s.city || "" }));
}

// Die eigene Nummer steht im Token
function sduiSelf(token) {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return Number(JSON.parse(Data.fromBase64String(part + "=".repeat((4 - part.length % 4) % 4)).toRawString()).sub) || 0;
  } catch (e) { return 0; }
}
// Der Stundenplan hängt nicht an der Nummer aus dem Token, sondern an der des Benutzers, manchmal wohl auch an der Klasse.
// Deshalb der Reihe nach fragen und nehmen, was Stunden liefert. found: false heißt, überall war es leer, zum Beispiel in den Sommerferien
async function sduiPlan(token, me, people, self, child) {
  const ids = l => [].concat(l || []).map(x => Number(x && typeof x === "object" ? x.id : x)).filter(n => n > 0), tries = [];
  const add = (what, kind, list) => { for (const id of list) if (!tries.some(t => t.kind === kind && t.id === id)) tries.push({ what, kind, id }); };
  if (child) add("Kind", "users", [child]);
  else {
    add("Benutzer", "users", ids([me.id, me.user_id]));
    add("Familie", "users", people.map(p => p.id));
    add("Token", "users", ids(self));
    add("Klasse", "grades", ids([me.grade, me.grade_id]).concat(ids(me.grades)));
  }
  if (!tries.length) throw new Error(tr("Kein persönlicher Stundenplan gefunden"));
  const cur = monday(toInt(new Date())), log = [];
  let hit = null;
  for (const t of tries.slice(0, 6)) {
    const r = await sduiCall(`timetables/${t.kind}/${t.id}/timetable?begins_at=${iso(addDays(cur, -14))}&ends_at=${iso(addDays(cur, 13))}`, { token }).catch(() => ({ status: 0 }));
    const n = sduiLessons(r).length;
    log.push(`${t.what}: ${r.status}, ${n}`);
    if (n) { hit = t; break; }
  }
  const t = hit || tries[0];
  return { id: t.id, path: `timetables/${t.kind}/${t.id}/timetable`, found: !!hit, log };
}
const sduiLessons = r => (r.ok && (Array.isArray(r.data) ? r.data : r.data && r.data.lessons)) || [];

// known: Sitzung, bei der der richtige Plan schon gefunden war
async function sduiLogin(user, pass, known = null) {
  const r = await sduiCall("auth/login", { body: { identifier: user, password: pass, showError: true, slink: S.school.login, token: "" } });
  if (r.status >= 500 || [404, 410, 429].includes(r.status)) throw sduiError(r);
  const token = r.ok && r.data && r.data.access_token;
  // Schulen mit der neuen Anmeldung lehnen auch richtige Passwörter ab, deshalb kommt der Grund von Sdui mit
  if (!token) throw Object.assign(new Error("LOGIN"), { why: r.why });
  const until = Date.now() + (Number(r.data.expires_in) || 300) * 1000, keep = s => { Keychain.set(KEY_TOKEN, JSON.stringify(s)); return s; };
  if (known && known.found) return keep({ sdui: true, token, id: known.id, path: known.path, found: true, type: 5, until });
  const [family, own] = await Promise.all(["users/self/family", "users/self"].map(p => sduiCall(p, { token }).catch(() => ({}))));
  const people = (family.ok && Array.isArray(family.data) ? family.data : []).filter(p => p && Number(p.id) > 0)
    .map(p => ({ id: Number(p.id), name: [p.firstname, p.lastname].filter(Boolean).join(" ") || String(p.id) }));
  const me = (own.ok && own.data) || {}, self = sduiSelf(token), mine = [me.id, me.user_id, self].map(Number), others = people.filter(p => !mine.includes(p.id));
  // Zur Familie zählt Sdui auch Eltern. Wer sich selbst anmeldet, muss deshalb auch den eigenen Plan wählen können
  const { child } = S.school, isMe = child === "selbst" || mine.includes(child);
  if (others.length > 1 && !isMe) askChild([{ id: "selbst", name: tr("Mein eigener Plan") }, ...others]);
  else if (others.length > 1) KIDS = [{ id: "selbst", name: tr("Mein eigener Plan") }, ...others];
  if (child && !isMe && !people.some(p => p.id === child)) throw new Error(tr("Kein persönlicher Stundenplan gefunden"));
  const plan = await sduiPlan(token, me, isMe ? [] : others, self, isMe ? null : child);
  // Für die Diagnose: welche Wege es gab und welche Felder Sdui nennt, ohne deren Inhalt
  sduiLog = { versuche: plan.log, familie: people.length, felder: Object.keys(me).slice(0, 60).join(" ") };
  return keep({ sdui: true, token, id: plan.id, path: plan.path, found: plan.found, type: 5, until });
}
let sduiLog = null;
function sduiFresh() {
  const s = readKey(KEY_TOKEN);
  return sduiLogin(Keychain.get(KEY_USER), Keychain.get(KEY_PASS), s && s.sdui && s.path ? s : null);
}
// Hat sich herausgestellt, dass der Plan woanders liegt, gelten die alten, leeren Wochen nicht mehr
function sduiReady(session) {
  if (sduiLog) store.sduiLog = sduiLog;
  if (store.sduiPath !== session.path) Object.assign(store, { sduiPath: session.path, weeks: {}, holidays: [], seen: null, sdui: {} });
}
// Die letzte Sitzung weiterverwenden, damit sich nicht jedes Widget neu anmeldet
async function sduiOpen() {
  const s = readKey(KEY_TOKEN);
  return s && s.sdui && s.path && s.until - 60e3 > Date.now() ? s : await sduiFresh();
}

// Sdui gibt höchstens 28 Tage auf einmal her. Vier Wochen teilen sich deshalb eine Abfrage
async function sduiWeek(session, mon) {
  const cur = monday(toInt(new Date())), from = addDays(cur, Math.floor(dayDiff(cur, mon) / 28) * 28);
  session.blocks = session.blocks || {};
  const all = await (session.blocks[from] = session.blocks[from] || sduiLoad(session, from, addDays(from, 27)));
  const list = all.filter(p => p.d >= mon && p.d <= addDays(mon, 6));
  // Ein Tester sah in Sdui Stunden, die in der Vier-Wochen-Abfrage fehlten. Eine leere Woche deshalb einzeln nachfragen
  return list.length || from !== cur ? list : await sduiLoad(session, mon, addDays(mon, 6));
}
async function sduiLoad(session, from, to) {
  const path = `${session.path}?begins_at=${iso(from)}&ends_at=${iso(to)}`, sent = session.token;
  let r = await sduiCall(path, { token: sent });
  if (r.status === 401) {
    // Abgelaufen: einmal neu anmelden, auch wenn mehrere Abfragen gleichzeitig laufen
    if (session.token === sent) {
      session.renew = session.renew || sduiFresh().then(s => { session.token = s.token; }).finally(() => { session.renew = null; });
      await session.renew;
    }
    r = await sduiCall(path, { token: session.token });
  }
  if (!r.ok || !r.data || !(Array.isArray(r.data) || Array.isArray(r.data.lessons))) throw new Error(`${tr("Sdui hat keinen Stundenplan geschickt")} (${r.why})`);
  const raw = sduiLessons(r), { list, free } = sduiParse(raw), count = l => l.reduce((o, k) => ({ ...o, [k]: (o[k] || 0) + 1 }), {});
  // Für die Diagnose: roh geschickt, übernommen und frei
  store.sdui = { ...store.sdui, [`${from}-${to}`]: { roh: count(raw.map(l => { const t = l ? Number(l.begins_at) : 0; return `${t > 0 ? toInt(new Date(t * 1000)) : "ohne Zeit"} ${clip(String((l && l.kind) || "-"), 24)}`; })), da: count(list.map(p => p.d)), frei: free.map(h => `${h.a}-${h.b}`) } };
  for (const k of Object.keys(store.sdui)) if (Number(k.slice(9)) < addDays(toInt(new Date()), -14)) delete store.sdui[k];
  session.free = [...(session.free || []), ...free];
  return list;
}

// Bringt die Stunden in dasselbe Format wie parseWeek bei WebUntis. free sind Ferien und freie Tage
function sduiParse(lessons) {
  const list = [], free = [], names = l => (l || []).map(x => x && (x.shortcut || x.name)).filter(Boolean).join(", ");
  for (const l of lessons) {
    const a = l ? Number(l.begins_at) : 0, b = l ? Number(l.ends_at) : 0;
    if (!(a > 0 && b > a)) continue;
    const start = new Date(a * 1000), end = new Date(b * 1000), d = toInt(start), clock = x => x.getHours() * 100 + x.getMinutes();
    const m = l.meta || {}, code = String(l.kind || "").toUpperCase(), course = (l.course && l.course.subject) || {};
    const long = String(course.name || m.displayname || ""), subj = String(m.shortname || course.shortcut || m.displayname || course.name || "").trim();
    // Endet ein freier Tag um Mitternacht, gehört der nächste nicht mehr dazu
    if (code === "HOLIDAY") { free.push({ a: d, b: toInt(new Date(b * 1000 - 1000)), name: String(m.displayname || tr("Ferien")) }); continue; }
    const kind = /^CANC/.test(code) ? "cancel" : /EXAM|TEST/.test(code) ? "exam" : code === "EVENT" ? "event" : /ROOM|BOOKABLE/.test(code) ? "room"
      : ["SUBSTITUTION", "TEACHER_SWITCH", "GRADE_MISSING"].includes(code) ? "subst" : /^(ADDITIONAL|EXTRA)/.test(code) ? "add" : "std";
    // Ganztägige Termine würden Schulbeginn und Schluss verschieben
    if (toInt(end) !== d || (kind === "event" && b - a > 8 * 3600)) continue;
    if (kind !== "event" && subj) store.names[subj] = long || subj;
    // Unbekannte Arten bleiben normale Stunden, der Text von Sdui erklärt sie
    const text = clip(strip(l.comment) || (kind === "event" ? long || subj : /^(|REGULAR)$/.test(code) ? "" : String(m.displayname_kind || "")), 200);
    list.push({ d, s: clock(start), e: clock(end), subj: kind === "event" ? "" : subj, teacher: names(l.teachers), room: names(l.bookables), kind, text, fd: 0, fs: 0 });
  }
  return { list, free };
}
// Sdui nennt Ferien oft Tag für Tag. Gleiche Namen mit höchstens einem Wochenende dazwischen sind ein Zeitraum
function sduiHolidays(free, today) {
  const out = [];
  for (const h of [...free].sort((x, y) => x.a - y.a)) {
    const last = out.find(o => o.name === h.name && dayDiff(o.b, h.a) <= 3);
    if (last) last.b = Math.max(last.b, h.b);
    else out.push({ ...h });
  }
  return out.filter(h => h.b >= today).slice(0, 12);
}
