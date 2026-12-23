import test from "node:test";
import assert from "node:assert/strict";
import { device, StrictWebView } from "./scriptable.mjs";

const THURSDAY = "2026-12-17T10:05";
async function demo(now = THURSDAY, options = {}) {
  const d = device({ now, ...options });
  await d.run({ extra: "await ACTIONS.demo(); await ACTIONS.finish();" });
  return d;
}

test("jede Ansicht läuft in jeder Größe und jedem Design", async () => {
  const d = await demo();
  const n = await d.run({ extra: `
    const view = buildView(new Date()); let n = 0;
    for (const theme of Object.keys(THEMES)) for (const v of Object.keys(VIEWS)) for (const f of ["small", "medium", "large"]) {
      if (!createWidget(view, f, { view: v, theme }).texts.length) throw new Error(v + " " + f + " ist leer");
      for (const dark of [true, false]) if (/undefined|NaN/.test(previewHTML(view, f, { view: v, theme }, dark).html)) throw new Error(v + " " + f);
      n++;
    }
    return [n, Object.keys(THEMES).length * Object.keys(VIEWS).length * 3];` });
  assert.equal(n[0], n[1]);
  for (const f of ["accessoryInline", "accessoryCircular", "accessoryRectangular"]) assert.ok((await d.run({ widget: f })).texts.length);
});

test("gelöschte Stunden werden als Ausfall erkannt, Ferien nicht", async () => {
  const d = await demo();
  const r = await d.run({ extra: `buildView(new Date()); const c = d => planDay(d).filter(p => p.kind === "cancel").map(p => subject(p).name);
    return { di: c(20261215), do: c(20261217), mo: c(20261214), ferien: planDay(20270106).length };` });
  assert.deepEqual(r, { di: ["Sport"], do: ["Deutsch"], mo: [], ferien: 0 });
});

test("Parameter und gespeicherte Auswahl", async () => {
  const d = await demo();
  const r = await d.run({ extra: `await ACTIONS.saveView({ family: "small", view: "countdown", theme: "wald" });
    return [chosen("small", ""), chosen("small", "Klausuren ozean"), chosen("large", "quatsch")];` });
  assert.deepEqual(r, [{ view: "countdown", theme: "wald" }, { view: "klausur", theme: "ozean" }, { view: "woche", theme: "auto" }]);
  await d.run({ extra: `await ACTIONS.copy({ text: "woche ozean" }); await ACTIONS.copy({ text: "https://boese.de" }); await ACTIONS.copy({ text: "tag" });` });
  assert.deepEqual(d.log.copied, ["woche ozean", "tag"]);
});

test("Fächer werden aus Kürzeln erkannt", async () => {
  const r = await (await demo()).run({ extra: `return ["M-erhöht", "D-grundl.", "E-F", "G-GK", "CH-LÜ", "CH", "SPO", "PH", "INF/IT-Soft", "XYZ"].map(subj => subject({ subj }).name);` });
  assert.deepEqual(r, ["Mathe", "Deutsch", "Englisch", "GGK", "Chemie Labor", "Chemie", "Sport", "Physik", "IT-Software", "XYZ"]);
});

test("Adressen von WebUntis, fremde Server werden abgelehnt", async () => {
  const r = await (await demo()).run({ extra: `return [schoolFromURL("https://abc.webuntis.com/WebUntis/?school=meine+schule#/basic/login"), schoolFromURL("abc.webuntis.com"), schoolFromURL("https://abc.webuntis.com.boese.de/"), await ACTIONS.login({ school: { server: "boese.de" }, user: "a", pass: "b" })];` });
  assert.equal(r[0].login, "meine schule");
  assert.equal(r[1].login, "abc");
  assert.equal(r[2], null);
  assert.ok(r[3].error);
});

test("nach falschem Passwort gibt es keinen weiteren Versuch", async () => {
  const server = r => r.url.includes("jsonrpc") ? { error: { code: -8504 } } : null;
  const d = device({ now: THURSDAY, server, keys: { "gong-user": "a", "gong-pass": "b" }, files: { "docs/gong-settings.json": JSON.stringify({ ready: true, school: { server: "abc.webuntis.com", login: "abc", name: "ABC" } }) } });
  for (let i = 0; i < 3; i++) await d.run({ widget: "small" });
  assert.equal(d.log.requests.length, 1);
});

