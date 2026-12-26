// ---------- App ----------
// Die Oberfläche ist eine lokale HTML-Seite (src/app.html). Sie lädt nichts aus dem Netz nach.
const UI_SYMBOLS = ["xmark", "checkmark", "checkmark.circle.fill", "party.popper.fill", "pencil.and.list.clipboard", "bell.fill", "sun.max.fill", "airplane",
  "calendar", "square.grid.2x2.fill", "gearshape.fill", "arrow.clockwise", "chevron.right", "chevron.left", "magnifyingglass", "lock.fill", "eye.fill", "eye.slash.fill",
  "building.2.fill", "link", "sparkles", "person.crop.circle.fill", "trash.fill", "plus", "minus", "questionmark.circle.fill", "house.fill",
  "graduationcap.fill", "envelope.fill", "megaphone.fill", "person.badge.clock.fill", "mic.fill", "moon.fill", "speaker.wave.2.fill", "paintbrush.fill", "globe", "circle", "checkmark.circle", "sunrise.fill", "hand.tap.fill", "text.bubble.fill", "arrow.up.right"];
function iconCSS() {
  const out = [];
  for (const name of [...new Set([...ICONS, ...UI_SYMBOLS])]) {
    const s = SFSymbol.named(name) || SFSymbol.named("book.fill");
    s.applyFont(Font.semiboldSystemFont(60));
    out.push(`--${iconVar(name)}:url(data:image/png;base64,${Data.fromPNG(s.image).toBase64String()})`);
  }
  return `:root{${out.join(";")}}`;
}

