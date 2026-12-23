// ---------- Schulportal Hessen (Lanis) ----------
// Inoffiziell: Gong liest dieselben Seiten wie der Browser. Eine Schule mit type "lanis" läuft hierüber.
// Noch mit keinem echten Konto bestätigt, deshalb findet die Schulsuche das Schulportal nur in der Beta.
const LANIS = "Schulportal Hessen", LANIS_HOST = "start.schulportal.hessen.de";
const isLanis = () => !!S.school && S.school.type === "lanis";

// ----- HTML lesen -----
// Widgets haben keinen Browser, deshalb ein kleiner eigener Leser: Knoten mit tag, attr, kids. Text steht als { text } dazwischen
const HTML_VOID = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/;
const HTML_ENDS = { td: /^(td|th)$/, th: /^(td|th)$/, tr: /^(tr|td|th)$/, tbody: /^(thead|tbody|tfoot|tr|td|th)$/, tfoot: /^(thead|tbody|tr|td|th)$/, li: /^li$/, option: /^option$/ };
const HTML_CHARS = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", auml: "ä", ouml: "ö", uuml: "ü", Auml: "Ä", Ouml: "Ö", Uuml: "Ü", szlig: "ß", ndash: "–", mdash: "–" };
const unescapeHTML = s => s.replace(/&(?:#(\d+)|#x([0-9a-f]+)|(\w+));/gi, (m, d, x, n) => d || x ? String.fromCodePoint(Math.min(0x10ffff, d ? Number(d) : parseInt(x, 16))) : HTML_CHARS[n] || m);
function parseHTML(html) {
  const root = { tag: "", attr: {}, kids: [], up: null };
  let at = root;
  const re = /<(\/?)([a-z][\w:-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>|([^<]+)|</gi;
  for (const [, end, name, rest, text] of String(html).replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1\s*>/gi, "").matchAll(re)) {
    if (!name) { if (text) at.kids.push({ text: unescapeHTML(text) }); continue; }
    const tag = name.toLowerCase();
    if (end) {
      // Ein vergessenes oder überzähliges Ende darf die Tabelle nicht zerreißen
      let n = at;
      while (n.up && n.tag !== tag && (/^(table|t|td|th|tr|tbody|thead|tfoot)$/.test(tag) || !/^(td|th|table)$/.test(n.tag))) n = n.up;
      if (n.up && n.tag === tag) at = n.up;
      continue;
    }
    while (HTML_ENDS[tag] && HTML_ENDS[tag].test(at.tag)) at = at.up;
    const attr = {};
    for (const [, k, a, b, c] of rest.matchAll(/([^\s=/"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) attr[k.toLowerCase()] = unescapeHTML(a || b || c || "");
    const node = { tag, attr, kids: [], up: at };
    at.kids.push(node);
    if (!HTML_VOID.test(tag) && !/\/$/.test(rest)) at = node;
  }
  return root;
}
const nodes = (n, test, out = []) => { for (const k of n.kids || []) if (k.tag) { if (test(k)) out.push(k); nodes(k, test, out); } return out; };
const tidy = s => s.replace(/\s+/g, " ").trim();
const textOf = n => n.text !== undefined ? n.text : n.tag === "br" ? " " : (n.kids || []).map(textOf).join("");
const wordsOf = n => n ? tidy(textOf(n)) : "";
const hasClass = (n, c) => (n.attr.class || "").split(/\s+/).includes(c);

// ----- Anfragen -----
// Weiterleitungen folgt Gong selbst: So sieht es, ob die Anmeldung geklappt hat, und Cookies gehen nur an das Schulportal
async function lanisCall(url, jar, form = null, headers = {}) {
  const m = String(url).match(/^https:\/\/([a-z0-9.-]+)(?:[/?#]|$)/i);
  if (!m || !/(^|\.)schulportal\.hessen\.de$/i.test(m[1])) throw new Error(tr("Unbekannter Server."));
  const r = new Request(url), cookies = Object.entries(jar).map(([k, v]) => `${k}=${v}`).join("; ");
  let to = "";
  r.method = form ? "POST" : "GET";
  r.timeoutInterval = 15;
  r.onRedirect = next => { to = next.url; return null; };
  r.headers = { ...(form ? { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" } : {}), ...(cookies ? { Cookie: cookies } : {}), ...headers };
  if (form) r.body = Object.entries(form).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");
  const text = await r.loadString(), status = (r.response && r.response.statusCode) || 200;
  for (const c of (r.response && r.response.cookies) || []) if (c && c.name) jar[c.name] = c.value;
  if (status >= 500 || /pädagogischen Organisation steht Ihnen aktuell nicht zur Verfügung/.test(text)) throw new Error(tr("Das Schulportal Hessen ist gerade nicht erreichbar. Versuch es später noch mal."));
  return { status, text, to };
}
const lanisOdd = (step, r) => new Error(tr("Das Schulportal hat anders geantwortet als erwartet ({w}).", { w: `${step}, ${r.status}` }));

// Die Schulliste ist öffentlich. Gong lädt sie ganz und sucht selbst, das Suchwort bleibt auf dem iPhone
let lanisList = null;
async function lanisSchools(query) {
  if (!lanisList) {
    const json = await get("https://startcache.schulportal.hessen.de/exporteur.php?a=schoollist");
    lanisList = (Array.isArray(json) ? json : []).flatMap(k => (k && k.Schulen) || []).filter(s => s && /^\d+$/.test(s.Id) && s.Name);
  }
  const fold = s => String(s || "").toLowerCase().replace(/ß/g, "ss").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue"), words = fold(query).split(/[\s,-]+/).filter(Boolean);
  return lanisList.filter(s => { const all = fold(`${s.Name} ${s.Ort}`); return words.length && words.every(w => all.includes(w)); }).slice(0, 25)
    .map(s => ({ type: "lanis", id: Number(s.Id), server: LANIS_HOST, login: String(s.Id), name: s.Name, address: s.Ort || "" }));
}

// ----- Anmelden -----
async function lanisSession(user, pass) {
  const jar = {}, id = S.school.login;
  const r = await lanisCall(`https://login.schulportal.hessen.de/?i=${encodeURIComponent(id)}`, jar, { user2: user, user: `${id}.${user}`, password: pass });
  if (!r.to) {
    const lock = nodes(parseHTML(r.text), n => n.attr.id === "authErrorLocktime")[0];
    if (lock) throw new Error(tr("Zu viele falsche Versuche. Warte {n} Sekunden und versuch es dann noch mal.", { n: wordsOf(lock) || "60" }));
    if (r.status !== 200) throw lanisOdd("Anmeldung", r);
    throw new Error("LOGIN");
  }
  const c = await lanisCall("https://connect.schulportal.hessen.de/", jar);
  if (!c.to) throw lanisOdd("Verbindung", c);
  let next = c.to;
  for (let i = 0; next && i < 5; i++) next = (await lanisCall(next, jar)).to;
  if (!jar.sid) throw lanisOdd("Sitzung", { status: Object.keys(jar).length });
  const session = { lanis: true, jar, id: Number(id), type: 5, until: Date.now() + 15 * 60e3 };
  Keychain.set(KEY_TOKEN, JSON.stringify(session));
  return session;
}
// Beim Einrichten kommen mehrere Fragen nacheinander. Dafür meldet sich Gong nur einmal an, und der Plan bleibt so lange im Speicher
let lanisOpenLogin = null;
async function lanisLogin(user, pass) {
  const key = JSON.stringify([S.school.login, user, pass]);
  if (!lanisOpenLogin || lanisOpenLogin.key !== key || Date.now() > lanisOpenLogin.session.until) {
    lanisOpenLogin = null;
    lanisOpenLogin = { key, session: Object.assign(await lanisSession(user, pass), { setup: true }) };
  }
  // Gelingt der Rest nicht, beim nächsten Versuch frisch laden
  const { session } = lanisOpenLogin;
  session.page = lanisPlan(session).catch(e => { lanisOpenLogin = null; throw e; });
  const page = await lanisPlan(session), { plan, zeiten, weg } = S.school;
  if (page.own && page.all && !plan) throw smAsk([{ id: "all", name: tr("Plan der Klasse") }, { id: "own", name: tr("Mein persönlicher Plan") }], "plan");
  const table = lanisTable(page);
  if (!table.hours.every(h => h.e > h.s) && !zeiten) throw smAsk(table.hours.map(h => ({ id: h.n, name: String(h.n) })), "zeiten");
  const extra = lanisParallel(table);
  if (extra.length && !weg) throw smAsk(extra, "weg");
  lanisOpenLogin = null;
  return session;
}
async function lanisOpen() {
  const s = readKey(KEY_TOKEN);
  return s && s.lanis && s.jar && s.until > Date.now() ? s : await lanisSession(Keychain.get(KEY_USER), Keychain.get(KEY_PASS));
}
// Eine Seite aus dem Portal. Ist die Sitzung abgelaufen, leitet es zur Anmeldung um, dann einmal neu anmelden
async function lanisPage(session, path, form = null, again = true) {
  let url = `https://${LANIS_HOST}/${path}`;
  for (let i = 0; i < 5; i++) {
    const r = await lanisCall(url, session.jar, i ? null : form, form ? { "X-Requested-With": "XMLHttpRequest", Accept: "*/*" } : {});
    const login = !r.to && /name=["']?password["'\s>]/i.test(r.text);
    if (!r.to && !login) return r;
    // Beim Einrichten steht im Schlüsselbund womöglich noch das Konto eines anderen Portals, das darf nie hierher
    if (login || !r.to.startsWith(`https://${LANIS_HOST}/${path.split("?")[0]}`)) {
      if (!again || session.setup) throw lanisOdd(path.split(/[.?]/)[0], { status: r.to.replace(/^https:\/\/|[?#].*$/g, "").slice(0, 60) });
      const fresh = session.renew = session.renew || lanisSession(Keychain.get(KEY_USER), Keychain.get(KEY_PASS));
      session.jar = (await fresh).jar;
      return await lanisPage(session, path, form, false);
    }
    url = r.to;
  }
  throw lanisOdd(path.split(/[.?]/)[0], { status: "Umleitung" });
}

// ----- Stundenplan -----
const lanisPlan = session => session.page = session.page || lanisPlanLoad(session);
async function lanisPlanLoad(session) {
  const r = await lanisPage(session, "stundenplan.php"), doc = parseHTML(r.text), byId = id => nodes(doc, n => n.attr.id === id)[0];
  const [all, own] = ["all", "own"].map(id => { const n = byId(id), t = n && lanisRead(n); return t && t.list.length ? t : null; });
  // Manche Seiten haben nur eine Tabelle ohne diese beiden Bereiche
  const lone = all || own ? null : lanisRead(doc), week = byId("aktuelleWoche");
  const page = { all: all || (lone && lone.list.length ? lone : null), own, week: ((wordsOf(week).toUpperCase().match(/(?:^|[^A-Z])([A-D])(?![A-Z])/) || [])[1]) || "",
    group: lanisGroup(doc) };
  // Für die Diagnose: nur Aufbau und Anzahl, keine Namen, Fächer oder Räume
  lanisLog = { plan: { klasse: all ? all.list.length : -1, eigener: own ? own.list.length : -1, stunden: ((all || own || lone) || { hours: [] }).hours.length, zeiten: ((all || own || lone) || { hours: [] }).hours.filter(h => h.e > h.s).length, wochen: page.week, tabellen: nodes(doc, n => n.tag === "table").length, verschlüsselt: /<encoded>/i.test(r.text) } };
  if (!page.all && !page.own) {
    const ids = nodes(doc, n => n.attr.id && !/\d{3}/.test(n.attr.id)).map(n => n.attr.id).slice(0, 12).join(" ");
    throw new Error(`${tr("Im Schulportal steht kein Stundenplan, den Gong lesen kann.")} (${lanisLog.plan.tabellen}: ${clip(ids, 100)})`);
  }
  return page;
}
// Die Klasse steht nur in der Überschrift: "Gesamtplan der R9b"
function lanisGroup(doc) {
  for (const n of [...nodes(doc, k => /^(h\d|a|li|span|b|strong|p|div|caption|option)$/.test(k.tag))].reverse()) {
    const m = !nodes(n, k => k.tag === "table").length && wordsOf(n).match(/(?:Gesamtplan|Stundenplan)\s+der\s+(?:Klasse\s+)?([\wÄÖÜäöü/-]+)/);
    if (m) return m[1];
  }
  return "";
}
let lanisLog = null;
// Eine Tabelle: Zeilen sind Stunden, Spalten sind Tage, eine Zelle kann mehrere Kurse und mehrere Stunden enthalten
function lanisRead(root) {
  const table = nodes(root, n => n.tag === "table" && nodes(n, k => hasClass(k, "stunde")).length)[0] || nodes(root, n => n.tag === "tbody")[0];
  const out = { hours: [], list: [] };
  if (!table) return out;
  const busy = {}, days = {}, names = ["mo", "di", "mi", "do", "fr", "sa"];
  let y = 0;
  for (const tr0 of nodes(table, n => n.tag === "tr")) {
    const cells = tr0.kids.filter(k => k.tag === "td" || k.tag === "th");
    if (!cells.length) continue;
    const head = cells.map(c => names.indexOf(wordsOf(c).slice(0, 2).toLowerCase()));
    if (!nodes(tr0, n => hasClass(n, "stunde")).length && head.filter(i => i >= 0).length > 1) { head.forEach((d, x) => { if (d >= 0) days[x] = d; }); continue; }
    // Kopf- und Leerzeilen sind keine Stunde: keine Nummer, keine Uhrzeit, kein Unterricht, und keine Doppelstunde reicht hinein
    if (!nodes(tr0, n => hasClass(n, "stunde")).length && !/\d/.test(wordsOf(cells[0])) && !Object.keys(busy).some(k => k.startsWith(`${y}/`))) continue;
    let x = 0;
    for (const c of cells) {
      while (busy[`${y}/${x}`]) x++;
      const span = Math.min(20, Math.max(1, Number(c.attr.rowspan) || 1)), wide = Math.min(8, Math.max(1, Number(c.attr.colspan) || 1));
      for (let i = 0; i < span; i++) for (let k = 0; k < wide; k++) busy[`${y + i}/${x + k}`] = true;
      if (!x) {
        const text = wordsOf(c), m = text.match(/(\d{1,2})[:.](\d\d)\s*(?:Uhr\s*)?[-–]\s*(\d{1,2})[:.](\d\d)/), nr = (m ? text.replace(m[0], " ") : text).match(/\d{1,2}/);
        out.hours[y] = { n: nr ? Number(nr[0]) : y + 1, s: m ? Number(m[1]) * 100 + Number(m[2]) : 0, e: m ? Number(m[3]) * 100 + Number(m[4]) : 0 };
      } else {
        const day = Object.keys(days).length ? days[x] : x - 1;
        if (day >= 0 && day < 6) for (const l of nodes(c, n => hasClass(n, "stunde"))) {
          const part = test => wordsOf(nodes(l, test)[0]), badge = part(n => hasClass(n, "badge")), week = (badge.toUpperCase().match(/^([A-D])(?:[ -]*WOCHE)?$/) || [])[1] || "";
          const subj = part(n => n.tag === "b" || n.tag === "strong"), room = tidy(l.kids.filter(k => k.text !== undefined).map(k => k.text).join(" "));
          if (subj || room) for (let i = 0; i < span; i++) out.list.push({ day, y: y + i, subj: subj || room, teacher: part(n => n.tag === "small"), room: subj ? room : "", week });
        }
      }
      x += wide;
    }
    if (!out.hours[y]) out.hours[y] = { n: y + 1, s: 0, e: 0 };
    y++;
  }
  // Eine Zelle kann über das Ende der Tabelle hinausreichen
  out.list = out.list.filter(l => l.y < y);
  return out;
}
const lanisTable = page => (S.school.plan === "own" && page.own) || page.all || page.own;
const lanisKey = l => `${l.subj}|${l.teacher}`;
// Kurse, die zur gleichen Zeit wie andere stattfinden. Welche davon man hat, weiß nur, wer sie besucht
function lanisParallel(table) {
  const found = {};
  for (const l of table.list) {
    const same = table.list.filter(o => o.day === l.day && o.y === l.y && (!o.week || !l.week || o.week === l.week));
    if (new Set(same.map(lanisKey)).size < 2) continue;
    const f = found[lanisKey(l)] = found[lanisKey(l)] || { id: lanisKey(l), name: l.subj, teacher: l.teacher, at: [] };
    f.at.push(`${DAYS[l.day + 1]} ${table.hours[l.y].n}.`);
  }
  return Object.values(found).map(f => ({ id: f.id, name: f.name, sub: [f.teacher, [...new Set(f.at)].slice(0, 6).join(", ")].filter(Boolean).join(" · ") })).sort((a, b) => a.name.localeCompare(b.name));
}
// Uhrzeiten aus dem Plan, sonst die eingetragenen
function lanisTimes(table) {
  const own = Array.isArray(S.school.zeiten) ? S.school.zeiten : [];
  return table.hours.map((h, i) => h.e > h.s ? [h.s, h.e] : own[i] && own[i][1] > own[i][0] ? own[i] : null);
}

// ----- Ferien -----
// Der Plan im Portal kennt keine Ferien. Termine: Hessisches Kultusministerium, abgeglichen über openholidaysapi.org
const HESSEN = [[20260629, 20260807, "Sommerferien"], [20261005, 20261017, "Herbstferien"], [20261223, 20270112, "Weihnachtsferien"], [20270322, 20270402, "Osterferien"], [20270628, 20270806, "Sommerferien"],
  [20271004, 20271016, "Herbstferien"], [20271223, 20280111, "Weihnachtsferien"], [20280403, 20280414, "Osterferien"], [20280703, 20280811, "Sommerferien"], [20281009, 20281020, "Herbstferien"],
  [20281227, 20290112, "Weihnachtsferien"], [20290329, 20290413, "Osterferien"], [20290716, 20290824, "Sommerferien"]];
function lanisHolidays(year) {
  // Ostersonntag nach Gauß, die beweglichen Feiertage hängen daran
  const a = year % 19, b = Math.floor(year / 100), c = year % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114, easter = year * 10000 + Math.floor(n / 31) * 100 + n % 31 + 1;
  const day = (d, name) => ({ a: d, b: d, name });
  return [day(addDays(easter, -2), "Karfreitag"), day(addDays(easter, 1), "Ostermontag"), day(year * 10000 + 501, "Tag der Arbeit"), day(addDays(easter, 39), "Christi Himmelfahrt"), day(addDays(easter, 50), "Pfingstmontag"),
    day(addDays(easter, 60), "Fronleichnam"), day(year * 10000 + 1003, "Tag der Deutschen Einheit"), ...HESSEN.filter(x => Math.floor(x[0] / 10000) === year).map(([x, y, name]) => ({ a: x, b: y, name }))];
}
const lanisFree = today => { const y = Math.floor(today / 10000); return [y - 1, y, y + 1].flatMap(lanisHolidays).sort((p, q) => p.a - q.a); };

// ----- Vertretungsplan -----
const lanisSubs = session => session.subs = session.subs || lanisSubsLoad(session).catch(e => { if (lanisLog) lanisLog.vertretung = clip(String(e.message || e), 80); return []; });
async function lanisSubsLoad(session) {
  const r = await lanisPage(session, "vertretungsplan.php"), doc = parseHTML(r.text), num = (d, m, y) => Number(y) * 10000 + Number(m) * 100 + Number(d), rows = [], done = new Set(), log = {};
  for (const t of nodes(doc, n => n.tag === "table" && /^vtable/.test(n.attr.id || ""))) {
    const m = t.attr.id.match(/(\d\d)[._](\d\d)[._](\d{4})/), fields = nodes(t, n => n.tag === "th").map(n => n.attr["data-field"] || wordsOf(n));
    if (!m || !fields.includes("Stunde")) continue;
    const d = num(m[1], m[2], m[3]), found = nodes(t, n => n.tag === "tr").map(x => x.kids.filter(k => k.tag === "td")).filter(c => c.length > 1 && !c.some(k => k.attr.colspan));
    if (found.length) { done.add(d); rows.push(...found.map(c => ({ d, ...Object.fromEntries(fields.map((f, i) => [f, wordsOf(c[i])])) }))); }
    log[d] = `Tabelle ${found.length}: ${fields.join(" ")}`;
  }
  // Andere Schulen laden die Zeilen erst nach, dann einzeln je Tag fragen
  const dates = [...new Set([...r.text.matchAll(/data-tag\s*=\s*["'](\d\d\.\d\d\.\d{4})/g)].map(m => m[1]))];
  await Promise.all(dates.slice(0, 5).map(async tag => {
    const d = num(...tag.split("."));
    if (done.has(d)) return;
    let list = null;
    try { list = JSON.parse((await lanisPage(session, "vertretungsplan.php?a=my", { tag, ganzerPlan: "false" })).text); } catch (e) {}
    if (Array.isArray(list)) rows.push(...list.filter(Boolean).map(x => ({ d, ...Object.fromEntries(Object.entries(x).map(([k, v]) => [k, typeof v === "object" ? "" : wordsOf(parseHTML(String(v)))])) })));
    log[d] = `${log[d] || ""} Abfrage ${Array.isArray(list) ? list.length : "leer"}`.trim();
  }));
  if (lanisLog) lanisLog.vertretung = log;
  return rows;
}
const lanisSame = (a, b) => { const f = s => String(s || "").toLowerCase().replace(/[^a-z0-9äöüß]/g, ""); return !!f(a) && f(a) === f(b); };
// Trägt die Vertretungen in die Stunden eines Tages ein
function lanisApply(list, rows, group, times, hours) {
  const inGroup = r => !!group && (r.Klasse || "").split(/[\s,;/]+/).some(k => lanisSame(k, group)), strict = rows.some(inGroup);
  let used = 0;
  for (const r of rows) {
    if (strict && !inGroup(r)) continue;
    const [a, b = a] = (r.Stunde || "").match(/\d+/g) || [], old = r.Fach_alt || r.Fach, note = clip([r.Hinweis, r.Hinweis2].filter(Boolean).join(" "), 200), kind0 = `${r.Art || ""}`.toLowerCase();
    const cancel = /entf|ausfall|fällt|frei/.test(kind0);
    for (let n = Number(a); n && n <= Number(b); n++) {
      const at = list.filter(p => p.n === n), hit = at.filter(p => lanisSame(p.subj, old)), byTeacher = at.filter(p => r.Lehrer && lanisSame(p.teacher, r.Lehrer));
      const p = hit.length > 1 ? hit.find(x => byTeacher.includes(x)) || hit[0] : hit[0] || byTeacher[0] || (!old && at.length === 1 ? at[0] : null);
      if (p) {
        used++;
        const room = r.Raum && !lanisSame(r.Raum, p.room), teacher = r.Vertreter && !lanisSame(r.Vertreter, p.teacher), subj = r.Fach && !lanisSame(r.Fach, p.subj);
        Object.assign(p, cancel ? { kind: "cancel" } : { kind: (room || /raum/.test(kind0)) && !teacher && !subj ? "room" : "subst", ...(subj ? { subj: r.Fach } : {}), ...(teacher ? { teacher: r.Vertreter } : {}), ...(room ? { room: r.Raum } : {}) });
        p.text = note || (cancel || /^(vertretung|raum.*|)$/.test(kind0) ? "" : clip(r.Art, 60));
      } else if (!cancel && r.Fach && inGroup(r) && !at.length) {
        // Zusätzliche Stunde: nur, wenn sicher ist, dass sie die eigene Klasse betrifft
        const y = hours.findIndex(h => h.n === n), t = times[y];
        if (t) { used++; list.push({ n, s: t[0], e: t[1], subj: r.Fach, teacher: r.Vertreter || r.Lehrer || "", room: r.Raum || "", kind: "add", text: note }); }
      }
    }
  }
  return used;
}

// Eine Woche im selben Format wie parseWeek bei WebUntis
async function lanisWeek(session, mon) {
  const page = await lanisPlan(session), subs = await lanisSubs(session), today = toInt(new Date()), table = lanisTable(page), times = lanisTimes(table), weg = new Set(S.school.weg || []);
  if (!times.some(Boolean)) throw new Error(tr("Zu deinem Plan fehlen die Uhrzeiten. Melde dich in Gong unter Mehr neu an."));
  const letters = [...new Set(table.list.map(l => l.week).filter(Boolean))].sort(), free = lanisFree(today), now = letters.indexOf(page.week);
  // Ohne bekannte Woche lieber alle Stunden zeigen als die falsche Hälfte
  const letter = letters.length > 1 && now >= 0 ? letters[(((now + dayDiff(monday(today), mon) / 7) % letters.length) + letters.length) % letters.length] : "";
  const old = (store.weeks[mon] || { p: [] }).p, out = [];
  for (let i = 0; i < 6; i++) {
    const d = addDays(mon, i), kept = old.filter(p => p.d === d);
    // Der Vertretungsplan zeigt nur kommende Tage. Was für vergangene schon bekannt war, bleibt
    if (d < today && kept.length) { out.push(...kept); continue; }
    if (free.some(h => h.a <= d && d <= h.b)) continue;
    const list = table.list.filter(l => l.day === i && times[l.y] && (!letter || !l.week || l.week === letter) && !weg.has(lanisKey(l)))
      .map(l => ({ n: table.hours[l.y].n, s: times[l.y][0], e: times[l.y][1], subj: l.subj, teacher: l.teacher, room: l.room, kind: "std", text: "" }));
    const rows = subs.filter(r => r.d === d), used = rows.length ? lanisApply(list, rows, page.group, times, table.hours) : 0;
    if (rows.length && lanisLog) lanisLog.eingetragen = { ...lanisLog.eingetragen, [d]: `${used} von ${rows.length}` };
    for (const { n, ...p } of list) out.push({ d, ...p, fd: 0, fs: 0 });
  }
  for (const p of out) if (p.subj && !store.names[p.subj]) store.names[p.subj] = p.subj;
  if (lanisLog) store.lanisLog = lanisLog;
  return out.sort((a, b) => a.d - b.d || a.s - b.s);
}
