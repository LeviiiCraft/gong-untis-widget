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