const loginName = (school, key) => !school ? "" : school.type === "eigen" ? tr("Selbst eingetragen") : school.auth === "guest" ? tr("Ohne Konto") : school.type === "sm" && school.web ? tr("Schul-Login") : Keychain.contains(key) ? Keychain.get(key) : "";
function appState(open = null) {
  const view = buildView(new Date()), { today, t } = view;
  const lesson = (d, p) => {
    const s = subject(p), c = PALETTE[s.color] || PALETTE[0];
    const swap = swapsAt(d, p.s, p.e).find(w => w.subs.includes(p.subj));
    return { s: hm(p.s), e: hm(p.e), subj: p.subj, swap: swap ? subject({ subj: swap.subs.find(x => x !== p.subj) }).name : "", name: s.name, icon: s.icon, c1: c[0], c2: c[1], dark: !!c[2], room: p.room, teacher: teacher(p), text: p.kind === "event" ? "" : p.text,
      kind: p.kind, tag: TAGS[p.kind] ? tr(TAGS[p.kind]) : "", past: d < today || (d === today && p.e <= t), run: runs(view, d, p) ? (mins(t) - mins(p.s)) / (mins(p.e) - mins(p.s)) : -1, left: mins(p.e) - mins(t) };
  };
  // Diese Woche und die nächsten zwei mit Unterricht. Ferienwochen dazwischen fallen weg, sonst käme man nie bis zum Schulbeginn
  const cur = weekOf(today), later = [1, 2, 3, 4, 5, 6, 7, 8].map(n => addDays(cur, n * 7)).filter(m => [0, 1, 2, 3, 4, 5, 6].some(i => planDay(addDays(m, i)).length)).slice(0, 2);
  // Ferienwochen mit Terminen aus dem Kalender der Schule bleiben trotzdem dabei
  if (later.length) later.push(...[1, 2, 3, 4, 5, 6, 7, 8].map(n => addDays(cur, n * 7)).filter(m => m < later[later.length - 1] && !later.includes(m) && [0, 1, 2, 3, 4, 5, 6].some(i => calendarOn(addDays(m, i)).length)));
  later.sort((a, b) => a - b);
  const days = [];
  for (const d of [cur, ...(later.length ? later : [addDays(cur, 7)])].flatMap(m => [0, 1, 2, 3, 4, 5, 6].map(i => addDays(m, i)))) {
    if (isWeekend(d) && !planDay(d).length && !calendarOn(d).length) continue;
    const h = holidayOn(d);
    days.push({ d, label: DAYS[weekday(d)], n: d % 100, title: dayLabel(d, today), full: `${dayName(d)} · ${tr("KW {n}", { n: isoWeek(sundayWeek() ? addDays(d, 1) : d) })}${ownSideName(d) ? `, ${ownSideName(d)}` : ""}`, holiday: h ? h.name : "", cal: calendarOn(d), list: planDay(d).map(p => lesson(d, p)),
      homework: extra.homework.filter(h => h.due === d).map(h => homeworkItem(h, today)) });
  }
  const codes = [...new Set(Object.values(store.weeks).flatMap(w => w.p.map(p => p.subj)).concat((isIserv() && S.school.wechsel || []).flatMap(w => w.subs)))].filter(Boolean).sort();
  const people = smTeaches() ? [] : [...new Set(Object.values(store.weeks).flatMap(w => w.p.flatMap(p => p.teacher.split(", "))))].filter(x => x && !/^-+$/.test(x)).sort();
  const facts = store.ok && view.next ? countdownLine(view) : "";
  const names = map => Object.fromEntries(Object.entries(map).map(([k, v]) => [k, Array.isArray(v) ? [tr(v[0]), ...v.slice(1)] : tr(v)]));
  return {
    version: VERSION, label: VERSION + (BETA ? " Beta" : ""), beta: BETA, ready: S.ready, demo: S.demo, blocked: S.blocked, loggedIn: hasLogin(), school: S.school, portal: portal(), guest: !!S.school && S.school.auth === "guest", user: S.demo ? "Demo" : loginName(S.school, KEY_USER), account: KID && ACC ? KID : "",
    accounts: S.demo || !S.accounts.length ? [] : family().filter((k, i) => !i || S.accounts.includes(k)).map((k, i) => { const school = i ? k === ACC ? S.school : k.school : ACC ? MAIN.school : S.school; return { id: i ? k.id : "", name: !i && siblings().length ? S.kids.map(kidLabel).join(", ") : kidLabel(k), school, guest: !!school && school.auth === "guest", user: loginName(school, i ? accountKeys(k.id).user : MAIN_KEYS.user) }; }),
    own: ownState(today), nick: S.nick, oneKid: !siblings().length,
    today, day: view.day || today, facts, stand: store.ok ? stand(view) : "", days, exam: view.exam ? tr("Klausur {n} {w}", { n: subject(view.exam).name, w: inDays(dayDiff(today, view.exam.d)) }) : "",
    subjects: codes.map(code => ({ code, long: store.names[code] || code, own: !!S.subjects[code], ...subject({ subj: code }) })),
    teachers: people.map(code => ({ code, name: S.teachers[code] || "" })), push: S.push, look: S.look,
    views: Object.fromEntries(["small", "medium", "large"].map(f => [f, chosen(f, "")])),
    names: { views: names(VIEWS), themes: { ...names(THEMES), eigen: [tr("Eigenes"), ...S.look.colors] }, sounds: names(SOUNDS), langs: Object.fromEntries(Object.entries(LANGS).map(([k, v]) => [k, v[0]])) },
    palette: PALETTE, icons: ICONS, accents: ACCENTS,
    update: pendingUpdate(), updates: S.updates !== false,
    lang: S.lang || "auto", t: DICT, glass: GLASS_FROM, ios: Device.systemVersion ? Device.systemVersion() : "",
    questions: QUESTIONS.map(([code, q, name]) => ({ code, q: tr(q), name: tr(name), a: siriAnswer(code, view), link: !!shortcutLink(code) })), ask: !!shortcutLink("frag"),
    info: schoolInfo(view), open, notice: "", kids: S.demo || family().length < 2 ? [] : family().map(k => ({ id: k.id, label: kidLabel(k), param: kidParam(k), on: k.id === (shownKid() || {}).id })),
  };
}
const ACCENTS = ["#FFC93C", "#FF9550", "#FF6A63", "#FF7AB2", "#A77BFF", "#4F86FF", "#22BFA9", "#7CCB4B"];
const homeworkItem = (h, today) => ({ id: h.id, subj: subject({ subj: h.subj }).name, ...(() => { const s = subject({ subj: h.subj }), c = PALETTE[s.color] || PALETTE[0]; return { icon: s.icon, c1: c[0], c2: c[1], dark: !!c[2] }; })(),
  text: h.text, remark: h.remark, due: h.due, when: dayLabel(h.due, today), late: h.due < today, done: h.done || (S.done || []).includes(h.id) });