test("Mitteilung nur bei neuen Änderungen", async () => {
  const d = await demo();
  d.log.notes.length = 0;
  d.clock.now = "2026-12-17T10:15";
  await d.run({ widget: "small" });
  const first = d.log.notes.filter(n => !n.at).length;
  d.clock.now = "2026-12-17T10:25";
  await d.run({ widget: "small" });
  assert.ok(first > 0);
  assert.equal(d.log.notes.filter(n => !n.at).length, first);
});

test("die App spricht nicht mit der Seite, solange sie eingeblendet wird", async () => {
  for (const tries of [0, 1]) {
    const d = device({ now: THURSDAY, webView: StrictWebView, files: { "docs/gong-settings.json": JSON.stringify({ start: { ok: false, tries } }) } });
    Object.assign(StrictWebView, { blank: false, answers: [], messages: [{ t: "touched" }, { id: 1, t: "demo" }] });
    const app = d.run();
    while (!StrictWebView.answers.length) await new Promise(r => setTimeout(r, 50));
    StrictWebView.close();
    await app;
    assert.equal(StrictWebView.blank, false);
    assert.match(StrictWebView.html, /const START=\{"version"/);
    assert.equal(JSON.parse(d.files["docs/gong-settings.json"]).start.ok, true);
    assert.match(StrictWebView.answers[0], /^Gong\.reply\(1, \{"version"/);
  }
});

test("mehrere Widgets kurz nacheinander laden den Plan nur einmal", async () => {
  const d = await demo();
  const ok = () => JSON.parse(d.files["docs/gong-cache.json"]).ok;
  const before = ok();
  d.clock.now = "2026-12-17T10:08";
  for (const f of ["small", "medium", "large"]) await d.run({ widget: f });
  assert.equal(ok(), before);
  d.clock.now = "2026-12-17T10:20";
  await d.run({ widget: "small" });
  assert.ok(ok() > before);
});

test("große Widgets füllen die Fläche", async () => {
  const d = await demo();
  const jetzt = await d.run({ widget: "large", param: "jetzt" }), klausur = await d.run({ widget: "large", param: "klausur" });
  assert.ok(jetzt.texts.includes("Schluss"));
  assert.ok(klausur.texts.includes("Nächste Klausur"));
  d.clock.now = "2026-12-17T14:20";
  const spaet = await d.run({ widget: "large", param: "jetzt" });
  assert.ok(spaet.texts.some(t => t.startsWith("Morgen")));
});

test("Updates: nachsehen, installieren, abschalten", async () => {
  const NEW = '// Variables used by Scriptable.\nconst VERSION = "9.0.0";\nScript.complete();\n';
  let latest = { version: "9.0.0", notes: ["Neu"] }, code = NEW;
  const server = r => r.url.endsWith("version.json") ? latest : r.url.endsWith("Gong.js") ? code : null;
  const d = await demo(THURSDAY, { server });
  const checks = () => d.log.requests.filter(r => r.url.endsWith("version.json")).length;
  const r = await d.run({ extra: `
    const a = await ACTIONS.checkUpdate({ force: false });
    await ACTIONS.checkUpdate({ force: false });
    const installed = await ACTIONS.install();
    return { update: a.update, installed };` });
  assert.deepEqual(r.update, { version: "9.0.0", notes: ["Neu"] });
  assert.equal(r.installed.installed, "9.0.0");
  assert.equal(d.files["scripts/Gong.js"], NEW);
  assert.equal(checks(), 1);

  code = "<html>Fehler</html>";
  await assert.rejects(d.run({ extra: "await installUpdate();" }), /nicht vollständig/);
  latest = { version: "0.1.0" };
  const old = await d.run({ extra: "return (await ACTIONS.checkUpdate({ force: true })).update;" });
  assert.equal(old, null);

  const before = checks();
  await d.run({ extra: "await ACTIONS.saveUpdates({ on: false }); store.latestAt = 0; await ACTIONS.checkUpdate({ force: false });" });
  assert.equal(checks(), before);
});

test("Links gehen nur auf das eigene Repo", async () => {
  const d = await demo();
  await d.run({ extra: `await ACTIONS.open({ what: "issue" }); await ACTIONS.open({ what: "https://boese.de" });` });
  assert.ok(d.log.opened.every(u => u.startsWith("https://github.com/LeviiiCraft/gong-untis-widget")));
  assert.match(d.log.opened[0], /issues\/new/);
});

test("Siri beantwortet Fragen über Kurzbefehle", async () => {
  const d = await demo();
  await d.run({ shortcut: "naechste" });
  assert.match(d.log.output[0], /^Gerade hast du Englisch in 204 bis 11:20\. Danach Musik um 14:00 in M1\.$/);
  assert.equal(d.log.spoken.length, 0);
  await d.run({ shortcut: "ausfall", siri: true });
  assert.match(d.log.output[1], /Deutsch heute um 11:35/);
  assert.equal(d.log.spoken.length, 0, "aus der Kurzbefehle-App spricht Siri selbst");
  await d.run({ shortcut: "hausaufgaben" });
  assert.match(d.log.output[2], /^Mathe bis morgen: Buch Seite 84, Aufgaben 3 bis 6\. Englisch bis Dienstag, 22\. Dezember:/);
  const before = d.log.output.length;
  await d.run({ shortcut: "check" });
  assert.equal(d.log.output.length, before);
  const fresh = device({ now: THURSDAY });
  await fresh.run({ shortcut: "heute" });
  assert.match(fresh.log.output[0], /nicht eingerichtet/);
});

test("Mitteilungen: Ruhezeit, Ton, Aktionen und Gong-Ansicht", async () => {
  const d = await demo();
  const r = await d.run({ extra: `
    S.push.sound = "none"; S.push.quietFrom = 2200; S.push.quietTo = 630;
    await push("A", "B", { id: "x", day: 20261218, action: "Plan ansehen" });
    const late = quietEnd(new Date("2026-12-17T23:10")), day = quietEnd(new Date("2026-12-17T12:00"));
    return [late && late.getHours() * 100 + late.getMinutes(), late && late.getDate(), day];` });
  assert.deepEqual(r, [630, 18, null]);
  const note = d.log.notes.find(n => n.id === "x");
  assert.equal(note.sound, null);
  assert.match(note.url, /^scriptable:\/\/\/run\/Gong\?day=20261218/);
  assert.equal(note.actions[0].title, "Plan ansehen");
  assert.equal(note.info.day, 20261218);

  let html = "";
  class Web { async loadHTML(h) { html = h; } async present() {} }
  const v = device({ now: THURSDAY, webView: Web, files: d.files, keys: d.keys });
  await v.run({ notification: { userInfo: { day: 20261218 } } });
  assert.match(html, /<svg/);
  assert.match(html, /Geographie/);
  await v.run({ notification: { userInfo: { tab: "homework" } } });
  assert.match(html, /Buch S\. 84/);
});

test("Mitteilungen planen Abend, Morgen und Klausuren", async () => {
  const d = await demo();
  d.log.notes.length = 0;
  await d.run({ extra: `await ACTIONS.savePush({ ...S.push, morning: true, exams: 3 });` });
  const ids = d.log.notes.map(n => n.id);
  assert.ok(ids.includes("gong-morgen"));
  assert.ok(ids.some(i => i.startsWith("gong-klausur-")));
  const bad = await d.run({ extra: `await ACTIONS.savePush({ ...S.push, exams: 5, hour: 99, sound: "boese" }); return S.push;` });
  assert.equal(bad.exams, 3);
  assert.ok(bad.hour <= 23);
  assert.equal(bad.sound, "default");
  assert.equal(bad.morning, true);
});

test("Untis-Extras werden gelesen und vom Demo-Konto befüllt", async () => {
  const d = await demo();
  const r = await d.run({ extra: `return {
    hw: parseHomework({ homeworks: [{ id: 1, lessonId: 9, dueDate: 20261218, text: "<p>Seite&nbsp;3</p><br>und 4" }], lessons: [{ id: 9, subject: "M" }] }),
    inbox: parseInbox({ incomingMessages: [{ id: 2, subject: "Hallo", sender: { displayName: "Frau A" }, isMessageRead: false }] }),
    abs: parseAbsences({ absences: [{ startDate: 20261201, endDate: 20261201, startTime: 800, endTime: 1130, reason: "Krank", isExcused: true }] }),
    bad: [parseHomework(null), parseNews({}), parseInbox(undefined)],
    info: appState().info };` });
  assert.deepEqual(r.hw[0], { id: 1, date: 0, due: 20261218, subj: "M", text: "Seite 3\n\nund 4", remark: "", done: false });
  assert.equal(r.inbox[0].from, "Frau A");
  assert.equal(r.abs[0].ok, true);
  assert.deepEqual(r.bad, [[], [], []]);
  assert.ok(r.info.loaded && r.info.homework.length && r.info.news.length && r.info.absences.length);
});

test("Glas ab iOS 27.2, vorher Verlauf", async () => {
  const d = await demo();
  const neu = device({ now: THURSDAY, ios: "27.2", files: d.files, keys: d.keys });
  assert.equal((await neu.run({ widget: "medium", param: "tag glas" })).backgroundStyle, "transparent");
  assert.notEqual((await d.run({ widget: "medium", param: "tag glas" })).backgroundStyle, "transparent");
});

test("eigene Farben, Samstag und ausgeblendete Angaben", async () => {
  const d = await demo();
  const r = await d.run({ extra: `
    await ACTIONS.saveLook({ ...S.look, colors: ["#112233", "nope"], saturday: "on", room: false, accent: "javascript:" });
    const v = buildView(new Date());
    return { look: S.look, days: weekDays(v).length, text: createWidget(v, "medium", { view: "tag", theme: "eigen" }).texts.join(" ") };` });
  assert.equal(r.look.colors[0], "#112233");
  assert.match(r.look.colors[1], /^#[0-9A-F]{6}$/i);
  assert.match(r.look.accent, /^#[0-9A-F]{6}$/i);
  assert.equal(r.days, 6);
  assert.ok(!r.text.includes("204"));
});

test("Englisch: Texte, Fächer und Siri", async () => {
  const d = await demo(THURSDAY, { lang: "en" });
  const w = await d.run({ widget: "large", param: "jetzt" });
  assert.ok(w.texts.includes("Done for the day"));
  assert.ok(w.texts.some(t => t.includes("English")));
  await d.run({ shortcut: "next" });
  assert.match(d.log.output[0], /^You have English in 204 until 11:20\./);
  const de = await d.run({ extra: `await ACTIONS.saveLang({ lang: "de" }); return [tr("Heute"), subject({ subj: "M" }).name, subject({ subj: "Maths" }).name];` });
  assert.deepEqual(de, ["Heute", "Mathe", "Mathe"]);
});

test("jeder Text hat eine englische Übersetzung", async () => {
  const { readFileSync, readdirSync } = await import("node:fs");
  const dir = new URL("../src/", import.meta.url), keys = new Set();
  for (const f of readdirSync(dir)) {
    const src = readFileSync(new URL(f, dir), "utf8");
    for (const m of src.matchAll(f.endsWith(".html") ? /\bt\("((?:[^"\\]|\\.)*)"/g : /\btr\("((?:[^"\\]|\\.)*)"/g)) keys.add(m[1]);
  }
  const d = await demo();
  const missing = await d.run({ extra: `
    const keys = ${JSON.stringify([...keys])};
    for (const m of [TAGS, VIEWS, SOUNDS]) keys.push(...Object.values(m));
    keys.push(...Object.values(THEMES).map(t => t[0]), ...RULES.flatMap(r => [r[1], r[2]]), ...QUESTIONS.flatMap(q => [q[1], q[2]]));
    keys.push("Klein", "Mittel", "Groß", "Hausaufgaben", "Nachrichten", "Abwesenheiten", "Automatisch", "Immer", "Nie", "Plan", "Schule", "Widgets", "Mitteilungen", "Mehr", "Stunde", "Stunden");
    return [...new Set(keys)].filter(k => !(k in EN));` });
  assert.deepEqual(missing, []);
});

test("Installer lädt Gong.js, lässt das offene Script in Ruhe und steht so im README", async () => {
  const { readFileSync } = await import("node:fs");
  const gong = readFileSync(new URL("../Gong.js", import.meta.url), "utf8"), installer = readFileSync(new URL("../install.js", import.meta.url), "utf8");
  let answer = gong;
  const d = device({ now: THURSDAY, server: r => r.url.endsWith("/main/Gong.js") ? answer : null, files: { "scripts/Neues Script.js": installer } });
  await d.run({ file: "install.js", filename: "scripts/Neues Script.js" });
  assert.equal(d.files["scripts/Gong.js"], gong);
  // Löscht sich das offene Script selbst, meldet Scriptable "Could not create"
  assert.equal(d.files["scripts/Neues Script.js"], installer);
  assert.deepEqual(d.log.opened, ["scriptable:///run/Gong"]);
  answer = "<html>404</html>";
  const e = device({ now: THURSDAY, server: () => answer });
  await assert.rejects(e.run({ file: "install.js", filename: "scripts/Gong.js" }), /unvollständig/);
  assert.ok(!("scripts/Gong.js" in e.files));
  const flat = t => t.replace(/\r/g, "").replace(/^[ \t]+/gm, "").trim();
  assert.ok(flat(readFileSync(new URL("../README.md", import.meta.url), "utf8")).includes(flat(installer)), "README zeigt nicht den aktuellen Installer");
});

test("Siri-Kurzbefehle aus Scriptable: Argument frage und Knopf in der App", async () => {
  const d = await demo();
  await d.run({ siri: true, siriArgs: { frage: "schluss" } });
  assert.match(d.log.spoken[0], /um 15:30 Schluss/);
  await d.run({ siri: true, siriArgs: { irgendwas: "Klausur" } });
  assert.match(d.log.spoken[1], /^Klausur Englisch/);
  await d.run({ extra: `await ACTIONS.open({ what: "siri", code: "morgen" }); await ACTIONS.open({ what: "siri", code: "<boese>" });` });
  assert.deepEqual(d.log.copied, ["morgen"]);
  assert.deepEqual(d.log.opened, ["scriptable:///open/Gong?openSettings=true", "scriptable:///open/Gong?openSettings=true"]);
});

test("frei gesprochene Fragen für „Frag Gong“", async () => {
  const d = await demo();
  const r = await d.run({ extra: `return ["Wann hab ich heute Schluss", "was habe ich morgen auf", "Fällt morgen was aus?", "Wann schreiben wir die nächste Arbeit",
    "Was hab ich morgen", "wie sieht mein Tag aus", "Was hab ich jetzt", "when am I done", "irgendwas"].map(understand);` });
  assert.deepEqual(r, ["schluss", "hausaufgaben", "ausfall", "klausur", "morgen", "heute", "naechste", "schluss", "naechste"]);
  const own = await d.run({ extra: `return QUESTIONS.map(q => [q[0], understand(q[2] + "?")]);` });
  for (const [code, got] of own) assert.equal(got, code, "die eigene Frage wird nicht verstanden");
  await d.run({ shortcut: "Wann hab ich heute Schluss?" });
  assert.match(d.log.output[0], /um 15:30 Schluss/);
  const links = await d.run({ extra: `SHORTCUT_LINKS.frag = "https://www.icloud.com/shortcuts/0123456789abcdef0123456789abcdef"; SHORTCUT_LINKS.heute = "https://boese.de/x";
    await ACTIONS.open({ what: "shortcut", code: "frag" }); await ACTIONS.open({ what: "shortcut", code: "heute" }); const a = appState(); return [a.ask, a.questions.find(q => q.code === "heute").link];` });
  assert.deepEqual(links, [true, false]);
  assert.deepEqual(d.log.opened, ["https://www.icloud.com/shortcuts/0123456789abcdef0123456789abcdef"]);
});

test("alle fertigen Kurzbefehle sind als gültige iCloud-Links eingetragen", async () => {
  const r = await (await demo()).run({ extra: `const a = appState(); return [a.ask, a.questions.map(q => q.link), Object.keys(SHORTCUT_LINKS).length];` });
  assert.deepEqual(r, [true, [true, true, true, true, true, true, true], 8]);
});

test("Siri: ausgeschrieben, ohne Ausfälle, und an freien Tagen mit Ausblick", async () => {
  const d = await demo("2026-12-15T09:00");
  const ask = q => d.run({ extra: `return siriAnswer("${q}", buildView(new Date()));` });
  assert.equal(await ask("schluss"), "Noch 4 Stunden und 5 Minuten, dann hast du um 13:05 Schluss.");
  assert.equal(await ask("heute"), "Heute von 08:00 bis 13:05: Englisch, Physik, Geschichte. Es entfällt Sport.");
  assert.match(await ask("ausfall"), /Deutsch am Donnerstag, 17\. Dezember um 11:35/);
  assert.doesNotMatch(await ask("klausur") + await ask("ausfall"), /\b(Dez|Do|Di|Std|Min)\b/);
  d.clock.now = "2026-12-17T11:25";
  assert.match(await ask("naechste"), /^Heute um 14:00: Musik in M1\./);
  d.clock.now = "2026-12-20T12:00";
  assert.equal(await ask("heute"), "Heute ist kein Unterricht. Weiter geht es morgen um 09:50.");
  assert.equal(await ask("schluss"), "Heute ist kein Unterricht. Weiter geht es morgen um 09:50.");
  d.clock.now = "2026-12-18T09:00";
  assert.equal(await ask("morgen"), "Morgen ist kein Unterricht. Weiter geht es am Montag, 21. Dezember um 09:50.");
  const widget = await d.run({ extra: `return dayName(20261222) + " " + duration(85);` });
  assert.equal(widget, "Di, 22. Dez 1 Std. 25 Min.", "Widgets bleiben kurz");
  const free = await d.run({ extra: `return parseWeek({ elementPeriods: { 1: [{ date: 20261218, startTime: 800, endTime: 845, cellState: "FREE", is: {}, elements: [] }] }, elements: [] }, 1)[0].kind;` });
  assert.equal(free, "cancel");
});

test("Siri wartet höchstens kurz auf WebUntis und lädt nur das Nötigste", async () => {
  let slow = false;
  const server = r => slow ? new Promise(() => {}) : null;
  const d = await demo(THURSDAY, { server });
  d.files["docs/gong-settings.json"] = JSON.stringify({ ...JSON.parse(d.files["docs/gong-settings.json"]), demo: false, school: { server: "abc.webuntis.com", login: "abc", name: "ABC" } });
  d.keys["gong-user"] = "a"; d.keys["gong-pass"] = "b";
  d.clock.now = "2026-12-17T10:20";
  slow = true;
  const start = Date.now();
  await d.run({ shortcut: "naechste" });
  assert.ok(Date.now() - start < 9000, "Antwort kam zu spät");
  assert.match(d.log.output.at(-1), /Englisch/);
  assert.doesNotMatch(d.log.output.at(-1), /Stand von/);
  d.clock.now = "2026-12-17T14:30";
  await d.run({ shortcut: "naechste" });
  assert.match(d.log.output.at(-1), /Das ist der Stand von heute, 10:05 Uhr\.$/);
});

test("Countdown läuft live: vor der Schule, im Unterricht, abends und am Wochenende", async () => {
  const goal = async now => {
    const d = await demo(now);
    const r = await d.run({ extra: `const v = buildView(new Date()), g = countdownGoal(v);
      return { label: g.label, note: g.note, live: g.live, timer: createWidget(v, "small", { view: "countdown", theme: "auto" }).texts.some(t => t.startsWith("timer ")) };` });
    return r;
  };
  assert.deepEqual(await goal("2026-12-17T06:00"), { label: "bis Beginn", note: "08:00", live: true, timer: true });
  assert.deepEqual(await goal("2026-12-17T10:05"), { label: "bis Schluss", note: "15:30", live: true, timer: true });
  assert.deepEqual(await goal("2026-12-17T18:00"), { label: "bis morgen", note: "08:00", live: true, timer: true });
  assert.deepEqual(await goal("2026-12-19T12:00"), { label: "bis Montag", note: "09:50", live: true, timer: true });
});

// Klassenkonto: Untis verweigert den persönlichen Plan (Typ 5) und liefert nur den der Klasse (Typ 1)
const CLASS_SCHOOL = { server: "abc.webuntis.com", login: "abc", name: "ABC" };
function classServer({ auth, klassen = [], allow }) {
  return r => {
    if (r.url.includes("jsonrpc.do")) {
      const m = JSON.parse(r.body).method;
      return m === "authenticate" ? { result: { sessionId: "s1", ...auth } } : m === "getKlassen" ? { result: klassen } : { result: [] };
    }
    if (r.url.includes("weekly/data")) {
      const q = new URL(r.url).searchParams, type = Number(q.get("elementType")), id = Number(q.get("elementId")), date = q.get("date");
      if (!allow(type, id, date)) return { data: { error: { data: { messageKey: "ERR_TTVIEW_NOTALLOWED" } } } };
      const day = Number(date.replace(/-/g, ""));
      return { data: { result: { data: { elements: [{ type: 3, id: 9, name: "M", longName: "Mathematik" }], elementPeriods: { [id]: [{ date: day, startTime: 800, endTime: 845, cellState: "STANDARD", is: {}, elements: [{ type: 3, id: 9 }] }] } } } } };
    }
    return null;
  };
}
const classLogin = `const r = await ACTIONS.login({ school: ${JSON.stringify(CLASS_SCHOOL)}, user: "BFS 26.1", pass: "x" }); return { error: r.error, person: S.person, weeks: Object.values(store.weeks).filter(w => w.p.length).length };`;

test("Klassenkonto: Gong nimmt den Plan der Klasse", async () => {
  const onlyClass = (type, id) => type === 1 && id === 77;
  const klassen = [{ id: 76, name: "BFS 26.2" }, { id: 77, name: "BFS 26.1" }];
  for (const [auth, list] of [
    [{ personType: 5, personId: 3, klasseId: 77 }, []], [{ personType: 5, personId: 3, klasseId: 0 }, klassen],
    [{ personType: 1, personId: 77 }, []], [{ personType: 0, personId: 0, klasseId: 77 }, []],
  ]) {
    const d = device({ now: THURSDAY, server: classServer({ auth, klassen: list, allow: onlyClass }) });
    const r = await d.run({ extra: classLogin });
    assert.equal(r.error, undefined, JSON.stringify(auth));
    assert.deepEqual(r.person, { id: 77, type: 1 });
    assert.ok(r.weeks >= 2);
    // Beim nächsten Laden direkt der Klassenplan, ohne neuen Fehlversuch
    d.log.requests.length = 0;
    await d.run({ extra: `await update(20261217, false); return 1;` });
    assert.ok(d.log.requests.filter(q => q.url.includes("weekly/data")).every(q => q.url.includes("elementType=1&elementId=77")));
  }
});

test("Ohne passende Klasse bleibt die Meldung und nennt den Grund", async () => {
  const d = device({ now: THURSDAY, server: classServer({ auth: { personType: 5, personId: 3 }, klassen: [{ id: 1, name: "A" }, { id: 2, name: "B" }], allow: () => false }) });
  assert.match((await d.run({ extra: classLogin })).error, /keinen Stundenplan geschickt \(ERR_TTVIEW_NOTALLOWED, 5\)/);
});

test("Eine gesperrte Woche verhindert die Anmeldung nicht", async () => {
  const d = device({ now: THURSDAY, server: classServer({ auth: { personType: 5, personId: 3, klasseId: 77 }, allow: (type, id, date) => type === 5 && date === "2026-12-14" }) });
  assert.deepEqual(await d.run({ extra: classLogin }), { error: undefined, person: { id: 3, type: 5 }, weeks: 1 });
});

test("Ein eigener Plan wird nie durch den Klassenplan ersetzt", async () => {
  let own = true;
  const d = device({ now: THURSDAY, server: classServer({ auth: { personType: 5, personId: 3, klasseId: 77 }, allow: type => type === 1 || own }) });
  assert.deepEqual((await d.run({ extra: classLogin })).person, { id: 3, type: 5 });
  own = false;
  const r = await d.run({ extra: `let m = ""; try { await update(20261217, false); } catch (e) { m = e.message; } return { m, person: S.person };` });
  assert.match(r.m, /keinen Stundenplan/);
  assert.deepEqual(r.person, { id: 3, type: 5 });
});

// Transparenter Home-Bildschirm: iOS macht jede Farbe weiß, Schrift braucht also durchscheinende Flächen
test("Glas hat hinter Schrift und Symbolen keine deckenden Flächen", async () => {
  const d = await demo();
  const solid = await d.run({ extra: `
    const view = buildView(new Date()), found = [];
    const text = n => n.kids && n.kids.some(k => k.text !== undefined || k.image || text(k));
    const walk = (n, where, top) => {
      const colors = [n.backgroundColor, ...((n.backgroundGradient || {}).colors || [])].filter(Boolean);
      if (!top && text(n) && colors.some(c => c.alpha > 0.5)) found.push(where);
      for (const k of n.kids || []) if (k.kids) walk(k, where, false);
    };
    for (const f of ["small", "medium", "large"]) for (const v of Object.keys(VIEWS)) walk(createWidget(view, f, { view: v, theme: "glas" }), v + " " + f, true);
    return [...new Set(found)];` });
  assert.deepEqual(solid, []);
});

test("Sperrt die Schule die Wochenansicht, kommt der Plan über JSON-RPC", async () => {
  const plan = [
    { id: 1, date: 20261217, startTime: 800, endTime: 845, su: [{ id: 1, name: "M", longname: "Mathematik" }], te: [{ id: 1, name: "Kl" }], ro: [{ id: 1, name: "112" }] },
    { id: 2, date: 20261217, startTime: 850, endTime: 935, su: [{ id: 2, name: "D", longname: "Deutsch" }], code: "cancelled" },
    { id: 3, date: 20261218, startTime: 800, endTime: 845, su: [{ id: 1, name: "M" }], te: [{ id: 3, name: "Neu", orgid: 1, orgname: "Kl" }], code: "irregular", substText: "Aufgaben" },
    { id: 4, date: 20261221, startTime: 800, endTime: 845, su: [{ id: 1, name: "M" }], ro: [{ id: 2, name: "B1", orgid: 1 }] },
  ];
  for (const wide of [true, false]) {
    const d = device({ now: THURSDAY, server: r => {
      if (r.url.includes("weekly/")) return { errorCode: "FORBIDDEN", errorMessage: "no right" };
      if (!r.url.includes("jsonrpc.do")) return null;
      const { method, params } = JSON.parse(r.body);
      if (method === "authenticate") return { result: { sessionId: "s", personType: 5, personId: 3, klasseId: 77 } };
      if (method !== "getTimetable") return { result: [] };
      const o = params.options;
      if (o.element.type !== 1 || o.element.id !== 77) return { error: { code: -8509, message: "no right for timetable" } };
      if (!wide && o.endDate - o.startDate > 100) return { error: { code: -7004, message: "no allowed date" } };
      return { result: plan.filter(p => p.date >= o.startDate && p.date <= o.endDate) };
    } });
    const r = await d.run({ extra: `const r = await ACTIONS.login({ school: ${JSON.stringify(CLASS_SCHOOL)}, user: "x", pass: "x" });
      return { error: r.error, person: S.person, plan: [store.weeks[20261214], store.weeks[20261221]].flatMap(w => w.p.map(p => [p.d, p.s, p.subj, p.kind, p.room, p.text].join("|"))) };` });
    assert.deepEqual(r, { error: undefined, person: { id: 77, type: 1 }, plan: ["20261217|800|M|std|112|", "20261217|850|D|cancel||", "20261218|800|M|subst||Aufgaben", "20261221|800|M|room|B1|"] });
  }
});

test("Unbekanntes Fehlerformat von Untis steht in der Meldung", async () => {
  const d = device({ now: THURSDAY, server: r => r.url.includes("weekly/") ? { errorCode: "FORBIDDEN" } : r.url.includes("jsonrpc.do") ? (JSON.parse(r.body).method === "authenticate" ? { result: { sessionId: "s", personType: 5, personId: 3 } } : { error: { code: -8509 } }) : null });
  assert.match((await d.run({ extra: classLogin })).error, /\(FORBIDDEN, 5\) Eine Klasse zu diesem Konto/);
});

test("Klassenkonto, das an einer älteren Version gescheitert ist, bekommt den Klassenplan", async () => {
  const d = device({ now: THURSDAY, server: classServer({ auth: { personType: 5, personId: 3, klasseId: 77 }, allow: type => type === 1 }), keys: { "gong-user": "BFS 26.1", "gong-pass": "x" },
    files: { "docs/gong-settings.json": JSON.stringify({ ready: true, school: CLASS_SCHOOL, person: { id: 3, type: 5 } }) } });
  assert.deepEqual(await d.run({ extra: `await update(20261217, true); return S.person;` }), { id: 77, type: 1 });
  const again = device({ now: THURSDAY, server: classServer({ auth: { personType: 5, personId: 3, klasseId: 77 }, allow: type => type === 1 }), keys: { "gong-user": "BFS 26.1", "gong-pass": "x" },
    files: { "docs/gong-settings.json": JSON.stringify({ ready: true, school: CLASS_SCHOOL, person: { id: 3, type: 5 } }) } });
  assert.deepEqual((await again.run({ extra: classLogin })).person, { id: 77, type: 1 });
});
