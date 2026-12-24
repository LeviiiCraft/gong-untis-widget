// ---------- EduPage ----------
// Inoffiziell: Gong fragt dasselbe ab wie die Webseite der Schule auf edupage.org. Eine Schule mit type "edupage" läuft hierüber.
// Selbst geschrieben. Die freien EduPage-Projekte stehen unter der GPL, aus ihnen darf hier kein Code stehen.
// Bisher mit einem echten Konto bestätigt. Ein Verzeichnis der Schulen gibt es nicht, deshalb geht es nur über die Adresse.
const isEdu = () => !!S.school && S.school.type === "edupage";
const EDU_HOST = /^[a-z0-9][a-z0-9-]*\.edupage\.org$/;
// Hier kann man sich anmelden, ohne die Adresse der Schule zu kennen. EduPage leitet dann zur Schule weiter
const EDU_ALL = "login1.edupage.org";
const EDU_LOGIN = "/login/?cmd=MainLogin";
const eduOdd = (step, status) => new Error(tr("EduPage hat anders geantwortet als erwartet ({w}).", { w: `${step}, ${status}` }));

// ----- Anfragen -----
// Folgt Weiterleitungen selbst, damit Passwort und Cookies nur an edupage.org gehen. Jede Schule hat ihre eigenen Cookies
async function eduGo(url, jar, { form = null, json = null } = {}) {
  for (let i = 0; i < 8; i++) {
    const host = iservHostOf(url);
    if (!EDU_HOST.test(host)) throw new Error(tr("EduPage leitet zu einer fremden Seite weiter ({w}). Das kann Gong noch nicht.", { w: clip(host || "?", 60) }));
    const r = new Request(url), mine = jar[host] = jar[host] || {}, cookies = Object.entries(mine).map(([k, v]) => `${k}=${v}`).join("; ");
    let to = "";
    r.method = form || json ? "POST" : "GET";
    r.timeoutInterval = 20;
    r.onRedirect = next => { to = next.url; return null; };
    r.headers = { Accept: "*/*", ...(form ? { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" } : json ? { "Content-Type": "application/json" } : {}), ...(cookies ? { Cookie: cookies } : {}) };
    if (form) r.body = iservQuery(form);
    if (json) r.body = JSON.stringify(json);
    const text = await r.loadString(), status = (r.response && r.response.statusCode) || 200;
    for (const c of (r.response && r.response.cookies) || []) if (c && c.name) { if (c.value && c.value !== "deleted") mine[c.name] = c.value; else delete mine[c.name]; }
    if (!to) return { status, text, url, host };
    url = iservLink(to, url).replace(/#.*$/, "");
    form = json = null;
  }
  throw eduOdd("Umleitung", 0);
}
// Das erste vollständige { … } ab einer Stelle. EduPage bettet seine Daten mitten in Seiten und Skripte ein
function eduJSON(text, from) {
  const a = from < 0 ? -1 : text.indexOf("{", from);
  if (a < 0) return null;
  for (let i = a, depth = 0, quoted = false; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === "\\") i++; else if (c === '"') quoted = false; }
    else if (c === '"') quoted = true;
    else if (c === "{") depth++;
    else if (c === "}" && !--depth) { try { return JSON.parse(text.slice(a, i + 1).replace(/[\t\r\n]/g, " ")); } catch (e) { return null; } }
  }
  return null;
}
// Manche Antworten kommen als Base64 mit einem Kürzel davor
const eduPlain = text => /^eq(z|wd):/.test(text) ? Data.fromBase64String(text.replace(/^eq(z|wd):/, "")).toRawString() : text;

// "schule.edupage.org" oder einfach "edupage" für die gemeinsame Anmeldung
async function eduFromURL(text) {
  const host = String(text).trim().toLowerCase().replace(/^https?:\/\//, "").replace(/[/?#].*$/, "");
  if (/^(www\.)?edupage(\.org)?$/.test(host) || host === EDU_ALL) return { type: "edupage", server: EDU_ALL, login: "", name: "EduPage", address: "" };
  if (!EDU_HOST.test(host)) return null;
  const page = await eduGo(`https://${host}${EDU_LOGIN}`, {}).catch(() => null);
  if (!page || page.status !== 200 || !page.text.includes("csrftoken")) return { error: tr("Diese EduPage-Adresse gibt es nicht. Prüf sie noch mal oder gib nur „edupage“ ein.") };
  return { type: "edupage", server: host, login: host.split(".")[0], name: host, address: "" };
}

// ----- Anmelden -----
async function eduRpc(jar, action, params) {
  // eqav = maxEqav heißt für EduPage: einfaches Formular, nicht zusätzlich verpackt
  const r = await eduGo(`https://${S.school.server}${EDU_LOGIN}&akcia=${action}&eqav=7&maxEqav=7`, jar, { form: { rpcparams: JSON.stringify(params) } });
  const j = eduJSON(eduPlain(r.text), 0);
  if (!j) throw eduOdd(action, r.status);
  return j;
}
const eduNo = j => Object.assign(new Error("LOGIN"), { why: clip(strip(j.err && j.err.error_text), 120) });
async function eduSession(user, pass) {
  const jar = {}, start = await eduGo(`https://${S.school.server}${EDU_LOGIN}`, jar);
  if (start.status !== 200) throw eduOdd("Anmeldung", start.status);
  const first = await eduRpc(jar, "getToken", { username: user, edupage: "" });
  if (!first.token) throw eduNo(first);
  const r = await eduRpc(jar, "login", { username: user, password: pass, userToken: first.token, edupage: "", ctxt: "", tu: null, gu: null, au: null });
  if (String(r.needCaptcha || "") === "1") throw new Error("CAPTCHA");
  if (!r.redirectUrl) throw eduNo(r);
  let page = await eduGo(iservLink(r.redirectUrl, start.url), jar);
  if (/twofactor/i.test(page.url)) throw new Error(tr("Dein EduPage-Konto verlangt einen zweiten Faktor. Das kann Gong noch nicht."));
  if (!page.text.includes("userhome(")) page = await eduGo(`https://${page.host}/user/`, jar);
  const data = eduJSON(page.text, page.text.indexOf("userhome(")), uid = String((data && data.userid) || "");
  if (!uid) throw eduOdd("Startseite", page.status);
  const child = (page.text.match(/"loggedChild"\s*:\s*"?(-?\d+)/) || [])[1], parent = /^Rodic/i.test(uid), dbi = data.dbi || {};
  const pick = (table, name) => Object.fromEntries(Object.entries(dbi[table] || {}).filter(([, v]) => v && typeof v === "object").map(([k, v]) => [k, name(v)]));
  return {
    edupage: true, host: page.host, jar: { [page.host]: jar[page.host] }, uid, type: 5, id: Number((parent ? child : (uid.match(/-?\d+$/) || [])[0]) || 0) || 1,
    table: /^Ucitel/i.test(uid) ? "teachers" : "students", parent, gsh: (page.text.match(/gsechash\s*[=:]\s*["']([^"']+)/) || [])[1] || "",
    names: {
      subjects: pick("subjects", v => [String(v.short || v.name || ""), String(v.name || v.short || "")]),
      teachers: pick("teachers", v => String(v.short || v.lastname || v.name || "")),
      classrooms: pick("classrooms", v => String(v.short || v.name || "")),
      events: pick("events", v => [String(v.typ || ""), String(v.name || "")]),
    },
  };
}
function eduSave(session) {
  const { edupage, host, jar, uid, type, id, table, parent, gsh, way } = session;
  Keychain.set(KEY_TOKEN, JSON.stringify({ edupage, host, jar, uid, type, id, table, parent, gsh, way }));
  return session;
}
async function eduLogin(user, pass, known = null) {
  const session = await eduSession(user, pass);
  if (known && known.way && known.uid === session.uid && known.id === session.id) return eduSave({ ...session, way: known.way });
  // Es gibt zwei Wege zum Plan: den eigenen Tagesplan und die Wochenansicht. Welchen ein Konto darf, zeigt nur Ausprobieren
  const cur = monday(toInt(new Date())), log = [], ways = session.parent ? ["woche"] : ["eigen", "woche"];
  let best = null;
  for (const way of ways) {
    const r = await EDU_WAYS[way](session, addDays(cur, -14), addDays(cur, 13)).catch(e => ({ why: clip(String(e.message || e), 80) }));
    log.push(`${way}: ${r.items ? `${r.items.length} an ${new Set(r.items.map(x => x.date)).size} Tagen` : r.why}`);
    if (r.items && (!best || r.items.length)) best = way;
    if (r.items && r.items.length) break;
  }
  session.log = { konto: session.parent ? "Eltern" : session.table, versuche: log };
  if (!best) throw new Error(`${tr("EduPage hat keinen Stundenplan geschickt")} (${log.join("; ")})`);
  return eduSave({ ...session, way: best });
}
// Die letzte Sitzung weiterverwenden, damit sich nicht jedes Widget neu anmeldet. Zu viele Anmeldungen lösen bei EduPage ein Captcha aus
const eduFresh = () => eduLogin(Keychain.get(KEY_USER), Keychain.get(KEY_PASS), readKey(KEY_TOKEN));
async function eduOpen() {
  // Bis 1.9.8 blieben spätere Wochen leer. Die einmal neu laden, statt drei Tage zu warten
  if (store.eduStand !== 2) {
    for (const k of Object.keys(store.weeks)) if (Number(k) > addDays(toInt(new Date()), 7)) store.weeks[k].t = 0;
    store.eduStand = 2;
  }
  const s = readKey(KEY_TOKEN);
  return s && s.edupage && s.way && store.eduNames ? s : await eduFresh();
}

// ----- Stundenplan -----
const eduLost = why => Object.assign(new Error(why), { lost: true });
const eduYear = d => Math.floor(d / 10000) - (Math.floor(d / 100) % 100 < 8 ? 1 : 0);
const EDU_WAYS = {
  // Der persönliche Plan, wie ihn die Startseite zeigt
  async eigen(session, from, to) {
    const root = `https://${session.host}`;
    session.board = session.board || eduGo(`${root}/dashboard/eb.php?mode=ttday`, session.jar).then(p => ({ gpid: Number((p.text.match(/gpid=(\d+)/) || [])[1]) || 0, gsh: (p.text.match(/gsh=([\w-]+)/) || [])[1] || "", status: p.status }));
    const b = await session.board;
    if (!b.gpid || !b.gsh) throw eduLost(`Tagesplan, ${b.status}`);
    const r = await eduGo(`${root}/gcall`, session.jar, { form: { gpid: ++b.gpid, gsh: b.gsh, action: "loadData", user: session.uid, changes: "{}", date: iso(from), dateto: iso(to), _LJSL: "4096" } });
    const text = eduPlain(r.text), at = text.indexOf(`${session.uid}",`), data = eduJSON(text, at < 0 ? -1 : at + session.uid.length);
    if (!data || !data.dates) throw eduLost(`Tagesplan leer, ${r.status}`);
    const items = Object.entries(data.dates).flatMap(([date, d]) => ((d && Array.isArray(d.plan) && d.plan) || []).map(x => ({ ...x, date })));
    return { items, days: Object.keys(data.dates).length };
  },
  // Dieselbe Ansicht wie „Stundenplan“ auf der Seite der Schule
  async woche(session, from, to) {
    const r = await eduGo(`https://${session.host}/timetable/server/currenttt.js?__func=curentttGetData`, session.jar, { json: {
      __args: [null, { year: eduYear(to), datefrom: iso(from), dateto: iso(to), table: session.table, id: String(session.id), showColors: true, showIgroupsInClasses: true, showOrig: true, log_module: "CurrentTTView" }], __gsh: session.gsh } });
    const j = eduJSON(eduPlain(r.text), 0);
    if (!j || !j.r || j.reload) throw eduLost(`Wochenansicht, ${r.status}`);
    if (j.r.error) throw eduLost(`Wochenansicht: ${clip(strip(j.r.error), 60)}`);
    return { items: Array.isArray(j.r.ttitems) ? j.r.ttitems : [], days: 0 };
  },
};
// Ist die Sitzung abgelaufen, einmal neu anmelden, auch wenn mehrere Abfragen gleichzeitig laufen
async function eduLoad(session, from, to) {
  const round = session.round || 0, get = () => EDU_WAYS[session.way](session, from, to);
  try { return await get(); } catch (e) {
    if (!e.lost) throw e;
    if ((session.round || 0) === round) {
      session.renew = session.renew || eduFresh().then(s => { Object.assign(session, s, { board: null, round: round + 1 }); }).finally(() => { session.renew = null; });
      await session.renew;
    }
    return await get().catch(x => { throw new Error(`${tr("EduPage hat keinen Stundenplan geschickt")} (${x.message})`); });
  }
}
// Eine echte Stunde, kein Termin und keine leere Zeile
const eduReal = x => !!x && !["event", "out"].includes(x.type) && !x.main && !!x.subjectid && smTime(x.starttime) >= 0;
const eduDaysOf = items => new Set(items.filter(eduReal).map(x => smDay(x.date)));
// Höchstens vier Abfragen gleichzeitig, sonst hält EduPage uns für einen Angriff
function eduQueue(session, job) {
  const lanes = session.lanes = session.lanes || [0, 0, 0, 0].map(() => Promise.resolve()), n = session.lane = ((session.lane || 0) + 1) % 4;
  const run = lanes[n].then(job);
  lanes[n] = run.catch(() => {});
  return run;
}
// Der Tagesplan nennt für einen längeren Zeitraum oft nur den ersten Tag und lässt die anderen leer.
// Solche Lücken füllt die Wochenansicht. Darf das Konto die nicht sehen, fragt Gong die Tage einzeln ab
async function eduFill(session, mon, from, items, log) {
  const today = toInt(new Date()), cur = monday(today), has = eduDaysOf(items), free = [...store.holidays, ...eduParse(items, store.eduNames || {}).free];
  const gaps = [0, 1, 2, 3, 4].map(n => addDays(mon, n)).filter(d => !has.has(d) && !free.some(h => h.a <= d && d <= h.b));
  // Vergangene Wochen zeigt Gong nicht an
  if (!gaps.length || mon < cur) return items;
  const views = session.views = session.views || {}, look = a => views[a] = views[a] || EDU_WAYS.woche(session, a, addDays(a, 27)).then(r => r.items).catch(e => { if (!e.lost) throw e; return []; });
  // Zeigt die Wochenansicht irgendwo Stunden, stimmt sie auch dort, wo sie leer ist
  const [view, first] = await Promise.all([look(from), look(cur)]);
  if (eduDaysOf(view).size || eduDaysOf(first).size) {
    log.push("luecken-woche");
    return [...items, ...view.filter(x => gaps.includes(smDay(x && x.date)) && (eduReal(x) || !items.some(y => y.date === x.date)))];
  }
  // Heute und morgen immer frisch. Was weiter weg ist, nimmt ein Widget bis zu zwei Stunden aus dem Speicher
  const at = store.eduAt = store.eduAt || {}, old = d => !session.all && d > addDays(today, 1) && store.weeks[mon] && Date.now() - (at[d] || 0) < 2 * 36e5;
  const ask = gaps.filter(d => !old(d));
  const found = await Promise.all(ask.map(d => eduQueue(session, () => EDU_WAYS.eigen(session, d, d)).then(r => { at[d] = Date.now(); return r.items; }, e => { if (!e.lost) throw e; return []; })));
  for (const d of Object.keys(at)) if (Number(d) < cur) delete at[d];
  log.push(`luecken-einzeln-${found.some(l => l.some(eduReal)) ? "voll" : "leer"}`);
  // Ein einzeln geholter Tag ersetzt, was vorher für ihn da war
  const got = new Set(ask.filter((d, i) => found[i].length));
  return Object.assign([...items.filter(x => !got.has(smDay(x.date))), ...found.flat()], { keep: gaps.filter(old) });
}
// Vier Wochen teilen sich eine Abfrage
async function eduWeek(session, mon) {
  store.eduStand = 2;
  const cur = monday(toInt(new Date())), from = addDays(cur, Math.floor(dayDiff(cur, mon) / 28) * 28), blocks = session.blocks = session.blocks || {}, how = [];
  const block = await (blocks[from] = blocks[from] || eduLoad(session, from, addDays(from, 27)));
  const inWeek = x => { const d = smDay(x && x.date); return d >= mon && d <= addDays(mon, 6); };
  let items = block.items.filter(inWeek);
  if (session.way === "eigen") items = await eduFill(session, mon, from, items, how);
  // Nach dem Laden, denn eine neue Anmeldung bringt neue Namen mit
  if (session.names) store.eduNames = session.names;
  if (session.log) store.eduLog = { ...store.eduLog, ...session.log };
  const { list, free, log } = eduParse(items.filter(inWeek), store.eduNames || {});
  if (items.keep) list.push(...((store.weeks[mon] || {}).p || []).filter(p => items.keep.includes(p.d) && !list.some(q => q.d === p.d && q.s === p.s && q.subj === p.subj)));
  how.forEach(x => log.zusatz.add(x));
  session.free = [...(session.free || []), ...free];
  // Für die Diagnose: Namen der Felder und Arten, nie ihr Inhalt
  const all = store.eduLog = { ...store.eduLog, weg: session.way };
  for (const [k, v] of Object.entries(log)) all[k] = [...new Set([...String(all[k] || "").split(" "), ...v])].filter(Boolean).slice(0, 80).join(" ");
  all.wochen = { ...all.wochen, [mon]: `${items.length ? list.length : "leer"} ${JSON.stringify(list.reduce((o, p) => ({ ...o, [p.kind]: (o[p.kind] || 0) + 1 }), {}))}` };
  for (const k of Object.keys(all.wochen)) if (Number(k) < addDays(toInt(new Date()), -14)) delete all.wochen[k];
  return list;
}

// Bringt die Einträge in dasselbe Format wie parseWeek bei WebUntis
function eduParse(items, names) {
  const live = [], gone = [], away = [], free = [], log = { felder: new Set(), arten: new Set(), zusatz: new Set() };
  const all = (table, ids) => [].concat(ids || []).map(id => (names[table] || {})[id]).filter(Boolean).join(", "), word = x => /^[\w-]{1,24}$/.test(String(x)) ? String(x) : "?";
  for (const x of items) {
    if (!x) continue;
    const flags = x.flags && typeof x.flags === "object" ? x.flags : {}, head = Array.isArray(x.header) ? x.header : null, type = typeof x.type === "string" ? x.type : null;
    Object.keys(x).forEach(k => log.felder.add(word(k)));
    log.arten.add(`${type === null ? "ohne" : type === "" ? "leer" : word(type)}${x.removed ? "+removed" : ""}`);
    for (const k of Object.keys(flags)) log.zusatz.add(word(k));
    for (const h of head || []) if (h && h.cmd) log.zusatz.add(`cmd:${word(h.cmd)}`);
    // Leere Zeilen, in die Lehrkräfte etwas eintragen könnten
    if (head && (!head.length || (head[0] && head[0].cmd === "addlesson_t"))) continue;
    const d = smDay(x.date), s = smTime(x.starttime), e = Math.min(smTime(x.endtime), 2359), event = (names.events || {})[x.eventid] || ["", ""];
    if (!d) continue;
    if (["event", "out"].includes(type) || x.main) {
      const name = clip(strip(x.name || (flags.event && flags.event.name) || event[1]), 200) || tr("Termin");
      if (/holiday/.test(event[0]) || /ferien|feiertag|unterrichtsfrei|schulfrei/i.test(name)) free.push({ a: d, b: d, name });
      // Ganztägige Termine würden Schulbeginn und Schluss verschieben
      else if (s >= 0 && e > s && mins(e) - mins(s) <= 480 && !x.removed) live.push({ d, s, e, subj: "", teacher: "", room: "", kind: "event", text: name, fd: 0, fs: 0 });
      continue;
    }
    if (s < 0 || e <= s) continue;
    const [subj, long] = (names.subjects || {})[x.subjectid] || ["", ""], changed = Object.keys(x).some(k => /^chang/i.test(k) && x[k] && (typeof x[k] !== "object" || Object.keys(x[k]).length));
    if (subj) store.names[subj] = long || subj;
    const p = { d, s, e, subj, teacher: all("teachers", x.teacherids), room: all("classrooms", x.classroomids), kind: changed ? "subst" : "std", text: "", fd: 0, fs: 0 };
    if (x.removed) gone.push({ ...p, kind: "cancel" });
    // Eine Abwesenheit, etwa der Lehrkraft, steht zusätzlich neben der Stunde. Die findet trotzdem statt
    else if (type === "absent" || type === "") away.push({ ...p, kind: "cancel" });
    else if (subj || p.teacher || p.room) live.push(p);
  }
  // Steht in derselben Zeit etwas anderes, fällt die Stunde nicht aus, sondern wird vertreten. EduPage nennt dann beide
  const rest = [], beside = away.filter(a => [...live, ...gone].some(p => p.d === a.d && p.kind !== "event" && overlaps(a, p)));
  if (beside.length) log.zusatz.add("abwesend-neben-stunde");
  rest.push(...away.filter(a => a.subj && !beside.includes(a)));
  for (const g of gone) {
    let { s, e } = g;
    for (const p of live.filter(p => p.d === g.d && p.kind !== "event" && p.s < g.e && g.s < p.e).sort((a, b) => a.s - b.s)) {
      p.kind = "subst";
      p.text = p.text || (g.subj && p.subj !== g.subj ? tr("statt {f}", { f: store.names[g.subj] || g.subj }) : tr("Vertretung"));
      if (p.s <= s) s = Math.max(s, p.e); else e = Math.min(e, p.s);
    }
    // Pausen in einer Doppelstunde bleiben keine eigene Stunde
    if (mins(e) - mins(s) >= 25) rest.push({ ...g, s, e });
  }
  const off = new Set(free.map(h => h.a));
  return { list: [...live, ...rest].filter(p => !off.has(p.d)).sort((a, b) => a.d - b.d || a.s - b.s), free, log };
}