// Hausaufgaben, Nachrichten, Posteingang und Abwesenheiten für den Tab Schule
function schoolInfo(view) {
  const { today } = view;
  const abs = extra.absences, open = abs.filter(a => !a.ok);
  const hours = abs.reduce((n, a) => n + (a.a === a.b ? Math.max(0, mins(a.e) - mins(a.s)) / 45 : 0), 0);
  return {
    homework: extra.homework.filter(h => h.due >= addDays(today, -7)).map(h => homeworkItem(h, today)),
    grades: gradeGroups(), exams: examRows(view), calendar: calendarRows(today), news: extra.news, inbox: extra.inbox.map(m => ({ ...m, when: m.at ? dayLabel(toInt(new Date(m.at)), today) : "" })),
    absences: abs.map(a => ({ ...a, when: a.a === a.b ? `${dayName(a.a)}, ${hm(a.s)} ${tr("bis")} ${hm(a.e)}` : `${dayName(a.a)} ${tr("bis")} ${dayName(a.b)}` })),
    stats: { count: abs.length, open: open.length, hours: Math.round(hours) }, student: !S.person || S.person.type === 5 || S.demo,
    loaded: Object.keys(extra.at).length > 0 || S.demo,
  };
}
// ---------- Updates ----------
// Fragt höchstens zweimal am Tag bei GitHub, ob es eine neue Version gibt. Installiert wird nur auf Knopfdruck
// Was es nur in der Beta gibt. Wer davon nichts benutzt, kommt mit dem nächsten Update zurück zur normalen Version.
// Ist etwas für alle fertig, hier streichen: Dann wechseln auch diese Tester. Die neue Version in main muss höher sein als die Beta
const BETA_ONLY = [s => s.type === "sm" && s.web && s.sso !== SM_OPEN, s => s.nopass, s => s.termine];
// Zählt für alle Anmeldungen, egal welches Kind Gong gerade zeigt
const allSchools = () => [(MAIN || S).school, ...S.accounts.map(a => a === ACC ? S.school : a.school)].filter(Boolean);
const channel = () => BETA && (!S.ready || S.demo || !S.school || S.kids.length > 1 || allSchools().some(s => BETA_ONLY.some(uses => uses(s)))) ? "beta" : "main";
const rawURL = (file, branch) => `https://raw.githubusercontent.com/${REPO}/${branch}/${file}`;
function newer(a, b) {
  const x = String(a).split(".").map(Number), y = String(b).split(".").map(Number);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
}
const pendingUpdate = () => store.latest && store.latestFrom === channel() && newer(store.latest.version, VERSION) ? store.latest : null;
const updateName = u => u.version + (u.from === "beta" ? " Beta" : "");
async function checkUpdate(force) {
  // Bis 1.12.6 merkte sich Gong bei Schulmanager nicht, ob es Microsoft war. Ohne das käme niemand davon zur normalen Version zurück.
  // Steht vor der Pause, sonst gilt nach dem Update noch zwölf Stunden der alte Kanal
  if (BETA) for (const s of allSchools()) if (s.type === "sm" && s.web === "oidc" && !s.sso) {
    const list = await smProviders(s.id).catch(() => null);
    if (list) { s.sso = (list.find(x => x.web === "oidc") || {}).sso || "?"; saveSettings(); }
  }
  if (!force && (S.updates === false || store.latestFrom === channel() && Date.now() - (store.latestAt || 0) < 12 * 36e5)) return;
  // Klappt es gerade nicht, fragt nicht jedes Widget sofort wieder
  if (!force && Date.now() - (store.latestTry || 0) < 36e5 && store.latestTry > (store.latestAt || 0)) return;
  store.latestTry = Date.now();
  const from = channel();
  const load = async branch => {
    const r = new Request(rawURL("version.json", branch));
    r.timeoutInterval = 10;
    const j = await r.loadJSON();
    return j && /^\d+\.\d+\.\d+$/.test(j.version) ? { version: j.version, from: branch, notes: (Array.isArray(j.notes) ? j.notes : []).slice(0, 6).map(n => String(n).slice(0, 120)) } : null;
  };
  let found = await load(from);
  // Eine Beta, die weiter ist als die normale Version, bekommt so lange neue Betas, bis die normale sie überholt
  if (BETA && from === "main" && found && !newer(found.version, VERSION)) found = await load("beta").catch(() => null) || found;
  if (found) store.latest = found;
  else if (store.latestFrom !== from) store.latest = null;
  store.latestFrom = from;
  store.latestAt = Date.now();
  saveCache();
}
async function installUpdate() {
  const u = pendingUpdate();
  // Mit der Version in der Adresse kommt nie eine ältere Datei aus dem Speicher des iPhones
  const r = new Request(rawURL("Gong.js", u && u.from || channel()) + (u ? `?v=${u.version}` : ""));
  r.timeoutInterval = 30;
  const code = await r.loadString(), m = code.match(/^const VERSION = "(\d+\.\d+\.\d+)";$/m);
  if (!code.startsWith("// Variables used by Scriptable.") || !m || !code.includes("Script.complete()")) throw new Error(tr("Das Update kam nicht vollständig an. Versuch es später noch mal."));
  // GitHub verteilt die Datei manchmal ein paar Minuten später als die Versionsnummer
  if (u && newer(u.version, m[1])) throw new Error(tr("Version {v} wird gerade noch verteilt. Versuch es in fünf Minuten noch mal.", { v: updateName(u) }));
  if (!newer(m[1], VERSION)) throw new Error(tr("Du hast schon die neueste Version."));
  const path = module.filename, files = path.includes("/Mobile Documents/") ? FileManager.iCloud() : FileManager.local();
  files.writeString(path, code);
  return m[1];
}

function countdownLine(view) {
  const { today, t } = view, list = active(planDay(today));
  if (!list.length || t >= Math.max(...list.map(p => p.e))) return tr("Weiter geht es {d} um {t}", { d: view.day === addDays(today, 1) ? tr("morgen") : dayName(view.day), t: hm(view.next.s) });
  return t < list[0].s ? tr("Beginn in {d}", { d: duration(mins(list[0].s) - mins(t)) }) : tr("Schluss in {d}", { d: duration(mins(Math.max(...list.map(p => p.e))) - mins(t)) });
}
const explain = e => {
  const m = String((e && e.message) || e);
  return m === "LOGIN" && isSdui() ? tr("Sdui hat die Anmeldung abgelehnt ({w}). Prüfe Login und Schule. Steht bei euch „Einloggen mit Sdui“, geht es noch nicht.", { w: e.why || "?" })
    : m === "LOGIN" && isLanis() ? tr("Benutzername oder Passwort stimmt nicht, oder es ist die falsche Schule. Der Benutzername ist meistens vorname.nachname.")
    : m === "LOGIN" && isIserv() ? tr("Benutzername oder Passwort stimmt nicht. Der Benutzername ist meistens vorname.nachname, wie auf der IServ-Seite deiner Schule.")
    : m === "LOGIN" && isEdu() ? tr("EduPage hat die Anmeldung abgelehnt ({w}). Prüfe Benutzername, Passwort und Schule.", { w: e.why || "?" })
    : m === "CAPTCHA" ? tr("EduPage will gerade prüfen, ob du ein Mensch bist. Melde dich einmal im Browser bei EduPage an, warte ein paar Minuten und versuch es dann noch mal.")
    : m === "LOGIN" ? isSM() ? tr("E-Mail oder Passwort stimmt nicht, oder es ist die falsche Schule.") : S.school && S.school.auth === "key" ? tr("Benutzername oder Schlüssel stimmt nicht.") : S.school && S.school.nopass ? tr("WebUntis hat die Anmeldung ohne Passwort abgelehnt. Prüfe Benutzername und Schule.") : tr("Benutzername oder Passwort stimmt nicht.")
    : m === "GAST" ? tr("Deine Schule hat den Zugang ohne Konto nicht freigegeben. Melde dich mit deinem Login an.")
    : m === "CODE" ? tr("Der Code stimmt nicht oder ist abgelaufen.") : m === "UHR" ? tr("Die Uhr deines iPhones geht falsch. Stell sie auf automatisch und versuch es noch mal.")
     : m === "SCHULE" ? tr("Diese Schule kennt der Untis-Server nicht. Prüfe die Adresse.")
    : /offline|internet|timed|connection|netzwerk|zeit/i.test(m) ? tr("Keine Verbindung zu {p}. Prüfe dein Internet und versuch es noch mal.", { p: portal() }) : m;
};

const ACTIONS = {
  async state() { return appState(); },
  async search({ q }) { const app = appFromText(q); return app ? { list: [app] } : await searchSchools(q); },
  async url({ q }) { return schoolFromURL(q) || appFromText(q) || await eduFromURL(q) || await iservFromURL(q) || { error: tr("Unter dieser Adresse findet Gong weder WebUntis noch IServ oder EduPage. Sie sieht etwa so aus: schule.webuntis.com, schule.de oder schule.edupage.org") }; },
  // Antwortet mit { code } oder { choose, list }, wenn Schulmanager noch einen Code oder eine Auswahl braucht
  // Meldet sich die Schule bei Schulmanager über Microsoft oder IServ an? beta: Es gibt noch einen Weg, aber nur in der Beta
  async providers({ school }) {
    const all = school && school.type === "sm" ? await smProviders(school.id).catch(() => []) : [], list = all.filter(smAllowed);
    return { list, beta: list.length < all.length };
  },
  // account: "" für die erste Anmeldung, sonst die Nummer einer weiteren oder "neu"
  async login({ school, user, pass, code, account = "", name = "", nick = "" }) {
    useMain();
    const adding = account === "neu", acc = adding ? newAccount(String(name).trim().slice(0, 24)) : S.accounts.find(a => a.id === account);
    if (account && !acc) return { error: tr("Unbekannte Aktion") };
    const link = school.auth === "key" ? keyFromLink(pass) : null;
    if (link) { school = { ...school, server: link.server, login: link.login }; user = link.user; pass = link.key; }
    if (school.type === "eigen") {
      const eigen = cleanOwn(school.eigen);
      if (!eigen) return { error: tr("Trag mindestens eine Stunde ein.") };
      school = { type: "eigen", server: "", login: "", name: tr("Eigener Plan"), eigen };
      user = pass = "-";
    } else if (school.type === "sm" ? school.server !== SM_HOST : school.type === "sdui" ? school.server !== SDUI_HOST : school.type === "lanis" ? school.server !== LANIS_HOST || !/^\d+$/.test(school.login) : school.type === "iserv" ? !ISERV_HOST.test(school.server) : school.type === "edupage" ? !EDU_HOST.test(school.server) : school.type === "schulapp" ? school.server !== APP_HOST : !/^[a-z0-9-]+\.webuntis\.com$/i.test(school.server)) return { error: tr("Unbekannter Server.") };
    if (school.web) { user = SM_WEB; pass = ""; }
    // Manche Schulen haben bei WebUntis einen gemeinsamen Benutzernamen ohne Passwort
    const nopass = BETA && !school.type && !school.auth && !pass;
    if (nopass || school.nopass) school = { ...school, nopass };
    // Eine weitere Anmeldung hat eigene Schlüssel und Dateien. An der ersten ändert sich dabei nichts
    if (acc) useAccount(acc);
    const old = { school: S.school, person: S.person, demo: S.demo, kids: S.kids }, before = S.school;
    const other = !before || !!school.web || ["server", "login", "id", "userId", "child", "klasse"].some(k => (before[k] || "") !== (school[k] || "")) || ["plan", "zeiten", "weg"].some(k => JSON.stringify(before[k] || "") !== JSON.stringify(school[k] || "")) || (Keychain.contains(KEY_USER) && Keychain.get(KEY_USER) !== user);
    let saved = false;
    S.school = school;
    S.demo = false;
    if (!acc) S.kids = [];
    KIDS = null;
    // Beim Anmelden neu herausfinden, wessen Plan das Konto sehen darf. Das kann sich geändert haben
    S.person = school.klasse ? { id: school.klasse, type: 1 } : null;
    try {
      const session = await (isSM() ? school.web ? smWebLogin() : smLogin(user, pass, String(code || "").trim()) : isSdui() ? sduiLogin(user, pass) : isLanis() ? lanisLogin(user, pass) : isIserv() ? iservLogin(user, pass, String(code || "").replace(/\s/g, "")) : isEdu() ? eduLogin(user, pass) : isApp() ? appLogin(user, pass) : isOwnPlan() ? null : login(user, pass));
      if (!isSM()) for (const k of isSdui() || isLanis() || isIserv() || isEdu() || isApp() ? [KEY_DEVICE] : [KEY_TOKEN, KEY_DEVICE]) if (Keychain.contains(k)) Keychain.remove(k);
      Keychain.set(KEY_USER, user);
      Keychain.set(KEY_PASS, pass);
      saved = true;
      if (!acc) await forgetKids(old.kids);
      S.blocked = false;
      // Ein eigener Plan ist mühsam eingetippt. Wer zu einem Portal wechselt, findet ihn später als Entwurf wieder
      if (isOwnPlan()) S.draft = null;
      else if (before && before.type === "eigen") S.draft = { acc: account, eigen: before.eigen };
      if (other || old.demo) { store = emptyCache(); extra = emptyExtra(); }
      await update(toInt(new Date()), true, session);
      if (adding) { S.accounts.push(acc); if (nick) S.nick = String(nick).trim().slice(0, 24); }
      await notify(buildView(new Date()));
    } catch (e) {
      const error = e.message === "WAHL" ? { choose: e.what, list: e.list } : (e.classes || []).length && !school.klasse ? { choose: "klasse", list: e.classes } : e.message === "CODE" && !code ? { code: true } : { error: explain(e), code: e.message === "CODE", wrong: e.message === "LOGIN" };
      const sso = e.message === "LOGIN" && portal() === "WebUntis" && school.auth !== "key" ? await ssoName() : "";
      if (sso) error.error += " " + tr("Deine Schule bietet auch die Anmeldung mit {n} an. Nutzt du die, tippe unten auf „Microsoft, IServ oder Zwei-Faktor?“.", { n: sso });
      // Nicht angemeldet: alte Schule behalten, damit ihr Login nie an ein anderes Portal geht
      if (!saved) Object.assign(S, old);
      // Eine neue Anmeldung zählt erst, wenn ihr Plan da ist
      if (adding && !S.accounts.includes(acc)) { useMain(); await forgetKids([acc]); }
      return error;
    } finally { saveSettings(); saveCache(); }
    return appState();
  },
  async demo() {
    useMain();
    Object.assign(S, { demo: true, blocked: false });
    store = emptyCache();
    extra = emptyExtra();
    await update(toInt(new Date()), true);
    store.seen = {};
    extra.seen = { homework: [], news: [], inbox: [] };
    saveSettings();
    saveCache();
    return appState();
  },
  async refresh() {
    const error = await refresh(true);
    return { ...appState(), error: error ? explain(error) : "" };
  },
  // Zwischen Kindern wechseln, nur bis die App geschlossen wird. Welches sie beim Öffnen zeigt, legt die Anmeldung fest
  async kid({ id }) {
    useKid(id);
    const error = Date.now() - store.ok > FRESH ? await refresh(false) : "";
    return { ...appState(), error: error ? explain(error) : "" };
  },
  // Eigener Plan: Entwurf beim Eintippen, Ausfälle und freie Tage. Gespeichert wird der Plan über login
  async ownDraft({ acc, eigen }) { eigen = cleanOwn(eigen, true); S.draft = eigen ? { acc: String(acc || ""), eigen } : null; saveSettings(); return {}; },
  async ownDay({ d, s, e, off }) {
    if (isOwnPlan()) { ownCancel(Number(d), Number(s), Number(e), !!off); await refresh(false); }
    return appState();
  },
  async ownFree({ free }) {
    if (isOwnPlan()) { S.school.eigen = cleanOwn({ ...S.school.eigen, free }) || S.school.eigen; await refresh(false); }
    return appState();
  },
  // Zwei Fächer im Wechsel: subj gilt in der Woche von d, other in der anderen. Ohne other endet der Wechsel
  async swap({ d, s, e, subj, other }) {
    d = Number(d); s = Number(s); e = Number(e);
    subj = String(subj || "").trim();
    other = String(other || "").trim().slice(0, 40);
    if (isIserv() && !S.demo && subj && subj !== other && e > s) {
      const rest = (S.school.wechsel || []).filter(w => !swapsAt(d, s, e).includes(w));
      S.school.wechsel = other ? [...rest, { wd: weekday(d), s, e, a: monday(d), subs: [subj, other] }] : rest;
      saveSettings();
      // Beim Einrichten abgewählte Kurse stehen nicht im gespeicherten Plan
      if ((S.school.weg || []).length) await refresh(true);
    }
    return appState();
  },
  async removeAccount({ id }) {
    useMain();
    const acc = S.accounts.find(a => a.id === id);
    if (acc) { await forgetKids([acc]); S.accounts = S.accounts.filter(a => a !== acc); saveSettings(); }
    return appState();
  },
  async gallery({ family, theme, dark }) {
    const view = buildView(new Date());
    return Object.keys(VIEWS).map(v => ({ view: v, ...previewHTML(view, family, { view: v, theme }, dark) }));
  },
  // Nur Parameter aus Ansicht und Design, die Seite kann nichts anderes in die Zwischenablage legen
  async copy({ text }) {
    const kid = family().length > 1 && family().find(k => String(text).endsWith(" " + kidParam(k)));
    const [v, th, more] = String(text || "").slice(0, kid ? -kidParam(kid).length - 1 : undefined).split(" ");
    if (VIEWS[v] && (!th || THEMES[th]) && !more) Pasteboard.copyString(text);
    return {};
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
    const clock = (x, d) => { x = Number(x); return x >= 0 && x < 2400 && x % 100 < 60 ? x : d; }, d = { ...defaults().push, ...S.push };
    S.push = {
      changes: !!p.changes, evening: !!p.evening, hour: Math.min(22, Math.max(15, Number(p.hour) || d.hour)),
      morning: !!p.morning, morningAt: clock(p.morningAt, d.morningAt), exams: [0, 1, 2, 3, 7].includes(Number(p.exams)) ? Number(p.exams) : d.exams,
      homework: !!p.homework, news: !!p.news, inbox: !!p.inbox, updates: !!p.updates, rich: !!p.rich,
      quiet: !!p.quiet, quietFrom: clock(p.quietFrom, d.quietFrom), quietTo: clock(p.quietTo, d.quietTo), sound: SOUNDS[p.sound] ? p.sound : d.sound,
    };
    saveSettings();
    if (store.ok) { await schedule(buildView(new Date())); saveCache(); }
    return appState();
  },
  async testPush() { const ok = await push(tr("Gong ist bereit"), tr("So sehen deine Mitteilungen aus. Halte sie gedrückt für die Gong-Ansicht."), { day: toInt(new Date()), action: tr("Plan ansehen") }); return ok ? {} : { error: tr("Mitteilungen sind aus. Erlaube sie in den iOS-Einstellungen unter Mitteilungen → Scriptable.") }; },
  async saveLook(l) {
    const hex = c => /^#[0-9a-f]{6}$/i.test(c) ? c.toUpperCase() : null, d = { ...defaults().look, ...S.look };
    S.look = {
      teacher: !!l.teacher, room: !!l.room, past: !!l.past, saturday: ["auto", "on", "off"].includes(l.saturday) ? l.saturday : d.saturday,
      colors: [0, 1].map(i => hex((l.colors || [])[i]) || d.colors[i]), accent: hex(l.accent) || d.accent,
    };
    saveSettings();
    return appState();
  },
  async saveLang({ lang }) { S.lang = LANGS[lang] || lang === "auto" ? lang : "auto"; setLang(S.lang); saveSettings(); return appState(); },
  // Hausaufgaben abhaken, nur auf diesem iPhone
  async doneHomework({ id, done }) {
    const list = new Set(S.done || []);
    if (done) list.add(id); else list.delete(id);
    S.done = [...list].slice(-200);
    saveSettings();
    return appState();
  },
  async checkUpdate({ force }) {
    try { await checkUpdate(!!force); if (pendingUpdate()) { store.told = pendingUpdate().version; saveCache(); } } catch (e) { if (force) return { ...appState(), error: explain(e) }; }
    return appState();
  },
  async install() { return { installed: await installUpdate() }; },
  async saveUpdates({ on }) { S.updates = !!on; saveSettings(); return appState(); },
  // Nur feste Adressen, die Seite kann keine eigene Adresse öffnen
  async open({ what, code }) {
    // Siri: Wort für das Argument kopieren und Gongs Einstellungen in Scriptable öffnen, dort gibt es "Add to Siri"
    if (what === "shortcut") { const link = shortcutLink(code); if (link) Safari.open(link); return {}; }
    if (what === "siri") {
      if (QUESTIONS.some(q => q[0] === code)) Pasteboard.copyString(code);
      Safari.open(`scriptable:///open/${encodeURIComponent(Script.name())}?openSettings=true`);
      return {};
    }
    Safari.open(what === "shortcuts" ? "shortcuts://create-shortcut" : what === "automation" ? "shortcuts://" : `https://github.com/${REPO}${what === "issue" ? "/issues/new/choose" : what === "changes" ? "/blob/main/CHANGELOG.md" : ""}`);
    return {};
  },
  // Für Tester: was Sdui geschickt hat, nur Anzahl und Art der Stunden je Tag, ohne Namen, Fächer oder Login
  async diagnose() { Pasteboard.copyString(`Gong ${VERSION}${BETA ? " Beta" : ""}, ${toInt(new Date())}\n${JSON.stringify(isLanis() ? store.lanisLog || {} : isIserv() ? store.iservLog || {} : isEdu() ? store.eduLog || {} : isApp() ? store.appLog || {} : { ...store.sduiLog, plan: store.sdui || {} })}`); return {}; },
  // Wer Prüfungen oder Kalender ansieht, bleibt in der Beta, solange es sie nur dort gibt
  async usesDates() { if (canDates() && !S.demo && !S.school.termine) { S.school.termine = true; saveSettings(); } return {}; },
  async finish() { S.ready = true; saveSettings(); return appState(); },
  async logout() {
    useMain();
    await forgetKids([...S.kids, ...S.accounts]);
    for (const k of [KEY_USER, KEY_PASS, KEY_TOKEN, KEY_DEVICE]) if (Keychain.contains(k)) Keychain.remove(k);
    for (const f of Object.values(FILES)) if (fm.fileExists(f)) fm.remove(f);
    await unplan(["gong-abend", "gong-morgen", ...(store.planned || [])]);
    S = { ...defaults(), start: { ok: true, tries: 0 } };
    setLang(S.lang);
    saveSettings();
    store = emptyCache();
    extra = emptyExtra();
    return appState();
  },
};

const pause = ms => new Promise(done => Timer.schedule(ms, false, done));
// Werte sicher in die Seite einsetzen
const inline = value => JSON.stringify(value).replace(/</g, "\\u003c").replace(/[\u2028\u2029]/g, "");

// Während Scriptable die Seite einblendet, darf kein JavaScript ausgewertet werden, sonst bleibt der Bildschirm weiß.
// Deshalb steckt der Anfangszustand schon im HTML, und Antworten warten, bis die Seite sicher steht.
const SETTLE = 1200;
async function runApp(query = {}) {
  if (query.kind) useKid(query.kind);
  const web = new WebView(), closed = { closed: true };
  const open = query.day || query.tab ? { day: Number(query.day) || 0, tab: String(query.tab || "") } : null;
  const html = APP_HTML.replace("/*ICONS*/", () => iconCSS()).replace("/*START*/null", () => inline({ ...appState(open), notice: query.kind && !MULTI && !shownKid() ? tr(KIDS_BETA) : "" }));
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
      const { id, t, data = {} } = JSON.parse(raw);
      await steady;
      if (t === "touched") {
        if (!S.start || !S.start.ok) { S.start = { ok: true, tries: 0 }; saveSettings(); }
      } else {
        let reply;
        try { reply = ACTIONS[t] ? await ACTIONS[t](data) : { error: tr("Unbekannte Aktion") }; } catch (e) { console.error(String(e)); reply = { error: explain(e) }; }
        if (await Promise.race([done, web.evaluateJavaScript(`Gong.reply(${id}, ${inline(reply)}); "ok"`)]) === closed) return;
      }
      waiting = listen();
    }
  } catch (e) {
    console.error(String(e));
    const a = new Alert();
    a.title = tr("Gong wurde unterbrochen");
    a.message = `${(e && e.message) || e}\n\n${tr("Starte das Script noch mal. Passiert es wieder, melde diesen Text bitte auf GitHub:")} github.com/${REPO}/issues`;
    a.addCancelAction("OK");
    await a.presentAlert();
  }
}
