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
  assert.equal(d.log.requests.filter(r => !r.url.startsWith("https://raw.githubusercontent.com/")).length, 1);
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

test("Knöpfe mit eigener id kommen im Script an: Kind wechseln, Hausaufgabe abhaken, Kind entfernen", async () => {
  const { readFileSync } = await import("node:fs"), html = readFileSync(new URL("../src/app.html", import.meta.url), "utf8");
  // Die echte Brücke aus der Seite baut die Nachrichten, das echte runApp liest sie
  const bridge = html.slice(html.indexOf("const queue=[]"), html.indexOf("const $=(s"));
  const sent = new Function("window", `${bridge}; call("kid",{id:"konto2"}); call("doneHomework",{id:5,done:true}); call("removeAccount",{id:"konto2"}); return queue;`)({});
  const d = device({ now: THURSDAY, beta: true, server: twoSchools(), webView: StrictWebView });
  await d.run({ extra: `${FIRST_LOGIN} ${addTom()};` });
  Object.assign(StrictWebView, { blank: false, answers: [], messages: sent.map(m => JSON.parse(m)) });
  const app = d.run();
  while (StrictWebView.answers.length < 3) await new Promise(r => setTimeout(r, 50));
  StrictWebView.close();
  await app;
  const replies = StrictWebView.answers.map(a => JSON.parse(a.slice(a.indexOf("{"), a.lastIndexOf("}") + 1)));
  assert.deepEqual(replies.map(r => (r.kids.find(k => k.on) || {}).label), ["Tom", "Tom", undefined]);
  assert.deepEqual(settings(d).accounts, []);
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

test("Updates: Die Beta bleibt nur in der Beta, solange man etwas daraus benutzt", async () => {
  const d = device({ now: THURSDAY, server: r => r.url.endsWith("/main/version.json") ? { version: "9.0.0", notes: [] } : r.url.endsWith("/beta/version.json") ? { version: "9.5.0", notes: [] } : /Gong\.js(\?|$)/.test(r.url) ? "kaputt" : null });
  const BASE = "https://raw.githubusercontent.com/LeviiiCraft/gong-untis-widget/";
  const look = async (setup, force = true) => {
    const n = d.log.requests.length;
    const [beta, before, v] = await d.run({ extra: `S.ready = true; S.demo = false; ${setup}; const before = appState().update; const a = await ACTIONS.checkUpdate({ force: ${force} }); if (${force}) await installUpdate().catch(() => {}); return [BETA, before && before.version, a.update && a.update.version];` });
    return { beta, before, v, urls: d.log.requests.slice(n).map(r => r.url.replace(BASE, "")) };
  };
  const fresh = await look(`S.ready = false; S.school = null`), b = fresh.beta ? "beta" : "main", bv = fresh.beta ? "9.5.0" : "9.0.0";
  const from = (x, branch, v) => { assert.deepEqual(x.urls, [branch + "/version.json", `${branch}/Gong.js?v=${v}`]); assert.equal(x.v, v); };
  from(fresh, b, bv);
  from(await look(`S.school = { server: "abc.webuntis.com", login: "abc", name: "A", nopass: true }`), b, bv);
  // Wechselt jemand das Portal, zählt der alte Fund nicht mehr, und Gong fragt trotz der Pause gleich noch mal
  const moved = await look(`S.school = { type: "sm", id: 1, name: "A" }`, false);
  assert.equal(moved.before, fresh.beta ? null : "9.0.0");
  assert.deepEqual(moved.urls, fresh.beta ? ["main/version.json"] : []);
  assert.equal(moved.v, "9.0.0");
  from(await look(`S.school = { server: "abc.webuntis.com", login: "abc", name: "A" }`), "main", "9.0.0");
  from(await look(`S.school = { type: "edupage", server: "schule.edupage.org", login: "schule", name: "A" }`), "main", "9.0.0");
  from(await look(`S.demo = false; S.school = { server: "abc.webuntis.com", login: "abc", name: "A" }; S.kids = [{ id: 1, name: "A" }, { id: 2, name: "B" }]`), b, bv);
  from(await look(`S.kids = []; S.demo = true`), b, bv);
  // Seit 1.13.0 für alle: IServ, DieSchulApp, Schulmanager mit Microsoft und Kinder mit eigenem Login
  const UNTIS = `S.kids = []; S.accounts = []; S.school = { server: "abc.webuntis.com", login: "abc", name: "A" }`, second = school => `${UNTIS}; S.accounts = [{ id: "konto2", name: "B", subjects: {}, teachers: {}, done: [], school: ${school} }]`;
  for (const x of [`S.kids = []; S.school = { type: "iserv", server: "schule.example", name: "A" }`, `S.school = { type: "schulapp", server: "x", name: "A" }`, `S.school = { type: "sm", id: 1, web: "oidc", sso: "o365", name: "A" }`, second(`{ server: "xyz.webuntis.com", login: "xyz" }`)]) from(await look(x), "main", "9.0.0");
  // Seit 1.14.0 für alle: der eigene Plan, auch für ein zweites Kind
  for (const x of [`${UNTIS}; S.school = { type: "eigen", name: "A", eigen: ${JSON.stringify(OWN())} }`, second(`{ type: "eigen", eigen: ${JSON.stringify(OWN())} }`)]) from(await look(x), "main", "9.0.0");
  // Seit 1.15.0 für alle: WebUntis mit Schlüssel, auch für ein zweites Kind
  for (const x of [second(`{ server: "xyz.webuntis.com", auth: "key" }`), `${UNTIS}; S.school.auth = "key"; S.accounts = [{ id: "konto2", name: "B", subjects: {}, teachers: {}, done: [], school: { server: "xyz.webuntis.com" } }]; useKid("konto2")`]) from(await look(x), "main", "9.0.0");
  // Was unbestätigt ist, hält auch dann in der Beta, wenn es nur das zweite Kind benutzt oder Gong es gerade zeigt
  for (const x of [`S.accounts = []; S.school = { type: "sm", id: 1, web: "oidc", sso: "iserv", name: "A" }`, `${UNTIS}; S.school.nopass = true`, second(`{ server: "xyz.webuntis.com", nopass: true }`), `${UNTIS}; S.school.nopass = true; S.accounts = [{ id: "konto2", name: "B", subjects: {}, teachers: {}, done: [], school: { server: "xyz.webuntis.com" } }]; useKid("konto2")`]) from(await look(x), b, bv);
});

test("Updates: Wer sich in 1.12.6 bei Schulmanager über Microsoft angemeldet hat, kommt von selbst zur normalen Version", async () => {
  for (const [sso, branch] of [["o365", "main"], ["iserv", "beta"]]) {
    const d = device({ now: THURSDAY, beta: true, server: r => r.url.endsWith("/api/calls") ? { results: [{ status: 200, data: sso }, { status: 200, data: null }] } : r.url.endsWith("version.json") ? { version: "9.0.0", notes: [] } : null });
    const r = await d.run({ extra: `S.ready = true; S.demo = false; S.school = { type: "sm", id: 7, server: SM_HOST, web: "oidc", name: "A" }; const a = await ACTIONS.checkUpdate({ force: true }); return [a.update.from, channel()];` });
    assert.deepEqual(r, [branch, branch]);
    assert.equal(JSON.parse(d.files["docs/gong-settings.json"]).school.sso, sso);
  }
});

test("Updates: nachsehen, installieren, abschalten", async () => {
  const NEW = '// Variables used by Scriptable.\nconst VERSION = "9.0.0";\nScript.complete();\n';
  let latest = { version: "9.0.0", notes: ["Neu"] }, code = NEW;
  const server = r => r.url.endsWith("version.json") ? latest : /Gong\.js(\?|$)/.test(r.url) ? code : null;
  const d = await demo(THURSDAY, { server });
  const checks = () => d.log.requests.filter(r => r.url.endsWith("version.json")).length;
  const r = await d.run({ extra: `
    const a = await ACTIONS.checkUpdate({ force: false });
    await ACTIONS.checkUpdate({ force: false });
    const installed = await ACTIONS.install();
    return { update: a.update, installed };` });
  assert.deepEqual([r.update.version, ...r.update.notes], ["9.0.0", "Neu"]);
  assert.equal(r.installed.installed, "9.0.0");
  assert.equal(d.files["scripts/Gong.js"], NEW);
  assert.equal(checks(), 1);

  // Die Versionsnummer ist schon da, die Datei noch die alte
  code = NEW.replace("9.0.0", "8.0.0");
  await assert.rejects(d.run({ extra: "await installUpdate();" }), /9\.0\.0( Beta)? wird gerade noch verteilt/);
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

test("Installer ersetzt ein altes Gong, auch in einem Ordner", async () => {
  const { readFileSync } = await import("node:fs");
  const gong = readFileSync(new URL("../Gong.js", import.meta.url), "utf8"), installer = readFileSync(new URL("../install.js", import.meta.url), "utf8"), version = JSON.parse(readFileSync(new URL("../version.json", import.meta.url), "utf8")).version;
  const go = async (files, filename = "scripts/Neu.js") => { const d = device({ now: THURSDAY, server: () => gong, files: { "scripts/Neu.js": installer, ...files } }); await d.run({ file: "install.js", filename }); return d; };
  const a = await go({ "scripts/Gong.js": "alt" });
  assert.equal(a.files["scripts/Gong.js"], gong);
  assert.deepEqual(a.log.removed, ["scripts/Gong.js"]);
  assert.deepEqual(a.log.alerts, [`Gong ${version} ist installiert`]);
  const b = await go({ "scripts/Schule/Gong.js": "alt", "scripts/Schule/Anderes.js": "x", "scripts/.Trash/Gong.js": "müll" });
  assert.equal(b.files["scripts/Schule/Gong.js"], gong);
  assert.ok(!("scripts/Gong.js" in b.files), "kein zweites Gong daneben");
  assert.equal(b.files["scripts/.Trash/Gong.js"], "müll");
  assert.equal(b.files["scripts/Schule/Anderes.js"], "x");
  // In Gong selbst eingefügt: nie das offene Script löschen
  const c = await go({ "scripts/Gong.js": installer }, "scripts/Gong.js");
  assert.equal(c.files["scripts/Gong.js"], gong);
  assert.deepEqual(c.log.removed, []);
  const beta = installer.replace("// Gong installieren", "// Gong-Beta installieren").replace("/main/Gong.js", "/beta/Gong.js").replace("} ist installiert", "} Beta ist installiert").trim();
  assert.ok(readFileSync(new URL("../BETA.md", import.meta.url), "utf8").includes(beta), "BETA.md zeigt nicht den aktuellen Installer");
});

test("Installer lädt Gong.js, lässt das offene Script in Ruhe und steht so im README", async () => {
  const { readFileSync } = await import("node:fs");
  const gong = readFileSync(new URL("../Gong.js", import.meta.url), "utf8"), installer = readFileSync(new URL("../install.js", import.meta.url), "utf8");
  let answer = gong;
  const d = device({ now: THURSDAY, server: r => r.url.includes("/main/Gong.js?") ? answer : null, files: { "scripts/Neues Script.js": installer } });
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
  const r = await (await demo()).run({ extra: `const a = appState(); return [a.ask, a.questions.filter(q => !q.link).map(q => q.code), Object.keys(SHORTCUT_LINKS).length];` });
  assert.deepEqual(r, [true, [], 9]);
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

// ---------- Schulmanager und Anmeldung mit Schlüssel ----------
// Antworten sind nach der öffentlichen Beschreibung der Schnittstelle erfunden, keine echten Daten
const SM = { type: "sm", id: 7, server: "login.schulmanager-online.de", login: "", name: "Testschule" };
const hour = (n, from, until, friday = from) => ({ id: 100 + n, number: String(n), from: from + ":00", until: until + ":00", fromByDay: [from, from, from, from, from, friday, from].map(x => x + ":00"), untilByDay: Array(7).fill(until + ":00") });
const HOURS = [hour(1, "08:00", "08:45", "08:10"), hour(2, "08:50", "09:35"), hour(3, "09:50", "10:35"), hour(4, "10:40", "11:25")];
const les = (abbreviation, name, room = "204", t = "Kl") => ({ subject: { abbreviation, name }, room: { name: room }, teachers: [{ abbreviation: t, lastname: "Klein" }] });
const at = (date, n, x) => ({ date, classHour: { id: 100 + n, number: String(n) }, type: "regularLesson", ...x });
const M = les("M", "Mathematik"), D = les("D", "Deutsch", "112", "Wb");
function smServer(o = {}) {
  const log = [];
  const fn = r => {
    if (!r.url.includes("schulmanager-online")) return null;
    const path = r.url.split("/api/")[1], body = JSON.parse(r.body);
    log.push({ path, body, auth: r.headers.Authorization });
    const deny = () => { r.response = { statusCode: 401 }; return "Unauthorized"; };
    if (path === "login") return o.login ? o.login(body, deny) : { jwt: "J1", user: { associatedStudent: { id: 1, firstname: "A", lastname: "B", sex: "Male", classId: 5 } } };
    if (path === "login-with-user-device") return o.device ? o.device(body, deny) : deny();
    if (o.calls && o.calls(r) === false) return deny();
    return { results: body.requests.map(q => {
      const p = q.parameters, inWeek = x => x.date >= p.start && x.date <= p.end;
      if (q.endpointName === "find-schools") return { status: 200, data: [{ id: 7, name: "Testschule", city: "Ulm", zipcode: "89073" }] };
      if (q.endpointName === "get-class-hours") return { status: 200, data: HOURS };
      if (q.endpointName === "get-actual-lessons") return { status: 200, data: (o.lessons || [at("2026-12-17", 3, { actualLesson: M }), at("2026-12-18", 1, { actualLesson: D })]).filter(inWeek) };
      if (q.endpointName === "get-exams") return o.exams ? { status: 200, data: o.exams.filter(inWeek) } : { status: 403 };
      if (q.endpointName === "get-homework") return { status: 200, data: o.homework || [] };
      return { status: 404 };
    }) };
  };
  return Object.assign(fn, { log });
}
const smLoginCode = (extra = {}, more = {}) => `return await ACTIONS.login(${JSON.stringify({ school: { ...SM, ...extra }, user: "a@b.de", pass: "geheim", ...more })});`;

test("Schulmanager: Stunden, Ausfälle, Räume, Termine und Klausuren", async () => {
  const r = await (await demo()).run({ extra: `return smParse(${JSON.stringify([
    at("2026-12-17", 1, { actualLesson: M }), at("2026-12-18", 1, { actualLesson: M }),
    at("2026-12-17", 2, { type: "cancelledLesson", isCancelled: true, originalLessons: [D] }),
    at("2026-12-17", 3, { type: "changedLesson", actualLesson: les("M", "Mathematik", "B1"), originalLessons: [M] }),
    at("2026-12-17", 4, { type: "changedLesson", actualLesson: les("D", "Deutsch", "112", "Neu"), originalLessons: [D], comment: "Arbeitsblatt" }),
    at("2026-12-16", 2, { type: "event", event: { text: "Wandertag" } }), at("2026-12-16", 3, { type: "event", event: { text: "Wandertag" } }),
    at("2026-12-15", 1, { actualLesson: D }),
  ])}, ${JSON.stringify(HOURS)}, ${JSON.stringify([{ date: "2026-12-15", subject: { abbreviation: "D", name: "Deutsch" }, type: { name: "Klassenarbeit" }, startClassHour: { id: 101 } }, { date: "2026-12-15", subject: { abbreviation: "E", name: "Englisch" }, startClassHour: { id: 104 } }])})
    .map(p => [p.d, p.s, p.e, p.subj, p.kind, p.room, p.text].join("|"));` });
  assert.deepEqual(r, ["20261217|800|845|M|std|204|", "20261218|810|845|M|std|204|", "20261217|850|935|D|cancel|112|", "20261217|950|1035|M|room|B1|",
    "20261217|1040|1125|D|subst|112|Arbeitsblatt", "20261216|850|1035||event||Wandertag", "20261215|800|845|D|exam|112|Klassenarbeit", "20261215|1040|1125|E|exam||"]);
});

test("Schulmanager: anmelden, Widget zeigt den Plan, Sitzung wird weiterbenutzt und erneuert", async () => {
  let valid = "J1", n = 0;
  const server = smServer({
    login: () => ({ jwt: valid = "J" + ++n, user: { associatedStudent: { id: 1, firstname: "A", lastname: "B", classId: 5 } } }),
    calls: r => r.headers.Authorization === "Bearer " + valid,
    homework: [{ date: "2026-12-16", subject: "Deutsch", homework: "Buch S. 3" }],
  });
  const d = device({ now: THURSDAY, server });
  const a = await d.run({ extra: smLoginCode() });
  assert.equal(a.error, undefined);
  assert.equal(a.portal, "Schulmanager");
  assert.deepEqual(a.info.homework.map(h => [h.due, h.subj, h.remark]), [[20261218, "Deutsch", "Aufgegeben am Mi, 16. Dez"]]);
  await d.run({ extra: "await ACTIONS.finish();" });
  const logins = () => server.log.filter(x => x.path === "login").length;
  assert.equal(logins(), 1);
  assert.deepEqual([server.log[0].body.institutionId, server.log[0].body.mobileApp], [7, false]);
  d.clock.now = "2026-12-17T10:20";
  assert.ok((await d.run({ widget: "medium", param: "tag" })).texts.some(t => t.includes("Mathe")));
  assert.equal(logins(), 1, "kein neuer Login für ein Widget");
  valid = "abgelaufen";
  d.clock.now = "2026-12-17T10:30";
  await d.run({ widget: "small" });
  assert.equal(logins(), 2, "abgelaufene Sitzung meldet sich genau einmal neu an");
  assert.equal(JSON.parse(d.files["docs/gong-cache.json"]).ok, new Date("2026-12-17T10:30").getTime());
  assert.ok(d.log.requests.every(r => /^https:\/\/raw\.githubusercontent\.com\/LeviiiCraft\/gong-untis-widget\/\w+\/version\.json$/.test(r.url) || r.url.startsWith("https://login.schulmanager-online.de/")), "nichts geht an Untis");
});

test("Schulmanager: falsches Passwort sperrt weitere Versuche", async () => {
  const server = smServer({ login: (b, deny) => deny() });
  const d = device({ now: THURSDAY, server, keys: { "gong-user": "a", "gong-pass": "b" }, files: { "docs/gong-settings.json": JSON.stringify({ ready: true, school: SM }) } });
  for (let i = 0; i < 3; i++) await d.run({ widget: "small" });
  assert.equal(server.log.length, 1);
});

test("Schulmanager: mehrere Schulen, mehrere Kinder", async () => {
  const kids = [{ student: { id: 1, firstname: "Ada", lastname: "B", classId: 5 } }, { student: { id: 2, firstname: "Ben", lastname: "B", classId: 6 } }];
  const server = smServer({ login: b => b.userId === 11 ? { jwt: "J1", user: { associatedParents: kids } } : { multipleAccounts: [{ id: 11, label: "Schule A" }, { id: 12, label: "Schule B" }] } });
  const d = device({ now: THURSDAY, beta: true, server });
  const r = await d.run({ extra: `const go = async x => { const r = await ACTIONS.login({ school: { ...${JSON.stringify(SM)}, ...x }, user: "a", pass: "b" }); return r.choose ? [r.choose, r.list.map(y => y.name)] : r.error || S.person.id; };
    return [await go({}), S.school, await go({ userId: 11 }), await go({ userId: 11, child: 2 })];` });
  assert.deepEqual(r, [["userId", ["Schule A", "Schule B"]], null, ["child", ["Ada B", "Ben B"]], 2]);
  assert.equal(server.log.filter(x => x.path === "login").length, 2, "die Wahl des Kindes braucht keinen weiteren Login");
  assert.equal(server.log.at(-1).body.requests[0].parameters.student?.id ?? 2, 2);
  // Adas Widget bekommt eine eigene Sitzung, Bens bleibt
  await d.run({ extra: "await ACTIONS.finish();" });
  server.log.length = 0;
  await d.run({ widget: "small", param: "ada" });
  assert.deepEqual([...new Set(server.log.filter(x => x.path === "calls").flatMap(x => x.body.requests).map(q => q.parameters.student && q.parameters.student.id).filter(Boolean))], [1]);
  assert.deepEqual(["gong-token", "gong-token-1"].map(k => JSON.parse(d.keys[k]).id), [2, 1]);
});

test("Schulmanager: Lehrerkonto zeigt den eigenen Plan mit Klassen", async () => {
  const teacher = { id: 77, abbreviation: "Kl", firstname: "Kim", lastname: "Klein" }, cls = (l, ...names) => ({ ...l, classes: names.map((name, id) => ({ id, name })) });
  const user = { associatedTeachers: [teacher], associatedParents: [], associatedStudent: null };
  const server = smServer({ login: () => ({ jwt: "J1", user }), lessons: [at("2026-12-17", 3, { actualLesson: cls(M, "7a", "7b") }), at("2026-12-17", 4, { type: "cancelledLesson", originalLessons: [cls(D, "9c")] })] });
  const d = device({ now: THURSDAY, beta: true, server }), r = await d.run({ extra: smLoginCode() });
  assert.equal(r.error, undefined);
  await d.run({ extra: "await ACTIONS.finish();" });
  const asked = server.log.filter(x => x.path === "calls").flatMap(x => x.body.requests);
  assert.deepEqual(asked.find(q => q.endpointName === "get-actual-lessons").parameters.teacher, teacher);
  assert.ok(asked.every(q => ["get-actual-lessons", "get-class-hours"].includes(q.endpointName) && !q.parameters.student));
  assert.deepEqual(r.days.find(x => x.d === 20261217).list.map(p => [p.kind, p.teacher]), [["std", "7a, 7b"], ["cancel", "9c"]]);
  assert.deepEqual(r.teachers, []);
  assert.match((await d.run({ widget: "medium", param: "tag" })).texts.join(" "), /Mathe/);
  assert.equal(await d.run({ extra: "return channel();" }), "main");
  // Lehrkraft mit Kind an der Schule: fragen, danach beide Pläne
  user.associatedParents = [{ student: { id: 1, firstname: "Ada", lastname: "B", classId: 5 } }];
  assert.deepEqual((await d.run({ extra: smLoginCode() })).list.map(x => x.id), ["selbst", 1]);
  assert.deepEqual((await d.run({ extra: smLoginCode({ child: "selbst" }) })).kids.map(k => [k.param, k.on]), [["selbst", true], ["ada", false]]);
  server.log.length = 0;
  await d.run({ widget: "small", param: "ada" });
  assert.equal(server.log.filter(x => x.path === "calls").flatMap(x => x.body.requests)[0].parameters.student.id, 1);
  // Wer schon mit dem Kind angemeldet war, wird im Widget nicht plötzlich gefragt
  const old = device({ now: THURSDAY, beta: true, server, keys: { "gong-user": "a", "gong-pass": "b" }, files: { "docs/gong-settings.json": JSON.stringify({ ready: true, school: SM, person: { id: 1, type: 5 } }) } });
  await old.run({ widget: "small" });
  assert.equal(JSON.parse(old.keys["gong-token"]).student.id, 1);
  assert.match((await device({ now: THURSDAY, beta: true, server: smServer({ login: () => ({ jwt: "J", user: {} }) }) }).run({ extra: smLoginCode() })).error, /hängt kein Stundenplan/);
});

test("Schulmanager: Anmeldung über Microsoft", async () => {
  const user = { associatedParents: [{ student: { id: 1, firstname: "Ada", lastname: "B", classId: 5 } }, { student: { id: 2, firstname: "Ben", lastname: "B", classId: 6 } }] };
  let key = "k1", sso = "o365", valid = true;
  const sm = smServer({ device: (b, deny) => b.device.key === key ? (key = "k2", valid = true, { jwt: "J" + key, user, userDevice: { id: 5, key } }) : deny(), calls: () => valid });
  const server = r => r.url.endsWith("/api/calls") && r.body.includes("get-sso-provider") ? { results: [{ status: 200, data: sso }, { status: 200, data: null }] } : sm(r);
  const page = "https://login.schulmanager-online.de/oidc-empty-page#userdevice=", seen = [];
  let steps = [];
  class Web {
    async loadURL(u) { seen.push(u); }
    async loadHTML(h) { this.html = h; }
    async present() { for (const url of steps) if (!this.shouldAllowRequest({ url })) seen.push("Schlüssel"); }
    async evaluateJavaScript() { return "https://login.microsoftonline.com/x"; }
  }
  const d = device({ now: THURSDAY, server, webView: Web }), school = { ...SM, web: "oidc" };
  const go = (more = {}) => d.run({ extra: `return await ACTIONS.login(${JSON.stringify({ school: { ...school, ...more }, user: "", pass: "" })});` });
  const [beta, list] = await d.run({ extra: `return [BETA, (await ACTIONS.providers({ school: ${JSON.stringify(SM)} })).list];` });
  assert.deepEqual(list, [{ web: "oidc", sso: "o365", name: "Microsoft" }]);
  // Abgebrochen, oder eine fremde Seite schiebt einen Schlüssel unter: nicht angemeldet
  steps = ["https://login.microsoftonline.com/x", "https://boese.de/oidc-empty-page#userdevice=" + encodeURIComponent('{"id":5,"key":"k1"}'), "https://login.schulmanager-online.de.boese.de/oidc-empty-page#userdevice=%7B%22id%22%3A5%7D"];
  assert.match((await go()).error, /nicht bei Gong angekommen/);
  assert.ok(!seen.includes("Schlüssel") && !d.keys["gong-user"]);
  steps = ["https://login.microsoftonline.com/x", page + encodeURIComponent('{"id":5,"key":"k1"}')];
  const r = await d.run({ extra: `const go = x => ACTIONS.login({ school: { ...${JSON.stringify(school)}, ...x }, user: "", pass: "" }); return [(await go({})).choose, await go({ child: 2 })];` });
  assert.equal(r[0], "child");
  assert.equal(r[1].error, undefined);
  assert.equal(r[1].user, "Schul-Login");
  assert.equal(seen.filter(x => x === "https://login.schulmanager-online.de/oidc/7?mobile-app=true").length, 2, "nach der Wahl des Kindes keine zweite Anmeldung");
  await d.run({ extra: "await ACTIONS.finish();" });
  assert.deepEqual(JSON.parse(d.keys["gong-device"]), { id: 5, key: "k2" });
  // Sitzung abgelaufen: das Widget meldet sich mit dem Geräteschlüssel neu an
  valid = false;
  d.clock.now = "2026-12-17T11:05";
  await d.run({ widget: "small" });
  assert.equal(JSON.parse(d.files["docs/gong-settings.json"]).blocked, false);
  assert.ok(valid);
  // Schlüssel abgelehnt: behalten, nach einer und nach drei Stunden noch mal fragen, dann erst sperren. Nie mit leerem Passwort anmelden
  const asked = () => sm.log.filter(x => x.path === "login-with-user-device").length, saved = () => JSON.parse(d.files["docs/gong-settings.json"]);
  const at = async t => { d.clock.now = "2026-12-17T" + t; for (let i = 0; i < 3; i++) await d.run({ widget: "small" }); };
  const good = key;
  valid = false; key = "anders";
  let n = asked(), all = sm.log.length;
  await at("12:05");
  assert.equal(asked(), n + 1);
  assert.equal(saved().blocked, false);
  assert.ok(d.keys["gong-device"]);
  all = sm.log.length;
  await at("13:00");
  assert.equal(sm.log.length, all, "vor Ablauf der Stunde fragt kein Widget bei Schulmanager an");
  // War die Ablehnung vorübergehend, läuft Gong ohne neue Anmeldung weiter
  key = good;
  await at("13:06");
  assert.equal(asked(), n + 2);
  assert.equal(saved().refused, null);
  assert.ok(valid);
  // Hat ein anderes Widget schon einen neueren Schlüssel, zählt der
  valid = false; d.keys["gong-device"] = JSON.stringify({ id: 5, key: "alt" });
  const other = sm.log.length; key = "neu";
  const spy = d.keys; Object.defineProperty(spy, "gong-device", { configurable: true, enumerable: true, get: () => JSON.stringify({ id: 5, key: sm.log.slice(other).some(x => x.path === "login-with-user-device") ? "neu" : "alt" }), set(v) { Object.defineProperty(spy, "gong-device", { configurable: true, enumerable: true, writable: true, value: v }); } });
  await at("13:20");
  assert.equal(saved().refused, null);
  assert.equal(JSON.parse(d.keys["gong-device"]).key, "k2");
  valid = false; key = "anders"; n = asked();
  await at("14:05"); await at("15:06"); await at("17:00");
  assert.equal(asked(), n + 2);
  assert.equal(saved().blocked, false);
  await at("18:07");
  assert.equal(asked(), n + 3);
  assert.equal(saved().blocked, true);
  assert.ok(!d.keys["gong-device"]);
  assert.equal(sm.log.filter(x => x.path === "login").length, 0);
  sso = null;
  assert.match((await go()).error, /bietet diese Anmeldung/);
  // IServ und eigene Schul-Logins sind noch nicht bestätigt: nur in der Beta, sonst mit Hinweis
  sso = "iserv";
  assert.deepEqual(await d.run({ extra: `return await ACTIONS.providers({ school: ${JSON.stringify(SM)} });` }), beta ? { list: [{ web: "oidc", sso: "iserv", name: "IServ" }], beta: false } : { list: [], beta: true });
  if (!beta) assert.match((await go()).error, /bietet diese Anmeldung/);
});

test("Schulmanager: doppelt eingelöster Code von Microsoft startet die Anmeldung einmal neu", async () => {
  const user = { associatedStudent: { id: 1, classId: 5 } }, sm = smServer({ device: b => ({ jwt: "J", user, userDevice: b.device }) });
  const server = r => r.url.endsWith("/api/calls") && r.body.includes("get-sso-provider") ? { results: [{ status: 200, data: "o365" }, { status: 200, data: null }] } : sm(r);
  const host = "https://login.schulmanager-online.de", back = n => `${host}/oidc/7/callback?code=c${n}&state=s`, done = host + "/oidc-empty-page#userdevice=" + encodeURIComponent('{"id":5,"key":"k1"}');
  const go = async plan => {
    const log = { loads: 0, blocked: [], presented: 0, close: null };
    class Web {
      text = "";
      visit(url) { const ok = this.shouldAllowRequest({ url }); if (!ok) log.blocked.push(url); return ok; }
      async loadURL() { log.loads++; await plan.load(this, log.loads, log); }
      loadHTML() { if (log.close) setTimeout(log.close, 0); }
      present() { log.presented++; return new Promise(r => { log.close = r; if (plan.present) plan.present(this, log); }); }
      async evaluateJavaScript(js) { return js === "location.href" ? host : this.text; }
    }
    const d = device({ now: null, server, webView: Web });
    const r = await d.run({ extra: `return await ACTIONS.login(${JSON.stringify({ school: { ...SM, web: "oidc" }, user: "", pass: "" })});` });
    return { r, log };
  };
  const error = "Fehler: AADSTS54005";
  const [quiet, visible, twice, hopeless, silent] = await Promise.all([
    // Mit gemerktem Login läuft alles schon beim Laden, der Fehler steht da, bevor das Fenster aufgeht
    go({ load: (w, n) => { w.visit(back(n)); if (n === 1) w.text = error; else w.visit(done); } }),
    // Der Fehler kommt erst im offenen Fenster
    go({ load: (w, n) => { w.text = ""; if (n > 1) { w.visit(back(n)); w.visit(done); } }, present: w => { w.visit(back(1)); w.text = error; } }),
    // Dieselbe Rückkehr-Adresse zweimal: die zweite lädt nicht, die erste kommt durch
    go({ load: () => {}, present: w => { w.visit(back(1)); w.visit(back(1)); w.visit(done); } }),
    // Hilft auch der Neustart nicht, gibt es keine Schleife
    go({ load: (w, n) => { w.visit(back(n)); w.text = error; }, present: (w, log) => setTimeout(log.close, 6000) }),
    // Bricht Gong die Seite beim Laden selbst ab, ist das kein Fehler
    go({ load: w => { w.visit(back(1)); w.visit(done); throw new Error("Frame load interrupted"); } }),
  ]);
  for (const x of [quiet, visible, twice, silent]) assert.equal(x.r.error, undefined);
  assert.deepEqual([quiet.log.loads, quiet.log.presented], [2, 0]);
  assert.deepEqual([visible.log.loads, visible.log.presented], [2, 1]);
  assert.deepEqual([twice.log.loads, twice.log.blocked], [1, [back(1), done]]);
  assert.equal(hopeless.log.loads, 2);
  assert.match(hopeless.r.error, /nicht bei Gong angekommen.*\(54005\)/);
  assert.equal(silent.log.loads, 1);
});

test("Schulmanager: Zwei-Faktor fragt einmal nach dem Code und merkt sich das Gerät", async () => {
  let valid = true, known = true;
  const user = { associatedStudent: { id: 1, classId: 5 } };
  const server = smServer({
    login: b => b.twoFactorCode === "123456" && b.mobileApp ? { jwt: "J1", user, userDevice: { id: 1, token: "t1" } } : { requireTwoFactorEmailCode: true },
    device: (b, deny) => known && b.device.token === "t1" ? (valid = true, { jwt: "J2", user }) : deny(), calls: () => valid,
  });
  const d = device({ now: THURSDAY, server });
  assert.deepEqual(await d.run({ extra: smLoginCode() }), { code: true });
  assert.match((await d.run({ extra: smLoginCode({}, { code: "999999" }) })).error, /Code/);
  assert.equal((await d.run({ extra: smLoginCode({}, { code: " 123456 " }) })).error, undefined);
  await d.run({ extra: "await ACTIONS.finish();" });
  const logins = () => server.log.filter(x => x.path === "login").length, before = logins();
  valid = false;
  d.clock.now = "2026-12-17T10:20";
  await d.run({ widget: "small" });
  assert.equal(logins(), before);
  assert.equal(JSON.parse(d.keys["gong-token"]).jwt, "J2");
  valid = known = false;
  for (const t of ["10:30", "10:40", "10:50"]) { d.clock.now = "2026-12-17T" + t; await d.run({ widget: "small" }); }
  assert.equal(logins(), before, "im Hintergrund werden keine Code-Mails ausgelöst");
  assert.equal(server.log.filter(x => x.path === "login-with-user-device").length, 2);
  await d.run({ extra: "await ACTIONS.logout();" });
  assert.deepEqual(Object.keys(d.keys), []);
});

test("Schulsuche bei Schulmanager fragt ohne Bindestriche", async () => {
  const asked = [];
  const d = device({ now: THURSDAY, server: r => {
    if (r.url.includes("schoolquery2")) return { result: { schools: [] } };
    asked.push(JSON.parse(r.body).requests[0].parameters.query);
    return { results: [{ status: 200, data: [] }] };
  } });
  await d.run({ extra: `return await searchSchools("Goethe-Gymnasium  Bad-Tölz");` });
  assert.deepEqual(asked, ["Goethe Gymnasium Bad Tölz", "Bad Tölz"], "erst alles, dann nur der Ort");
});

test("Schulsuche findet beide Portale, auch wenn eins ausfällt", async () => {
  const sm = smServer();
  let untis = { result: { schools: [{ server: "x.webuntis.com", loginName: "x", displayName: "X", address: "Ulm" }] } };
  const d = device({ now: THURSDAY, server: r => r.url.includes("schoolquery2") ? untis : sm(r) });
  const find = () => d.run({ extra: `return (await ACTIONS.search({ q: "Test" }));` });
  assert.deepEqual((await find()).list.map(s => s.name), ["X", "Testschule"]);
  untis = null;
  assert.deepEqual((await find()).list.map(s => [s.type, s.address]), [["sm", "89073 Ulm"]]);
});

test("ein misslungener Wechsel lässt Schule und Login unberührt", async () => {
  const server = smServer({ login: (b, deny) => deny() }), school = { server: "abc.webuntis.com", login: "abc", name: "ABC" };
  const d = device({ now: THURSDAY, server, keys: { "gong-user": "u", "gong-pass": "p" }, files: { "docs/gong-settings.json": JSON.stringify({ ready: true, school, person: { id: 3, type: 5 } }) } });
  assert.match((await d.run({ extra: smLoginCode() })).error, /falsche Schule/);
  const s = JSON.parse(d.files["docs/gong-settings.json"]);
  assert.deepEqual([s.school, s.person, d.keys["gong-user"]], [school, { id: 3, type: 5 }, "u"]);
});

// Elternkonto mit zwei Kindern: Tom hat Mathe, Lena Deutsch. WebUntis nennt hier den Nachnamen zuerst
function parentServer(o = {}) {
  const log = [], kids = [{ id: 31, displayName: "Muster Lena" }, { id: 32, displayName: "Muster Tom" }];
  return Object.assign(r => {
    if (r.url.includes("jsonrpc.do")) {
      const m = JSON.parse(r.body).method;
      log.push(m);
      if (o.deny) return { error: { code: -8504 } };
      return { result: m === "authenticate" ? { sessionId: "s", personId: 99, personType: 12 } : [] };
    }
    if (r.url.endsWith("/api/token/new")) return "T";
    if (r.url.endsWith("/app/data")) return { user: { person: { id: 99 }, students: kids, roles: [] } };
    if (r.url.includes("api/homeworks")) return { data: { records: [{ homeworkId: 1, elementIds: [31] }, { homeworkId: 2, elementIds: [32] }], lessons: [], homeworks: [{ id: 1, dueDate: 20261218, text: "Lenas Aufgabe" }, { id: 2, dueDate: 20261218, text: "Toms Aufgabe" }] } };
    if (!r.url.includes("weekly/data")) return {};
    const id = Number(r.url.match(/elementId=(\d+)/)[1]), mon = r.url.match(/date=([\d-]+)/)[1].replace(/-/g, "");
    log.push(id);
    const p = (date, startTime, endTime, x = {}) => ({ date, startTime, endTime, elements: [{ type: 3, id: id }], is: {}, ...x });
    return { data: { result: { data: { elements: [{ type: 3, id: 31, name: "D", longName: "Deutsch" }, { type: 3, id: 32, name: "M", longName: "Mathematik" }],
      elementPeriods: { [id]: mon === "20261214" ? [p(20261217, 1100, 1145), p(20261218, 800, 845, id === 32 && o.off ? { is: { cancelled: true } } : {})] : [] } } } } };
  }, { log, o });
}
const PARENT = { server: "abc.webuntis.com", login: "abc", name: "ABC" };
const parentLogin = (more = {}, after = "") => `const r = await ACTIONS.login({ school: ${JSON.stringify({ ...PARENT, ...more })}, user: "eltern", pass: "geheim" }); if (!r.choose && !r.error) await ACTIONS.finish(); ${after} return r;`;

test("Mehrere Kinder: WebUntis fragt nach dem Kind, Widgets zeigen über den Parameter jedes", async () => {
  const server = parentServer(), d = device({ now: THURSDAY, server, beta: true });
  assert.deepEqual(await d.run({ extra: parentLogin() }), { choose: "child", list: [{ id: 31, name: "Muster Lena" }, { id: 32, name: "Muster Tom" }] });
  const r = await d.run({ extra: parentLogin({ child: 31 }) });
  assert.deepEqual(r.kids, [{ id: 31, label: "Lena", param: "lena", on: true }, { id: 32, label: "Tom", param: "tom", on: false }]);
  assert.deepEqual(r.info.homework.map(h => h.text), ["Lenas Aufgabe"]);
  const show = async param => (await d.run({ widget: "medium", param })).texts.join(" ");
  assert.match(await show(""), /Deutsch/);
  for (const param of ["tag tom", "Tom", "kind2 tag", "kind 2"]) { const t = await show(param); assert.match(t, /^Tom .*Mathe/, param); assert.ok(!t.includes("Deutsch"), param); }
  assert.match(await show("tag lena"), /^Lena .*Deutsch/);
  // Toms Widget ändert weder die Einstellungen noch den Plan von Lena
  const s = JSON.parse(d.files["docs/gong-settings.json"]);
  assert.deepEqual([s.school.child, s.person], [31, { id: 31, type: 5 }]);
  assert.ok(d.files["docs/gong-cache-32.json"].includes('"M"') && !d.files["docs/gong-cache.json"].includes('"subj":"M"'));
  assert.match((await d.run({ widget: "small", param: "tom" })).url, /kind=32/);
  // Nach dem ersten Mal kommt Toms Plan aus dem eigenen Zwischenspeicher
  const n = server.log.length;
  await show("tom");
  assert.equal(server.log.length, n);
});

test("Mehrere Kinder: wechseln in der App, Siri mit Namen, Mitteilungen getrennt", async () => {
  const o = {}, server = parentServer(o), d = device({ now: THURSDAY, server, beta: true });
  await d.run({ extra: parentLogin({ child: 31 }) });
  const r = await d.run({ extra: `const a = await ACTIONS.kid({ id: 32 }); await ACTIONS.saveLang({ lang: "de" }); const b = await ACTIONS.kid({ id: 31 }); await ACTIONS.copy({ text: "woche ozean tom" }); await ACTIONS.copy({ text: "woche ozean max" });
    return [a, b].map(x => [x.kids.find(k => k.on).label, x.subjects.map(s => s.code).join(), x.info.homework.map(h => h.text).join()]);` });
  assert.deepEqual(r, [["Tom", "M", "Toms Aufgabe"], ["Lena", "D", "Lenas Aufgabe"]]);
  assert.deepEqual(d.log.copied, ["woche ozean tom"]);
  assert.equal(JSON.parse(d.files["docs/gong-settings.json"]).school.child, 31);
  for (const [q, want] of [["heute", /Deutsch/], ["heute tom", /Mathe/], ["Was hat Tom heute?", /Mathe/], ["Was sind Toms Hausaufgaben?", /Toms Aufgabe/], ["Was ist mein Stundenplan heute", /Deutsch/]]) {
    await d.run({ shortcut: q, siri: true });
    assert.match(d.log.output.at(-1), want, q);
  }
  // "check" prüft auch Tom. Seine Meldungen tragen seinen Namen und überschreiben Lenas nicht
  server.o.off = true;
  d.clock.now = "2026-12-17T15:05";
  d.log.notes.length = 0;
  await d.run({ shortcut: "check" });
  const note = d.log.notes.find(n => /1 Änderung/.test(n.title) && !n.at);
  assert.match(note.title, /^Tom: /);
  assert.match(note.url, /kind=32/);
  assert.ok(d.log.notes.filter(n => n.id && /^Tom/.test(n.title)).every(n => n.id.endsWith("-32")));
  assert.ok(d.log.notes.filter(n => /^Lena/.test(n.title)).every(n => !n.id || !n.id.endsWith("-32")));
  // Beim Löschen bleibt von keinem Kind etwas übrig
  await d.run({ extra: "await ACTIONS.logout();" });
  assert.deepEqual(Object.keys(d.files).filter(f => /cache|extra/.test(f)), []);
  assert.deepEqual(Object.keys(d.keys), []);
});

test("Mehrere Kinder: falsches Passwort in einem Widget sperrt weitere Versuche für alle", async () => {
  const server = parentServer(), d = device({ now: THURSDAY, server, beta: true });
  await d.run({ extra: parentLogin({ child: 31 }) });
  server.o.deny = true;
  d.clock.now = "2026-12-17T12:05";
  server.log.length = 0;
  for (const param of ["tom", "lena", "tom", ""]) await d.run({ widget: "small", param });
  assert.equal(server.log.filter(x => x === "authenticate").length, 1);
  assert.equal(JSON.parse(d.files["docs/gong-settings.json"]).school.child, 31);
});

// Zwei Schulen bei WebUntis, jede mit eigenem Login. Dasselbe Kürzel M steht an beiden, die Personennummer ist absichtlich gleich
function twoSchools(o = {}) {
  const log = [], SCHOOLS = { "abc.webuntis.com": ["mama", "eins", "D", "Deutsch"], "xyz.webuntis.com": ["papa", "zwei", "E", "Englisch"] };
  return Object.assign(r => {
    const host = r.url.split("/")[2], x = SCHOOLS[host];
    if (!x) return null;
    if (r.url.includes("jsonrpc.do")) {
      const { method, params } = JSON.parse(r.body);
      if (method !== "authenticate") return { result: [] };
      log.push([host, params.user, params.password]);
      return o.deny === host || params.user !== x[0] || params.password !== x[1] ? { error: { code: -8504 } } : { result: { sessionId: host, personId: 7, personType: 5 } };
    }
    if (r.url.includes("j_spring")) return { state: "FAIL" };
    if (!r.url.includes("weekly/data")) return {};
    if (o.noPlan === host) return {};
    if (!r.headers.Cookie.includes(host)) throw new Error("fremde Sitzung");
    const mon = r.url.match(/date=([\d-]+)/)[1].replace(/-/g, ""), p = (date, startTime, endTime, id, is = {}) => ({ date, startTime, endTime, elements: [{ type: 3, id }, { type: 2, id: 3 }], is });
    return { data: { result: { data: { elements: [{ type: 3, id: 1, name: x[2], longName: x[3] }, { type: 3, id: 2, name: "M", longName: "Mathematik" }, { type: 2, id: 3, name: "Kl" }],
      elementPeriods: { 7: mon === "20261214" ? [p(20261217, 1100, 1145, 1), p(20261218, 800, 845, 2, o.off === host ? { cancelled: true } : {})] : [] } } } } };
  }, { log, o });
}
const FIRST_LOGIN = `await ACTIONS.login({ school: { server: "abc.webuntis.com", login: "abc", name: "Schule A" }, user: "mama", pass: "eins" }); await ACTIONS.finish();`;
const addTom = (pass = "zwei") => `await ACTIONS.login({ school: { server: "xyz.webuntis.com", login: "xyz", name: "Schule B" }, user: "papa", pass: "${pass}", account: "neu", name: " Tom ", nick: "Lena" })`;
const settings = d => JSON.parse(d.files["docs/gong-settings.json"]);

for (const beta of [true, false]) test(`Zwei Schulen, ${beta ? "Beta" : "normal"}: zweites Login, wechseln, Widgets und Siri zeigen das richtige Kind`, async () => {
  const server = twoSchools(), d = device({ now: THURSDAY, beta, server });
  const r = await d.run({ extra: `${FIRST_LOGIN} const a = ${addTom()}; const b = await ACTIONS.kid({ id: "erstes" }); const c = await ACTIONS.kid({ id: "konto2" }); return [a, b, c, channel()];` });
  assert.deepEqual(r[0].kids, [{ id: "erstes", label: "Lena", param: "lena", on: false }, { id: "konto2", label: "Tom", param: "tom", on: true }]);
  assert.deepEqual(r.slice(0, 3).map(x => [x.school.name, x.user, x.subjects.map(s => s.code).join()]), [["Schule B", "papa", "E,M"], ["Schule A", "mama", "D,M"], ["Schule B", "papa", "E,M"]]);
  assert.deepEqual(r[1].accounts.map(x => [x.id, x.name, x.school.name, x.user]), [["", "Lena", "Schule A", "mama"], ["konto2", "Tom", "Schule B", "papa"]]);
  assert.deepEqual(r[2].accounts, r[1].accounts);
  assert.equal(r[3], "main", "eigene Logins halten niemanden in der Beta");
  assert.deepEqual([settings(d).school.name, settings(d).accounts[0].school.name, d.keys["gong-user"], d.keys["gong-user-konto2"]], ["Schule A", "Schule B", "mama", "papa"]);
  // Auch nach der Pause lädt jedes Widget mit dem eigenen Login
  d.clock.now = "2026-12-17T10:35";
  const show = async param => (await d.run({ widget: "medium", param })).texts.join(" ");
  for (const p of ["tag tom", "kind2 tag"]) { const t = await show(p); assert.match(t, /^Tom .*Englisch/, p); assert.ok(!t.includes("Deutsch"), p); }
  for (const p of ["", "tag lena", "kind1"]) { const t = await show(p); assert.match(t, /Deutsch/, p); assert.ok(!t.includes("Englisch"), p); }
  assert.match((await d.run({ widget: "small", param: "tom" })).url, /kind=konto2/);
  for (const [q, want] of [["Was hat Tom heute?", /Englisch/], ["Was hat Lena heute?", /Deutsch/], ["heute", /Deutsch/]]) { await d.run({ shortcut: q, siri: true }); assert.match(d.log.output.at(-1), want, q); }
  // Nie geht ein Login an die andere Schule
  assert.ok(server.log.every(([h, u, p]) => h === "abc.webuntis.com" ? u === "mama" && p === "eins" : u === "papa" && p === "zwei"));
  await d.run({ extra: `await ACTIONS.copy({ text: "woche ozean tom" });` });
  assert.deepEqual(d.log.copied, ["woche ozean tom"]);
});

for (const beta of [true, false]) test(`Zwei Schulen, ${beta ? "Beta" : "normal"}: Fächer und Lehrkräfte gelten nur für die eigene Schule`, async () => {
  const d = device({ now: THURSDAY, beta, server: twoSchools() });
  const r = await d.run({ extra: `${FIRST_LOGIN} await ACTIONS.saveTeacher({ code: "Kl", name: "Klein" }); ${addTom()};
    await ACTIONS.saveSubject({ code: "M", name: "Rechnen", short: "R", color: 1, icon: "star.fill" }); await ACTIONS.saveTeacher({ code: "Kl", name: "Klaus" });
    const both = x => [x.subjects.find(s => s.code === "M").name, x.teachers[0].name]; const b = both(await ACTIONS.kid({ id: "konto2" })), a = both(await ACTIONS.kid({ id: "erstes" })); return [a, b];` });
  assert.deepEqual(r, [["Mathe", "Klein"], ["Rechnen", "Klaus"]]);
  // Nach einem Neustart steht alles noch genauso da
  assert.deepEqual(await d.run({ extra: `return [S.teachers.Kl, (useKid("konto2"), S.teachers.Kl), S.subjects.M.name];` }), ["Klein", "Klaus", "Rechnen"]);
});

for (const beta of [true, false]) test(`Zwei Schulen, ${beta ? "Beta" : "normal"}: ein falsches Passwort sperrt nur das eine Kind`, async () => {
  const server = twoSchools(), d = device({ now: THURSDAY, beta, server });
  await d.run({ extra: `${FIRST_LOGIN} ${addTom()};` });
  server.o.deny = "xyz.webuntis.com";
  d.clock.now = "2026-12-17T12:05";
  server.log.length = 0;
  for (const param of ["tom", "tom", "lena"]) await d.run({ widget: "small", param });
  // Lena zweimal: erst der Plan, danach die Suche nach neuen Noten
  assert.deepEqual(server.log.map(x => x[0]), ["xyz.webuntis.com", "abc.webuntis.com", "abc.webuntis.com"]);
  assert.deepEqual([settings(d).blocked, settings(d).accounts[0].blocked], [false, true]);
  // Neu anmelden hebt die Sperre auf und legt kein drittes Kind an
  server.o.deny = null;
  await d.run({ extra: `await ACTIONS.login({ school: S.accounts[0].school, user: "papa", pass: "zwei", account: "konto2" });` });
  assert.deepEqual(settings(d).accounts.map(a => [a.id, a.name, a.blocked]), [["konto2", "Tom", false]]);
  assert.equal(settings(d).school.name, "Schule A");
});

for (const beta of [true, false]) test(`Zwei Schulen, ${beta ? "Beta" : "normal"}: misslungenes Hinzufügen, Entfernen und Abmelden lassen nichts zurück`, async () => {
  const server = twoSchools(), d = device({ now: THURSDAY, beta, server });
  await d.run({ extra: FIRST_LOGIN });
  const before = [settings(d), { ...d.keys }, Object.keys(d.files).sort()];
  const same = () => assert.deepEqual([settings(d), { ...d.keys }, Object.keys(d.files).sort()], before);
  assert.ok((await d.run({ extra: `return ${addTom("falsch")};` })).wrong);
  same();
  // Angemeldet, aber kein Plan: auch das zählt nicht als neues Kind
  server.o.noPlan = "xyz.webuntis.com";
  assert.ok((await d.run({ extra: `return ${addTom()};` })).error);
  same();
  server.o.noPlan = null;
  await d.run({ extra: `${addTom()}; await ACTIONS.removeAccount({ id: "konto2" });` });
  assert.deepEqual(settings(d).accounts, []);
  assert.deepEqual([{ ...d.keys }, Object.keys(d.files).sort()], before.slice(1));
  await d.run({ extra: `${addTom()}; await ACTIONS.logout();` });
  assert.deepEqual(Object.keys(d.keys), []);
  assert.deepEqual(Object.keys(d.files).filter(f => /cache|extra/.test(f)), []);
});

for (const beta of [true, false]) test(`Zwei Schulen, ${beta ? "Beta" : "normal"}: „check“ meldet Änderungen mit dem Namen des Kindes`, async () => {
  const server = twoSchools(), d = device({ now: THURSDAY, beta, server });
  await d.run({ extra: `${FIRST_LOGIN} ${addTom()};` });
  server.o.off = "xyz.webuntis.com";
  d.clock.now = "2026-12-17T15:05";
  d.log.notes.length = 0;
  await d.run({ shortcut: "check" });
  const now = d.log.notes.filter(n => !n.at);
  assert.equal(now.length, 1);
  assert.match(now[0].title, /^Tom: .*1 Änderung/);
  assert.match(now[0].url, /kind=konto2/);
});

test("Zwei Schulen: Eltern-Login mit mehreren Kindern an der ersten oder zweiten Schule", async () => {
  const both = parentServer(), other = twoSchools(), server = r => (r.url.includes("//abc.") ? both : other)(r);
  const d = device({ now: THURSDAY, beta: true, server });
  await d.run({ extra: parentLogin({ child: 31 }) });
  const r = await d.run({ extra: `const a = await ACTIONS.login({ school: { server: "xyz.webuntis.com", login: "xyz", name: "B" }, user: "papa", pass: "zwei", account: "neu", name: "Max" }); return [a.kids.map(k => [k.id, k.param]), a.accounts.map(x => x.name)];` });
  assert.deepEqual(r, [[[31, "lena"], [32, "tom"], ["konto2", "max"]], ["Lena, Tom", "Max"]]);
  assert.match((await d.run({ widget: "medium", param: "tag tom" })).texts.join(" "), /^Tom .*Mathe/);
  // Umgekehrt: Gehören zum zweiten Login mehrere Kinder, fragt Gong und behält nur das gewählte
  const e = device({ now: THURSDAY, beta: true, server: r => (r.url.includes("//abc.") ? other : both)(r) });
  const add = child => `await ACTIONS.login({ school: { server: "xyz.webuntis.com", login: "xyz", name: "B"${child ? `, child: ${child}` : ""} }, user: "eltern", pass: "geheim", account: "neu", name: "Tom", nick: "Mia" })`;
  const [ask, done] = await e.run({ extra: `${FIRST_LOGIN} return [${add()}, ${add(32)}];` });
  assert.equal(ask.choose, "child");
  assert.deepEqual(done.kids.map(k => k.label), ["Mia", "Tom"]);
  assert.deepEqual([done.subjects.map(s => s.code).join(), done.info.homework.map(h => h.text).join()], ["M", "Toms Aufgabe"]);
});

test("Mehrere Kinder: Die normale Version zeigt nur das gewählte Kind und nie still den falschen Plan", async () => {
  const server = parentServer(), d = device({ now: THURSDAY, server, beta: true });
  // Stand aus 1.12.0: zwei Kinder, Tom hat schon einen eigenen Plan und geplante Mitteilungen
  await d.run({ extra: parentLogin({ child: 31 }) });
  await d.run({ widget: "medium", param: "tom" });
  assert.ok(d.files["docs/gong-cache-32.json"]);
  const e = device({ now: "2026-12-17T10:35", server, beta: false, files: d.files, keys: d.keys }), show = async param => await e.run({ widget: "medium", param });
  for (const p of ["tag tom", "kind2"]) { const w = await show(p); assert.match(w.texts.join(" "), /nur in der Beta/, p); assert.ok(!/Deutsch|Mathe/.test(w.texts.join(" ")), p); assert.match(w.url, /gong-widget\.github\.io\/beta/); }
  for (const p of ["", "tag", "tag lena"]) { const w = await show(p); assert.match(w.texts.join(" "), /Deutsch/, p); assert.equal(w.url, undefined); }
  assert.equal(e.files["docs/gong-cache-32.json"], undefined);
  assert.ok(e.log.removed.includes("gong-abend-32"));
  const r = await e.run({ extra: `const a = appState(), k = await ACTIONS.kid({ id: 32 }); return [a.kids, k.kids, k.subjects.map(s => s.code).join(), S.school.child];` });
  assert.deepEqual(r, [[], [], "D", 31]);
  for (const [q, want] of [["Was hat Tom heute?", /nur in der Beta/], ["heute", /Deutsch/]]) { await e.run({ shortcut: q }); assert.match(e.log.output.at(-1), want, q); }
  // Zurück in der Beta ist alles wieder da
  const f = device({ now: "2026-12-17T10:55", server, beta: true, files: e.files, keys: e.keys });
  assert.match((await f.run({ widget: "medium", param: "tag tom" })).texts.join(" "), /^Tom .*Mathe/);
});

test("Mehrere Kinder: neue Anmeldung in der normalen Version nimmt bei WebUntis das erste Kind", async () => {
  const d = device({ now: THURSDAY, server: parentServer(), beta: false }), r = await d.run({ extra: parentLogin() });
  assert.deepEqual([r.error, r.choose, r.kids, r.subjects.map(s => s.code).join()], [undefined, undefined, [], "D"]);
  assert.match((await d.run({ widget: "medium", param: "tag tom" })).texts.join(" "), /nur in der Beta/);
  assert.match((await d.run({ widget: "medium", param: "tag lena" })).texts.join(" "), /Deutsch/);
  // In der Beta kann man danach sofort wechseln, ohne neue Anmeldung
  const b = device({ now: THURSDAY, server: parentServer(), beta: true, files: d.files, keys: d.keys });
  assert.deepEqual(await b.run({ extra: `return appState().kids.map(k => [k.label, k.on]);` }), [["Lena", true], ["Tom", false]]);
});

test("Mehrere Kinder: eigenes Login geht in der normalen Version auch neben einem Elternkonto mit mehreren Kindern", async () => {
  const both = parentServer(), other = twoSchools();
  const d = device({ now: THURSDAY, beta: false, server: r => (r.url.includes("//abc.") ? both : other)(r) });
  await d.run({ extra: parentLogin() });
  const add = (name, nick) => `await ACTIONS.login({ school: { server: "xyz.webuntis.com", login: "xyz", name: "B" }, user: "papa", pass: "zwei", account: "neu", name: "${name}", nick: "${nick}" })`;
  const [one, r] = await d.run({ extra: `return [appState().oneKid, ${add("Max", "Lena")}];` });
  assert.equal(one, true, "Gong fragt nach dem Vornamen vom ersten Kind");
  assert.deepEqual(r.kids.map(k => [k.id, k.param]), [["erstes", "lena"], ["konto2", "max"]]);
  assert.deepEqual(r.accounts.map(x => x.name), ["Lena", "Max"]);
  const show = async param => (await d.run({ widget: "medium", param })).texts.join(" ");
  assert.match(await show("tag max"), /^Max .*Englisch/);
  assert.match(await show("tag lena"), /Deutsch/);
  // Tom hängt nur am Elternkonto: Hinweis statt falscher Plan
  const tom = await show("tag tom");
  assert.match(tom, /nur in der Beta/);
  assert.ok(!/Deutsch|Englisch/.test(tom));
  for (const [q, want] of [["Was hat Tom heute?", /nur in der Beta/], ["Was hat Max heute?", /Englisch/], ["Was hat Lena heute?", /Deutsch/]]) { await d.run({ shortcut: q }); assert.match(d.log.output.at(-1), want, q); }
});

test("Mehrere Kinder: gehören zum weiteren Login mehrere, fragt auch die normale Version, welches gemeint ist", async () => {
  const both = parentServer(), other = twoSchools();
  const d = device({ now: THURSDAY, beta: false, server: r => (r.url.includes("//abc.") ? other : both)(r) });
  const add = child => `await ACTIONS.login({ school: { server: "xyz.webuntis.com", login: "xyz", name: "B"${child ? `, child: ${child}` : ""} }, user: "eltern", pass: "geheim", account: "neu", name: "Tom", nick: "Mia" })`;
  const [ask, done] = await d.run({ extra: `${FIRST_LOGIN} return [${add()}, ${add(32)}];` });
  assert.equal(ask.choose, "child");
  assert.deepEqual([done.subjects.map(s => s.code).join(), done.info.homework.map(h => h.text).join()], ["M", "Toms Aufgabe"]);
  d.clock.now = "2026-12-17T10:35";
  assert.match((await d.run({ widget: "medium", param: "tag tom" })).texts.join(" "), /^Tom .*Mathe/);
});

test("Hausaufgaben abhaken kommt über die echte Brücke der Seite an", async () => {
  const { readFileSync } = await import("node:fs"), html = readFileSync(new URL("../src/app.html", import.meta.url), "utf8");
  const bridge = html.slice(html.indexOf("const queue=[]"), html.indexOf("const $=(s"));
  const sent = new Function("window", `${bridge}; call("doneHomework",{id:1,done:true}); call("doneHomework",{id:2,done:true}); call("doneHomework",{id:2,done:false}); return queue;`)({});
  const d = await demo(THURSDAY, { webView: StrictWebView });
  Object.assign(StrictWebView, { blank: false, answers: [], messages: sent.map(m => JSON.parse(m)) });
  const app = d.run();
  while (StrictWebView.answers.length < 3) await new Promise(r => setTimeout(r, 50));
  StrictWebView.close();
  await app;
  assert.deepEqual(JSON.parse(d.files["docs/gong-settings.json"]).done, [1]);
});

test("WebUntis mit Schlüssel statt Passwort", async () => {
  const codes = await (await demo()).run({ extra: `const k = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"; return [59, 1111111109, 1234567890, 20000000000].map(s => totp(k, s * 1000));` });
  assert.deepEqual(codes, ["287082", "081804", "005924", "353130"], "Prüfwerte aus RFC 6238");
  let error = null;
  const server = r => {
    if (r.url.includes("jsonrpc_intern.do")) { if (error) return { error }; r.response = { cookies: [{ name: "JSESSIONID", value: "S1" }] }; return { result: {} }; }
    if (r.url.endsWith("/api/token/new")) return "T";
    if (r.url.endsWith("/app/data")) return { user: { person: { id: 9 }, roles: [] } };
    if (r.url.includes("weekly/data")) return { data: { result: { data: { elements: [], elementPeriods: { 9: [] } } } } };
    return {};
  };
  const d = device({ now: THURSDAY, server });
  const go = pass => d.run({ extra: `return await ACTIONS.login({ school: { server: "abc.webuntis.com", login: "abc", name: "ABC", auth: "key" }, user: "max", pass: ${JSON.stringify(pass)} });` });
  assert.equal((await go("untis://setschool?url=xyz.webuntis.com&school=meine+schule&user=max.m&key=GEZDGNBVGY3TQOJQ&schoolNumber=1")).error, undefined);
  const first = d.log.requests.find(r => r.url.includes("intern")), auth = JSON.parse(first.body).params[0].auth;
  assert.match(first.url, /^https:\/\/xyz\.webuntis\.com\/.*school=meine%20schule/);
  assert.equal(auth.user, "max.m");
  assert.match(auth.otp, /^\d{6}$/);
  assert.ok(!first.body.includes("GEZDGNBVGY3TQOJQ"), "der Schlüssel selbst wird nie verschickt");
  assert.equal(d.keys["gong-pass"], "GEZDGNBVGY3TQOJQ");
  assert.match((await go("untis://setschool?url=boese.de&school=x&user=y&key=GEZDGNBVGY3TQOJQ")).error, /Server/);
  assert.match((await go("falsch!")).error, /Schlüssel/);
  error = { code: -8504 };
  assert.match((await go("GEZDGNBVGY3TQOJQ")).error, /Schlüssel/);
  error = { code: -8524 };
  assert.match((await go("GEZDGNBVGY3TQOJQ")).error, /Uhr/);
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
  const d = device({ now: THURSDAY, server: classServer({ auth: { personType: 5, personId: 3 }, klassen: [], allow: () => false }) });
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

test("Klassenkonto ohne erkennbare Klasse: Gong fragt nach der Klasse", async () => {
  const klassen = [{ id: 80, name: "10b" }, { id: 77, name: "9a" }];
  const d = device({ now: THURSDAY, server: classServer({ auth: { personType: 5, personId: 3 }, klassen, allow: (type, id) => type === 1 && id === 77 }) });
  const r = await d.run({ extra: `const go = async klasse => { const r = await ACTIONS.login({ school: { ...${JSON.stringify(CLASS_SCHOOL)}, ...(klasse ? { klasse } : {}) }, user: "schueler", pass: "x" }); return r.choose ? [r.choose, r.list.map(x => x.name)] : r.error || S.person; };
    return [await go(), await go(80), await go(77)];` });
  assert.deepEqual(r[0], ["klasse", ["9a", "10b"]]);
  assert.match(r[1], /keinen Stundenplan/);
  assert.deepEqual(r[2], { id: 77, type: 1 });
  d.log.requests.length = 0;
  await d.run({ extra: `await update(20261217, false); return 1;` });
  assert.ok(d.log.requests.filter(q => q.url.includes("weekly/data")).every(q => q.url.includes("elementType=1&elementId=77")));
});

test("WebUntis ohne Passwort: gemeinsames Konto fragt nach der Klasse, nur in der Beta", async () => {
  const klassen = [{ id: 80, name: "10b" }, { id: 77, name: "9a" }], school = JSON.stringify(CLASS_SCHOOL);
  const go = (x = {}, pass = "") => `await (async () => { const r = await ACTIONS.login({ school: { ...${school}, ...${JSON.stringify(x)} }, user: "gemeinsam", pass: "${pass}" }); return r.choose ? [r.choose, r.list.map(x => x.name)] : r.error || S.person; })()`;
  // Untis nennt irgendeine Person und Klasse und erlaubt sogar deren leeren Plan. Gefragt wird trotzdem
  for (const auth of [{ personType: 5, personId: 3, klasseId: 80 }, { personType: 0, personId: 0 }]) {
    const d = device({ now: THURSDAY, beta: true, server: classServer({ auth, klassen, allow: () => true }) });
    const r = await d.run({ extra: `return [${go()}, ${go({ klasse: 77 })}, S.school.nopass, channel(), hasLogin()];` });
    assert.deepEqual(r.slice(0, 2), [["klasse", ["9a", "10b"]], { id: 77, type: 1 }]);
    assert.equal(r[2], true);
    assert.equal(r[4], true);
    assert.equal(await d.run({ extra: `S.ready = true; saveSettings(); return channel();` }), "beta");
    d.log.requests.length = 0;
    d.clock.now = "2026-12-17T13:05";
    assert.ok((await d.run({ widget: "small" })).texts.length);
    const weeks = d.log.requests.filter(q => q.url.includes("weekly/data"));
    assert.ok(weeks.length && weeks.every(q => q.url.includes("elementType=1&elementId=77")));
    // Mit Passwort angemeldet gilt wieder das eigene Konto
    if (auth.personId) assert.deepEqual(await d.run({ extra: `${go({ nopass: true }, "x")}; return [S.school.nopass, channel()];` }), [false, "main"]);
  }
  // Lehnt JSON-RPC das leere Passwort ab, klappt es über das Formular. Mit Passwort bleibt es bei einem Versuch
  const base = classServer({ auth: {}, klassen, allow: type => type === 1 });
  const form = ok => r => {
    if (r.url.includes("j_spring_security_check")) { r.response = { cookies: ok ? [{ name: "JSESSIONID", value: "s2" }] : [] }; return { state: ok ? "SUCCESS" : "ERROR" }; }
    return r.url.includes("jsonrpc.do") && JSON.parse(r.body).method === "authenticate" ? { error: { code: -8504 } } : base(r);
  };
  const viaForm = device({ now: THURSDAY, beta: true, server: form(true) });
  assert.deepEqual(await viaForm.run({ extra: `return ${go()};` }), ["klasse", ["9a", "10b"]]);
  const denied = device({ now: THURSDAY, beta: true, server: form(false) });
  assert.match(await denied.run({ extra: `return ${go()};` }), /ohne Passwort abgelehnt/);
  denied.log.requests.length = 0;
  assert.match(await denied.run({ extra: `return ${go({}, "x")};` }), /Benutzername oder Passwort stimmt nicht/);
  assert.ok(!denied.log.requests.some(q => q.url.includes("j_spring")));
  // Ohne Klassenliste zählt, was Untis bei der Anmeldung nennt
  const bare = device({ now: THURSDAY, beta: true, server: classServer({ auth: { personType: 0, personId: 0, klasseId: 77 }, allow: type => type === 1 }) });
  assert.deepEqual(await bare.run({ extra: `return ${go()};` }), { id: 77, type: 1 });
  // Die normale Version merkt sich nichts davon
  const main = device({ now: THURSDAY, beta: false, server: classServer({ auth: { personType: 5, personId: 3 }, klassen, allow: () => true }) });
  assert.equal(await main.run({ extra: `${go()}; return S.school.nopass;` }), undefined);
});

test("Klassenkonto, das an einer älteren Version gescheitert ist, bekommt den Klassenplan", async () => {
  const d = device({ now: THURSDAY, server: classServer({ auth: { personType: 5, personId: 3, klasseId: 77 }, allow: type => type === 1 }), keys: { "gong-user": "BFS 26.1", "gong-pass": "x" },
    files: { "docs/gong-settings.json": JSON.stringify({ ready: true, school: CLASS_SCHOOL, person: { id: 3, type: 5 } }) } });
  assert.deepEqual(await d.run({ extra: `await update(20261217, true); return S.person;` }), { id: 77, type: 1 });
  const again = device({ now: THURSDAY, server: classServer({ auth: { personType: 5, personId: 3, klasseId: 77 }, allow: type => type === 1 }), keys: { "gong-user": "BFS 26.1", "gong-pass": "x" },
    files: { "docs/gong-settings.json": JSON.stringify({ ready: true, school: CLASS_SCHOOL, person: { id: 3, type: 5 } }) } });
  assert.deepEqual((await again.run({ extra: classLogin })).person, { id: 77, type: 1 });
});

test("Beim Aktualisieren sagt Gong, wo man die Klasse auswählt", async () => {
  const d = device({ now: THURSDAY, server: classServer({ auth: { personType: 5, personId: 3 }, klassen: [{ id: 1, name: "9a" }, { id: 2, name: "9b" }], allow: type => type === 1 }), keys: { "gong-user": "x", "gong-pass": "x" },
    files: { "docs/gong-settings.json": JSON.stringify({ ready: true, school: CLASS_SCHOOL }) } });
  assert.match((await d.run({ extra: `return await ACTIONS.refresh();` })).error, /ERR_TTVIEW_NOTALLOWED, 5.*Mehr → Ändern/);
});

test("Schlüssel für alle, Ungetestetes nur in der Beta, Hinweise passen in die App", async () => {
  const { readFileSync } = await import("node:fs");
  const [beta, state] = await (await demo()).run({ extra: `return [BETA, appState().beta];` });
  assert.equal(state, beta);
  // Seit 1.15.0 sehen alle den Knopf für den Schlüssel
  const html = readFileSync(new URL("../src/app.html", import.meta.url), "utf8");
  assert.match(html, /:`<button class="cta ghost" id="how"/);
  assert.match(html, /user&&!pass&&A\.beta&&/, "ohne Passwort geht es nur in der Beta");
  const { notes } = JSON.parse(readFileSync(new URL("../version.json", import.meta.url), "utf8"));
  assert.ok(notes.length <= 6 && notes.every(n => n.length <= 120), "die App kürzt Hinweise auf 120 Zeichen");
});

test("Neu anmelden sucht immer nach der Klasse, auch nach Beispieldaten oder einem früher erlaubten Plan", async () => {
  const klassen = [{ id: 80, name: "10b" }, { id: 77, name: "9a" }], school = JSON.stringify(CLASS_SCHOOL);
  const make = () => { let own = false; const d = device({ now: THURSDAY, server: classServer({ auth: { personType: 5, personId: 3 }, klassen, allow: type => type === 1 || own }) }); return [d, v => { own = v; }]; };
  const go = `const r = await ACTIONS.login({ school: ${school}, user: "LenMat", pass: "x" });`;
  // Mit 1.4.1 gescheitert, Beispieldaten angesehen, noch mal angemeldet
  const [a] = make();
  a.keys["gong-user"] = "LenMat"; a.keys["gong-pass"] = "x";
  a.files["docs/gong-settings.json"] = JSON.stringify({ school: CLASS_SCHOOL, person: { id: 3, type: 5 } });
  await a.run({ extra: "await ACTIONS.demo(); await ACTIONS.finish();" });
  const x = await a.run({ extra: go + " return { choose: r.choose, error: r.error, left: Object.keys(store.weeks).length };" });
  assert.deepEqual(x, { choose: "klasse", error: undefined, left: 0 });
  // Der eigene Plan ging einmal und ist jetzt gesperrt
  const [b, allow] = make();
  allow(true);
  assert.equal((await b.run({ extra: go + " return S.person;" })).type, 5);
  allow(false);
  assert.equal((await b.run({ extra: go + " return r.choose || r.error;" })), "klasse");
  // Ist er wieder frei, gewinnt beim Anmelden der eigene Plan
  allow(true);
  assert.equal((await b.run({ extra: go + " return S.person;" })).type, 5);
});

test("Ausgeschaltete Mitteilungen stören weder Anmeldung noch Laden", async () => {
  const d = device({ now: THURSDAY, muted: true, server: classServer({ auth: { personType: 5, personId: 3 }, allow: () => true }) });
  const r = await d.run({ extra: classLogin });
  assert.equal(r.error, undefined);
  assert.ok(r.weeks >= 2);
  const again = await d.run({ extra: `const e = await refresh(true), p = await ACTIONS.savePush({ ...S.push, evening: true, morning: true }), t = await ACTIONS.testPush(); return [e, p.error, t.error];` });
  assert.deepEqual(again.slice(0, 2), ["", undefined]);
  assert.match(again[2], /Mitteilungen sind aus/);
  assert.equal((await d.run({ extra: `return (await ACTIONS.logout()).error;` })), undefined);
});

test("Falsches Passwort: Hinweis, wenn die Schule IServ oder Microsoft anbietet", async () => {
  const page = o => `<script>x={"loginServiceConfig":${JSON.stringify({ ssoSamlProviders: [], ssoOffice365: false, oidcProviderLabel: null, ssoOidc: false, ...o })}}</script>`;
  const go = async (html, school = CLASS_SCHOOL) => {
    const d = device({ now: THURSDAY, server: r => r.url.includes("jsonrpc") ? { error: { code: -8504 } } : r.url.includes("/WebUntis/?school=") ? html : null });
    return [(await d.run({ extra: `return (await ACTIONS.login({ school: ${JSON.stringify(school)}, user: "u", pass: "geheim" })).error;` })), d.log.requests];
  };
  const [iserv, requests] = await go(page({ ssoOidc: true, oidcProviderLabel: "Anmelden mit IServ" }));
  assert.match(iserv, /^Benutzername oder Passwort stimmt nicht\. .*Anmeldung mit IServ an\./);
  assert.ok(!requests.at(-1).url.includes("geheim") && !requests.at(-1).body);
  assert.match((await go(page({ ssoOffice365: true })))[0], /mit Microsoft an/);
  // Knopftext da, aber ausgeschaltet; keine Fremdanmeldung; Seite nicht erreichbar
  for (const html of [page({ oidcProviderLabel: "Anmelden mit IServ" }), page({}), null]) assert.equal((await go(html))[0], "Benutzername oder Passwort stimmt nicht.");
});

// ---------- Sdui ----------
const SDUI = { type: "sdui", id: 9, server: "api.sdui.app", login: "test-schule", name: "Sdui-Schule" };
const unix = s => new Date(s).getTime() / 1000;
const sl = (day, from, to, code, name, x = {}) => ({ id: 1, begins_at: unix(`${day}T${from}`), ends_at: unix(`${day}T${to}`), kind: "REGULAR", meta: { shortname: code, displayname: name, displayname_kind: "Art" }, course: { subject: { name } }, teachers: [{ shortcut: "Kl", name: "Klein" }], bookables: [{ name: "204" }], ...x });
const jwt = sub => `x.${Buffer.from(JSON.stringify({ sub: String(sub), n: "ü?>" })).toString("base64url")}.y`;
function sduiServer(o = {}) {
  const log = [], ok = data => ({ status: "SUCCESS", data });
  const fail = (r, status, why) => { r.response = { statusCode: status }; return { data: [], status: "ERROR", meta: { errors: [why] } }; };
  return Object.assign(r => {
    if (!r.url.startsWith("https://api.sdui.app/v1/")) return null;
    const u = new URL(r.url), path = u.pathname.slice(4), auth = (r.headers.Authorization || "").slice(7);
    log.push({ path, q: Object.fromEntries(u.searchParams), body: r.body && JSON.parse(r.body), auth });
    if (path === "leads") return ok([{ id: 9, slink: "test-schule", name: "Sdui-Schule", city: null, has_sdui: true }]);
    if (path === "auth/login") return o.deny ? fail(r, o.deny, "Falsche Daten") : ok({ token_type: "Bearer", access_token: o.token ? o.token() : jwt(42), expires_in: 3600 });
    if (o.valid && !o.valid(auth)) return fail(r, 401, "Bitte zuerst einloggen.");
    if (path === "users/self") return o.me ? ok(o.me) : fail(r, 403, "Nein");
    if (o.only && path.startsWith("timetables/") && path !== o.only) return ok({ lessons: [] });
    if (path === "users/self/family") return o.family ? ok(o.family) : fail(r, 403, "Nein");
    const a = u.searchParams.get("begins_at"), b = u.searchParams.get("ends_at"), day = x => new Date((x.begins_at + 7200) * 1000).toISOString().slice(0, 10);
    return ok({ lessons: (o.lessons || [sl("2026-12-17", "10:40", "11:25", "M", "Mathematik"), sl("2026-12-22", "08:00", "08:45", "D", "Deutsch")]).filter(x => day(x) >= a && day(x) <= b) });
  }, { log });
}
const sduiLoginCode = (more = {}) => `return await ACTIONS.login(${JSON.stringify({ school: { ...SDUI, ...more }, user: "anna", pass: "geheim" })});`;

test("Sdui: Stunden, Ausfälle, Vertretungen, Termine und Ferien", async () => {
  const D = "2026-12-17", r = await (await demo()).run({ extra: `const r = sduiParse(${JSON.stringify([
    sl(D, "08:00", "08:45", "M", "Mathematik"), sl(D, "08:50", "09:35", "D", "Deutsch", { kind: "CANCLED" }), sl(D, "09:50", "10:35", "E", "Englisch", { kind: "SUBSTITUTION", comment: "Heft <b>mitbringen</b>" }),
    sl(D, "10:40", "11:25", "PH", "Physik", { kind: "BOOKABLE_CHANGE" }), sl(D, "11:30", "12:15", "BI", "Biologie", { kind: "NEUE_ART" }), sl(D, "12:20", "13:05", "", "Wandertag", { kind: "EVENT" }),
    sl(D, "00:00", "23:59", "", "Projekttag", { kind: "EVENT" }), null, { begins_at: "x" },
    ...["2026-12-21", "2026-12-22"].map(x => sl(x, "00:00", "23:59", "", "Weihnachtsferien", { kind: "HOLIDAY" })), sl("2026-12-28", "00:00", "23:59", "", "Weihnachtsferien", { kind: "HOLIDAY" }),
  ])}); return [r.list.map(p => [p.s, p.e, p.subj, p.kind, p.teacher, p.room, p.text].join("|")), sduiHolidays(r.free, 20261217), store.names.BI];` });
  assert.deepEqual(r[0], ["800|845|M|std|Kl|204|", "850|935|D|cancel|Kl|204|Art", "950|1035|E|subst|Kl|204|Heft mitbringen", "1040|1125|PH|room|Kl|204|Art", "1130|1215|BI|std|Kl|204|Art", "1220|1305||event|Kl|204|Wandertag"]);
  assert.deepEqual(r[1], [{ a: 20261221, b: 20261222, name: "Weihnachtsferien" }, { a: 20261228, b: 20261228, name: "Weihnachtsferien" }]);
  assert.equal(r[2], "Biologie");
});

test("Sdui: anmelden, wenige Abfragen, Widget nutzt die Sitzung und erneuert sie", async () => {
  let n = 0, valid = "";
  const server = sduiServer({ token: () => (valid = jwt(42) + ++n), valid: t => t === valid }), d = device({ now: THURSDAY, server });
  const a = await d.run({ extra: sduiLoginCode() });
  assert.equal(a.error, undefined);
  assert.equal(a.portal, "Sdui");
  assert.equal(server.log[0].body.slink, "test-schule");
  const plans = () => server.log.filter(x => x.path.includes("timetable")), logins = () => server.log.filter(x => x.path === "auth/login").length;
  assert.ok(plans().length <= 8 && plans().every(x => x.path === "timetables/users/42/timetable"), "vier Wochen je Abfrage, dazu zwei leere Wochen einzeln, eigene Nummer aus dem Token");
  await d.run({ extra: "await ACTIONS.finish();" });
  d.clock.now = "2026-12-17T10:20";
  assert.ok((await d.run({ widget: "medium", param: "tag" })).texts.some(t => t.includes("Mathe")));
  assert.equal(logins(), 1);
  valid = "abgelaufen";
  d.clock.now = "2026-12-17T10:30";
  await d.run({ widget: "small" });
  assert.equal(logins(), 2, "genau eine neue Anmeldung");
  d.clock.now = "2026-12-17T12:30";
  await d.run({ widget: "small" });
  assert.equal(logins(), 3, "abgelaufener Token wird vorher erneuert");
  assert.equal(JSON.parse(d.files["docs/gong-cache.json"]).ok, new Date("2026-12-17T12:30").getTime());
  assert.ok(d.log.requests.every(r => /^https:\/\/raw\.githubusercontent\.com\/LeviiiCraft\/gong-untis-widget\/\w+\/version\.json$/.test(r.url) || r.url.startsWith("https://api.sdui.app/")), "nichts geht an andere Portale");
});

test("Sdui: mehrere Kinder, abgelehnte Anmeldung, fremder Server", async () => {
  const family = [{ id: 5, firstname: "Ida" }, { id: 6, firstname: "Max" }], server = sduiServer({ family }), d = device({ now: THURSDAY, server });
  assert.deepEqual(await d.run({ extra: sduiLoginCode() }), { choose: "child", list: [{ id: "selbst", name: "Mein eigener Plan" }, { id: 5, name: "Ida" }, { id: 6, name: "Max" }] });
  assert.equal((await d.run({ extra: sduiLoginCode({ child: 6 }) })).error, undefined);
  assert.ok(server.log.at(-1).path.startsWith("timetables/users/6/"));
  for (const [deny, text] of [[401, /abgelehnt \(Falsche Daten\)/], [503, /nicht richtig/]]) {
    const x = device({ now: THURSDAY, server: sduiServer({ deny }) });
    assert.match((await x.run({ extra: sduiLoginCode() })).error, text);
    assert.equal(x.keys["gong-pass"], undefined);
  }
  assert.match((await d.run({ extra: sduiLoginCode({ server: "boese.example" }) })).error, /Unbekannter Server/);
});

test("Sdui: Schüler mit zwei Eltern in der Familie bekommt den eigenen Plan", async () => {
  // Einmal hängt der Plan an der eigenen Nummer, einmal an der Klasse. Sdui nennt einen selbst mal mit, mal nicht
  const parents = [{ id: 5, firstname: "Mama" }, { id: 6, firstname: "Papa" }];
  for (const [only, family] of [["timetables/users/77/timetable", parents], ["timetables/grades/8/timetable", [...parents, { id: 77, firstname: "Ida" }]]]) {
    const server = sduiServer({ only, family, me: { id: 77, grade: { id: 8 } } }), d = device({ now: THURSDAY, server });
    assert.deepEqual((await d.run({ extra: sduiLoginCode() })).list.map(x => x.id), ["selbst", 5, 6]);
    assert.equal((await d.run({ extra: sduiLoginCode({ child: "selbst" }) })).days.find(x => x.d === 20261217).list.length, 1, only);
    assert.ok(!server.log.some(x => /users\/[56]\//.test(x.path)));
  }
});

test("Sdui: ein Widget für jedes Kind", async () => {
  const family = [{ id: 5, firstname: "Ida" }, { id: 6, firstname: "Max" }], server = sduiServer({ family }), d = device({ now: THURSDAY, beta: true, server });
  assert.deepEqual((await d.run({ extra: sduiLoginCode({ child: 5 }) + " " })).kids.map(k => [k.param, k.on]), [["selbst", false], ["ida", true], ["max", false]]);
  await d.run({ extra: "await ACTIONS.finish();" });
  const asked = async param => { server.log.length = 0; d.clock.now = new Date(new Date(d.clock.now).getTime() + 6 * 60e3).toISOString(); await d.run({ widget: "small", param }); return [...new Set(server.log.map(x => x.path).filter(p => p.startsWith("timetables/")))]; };
  assert.deepEqual(await asked("max"), ["timetables/users/6/timetable"]);
  assert.deepEqual(await asked("ida"), ["timetables/users/5/timetable"]);
  assert.deepEqual(await asked("tag"), ["timetables/users/5/timetable"]);
});

test("Sdui steht in der Schulsuche", async () => {
  const server = sduiServer(), d = device({ now: THURSDAY, server: r => r.url.includes("schoolquery2") ? { result: { schools: [] } } : server(r) });
  const r = await d.run({ extra: `return await searchSchools("Test");` });
  assert.deepEqual(r.list.map(s => s.type), ["sdui"]);
  assert.equal(server.log.length, 1);
});

test("In den Ferien reicht der Plan bis zu den ersten zwei Schulwochen danach", async () => {
  const lessons = ["2026-12-17", "2027-01-11", "2027-01-12", "2027-01-18", "2027-01-22", "2027-01-25"].map(x => sl(x, "08:00", "08:45", "M", "Mathematik"));
  const d = device({ now: "2026-12-23T16:30", server: sduiServer({ lessons }) });
  const days = (await d.run({ extra: sduiLoginCode() })).days.map(x => x.d);
  assert.deepEqual(days, [21, 22, 23, 24, 25].map(n => 20261200 + n).concat([11, 12, 13, 14, 15, 18, 19, 20, 21, 22].map(n => 20270100 + n)));
  d.clock.now = "2027-01-11T07:00";
  assert.deepEqual((await d.run({ extra: "return appState().days.map(x => x.d);" })), days.slice(5).concat([25, 26, 27, 28, 29].map(n => 20270100 + n)), "ohne Ferien diese und die nächsten zwei Wochen");
  d.clock.now = "2026-12-17T07:00";
  assert.equal((await d.run({ extra: "return appState().days.at(-1).d;" })), 20270122, "auch am letzten Schultag");
});

test("WebUntis ohne Konto: Klasse wählen, Plan laden, keine privaten Abfragen", async () => {
  const klassen = [{ id: 80, name: "10b" }, { id: 77, name: "9a", longName: "" }], inner = classServer({ auth: {}, klassen, allow: (type, id) => type === 1 && id === 77 });
  const guest = open => r => {
    if (!r.url.includes("jsonrpc_intern")) return inner(r);
    assert.equal(JSON.parse(r.body).params[0].auth.user, "#anonymous#");
    r.response = { cookies: [{ name: "JSESSIONID", value: "g1" }] };
    return open ? { result: {} } : { error: { code: -8521 } };
  };
  const go = x => `const r = await ACTIONS.login(${JSON.stringify({ school: { ...CLASS_SCHOOL, auth: "guest", ...x }, user: "#anonymous#", pass: "" })});`;
  const d = device({ now: THURSDAY, server: guest(true) });
  assert.deepEqual(await d.run({ extra: go({}) + " return r;" }), { choose: "klasse", list: [{ id: 77, name: "9a" }, { id: 80, name: "10b" }] });
  assert.deepEqual(await d.run({ extra: go({ klasse: 77 }) + " await ACTIONS.finish(); return [r.error, r.user, r.guest, S.person];" }), [undefined, "Ohne Konto", true, { id: 77, type: 1 }]);
  d.clock.now = "2026-12-17T10:30";
  await d.run({ widget: "small" });
  assert.equal(JSON.parse(d.files["docs/gong-cache.json"]).ok, new Date("2026-12-17T10:30").getTime(), "das Widget lädt später ohne Nachfrage");
  assert.ok(!d.log.requests.some(r => /homeworks|messages|absences|"authenticate"/.test(r.url + r.body)));
  const x = device({ now: THURSDAY, server: guest(false) });
  assert.match((await x.run({ extra: go({}) + " return r;" })).error, /ohne Konto nicht freigegeben/);
});

test("Sdui: leere Woche wird einzeln nachgefragt, Diagnose ohne Namen", async () => {
  const inner = sduiServer({ lessons: [sl("2026-12-17", "10:40", "11:25", "M", "Mathematik", { kind: "NEU" })] });
  const d = device({ now: THURSDAY, server: r => { const u = new URL(r.url); return u.searchParams.get("begins_at") === "2026-12-14" && u.searchParams.get("ends_at") !== "2026-12-20" ? { status: "SUCCESS", data: { lessons: [] } } : inner(r); } });
  assert.ok((await d.run({ extra: sduiLoginCode() })).days.find(x => x.d === 20261217).list.length);
  await d.run({ extra: "await ACTIONS.diagnose();" });
  const text = d.log.copied.at(-1);
  assert.match(text, /20261217 NEU/);
  assert.ok(!/Mathe|Kl|204|anna|geheim/.test(text));
});

test("Sdui: der Plan hängt an einer anderen Nummer oder an der Klasse", async () => {
  for (const [only, me] of [["timetables/users/77/timetable", { id: 77 }], ["timetables/grades/5/timetable", { id: 77, grade: { id: 5, name: "BGYT 25" } }]]) {
    const o = { only, me }, server = sduiServer(o), d = device({ now: THURSDAY, server });
    assert.equal((await d.run({ extra: sduiLoginCode() })).days.find(x => x.d === 20261217).list.length, 1, only);
    await d.run({ extra: "await ACTIONS.finish(); await ACTIONS.diagnose();" });
    assert.ok(!/BGYT|77|anna/.test(d.log.copied.at(-1).replace(/\d{8}/g, "")));
    // Nach Ablauf des Tokens nicht noch einmal suchen
    const asked = server.log.filter(x => x.path === "users/self").length;
    d.clock.now = "2026-12-17T12:30";
    await d.run({ widget: "small" });
    assert.equal(server.log.filter(x => x.path === "auth/login").length, 2);
    assert.equal(server.log.filter(x => x.path === "users/self").length, asked);
    assert.equal(server.log.at(-1).path, only);
  }
});

test("Sdui: wer mit der alten Beta leere Wochen hat, bekommt den Plan beim Aktualisieren", async () => {
  const server = sduiServer({ only: "timetables/users/77/timetable", me: { id: 77 } }), week = { t: new Date(THURSDAY).getTime(), p: [] };
  const d = device({ now: THURSDAY, server, keys: { "gong-user": "anna", "gong-pass": "geheim", "gong-token": JSON.stringify({ sdui: true, token: jwt(42), id: 42, type: 5, until: 9e15 }) },
    files: { "docs/gong-settings.json": JSON.stringify({ ready: true, school: SDUI, person: { id: 42, type: 5 } }), "docs/gong-cache.json": JSON.stringify({ weeks: { 20261214: week, 20261221: week }, names: {}, holidays: [], seen: {}, full: {}, ok: week.t, holidaysAt: 0 }) } });
  const r = await d.run({ extra: "const e = await refresh(true); return [e, planDay(20261217).length, planDay(20261222).length];" });
  assert.deepEqual(r, ["", 1, 1]);
  assert.equal(d.log.notes.filter(n => !n.at).length, 0, "keine Flut von Mitteilungen");
});

test("Wochen-Widget bleibt am letzten Schultag bei dieser Woche und nennt danach das Datum", async () => {
  const lessons = ["2026-12-17", "2026-12-21", "2026-12-22", "2026-12-23", "2027-01-07", "2027-01-08"].map(x => sl(x, "08:00", "08:45", "M", "Mathematik"));
  const d = device({ now: "2026-12-23T07:00", server: sduiServer({ lessons }) });
  await d.run({ extra: sduiLoginCode() });
  await d.run({ extra: "await ACTIONS.finish();" });
  const at = async now => { d.clock.now = now; return d.run({ extra: 'const v = buildView(new Date()); return [weekDays(v)[0], createWidget(v, "small", { view: "woche", theme: "auto" }).texts[0]];' }); };
  assert.deepEqual(await at("2026-12-23T16:40"), [20261221, "KW 52"], "nach der letzten Stunde vor den Ferien");
  assert.deepEqual(await at("2026-12-25T12:00"), [20261221, "KW 52"]);
  assert.deepEqual(await at("2026-12-26T12:00"), [20270104, "Ab 4. Jan"]);
  assert.deepEqual(await at("2027-01-07T07:00"), [20270104, "KW 1"]);
  assert.deepEqual(await at("2026-12-18T16:00"), [20261221, "Ab 21. Dez"], "am normalen Wochenende wie bisher die nächste Woche");
});

test("Siri: In welchen Raum muss ich", async () => {
  const lessons = [sl("2026-12-17", "08:00", "08:45", "M", "Mathematik", { bookables: [{ name: "204" }] }), sl("2026-12-17", "08:45", "09:30", "MU", "Musik", { bookables: [{ name: "M1" }] }), sl("2026-12-18", "08:00", "08:45", "D", "Deutsch", { bookables: [] })];
  const d = device({ now: "2026-12-17T07:30", server: sduiServer({ lessons }) });
  await d.run({ extra: sduiLoginCode() });
  await d.run({ extra: "await ACTIONS.finish();" });
  const at = now => { d.clock.now = now; return d.run({ extra: 'return siriAnswer("raum", buildView(new Date()));' }); };
  assert.equal(await at("2026-12-17T07:30"), "Raum 204: Mathe heute um 08:00.");
  assert.equal(await at("2026-12-17T08:30"), "Raum M1: Musik heute um 08:45.");
  assert.equal(await at("2026-12-17T08:47"), "Raum M1: Musik heute um 08:45.", "kurz nach dem Klingeln noch auf dem Weg");
  assert.equal(await at("2026-12-17T09:10"), "Danach hast du Schluss.");
  assert.equal(await at("2026-12-17T10:00"), "Für Deutsch morgen um 08:00 ist kein Raum eingetragen.");
  assert.deepEqual(await d.run({ extra: 'return ["Welcher Saal ist als nächstes", "Wo hab ich jetzt", "Wohin muss ich", "which room is next", "Wo fällt was aus"].map(understand);' }), ["raum", "raum", "raum", "raum", "ausfall"]);
});

// ---------- Schulportal Hessen ----------
const LANIS = { type: "lanis", id: 4711, server: "start.schulportal.hessen.de", login: "4711", name: "Testschule" };
const lz = (subj, teacher, room, week = "") => `<div class="stunde" title="x"><b>${subj}</b> ${room}<br><small>${teacher}</small>${week ? `<span class="badge">${week}</span>` : ""}</div>`;
// Montag bis Freitag, eine Doppelstunde über rowspan, zwei gleichzeitige Kurse, eine A- und eine B-Woche. Endtags von td fehlen zum Teil wie auf echten Seiten
const lanisTableHTML = (times, extra = "") => `<table class="table"><thead><tr><th>Stunde</th><th>Montag</th><th>Dienstag</th><th>Mittwoch</th><th>Donnerstag</th><th>Freitag</th></tr></thead><tbody>
<tr><td><b>1. Stunde</b>${times ? '<span class="VonBis"><small>07:45 - 08:30</small></span>' : ""}</td><td rowspan="2">${lz("M", "Kl", "R1")}</td><td>${lz("D", "Wb", "R2")}<td>${lz("BIO", "Fa", "R3", "A")}${lz("CH", "Fa", "R4", "B")}</td><td rowspan="2">${lz("WPU-INF", "Ad", "105")}${lz("WPU-F", "Ro", "106")}</td><td></td></tr>
<tr><td><b>2. Stunde</b>${times ? '<span class="VonBis"><small>08:30 - 09:15</small></span>' : ""}</td><td>${lz("E", "Ro", "R2")}</td><td>&nbsp;</td><td>${lz("Kunst &amp; Werken", "Li", "K1")}${extra}</td></tr></tbody></table>`;
const lanisPlanHTML = ({ times = true, own = "", all = true } = {}) => `<html><body><script>var x = "<table>";</script><span id="aktuelleWoche">A</span>${all ? `<h2>Gesamtplan der R9b</h2><div id="all"><div class="plan" data-date="2026-08-10">${lanisTableHTML(times)}</div></div>` : ""}${own}</body></html>`;
const lanisSubsHTML = (day, rows) => `<button data-tag="${day.replace(/_/g, ".")}">Tag</button><div id="tag${day}"><table id="vtable${day}"><thead><tr>${["Stunde", "Klasse", "Vertreter", "Lehrer", "Art", "Fach", "Fach_alt", "Raum", "Raum_alt", "Hinweis"].map(f => `<th data-field="${f}">${f}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
function lanisServer(o = {}) {
  const log = [], jump = (r, to, name, value) => { r.response = { statusCode: 302, redirect: to, cookies: name ? [{ name, value }] : [] }; return ""; };
  let sid = 0;
  return Object.assign(r => {
    const u = new URL(r.url), body = Object.fromEntries(new URLSearchParams(r.body || "")), cookie = (r.headers || {}).Cookie || "";
    log.push({ host: u.hostname, path: u.pathname + u.search, body, cookie });
    if (u.hostname === "login.schulportal.hessen.de") return o.locked ? '<form><input name="password"></form><span id="authErrorLocktime">42</span>' : body.password !== "geheim" ? '<form><input name="password"></form>' : jump(r, "https://connect.schulportal.hessen.de/", "SPH", "s1");
    if (u.hostname === "connect.schulportal.hessen.de") return cookie.includes("SPH=s1") ? jump(r, "https://start.schulportal.hessen.de/schulportallogin.php?k=1") : "";
    if (u.hostname !== "start.schulportal.hessen.de") return null;
    if (u.pathname === "/schulportallogin.php") return jump(r, "https://start.schulportal.hessen.de/index.php", "sid", "n" + ++sid);
    if (u.pathname === "/index.php") return "ok";
    if (!cookie.includes("sid=n" + sid) || (o.expire && o.expire())) return jump(r, "https://login.schulportal.hessen.de/?i=4711");
    if (u.pathname === "/stundenplan.php") return u.search ? o.plan || lanisPlanHTML() : jump(r, "https://start.schulportal.hessen.de/stundenplan.php?a=detail_klasse&e=1");
    if (u.pathname === "/vertretungsplan.php") return u.search ? o.ajax ? o.ajax(body) : "-1" : o.subs || "";
    return null;
  }, { log });
}
const lanisGo = (more = {}, pass = "geheim") => `return await ACTIONS.login(${JSON.stringify({ school: { ...LANIS, ...more }, user: "vor.nach", pass })});`;
const JAN = "2027-01-14T07:00";
const lessonsOf = (state, d) => state.days.find(x => x.d === d).list.map(l => [l.s, l.e, l.name, l.room, l.tag].join("|"));

test("Schulportal Hessen: Fragen beim Einrichten, nur eine Anmeldung, Plan mit Kursen und Wochen", async () => {
  const server = lanisServer({ plan: lanisPlanHTML({ times: false, own: `<div id="own">${lanisTableHTML(false)}</div>` }) }), d = device({ now: JAN, server });
  // Alle Schritte in einem Lauf, so wie in der App
  const steps = [{}, { plan: "all" }, { plan: "all", zeiten: [[745, 830], [830, 915]] }, { plan: "all", zeiten: [[745, 830], [830, 915]], weg: ["WPU-F|Ro"] }];
  const r = await d.run({ extra: `const out = []; for (const x of ${JSON.stringify(steps)}) out.push(await ACTIONS.login({ school: { ...${JSON.stringify(LANIS)}, ...x }, user: "vor.nach", pass: "geheim" })); return out;` });
  assert.deepEqual(r.slice(0, 3).map(x => x.choose), ["plan", "zeiten", "weg"]);
  assert.deepEqual(r[1].list.map(x => x.id), [1, 2]);
  assert.deepEqual(r[2].list, [{ id: "WPU-F|Ro", name: "WPU-F", sub: "Ro · Do 1., Do 2." }, { id: "WPU-INF|Ad", name: "WPU-INF", sub: "Ad · Do 1., Do 2." }]);
  assert.equal(r[3].error, undefined);
  assert.equal(r[3].portal, "Schulportal Hessen");
  assert.equal(server.log.filter(x => x.host.startsWith("login.")).length, 1, "nur eine Anmeldung für alle Fragen");
  assert.deepEqual(server.log[0].body, { user2: "vor.nach", user: "4711.vor.nach", password: "geheim" });
  const thu = r[3].days.find(x => x.d === 20270114).list;
  assert.deepEqual(thu.map(l => [l.s, l.e, l.room]), [["07:45", "09:15", "105"]], "Doppelstunde, der andere Kurs ist weg");
  assert.deepEqual(r[3].days.find(x => x.d === 20270115).list.map(l => [l.s, l.room, l.teacher]), [["08:30", "K1", "Li"]]);
  // A-Woche jetzt, B-Woche danach
  assert.deepEqual(r[3].days.find(x => x.d === 20270113).list.map(l => l.room), ["R3"]);
  assert.deepEqual(r[3].days.find(x => x.d === 20270120).list.map(l => l.room), ["R4"]);
  assert.ok(server.log.every(x => x.host.endsWith(".schulportal.hessen.de")));
});

test("Schulportal Hessen: Vertretungen, Ferien und Feiertage", async () => {
  const subs = lanisSubsHTML("14_01_2027", [["1 - 2", "R9a, R9b", "", "Ad", "Entfall", "WPU-INF", "WPU-INF", "", "105", ""], ["1", "Q1", "", "Xy", "Entfall", "WPU-F", "WPU-F", "", "", ""]])
    + lanisSubsHTML("15_01_2027", [["2", "R9b", "Neu", "Li", "Vertretung", "Kunst &amp; Werken", "Kunst &amp; Werken", "K9", "K1", "Bitte Schere"]]) + '<button data-tag="18.01.2027"></button>';
  const ajax = b => b.tag === "18.01.2027" ? JSON.stringify([{ Stunde: "1", Klasse: "R9b", Art: "Raumänderung", Fach: "M", Fach_alt: "M", Raum: "R7", Vertreter: "", Lehrer: "Kl", _hervorgehoben: [] }]) : "-1";
  const server = lanisServer({ subs, ajax }), d = device({ now: "2026-12-22T07:00", server });
  const r = await d.run({ extra: lanisGo({ weg: [] }) }), day = n => r.days.find(x => x.d === n).list;
  assert.equal(r.error, undefined);
  assert.deepEqual(await d.run({ extra: "return periods(20270114).map(l => [l.s, l.kind, l.room].join()).sort();" }), ["745,cancel,105", "745,std,106", "830,cancel,105", "830,std,106"], "nur der Kurs der eigenen Klasse fällt aus");
  assert.deepEqual(day(20270115).map(l => [l.kind, l.room, l.teacher, l.text]), [["subst", "K9", "Neu", "Bitte Schere"]]);
  assert.deepEqual(day(20270118).map(l => [l.s, l.kind, l.room]), [["07:45", "room", "R7"], ["08:30", "std", "R1"]], "nachgeladene Zeilen");
  assert.ok(day(20261222).length);
  const info = await d.run({ extra: `return [20261223, 20270112, 20270113, 20270326, 20270506, 20270527, 20280414].map(x => [planDay(x).length > 0, (lanisFree(20270101).concat(lanisFree(20280101)).find(h => h.a <= x && x <= h.b) || {}).name || ""]);` });
  assert.deepEqual(info.map(x => x[1]), ["Weihnachtsferien", "Weihnachtsferien", "", "Osterferien", "Christi Himmelfahrt", "Fronleichnam", "Osterferien"]);
  assert.deepEqual(info.slice(0, 3).map(x => x[0]), [false, false, true]);
  await d.run({ extra: "await ACTIONS.finish(); await ACTIONS.diagnose();" });
  assert.ok(!/WPU|Kunst|geheim|vor\.nach|105|R9b/.test(d.log.copied.at(-1)), d.log.copied.at(-1));
});

test("Schulportal Hessen: Vergangenes bleibt, abgelaufene Sitzung, falsches Passwort, fremder Server", async () => {
  const o = { subs: lanisSubsHTML("14_01_2027", [["1 - 2", "R9b", "", "Ad", "Entfall", "WPU-INF", "WPU-INF", "", "", ""]]) }, server = lanisServer(o), d = device({ now: JAN, server });
  await d.run({ extra: lanisGo({ weg: ["WPU-F|Ro"] }) });
  await d.run({ extra: "await ACTIONS.finish();" });
  const count = () => server.log.filter(x => x.host.startsWith("login.")).length;
  // Am nächsten Tag steht der Ausfall nicht mehr im Vertretungsplan
  o.subs = ""; d.clock.now = "2027-01-15T07:00";
  await d.run({ widget: "small" });
  assert.equal(await d.run({ extra: "return planDay(20270114).map(p => p.kind).join();" }), "cancel");
  assert.equal(count(), 2);
  // Die Sitzung ist auf dem Server weg, obwohl Gong sie noch für gültig hält
  let gone = true;
  o.expire = () => { const x = gone; gone = false; return x; };
  d.clock.now = "2027-01-15T07:10";
  assert.equal(await d.run({ extra: "return await refresh(true);" }), "");
  assert.equal(count(), 3);
  const x = device({ now: JAN, server });
  assert.match((await x.run({ extra: lanisGo({}, "falsch") })).error, /Benutzername oder Passwort/);
  assert.match((await device({ now: JAN, server: lanisServer({ locked: true }) }).run({ extra: lanisGo() })).error, /42 Sekunden/);
  assert.match((await x.run({ extra: lanisGo({ server: "boese.example" }) })).error, /Unbekannter Server/);
  assert.match((await device({ now: JAN, server: lanisServer({ plan: "<div id='content'>nix</div>" }) }).run({ extra: lanisGo() })).error, /kein Stundenplan.*content/);
  // Beim Einrichten geht nie das gespeicherte Passwort eines anderen Portals ans Schulportal
  const other = lanisServer({ expire: () => true }), y = device({ now: JAN, server: other, keys: { "gong-user": "alt", "gong-pass": "anderesportal" }, files: { "docs/gong-settings.json": JSON.stringify({ ready: true, school: CLASS_SCHOOL }) } });
  assert.ok((await y.run({ extra: lanisGo() })).error);
  assert.ok(!JSON.stringify(other.log).includes("anderesportal"));
});

test("Schulportal Hessen steht in der Schulsuche", async () => {
  const asked = [], server = r => { asked.push(r.url); return r.url.includes("startcache") ? [{ Id: "1", Name: "Kreis", Schulen: [{ Id: "4711", Name: "Gesamtschule Müllerstraße", Ort: "Kassel" }, { Id: "2", Name: "Andere", Ort: "Kassel" }] }] : r.url.includes("schoolquery2") ? { result: { schools: [] } } : null; };
  const r = await device({ now: THURSDAY, server }).run({ extra: `return await searchSchools("gesamtschule muellerstrasse kassel");` });
  assert.deepEqual(r.list.map(s => [s.type, s.login]), [["lanis", "4711"]]);
  assert.ok(asked.some(u => u.includes("hessen")));
  assert.ok(!asked.some(u => u.includes("hessen") && /muell/i.test(u)), "das Suchwort bleibt auf dem iPhone");
});

test("Schulportal Hessen: Kopf- und Leerzeilen zählen nicht als Stunde", async () => {
  const body = lanisTableHTML(false).replace(/<thead>.*?<\/thead><tbody>/s, "<tbody><tr><td></td><td><i></i></td><td><i></i></td><td></td><td></td><td></td></tr>").replace("</tbody>", '<tr><td><b>3. Stunde</b></td><td></td><td></td><td></td><td></td><td></td></tr></tbody>');
  const d = device({ now: JAN, server: lanisServer({ plan: `<div id="all">${body}</div>` }) });
  const r = await d.run({ extra: lanisGo() });
  assert.equal(r.choose, "zeiten");
  assert.deepEqual(r.list.map(x => x.id), [1, 2, 3], "die leere dritte Stunde bleibt");
  const done = await d.run({ extra: lanisGo({ zeiten: [[745, 830], [830, 915], [935, 1020]], weg: ["WPU-F|Ro"] }) });
  assert.deepEqual(done.days.find(x => x.d === 20270114).list.map(l => [l.s, l.e, l.room]), [["07:45", "09:15", "105"]]);
  assert.deepEqual(done.days.find(x => x.d === 20270118).list.map(l => [l.s, l.e, l.room]), [["07:45", "09:15", "R1"]]);
});

test("Schulwoche von Sonntag bis Donnerstag", async () => {
  const lesson = (d, s, e, id) => ({ id, date: d, startTime: s, endTime: e, cellState: "STANDARD", is: { standard: true }, elements: [{ type: 3, id: 1, orgId: 0, state: "REGULAR" }] });
  for (const first of [0, 1]) {
    // WebUntis schickt je nach Schule Sonntag bis Samstag oder Montag bis Sonntag
    const server = r => {
      if (r.url.includes("schoolquery")) return null;
      if (r.url.includes("/weekly/data")) {
        const mon = new Date(new URL(r.url).searchParams.get("date") + "T12:00"), out = [];
        for (let i = first - 1; i < first + 6; i++) { const x = new Date(mon); x.setDate(x.getDate() + i); if (x.getDay() < 5) out.push(lesson(x.getFullYear() * 10000 + (x.getMonth() + 1) * 100 + x.getDate(), 800, 845, x.getTime())); }
        return { data: { result: { data: { elementPeriods: { 5: out }, elements: [{ type: 3, id: 1, name: "M", longName: "Mathematik" }] } } } };
      }
      if (r.url.includes("jsonrpc.do")) { const m = JSON.parse(r.body).method; r.response = { cookies: [] }; return { result: m === "authenticate" ? { sessionId: "s", personId: 5, personType: 5, klasseId: 1 } : [] }; }
      return null;
    };
    const d = device({ now: "2026-12-16T07:00", server });
    const state = await d.run({ extra: `return await ACTIONS.login(${JSON.stringify({ school: { server: "x.webuntis.com", login: "x", name: "X" }, user: "a", pass: "b" })});` });
    assert.equal(state.error, undefined);
    assert.deepEqual(state.days.map(x => x.label).slice(0, 6), ["So", "Mo", "Di", "Mi", "Do", "So"]);
    assert.ok(state.days.every(x => x.list.length), "jeder gezeigte Tag hat Unterricht");
    await d.run({ extra: "await ACTIONS.finish();" });
    const at = async now => { d.clock.now = now; return d.run({ extra: 'const v = buildView(new Date()); createWidget(v, "small", { view: "woche", theme: "auto" }); createWidget(v, "large", { view: "woche", theme: "auto" }); return [v.day, ...weekDays(v)];' }); };
    assert.deepEqual(await at("2026-12-16T07:00"), [20261216, 20261213, 20261214, 20261215, 20261216, 20261217]);
    assert.deepEqual(await at("2026-12-17T18:00"), [20261220, 20261220, 20261221, 20261222, 20261223, 20261224], "Donnerstagabend kommt die neue Woche");
    assert.deepEqual(await at("2026-12-20T07:00"), [20261220, 20261220, 20261221, 20261222, 20261223, 20261224], "Sonntag ist Schultag");
    assert.equal(await d.run({ extra: 'const v = buildView(new Date()); createWidget(v, "large", { view: "countdown", theme: "auto" }); return countdownFacts(v, "large").out.find(x => x[1] === "Wochenende")[2];' }), "5 Tage");
  }
});

// ---------- IServ ----------
const ISERV = { type: "iserv", server: "schule.example", login: "schule.example", name: "schule.example" };
const HOURS_APP = { 1: ["08:00", "08:45"], 2: ["08:45", "09:30"], 3: ["09:50", "10:35"] };
// Eine Stunde im neuen Modul: [Wochentag ab 0, Stunde, Fach, Lehrkraft, Raum, Kurs, weitere Felder]
const appEntry = ([day, n, subj, teacher, room, course, more = {}]) => ({ id: course * 100 + day * 10 + n, courseSubject: { id: course, teachers: teacher ? [{ externalId: teacher, surname: "Geheim" }] : [], subject: { name: subj + " lang", acronym: subj }, course: { name: "10a" } },
  timeTableSlot: { number: n, startTime: HOURS_APP[n][0], endTime: HOURS_APP[n][1] }, weekday: day, room: { name: room }, ...more });
const dmy = d => d.split("-").reverse().join(".");
const altEntry = (mon, [day, n, subj, teacher, room]) => ({ id: day * 100 + n, class: "07a", subject: subj, teacher, room, dow: day + 1, period: n, date: dmy(new Date(new Date(mon + "T12:00Z").getTime() + day * 864e5).toISOString().slice(0, 10)) });
function iservServer(o = {}) {
  const log = [], jump = (r, to, name, value) => { r.response = { statusCode: 302, redirect: "https://schule.example" + to, cookies: name ? [{ name, value }] : [] }; return ""; }, fail = (r, n) => { r.response = { statusCode: n }; return `<h1>${n}</h1>`; };
  const form = (note = "") => `<div class="alert">${note}</div><form method="post" action="/iserv/auth/login?_target_path=/iserv/auth/auth%3Fa%3D1&amp;b=2"><input name="_username"><input type="password" name="_password"><input type="checkbox" name="_remember_me" value="on"></form>`;
  let sid = 0;
  return Object.assign(r => {
    const u = new URL(r.url), body = Object.fromEntries(new URLSearchParams(r.body || "")), cookie = (r.headers || {}).Cookie || "", path = u.pathname, q = Object.fromEntries(u.searchParams);
    log.push({ host: u.hostname, path, q, body, cookie });
    if (u.hostname !== "schule.example") return null;
    if (path === "/iserv/auth/login") {
      if (r.method !== "POST") return o.remember && cookie.includes("SAT=") ? jump(r, "/iserv/", "IServSession", (o.dead = false, "s" + ++sid)) : form();
      if (body._password !== "geheim") return form(o.note || "Anmeldung fehlgeschlagen!");
      return o.two ? '<form action="/iserv/auth/two"><input name="two_factor_login_form[two_factor_code_digit_1]"><input name="two_factor_login_form[two_factor_code_digit_2]"><input type="hidden" name="otp" value=""><input type="hidden" name="_csrf_token" value="c1"></form>' : jump(r, "/iserv/auth/auth?a=1", "IServSAT", "x");
    }
    if (path === "/iserv/auth/two") return body.otp === "12" && body._csrf_token === "c1" ? jump(r, "/iserv/auth/auth?a=1", "IServSAT", "x") : '<form action="/iserv/auth/two"><input name="otp"></form>';
    if (path === "/iserv/auth/auth") return '<meta http-equiv="refresh" content="0;url=/iserv/app/authentication/redirect?code=k&amp;x=1">';
    if (path === "/iserv/app/authentication/redirect") return q.x === "1" ? jump(r, "/iserv/", "IServSession", (o.dead = false, "s" + ++sid)) : fail(r, 400);
    const open = sid && cookie.includes("IServSession=s" + sid) && !o.dead && !(o.expire && o.expire());
    if (path === "/iserv/app/logout") { r.response = { cookies: [{ name: "IServSession", value: "" }] }; return ""; }
    if (path === "/iserv/auth/logout" && q.finished === "1") return jump(r, "/iserv/auth/login", "IServSAT", "deleted");
    if (path === "/iserv/") return open ? "<h1>Start</h1>" : jump(r, "/iserv/auth/login");
    if (!open) return path.includes("/api/") ? fail(r, 401) : jump(r, "/iserv/auth/login");
    if (path.startsWith("/iserv/dieschulapp/")) {
      if (path.endsWith("/timetable-slots/")) return o.slots === false ? fail(r, 403) : Object.entries(HOURS_APP).map(([n, t]) => ({ number: Number(n), startTime: t[0], endTime: t[1] }));
      if (!o.app) return fail(r, 403);
      if (path.endsWith("/users/me")) return o.app.me || { id: 5, courses: [{ id: 7 }, { id: 3 }], children: [] };
      if (path.endsWith("/school-settings/")) return [{ timetable_availableForGuardiansAndStudents: true, substitutions_availableForGuardiansAndStudents: true, ...o.app.rights }];
      if (path.endsWith("/current-timetable/")) return { students: [{ entries: ((q.substitutions === "true" && o.app.changed && o.app.changed(q.date)) || o.app.plan).map(appEntry) }], vacations: [{ name: "Winterferien", startDate: "2026-12-23", endDate: "2027-01-06" }] };
    }
    if (path === "/iserv/time-table/" && o.alt) return `<table id="timetable-content-combined"></table>${o.alt.kids ? `<select id="timetable-filter-child-select"><option value=""></option>${o.alt.kids.map(k => `<option value="${k[0]}">${k[1]}</option>`).join("")}</select>` : ""}`;
    if (path === "/iserv/time-table/data" && o.alt) {
      const f = JSON.parse(q.filter), mon = f.startDate.split(".").reverse().join("-"), plain = o.alt.plan.map(x => altEntry(mon, x));
      return { meta: {}, data: { timetable: o.alt.current ? o.alt.current(mon, plain) : plain, "orphan-changes": [] }, "plain-timetable": plain, "plain-changes": (o.alt.changes || []).filter(c => c.week === mon) };
    }
    return fail(r, 404);
  }, { log });
}
const iservGoCode = (more = {}, pass = "geheim", code = "") => `return await ACTIONS.login(${JSON.stringify({ school: { ...ISERV, ...more }, user: "vor.nach", pass, code })});`;
const dayRows = "const show = d => periods(d).map(l => [l.s, l.kind, l.subj, l.teacher, l.room, l.text].join('|')).sort();";

test("IServ, buntes Modul: anmelden, Ausfälle, Vertretungen und Ferien", async () => {
  const plan = [[3, 1, "D", "Neu", "2.02", 1], [3, 2, "Ma", "Ri", "2.02", 2], [3, 3, "En", "Smi", "2.02", 3], [4, 1, "La", "Hof", "2.02", 4], [4, 2, "Ge", "Ke", "2.02", 5], [4, 3, "Ph", "Ten", "ph", 6]];
  // Donnerstag: D fällt aus und KL kommt dazu wie auf den Bildern, Ma mit anderer Lehrkraft und "-" als Fach. Freitag: anderer Raum
  const changed = d => d !== "2026-12-14" ? null : [[3, 1, "D", "Neu", "2.02", 1, { isCancelled: true }], [3, 1, "KL", "Ri", "2.02", 9], [3, 2, "-", "Mü", "2.02", 2], plan[2], [4, 1, "La", "Hof", "1.01", 4], plan[4], plan[5]];
  const server = iservServer({ app: { plan, changed } }), d = device({ now: THURSDAY, server });
  const r = await d.run({ extra: iservGoCode() });
  assert.equal(r.error, undefined);
  assert.equal(r.portal, "IServ");
  assert.deepEqual(server.log.find(x => x.body._password).body, { _username: "vor.nach", _password: "geheim", _remember_me: "on" });
  assert.equal(server.log.find(x => x.q.filterBy && x.path.includes("current")).q.filterBy, "courseSubject.course:in(3|7)");
  assert.ok(server.log.every(x => x.host === "schule.example"));
  const [thu, fri, tue, name, hols] = await d.run({ extra: `${dayRows} return [show(20261217), show(20261218), show(20261224), store.names.Ma, store.holidays];` });
  assert.deepEqual(thu, ["800|add|KL|Ri|2.02|", "800|cancel|D|Neu|2.02|", "845|subst|Ma|Mü|2.02|", "950|std|En|Smi|2.02|"]);
  assert.deepEqual(fri, ["800|room|La|Hof|1.01|", "845|std|Ge|Ke|2.02|", "950|std|Ph|Ten|ph|"]);
  assert.deepEqual(tue, [], "in den Ferien kein Unterricht");
  assert.equal(name, "Ma lang");
  assert.deepEqual(hols, [{ a: 20261223, b: 20270106, name: "Winterferien" }]);
  await d.run({ extra: "await ACTIONS.finish(); await ACTIONS.diagnose();" });
  const text = d.log.copied.at(-1);
  assert.match(text, /isCancelled/);
  assert.ok(!/Neu|Smi|Geheim|2\.02|lang|geheim|vor\.nach|schule\.example/.test(text), text);
});

test("IServ, buntes Modul: ganz andere Pläne ergeben keine falschen Ausfälle", async () => {
  const plan = [[3, 1, "D", "Neu", "R1", 1], [3, 2, "Ma", "Ri", "R1", 2]], changed = () => [[3, 1, "Ch", "Bac", "ch", 11], [3, 2, "Bi", "Ri", "bi", 12]];
  const d = device({ now: THURSDAY, server: iservServer({ app: { plan, changed } }) });
  await d.run({ extra: iservGoCode() });
  assert.deepEqual(await d.run({ extra: `${dayRows} return show(20261217);` }), ["800|std|Ch|Bac|ch|", "845|std|Bi|Ri|bi|"]);
});

test("IServ, schlichtes Modul: Uhrzeiten und Kurse wählen, Vertretungen mit Text", async () => {
  const week = "2026-12-14", date = "17.12.2026", ch = (n, subj, next, more = {}) => ({ week, date, period: n, periodStart: n, periodEnd: n, origSubject: subj, origTeacher: null, origRoom: "1.09", origClass: ["07a"], substitutionClass: ["07a"], substitutionSubject: next[0], substitutionTeacher: next[1], substitutionRoom: next[2], text: "", change_types: ["2"], updated: "1", ...more });
  const plan = [[3, 1, "En", null, "1.09"], [3, 2, "Bi", null, "bi"], [3, 3, "Fr", null, "1.09"], [3, 3, "La", null, "1.08"], [3, 4, "De", null, "1.09"], [3, 5, "Mu", null, "mu"]];
  const changes = [ch(2, "Bi", ["Ph", "Bre", "1.09"], { origRoom: "bi" }), ch(4, "De", [null, "Köh", "1.09"], { text: "Betreuung" }), ch(5, "Mu", ["---", null, null], { origRoom: "mu" }), ch(6, null, ["KL", "Ri", "2.02"]), ch(7, null, ["La", "Hof", "1.08"]), ch(1, "En", ["En", "Xy", "1.09"], { origClass: ["08b"] })];
  const server = iservServer({ slots: false, alt: { plan, changes } }), d = device({ now: THURSDAY, server });
  const zeiten = [[800, 845], [845, 930], [950, 1035], [1035, 1120], [1140, 1225], [1225, 1310], [1330, 1415], [1415, 1500]], steps = [{}, { zeiten }, { zeiten, weg: ["La|"] }];
  const r = await d.run({ extra: `const out = []; for (const x of ${JSON.stringify(steps)}) out.push(await ACTIONS.login({ school: { ...${JSON.stringify(ISERV)}, ...x }, user: "vor.nach@schule.example", pass: "geheim" })); return out;` });
  assert.deepEqual([r[0].choose, r[0].list.length, r[1].choose, r[1].list.map(x => [x.id, x.sub])], ["zeiten", 8, "weg", [["Fr|", "Do 3."], ["La|", "Do 3."]]]);
  assert.equal(r[2].error, undefined);
  assert.equal(server.log.filter(x => x.body._password).length, 1, "nur eine Anmeldung für alle Fragen");
  assert.equal(server.log.find(x => x.body._password).body._username, "vor.nach");
  assert.deepEqual(JSON.parse(server.log.find(x => x.q.filter).q.filter), { startDate: "14.12.2026", endDate: "20.12.2026", classes: [], teachers: [], rooms: [] });
  assert.deepEqual(await d.run({ extra: `${dayRows} return show(20261217);` }), ["1035|subst|De|Köh|1.09|Betreuung", "1140|cancel|Mu||mu|", "1225|add|KL|Ri|2.02|", "800|std|En||1.09|", "845|subst|Ph|Bre|1.09|", "950|std|Fr||1.09|"]);
});

test("IServ, schlichtes Modul: Vertretung steht schon im Plan, Eltern mit zwei Kindern", async () => {
  const plan = [[3, 1, "En", "Smi", "R1"], [3, 2, "Bi", "Bac", "bi"], [3, 3, "Ma", "Ri", "R1"]];
  const current = (mon, l) => mon === "2026-12-14" ? [{ ...l[0], teacher: "Jak" }, { ...l[2], room: "R7" }] : l;
  const server = iservServer({ alt: { plan, current, kids: [["k1", "Mia Muster"], ["k2", "Ole Muster"]] } }), d = device({ now: THURSDAY, server });
  const r = await d.run({ extra: iservGoCode() });
  assert.deepEqual([r.choose, r.list], ["child", [{ id: "k1", name: "Mia Muster" }, { id: "k2", name: "Ole Muster" }]]);
  assert.equal((await d.run({ extra: iservGoCode({ child: "k2" }) })).error, undefined);
  assert.deepEqual([...new Set(server.log.filter(x => x.q.filter).map(x => x.q.childId + JSON.parse(x.q.filter).child))], ["k2k2"]);
  assert.deepEqual(await d.run({ extra: `${dayRows} return show(20261217);` }), ["800|subst|En|Jak|R1|", "845|cancel|Bi|Bac|bi|", "950|room|Ma|Ri|R7|"]);
});

test("IServ: Eltern, deren Kind in beiden Modulen anders heißt, bekommen nie den Plan vom Geschwisterkind", async () => {
  const me = { id: 1, courses: [], children: [{ id: 11, forename: "Mia", surname: "Muster", courses: [{ id: 7 }] }, { id: 12, forename: "Ole", surname: "Muster", courses: [{ id: 8 }] }] };
  const alt = { plan: [[3, 1, "En", "Smi", "R1"]], kids: [["k1", "Muster, Mia"], ["k2", "Muster, Ole"]] }, server = iservServer({ app: { plan: [], me }, alt }), d = device({ now: THURSDAY, server });
  assert.equal((await d.run({ extra: iservGoCode() })).choose, "child");
  assert.equal((await d.run({ extra: iservGoCode({ child: "12" }) })).error, undefined);
  assert.deepEqual([...new Set(server.log.filter(x => x.q.filter).map(x => x.q.childId))], ["k2"]);
});

test("IServ: Sitzung erneuern, falsches Passwort, Zwei-Faktor und fremde Server", async () => {
  const plan = [[3, 1, "D", "Neu", "R1", 1]];
  const o = { app: { plan } }, server = iservServer(o), d = device({ now: THURSDAY, server }), logins = () => server.log.filter(x => x.body._password).length;
  await d.run({ extra: iservGoCode() });
  await d.run({ extra: "await ACTIONS.finish();" });
  assert.equal(await d.run({ extra: "return await refresh(true);" }), "");
  assert.equal(logins(), 1, "die Sitzung wird weiterverwendet");
  // Abgelaufen: erst mit dem gemerkten Cookie, sonst mit dem Passwort
  o.remember = true; o.dead = true;
  assert.equal(await d.run({ extra: "return await refresh(true);" }), "");
  assert.equal(logins(), 1);
  o.remember = false; o.dead = true;
  assert.equal(await d.run({ extra: "return await refresh(true);" }), "");
  assert.equal(logins(), 2);
  const fresh = x => device({ now: THURSDAY, server: iservServer(x) });
  assert.match((await fresh({ app: { plan } }).run({ extra: iservGoCode({}, "falsch") })).error, /Benutzername oder Passwort/);
  assert.match((await fresh({ note: "Zu viele Fehlversuche, Konto gesperrt" }).run({ extra: iservGoCode({}, "falsch") })).error, /gesperrt/);
  assert.match((await fresh({}).run({ extra: iservGoCode() })).error, /kein Stundenplan freigeschaltet.*403, 403, 404/);
  const two = fresh({ app: { plan }, two: true });
  assert.equal((await two.run({ extra: iservGoCode() })).code, true);
  assert.match((await two.run({ extra: iservGoCode({}, "geheim", "99") })).error, /Code stimmt nicht/);
  assert.equal((await two.run({ extra: iservGoCode({}, "geheim", "1 2") })).error, undefined);
  // Weder Passwort noch Cookies verlassen den Server der Schule
  const seen = [], evil = r => { seen.push(new URL(r.url).hostname); r.response = { statusCode: 302, redirect: "https://boese.example/iserv/" }; return ""; };
  assert.match((await device({ now: THURSDAY, server: evil }).run({ extra: iservGoCode() })).error, /fremden Anmeldung.*boese/);
  assert.deepEqual([...new Set(seen)], ["schule.example"]);
  assert.match((await d.run({ extra: iservGoCode({ server: "127.0.0.1" }) })).error, /Unbekannter Server/);
  // Beim Einrichten geht nie das gespeicherte Passwort eines anderen Portals an IServ
  const other = iservServer({ app: { plan }, expire: () => true }), y = device({ now: THURSDAY, server: other, keys: { "gong-user": "alt", "gong-pass": "anderesportal" }, files: { "docs/gong-settings.json": JSON.stringify({ ready: true, school: CLASS_SCHOOL }) } });
  assert.ok((await y.run({ extra: iservGoCode() })).error);
  assert.ok(!JSON.stringify(other.log).includes("anderesportal"));
});

// Ein iPhone, das sich Cookies selbst merkt und sie statt der eigenen mitschickt
function cookiePhone(server) {
  const kept = {};
  return r => {
    if (Object.keys(kept).length) r.headers = { ...r.headers, Cookie: Object.entries(kept).map(([k, v]) => `${k}=${v}`).join("; ") };
    const out = server(r);
    for (const c of (r.response && r.response.cookies) || []) if (c.value && c.value !== "deleted") kept[c.name] = c.value; else delete kept[c.name];
    return out;
  };
}
test("IServ: Schule und Anmeldung gehen auch, wenn das iPhone die alte Sitzung noch kennt", async () => {
  const o = { app: { plan: [[3, 1, "D", "Neu", "R1", 1]] }, remember: true }, server = iservServer(o), d = device({ now: THURSDAY, beta: true, server: cookiePhone(server) }), logins = () => server.log.filter(x => x.body._password).length;
  assert.equal((await d.run({ extra: iservGoCode() })).error, undefined);
  assert.equal((await d.run({ extra: `return await ACTIONS.url({ q: "schule.example" });` })).server, "schule.example");
  assert.equal((await d.run({ extra: iservGoCode() })).error, undefined);
  // Ohne den Umweg über die Suche, und nie mit der Sitzung vom Konto davor
  assert.match((await d.run({ extra: iservGoCode({}, "falsch") })).error, /Benutzername oder Passwort/);
  assert.equal((await d.run({ extra: iservGoCode() })).error, undefined);
  assert.match((await d.run({ extra: iservGoCode({}, "falsch") })).error, /Benutzername oder Passwort/);
  assert.equal(logins(), 5);
});

test("IServ: zwei Fächer im wöchentlichen Wechsel", async () => {
  // THURSDAY ist der 17.12.2026, die Montage danach sind der 21. und 28.
  const days = [20261214, 20261221, 20261228, 20270104], show = `return ${JSON.stringify(days)}.map(d => { planCache = {}; return planDay(d).map(p => [p.subj, p.kind, p.teacher].join("|")).join(); });`;
  const setup = async (plan, more = {}) => { const d = device({ now: THURSDAY, beta: true, server: iservServer({ slots: true, alt: { plan, ...more } }) }); assert.equal((await d.run({ extra: iservGoCode({ weg: more.weg || [], wechsel: [] }) })).error, undefined); return d; };
  const both = [[0, 1, "ITG", "Neu", "R1"], [0, 1, "WAT", "Ri", "R2"], [3, 1, "D", "Smi", "R1"]], swap = `await ACTIONS.swap({ d: 20261214, s: 800, e: 845, subj: "ITG", other: "WAT" });`, right = ["ITG|std|Neu", "WAT|std|Ri", "ITG|std|Neu", "WAT|std|Ri"];
  // IServ schickt jede Woche beide
  const d = await setup(both);
  assert.equal((await d.run({ extra: show }))[0], "ITG|std|Neu,WAT|std|Ri");
  await d.run({ extra: swap });
  assert.deepEqual(await d.run({ extra: show }), right);
  // Tauschen und wieder entfernen
  await d.run({ extra: `await ACTIONS.swap({ d: 20261214, s: 800, e: 845, subj: "WAT", other: "ITG" });` });
  assert.deepEqual(await d.run({ extra: show }), [right[1], right[0], right[1], right[0]]);
  await d.run({ extra: `await ACTIONS.swap({ d: 20261214, s: 800, e: 845, subj: "WAT", other: "" });` });
  assert.equal((await d.run({ extra: show }))[1], "ITG|std|Neu,WAT|std|Ri");
  // Beim Einrichten wurde WAT abgewählt
  const x = await setup(both, { weg: ["WAT|Ri"] });
  assert.equal((await x.run({ extra: show }))[1], "ITG|std|Neu");
  await x.run({ extra: swap });
  assert.deepEqual(await x.run({ extra: show }), right);
  // IServ kennt nur ITG
  const only = await setup([both[0], both[2]]);
  await only.run({ extra: swap });
  assert.deepEqual(await only.run({ extra: show }), ["ITG|std|Neu", "WAT|std|", "ITG|std|Neu", "WAT|std|"]);
  // Der reguläre Plan nennt immer ITG, der aktuelle abwechselnd: Das ist keine Vertretung
  const odd = mon => (new Date(mon + "T12:00Z") - new Date("2026-12-14T12:00Z")) / 6048e5 % 2;
  const y = await setup([both[0], both[2]], { current: (mon, l) => odd(mon) ? [{ ...l[0], subject: "WAT", teacher: "Ri" }, l[1]] : l });
  assert.equal((await y.run({ extra: show }))[1], "WAT|subst|Ri");
  await y.run({ extra: swap });
  assert.deepEqual(await y.run({ extra: show }), right);
  // Das andere Kind im selben Konto und andere Portale betrifft das nicht
  assert.deepEqual(await y.run({ extra: `S.school.type = "sm"; return swapsAt(20261214, 800, 845);` }), []);
});

test("IServ: beim Einrichten nach dem Wechsel fragen, zwei Lehrkräfte zusammen sind eine Stunde", async () => {
  // Wie in echt: beide Fächer als Doppelstunde jede Woche im Plan, danach ein Fach mit zwei Lehrkräften im selben Raum
  const plan = [[0, 1, "XA", "Aa", "R1", 1], [0, 1, "XB", "Bb", "R2", 2], [0, 2, "XA", "Aa", "R1", 1], [0, 2, "XB", "Bb", "R2", 2], [0, 3, "XC", "Cc", "R3", 3], [0, 3, "XC", "Dd", "R3", 4]];
  const d = device({ now: "2026-12-25T12:30", beta: true, server: iservServer({ app: { plan } }) });
  const one = await d.run({ extra: iservGoCode() });
  assert.deepEqual([one.choose, one.list.map(x => x.name)], ["weg", ["XA", "XB"]]);
  assert.equal((await d.run({ extra: iservGoCode({ weg: ["XB|Bb"] }) })).error, undefined, "nur ein Kurs: keine weitere Frage");
  const two = await d.run({ extra: iservGoCode({ weg: [] }) });
  // Der 28.12. und 4.1. liegen in den Ferien
  assert.deepEqual([two.choose, two.list], ["wechsel", [{ wd: 1, s: 800, e: 930, d: 20270111, when: "Mo, 11. Jan", subs: ["XA", "XB"] }]]);
  const done = await d.run({ extra: iservGoCode({ weg: [], wechsel: [{ wd: 1, s: 800, e: 930, a: 20270111, subs: ["XB", "XA"] }] }) });
  assert.equal(done.error, undefined);
  const show = "return [20270111, 20270118].map(d => planDay(d).map(p => [p.s, p.e, p.subj, p.kind, p.teacher].join('|')));";
  assert.deepEqual(await d.run({ extra: show }), [["800|930|XB|std|Bb", "950|1035|XC|std|Cc, Dd"], ["800|930|XA|std|Aa", "950|1035|XC|std|Cc, Dd"]]);
});

test("IServ: Adresse finden, für alle angeboten", async () => {
  const d = device({ now: THURSDAY, server: iservServer() });
  const r = await d.run({ extra: `return [...await Promise.all(["https://schule.example/iserv/mail?x=1", "vor.nach@Schule.example", "www.schule.example", "andere.example", "abc.webuntis.com", "nur text"].map(iservFromURL)), await ACTIONS.url({ q: "schule.example" })];` });
  assert.deepEqual(r.slice(0, 6).map(x => x && x.server), ["schule.example", "schule.example", "schule.example", null, null, null]);
  assert.equal(r[6].type, "iserv");
});

// ---------- EduPage ----------
const EDU = { type: "edupage", server: "schule.edupage.org", login: "schule", name: "schule.edupage.org" };
// Eine Stunde: [Datum, Beginn, Ende, Fach, Lehrkraft, Raum, weitere Felder]
const eduItem = ([date, starttime, endtime, subjectid, teacher, room, more = {}]) => ({ date, uniperiod: "1", starttime, endtime, subjectid, teacherids: teacher ? [teacher] : [], classroomids: room ? [room] : [], type: "card", ...more });
function eduServer(o = {}) {
  const log = [], json = (x, pre = "") => pre ? pre + Buffer.from(JSON.stringify(x)).toString("base64") : JSON.stringify(x);
  const dbi = { subjects: { 1: { name: "Mathematik", short: "Ma" }, 2: { name: "Geschichte", short: "Ge" }, 3: { name: "Sport", short: "Sp" } }, teachers: { 11: { short: "Al", lastname: "Alt" }, 12: { short: "Neu", lastname: "Neumann" } }, classrooms: { 21: { short: "A 1.3" } }, events: { 31: { typ: "holiday", name: "Weihnachtsferien" } } };
  let sid = 0, dead = false;
  const open = r => ((r.headers || {}).Cookie || "").includes("PHPSESSID=in" + sid) && sid > 0 && !dead;
  return Object.assign(r => {
    const u = new URL(r.url), body = r.method === "POST" && !/json/.test(r.headers["Content-Type"]) ? Object.fromEntries(new URLSearchParams(r.body)) : r.body ? JSON.parse(r.body) : {}, path = u.pathname, rpc = body.rpcparams ? JSON.parse(body.rpcparams) : null;
    log.push({ host: u.hostname, path, body, rpc, step: u.searchParams.get("akcia"), cookie: (r.headers || {}).Cookie || "" });
    if (path === "/login/") {
      const step = u.searchParams.get("akcia");
      if (!step) { r.response = { statusCode: 200, cookies: [{ name: "PHPSESSID", value: "gast" }] }; return '<input name="csrftoken">'; }
      if (step === "getToken") return json({ token: "t1" }, o.packed ? "eqz:" : "");
      if (o.captcha) return json({ needCaptcha: "1", captchaSrc: "/x" });
      if (rpc.password !== "geheim" || rpc.userToken !== "t1") return json({ err: { error_text: "Falsches Passwort" } });
      return json({ status: "OK", redirectUrl: o.redirect || "https://schule.edupage.org/login/ok" });
    }
    if (path === "/login/ok") { sid++; dead = false; r.response = { statusCode: 302, redirect: "https://schule.edupage.org/user/", cookies: [{ name: "PHPSESSID", value: "in" + sid }] }; return ""; }
    if (path === "/login/twofactor") return "Code";
    if (!open(r)) return "<h1>Login</h1>";
    if (path === "/user/") return `<script>ASC.gsechash="g${sid}";x.userhome({"userid":"${o.uid || "Student-77"}","note":"a } \\" b","dbi":${JSON.stringify(dbi)}},[]);</script>${o.child ? `{"loggedChild":${o.child}}` : ""}`;
    if (path === "/dashboard/eb.php") return o.board === false ? "nein" : "<script>gpid=5&gsh=ab12</script>";
    const pick = (a, b) => (o.items || []).map(eduItem).filter(x => x.date >= a && x.date <= b);
    if (path === "/gcall") {
      const dates = {}, to = o.single ? body.date : body.dateto;
      for (let t = new Date(body.date + "T12:00Z"); t.toISOString().slice(0, 10) <= to; t = new Date(+t + 864e5)) { const k = t.toISOString().slice(0, 10); dates[k] = { plan: o.first && k !== body.date ? pick(k, k).filter(x => x.type === "event").map(({ date, ...x }) => x) : pick(k, k).map(({ date, ...x }) => x) }; }
      return `<script>f("${body.user}",${JSON.stringify({ x: 1, dates })},[]);</script>`;
    }
    if (path === "/timetable/server/currenttt.js") { const q = body.__args[1]; return o.denied ? json({ r: { error: "Insuficient priviledges" } }) : body.__gsh !== "g" + sid ? json({ reload: true }) : json({ r: { ttitems: pick(q.datefrom, q.dateto) } }); }
    return null;
  }, { log, end: () => { dead = true; } });
}
const eduGoCode = (pass = "geheim", more = {}) => `return await ACTIONS.login(${JSON.stringify({ school: { ...EDU, ...more }, user: "henri", pass, code: "" })});`;
const eduShow = "return Object.values(store.weeks).flatMap(w => w.p).map(l => [l.d, l.s, l.e, l.kind, l.subj, l.teacher, l.room, l.text].join('|')).sort();";
const eduPlan = [
  ["2026-12-17", "08:15", "09:00", 1, 11, 21],
  ["2026-12-17", "10:05", "10:50", 1, 12, 21], ["2026-12-17", "10:05", "10:50", 2, 11, 21, { removed: true }],
  ["2026-12-17", "10:50", "11:35", 2, 12, 21], ["2026-12-17", "10:50", "11:35", 2, 11, 21, { removed: true }],
  ["2026-12-17", "11:45", "12:30", 3, 11, 21, { type: "absent" }],
  ["2026-12-17", "12:30", "13:15", 3, 11, 21, { header: [] }],
  ["2026-12-18", "08:15", "09:45", 3, 11, null, { type: "event", name: "Wandertag" }],
  ["2026-12-21", "00:00", "24:00", null, null, null, { type: "event", eventid: 31 }], ["2026-12-21", "08:15", "09:00", 1, 11, 21],
];
const eduWant = ["20261217|1005|1050|subst|Ma|Neu|A 1.3|statt Geschichte", "20261217|1050|1135|subst|Ge|Neu|A 1.3|Vertretung", "20261217|1145|1230|cancel|Sp|Al|A 1.3|", "20261217|815|900|std|Ma|Al|A 1.3|", "20261218|815|945|event||||Wandertag"];

test("EduPage: anmelden, Vertretung und Ausfall in derselben Stunde, Termine und Ferien, auf beiden Wegen", async () => {
  for (const [name, o] of Object.entries({ eigen: {}, verpackt: { packed: true }, einzeln: { single: true }, woche: { board: false }, eltern: { uid: "Rodic-5", child: -88 } })) {
    const server = eduServer({ items: eduPlan, ...o }), d = device({ now: THURSDAY, server });
    const r = await d.run({ extra: eduGoCode() });
    assert.equal(r.error, undefined, name);
    assert.equal(r.portal, "EduPage");
    assert.deepEqual([...await d.run({ extra: eduShow })], eduWant, name);
    assert.equal(await d.run({ extra: "return JSON.stringify(store.holidays);" }), '[{"a":20261221,"b":20261221,"name":"Weihnachtsferien"}]', name);
    if (name === "eltern") assert.equal(server.log.find(x => x.path.endsWith("currenttt.js")).body.__args[1].id, "-88");
    if (name !== "einzeln") assert.ok(server.log.length < 16, `${name}: ${server.log.length} Anfragen`);
    assert.ok(server.log.every(x => !x.rpc || x.host === "schule.edupage.org"));
    // Die Diagnose nennt Felder und Zahlen, aber nichts aus dem Plan
    await d.run({ extra: "await ACTIONS.diagnose();" });
    const text = d.log.copied.at(-1);
    assert.match(text, /subjectid/);
    assert.doesNotMatch(text, /Mathematik|Geschichte|Neu|Alt|A 1\.3|Wandertag|henri|geheim|-77|-88/);
  }
});

test("EduPage: Nennt der Tagesplan nur den ersten Tag, füllt Gong die Lücken", async () => {
  const day = (mon, n) => new Date(Date.parse(mon + "T12:00Z") + n * 864e5).toISOString().slice(0, 10), items = [];
  for (let w = 0; w < 8; w++) for (let n = 0; n < 5; n++) { const d = day("2026-12-14", w * 7 + n); if (d < "2026-12-23" || d > "2027-01-08") items.push([d, "08:15", "09:00", 1 + n % 3, 11, 21]); }
  items.push(["2027-01-13", "10:00", "11:00", null, null, null, { type: "event", name: "Vortrag" }]);
  const want = items.filter(x => x[3]).map(x => Number(x[0].replace(/-/g, "")));
  const days = "return Object.values(store.weeks).flatMap(w => w.p).filter(p => p.kind === 'std').map(p => p.d).sort();";
  for (const denied of [false, true]) {
    const server = eduServer({ items, first: true, denied }), d = device({ now: THURSDAY, server }), calls = () => server.log.filter(x => /gcall|currenttt/.test(x.path)).length;
    assert.equal((await d.run({ extra: eduGoCode() })).error, undefined);
    await d.run({ extra: "await ACTIONS.finish();" });
    assert.deepEqual([...await d.run({ extra: days })], want, `Wochenansicht ${denied ? "gesperrt" : "offen"}`);
    assert.equal(await d.run({ extra: "return periods(20270113).length;" }), 2, "der Termin bleibt neben der Stunde");
    assert.ok(calls() < (denied ? 60 : 14), `${calls()} Anfragen`);
    // Ein Widget fragt danach nur noch heute und morgen einzeln
    let n = calls();
    assert.equal(await d.run({ extra: "return await refresh(false);" }), "");
    assert.ok(calls() - n <= 6, `Widget: ${calls() - n} Anfragen`);
    assert.deepEqual([...await d.run({ extra: days })], want);
    // Wer von der alten Beta kommt, bekommt leere Wochen gleich neu
    await d.run({ extra: "store.eduStand = 0; for (const k of Object.keys(store.weeks)) if (k > 20261225) store.weeks[k].p = []; saveCache(); await refresh(true);" });
    assert.deepEqual([...await d.run({ extra: days })], want);
  }
});

test("EduPage: nur markierte Stunden fallen aus", async () => {
  // Mathe jede Woche außer am 17.12., dazu Abwesenheiten neben einer Stunde, die stattfindet
  const items = ["2026-12-03", "2026-12-17", "2026-12-31", "2027-01-14"].flatMap(d => [[d, "08:15", "09:00", 1, 11, 21], ...(d === "2026-12-17" ? [] : [[d, "09:00", "09:45", 3, 11, 21]])]);
  items.push(["2026-12-17", "08:15", "09:00", 1, 11, 21, { type: "absent" }], ["2026-12-17", "08:15", "09:00", null, 11, null, { type: "" }], ["2026-12-17", "10:05", "10:50", null, 11, null, { type: "absent" }], ["2026-12-17", "10:50", "11:35", 2, 11, 21, { removed: true }]);
  for (const o of [{}, { board: false }]) {
    const d = device({ now: THURSDAY, server: eduServer({ items, ...o }) });
    await d.run({ extra: eduGoCode() });
    assert.deepEqual([...await d.run({ extra: "return planDay(20261217).map(l => [l.s, l.kind, l.subj].join('|'));" })], ["815|std|Ma", "1050|cancel|Ge"]);
    // Gegenprobe: Ohne die Ausnahme würde Gong hier einen Ausfall vermuten
    assert.ok((await d.run({ extra: "S.school = { type: 'x' }; return planDay(20261217).map(l => l.s + l.kind);" })).includes("900cancel"));
  }
});

test("EduPage: Sitzung weiterverwenden und erneuern", async () => {
  for (const o of [{}, { board: false }]) {
    const server = eduServer({ items: eduPlan, ...o }), d = device({ now: THURSDAY, server }), logins = () => server.log.filter(x => x.step === "login").length;
    await d.run({ extra: eduGoCode() });
    await d.run({ extra: "await ACTIONS.finish();" });
    assert.equal(await d.run({ extra: "return await refresh(true);" }), "");
    assert.equal(logins(), 1, "die Sitzung wird weiterverwendet");
    server.end();
    assert.equal(await d.run({ extra: "return await refresh(true);" }), "");
    assert.equal(logins(), 2, "eine Anmeldung reicht für alle Wochen");
    assert.deepEqual([...await d.run({ extra: eduShow })], eduWant);
  }
});

test("EduPage: falsches Passwort, Captcha, zweiter Faktor, fremde Seite und gesperrter Plan", async () => {
  const go = async (o, pass) => { const server = eduServer({ items: eduPlan, ...o }), d = device({ now: THURSDAY, server }), r = await d.run({ extra: eduGoCode(pass) }); return [r.error, server, d]; };
  assert.match((await go({}, "falsch"))[0], /abgelehnt \(Falsches Passwort\)/);
  assert.match((await go({ captcha: true }))[0], /ob du ein Mensch bist/);
  assert.match((await go({ redirect: "https://schule.edupage.org/login/twofactor?x=1" }))[0], /zweiten Faktor/);
  const [error, server] = await go({ redirect: "https://fremd.example/x" });
  assert.match(error, /fremden Seite weiter \(fremd\.example\)/);
  assert.ok(server.log.every(x => x.host.endsWith(".edupage.org")));
  const [closed, , d] = await go({ board: false, denied: true });
  assert.match(closed, /keinen Stundenplan geschickt.*Insuficient/);
  assert.equal((await d.run({ extra: eduGoCode("geheim", { server: "edupage.org.fremd.example" }) })).error, "Unbekannter Server.");
});

test("EduPage: Adresse finden, für alle angeboten", async () => {
  const d = device({ now: THURSDAY, server: eduServer() });
  const r = await d.run({ extra: `return [...await Promise.all(["https://schule.edupage.org/timetable/", "edupage", "schule.webuntis.com"].map(eduFromURL)), await ACTIONS.url({ q: "Schule.edupage.org" })];` });
  assert.deepEqual(r.slice(0, 3).map(x => x && x.server), ["schule.edupage.org", "login1.edupage.org", null]);
  assert.equal(r[3].type, "edupage");
});

test("Parameter: englische Namen der Designs", async () => {
  const r = await device({ now: THURSDAY }).run({ extra: `return ["week ocean", "day midnight", "now forest", "exam sunset", "Woche Ozean"].map(x => Object.values(chosen("large", x)).join(" "));` });
  assert.deepEqual([...r], ["woche ozean", "tag mitternacht", "jetzt wald", "klausur abendrot", "woche ozean"]);
});

test("Sperrbildschirm: jeder Parameter zeigt seine eigene Ansicht, ohne bleibt die nächste Stunde", async () => {
  const LOCK = ["accessoryInline", "accessoryCircular", "accessoryRectangular"], ALL = ["jetzt", "tag", "woche", "countdown", "ausfall", "klausur"];
  for (const now of [THURSDAY, "2026-12-17T06:30", "2026-12-18T21:00", "2026-12-20T12:00"]) for (const lang of ["de", "en"]) {
    const d = device({ now, lang });
    await d.run({ extra: "await ACTIONS.demo(); await ACTIONS.finish();" });
    for (const widget of LOCK) {
      const texts = async param => (await d.run({ widget, param })).texts.join("|"), all = [];
      for (const v of ALL) all.push(await texts(v));
      assert.equal(new Set(all).size, 6, `${now} ${widget}: ${all}`);
      assert.equal(await texts(""), all[0]);
      assert.equal(await texts("ozean"), all[0]);
      assert.equal(await texts("Exam"), all[5]);
      assert.ok(all.every(x => x && !/undefined|NaN|null/.test(x)), String(all));
      if (widget === "accessoryInline") assert.ok(all.every(x => !x.includes("|") && !x.includes("timer")));
    }
    // Ohne Klausuren und Ausfälle bleibt nichts leer
    await d.run({ extra: "for (const w of Object.values(store.weeks)) for (const p of w.p) p.kind = 'std'; saveCache();" });
    for (const widget of LOCK) for (const param of ALL) assert.ok((await d.run({ widget, param })).texts.every(x => x && !/undefined|NaN/.test(x)));
  }
});

test("Updates: Solange die normale Version älter ist, bekommen alle Tester neue Betas", async () => {
  let main = "1.0.0", beta = "9.5.0";
  const file = v => `// Variables used by Scriptable.\nconst VERSION = "${v}";\nScript.complete();\n`;
  const d = device({ now: THURSDAY, server: r => { const v = r.url.includes("/beta/") ? beta : main; return v && (r.url.endsWith("version.json") ? { version: v, notes: [] } : file(v)); } });
  const go = `S.ready = true; S.demo = false; S.school = { server: "abc.webuntis.com", login: "abc", name: "A" };`;
  const look = () => d.run({ extra: `${go} const a = await ACTIONS.checkUpdate({ force: true }); return [BETA, a.label, a.update && a.update.version + a.update.from, a.update ? await installUpdate() : ""];` });
  const [isBeta, label, found, got] = await look();
  assert.equal(/ Beta$/.test(label), isBeta);
  assert.equal(found, isBeta ? "9.5.0beta" : null);
  assert.equal(got, isBeta ? "9.5.0" : "");
  assert.equal(d.log.requests.some(r => r.url.includes("/beta/")), isBeta, "das normale Gong fragt nie nach der Beta");
  // Hat die normale Version aufgeholt, geht es dorthin zurück
  main = "9.4.0";
  assert.deepEqual([...await look()].slice(2), ["9.4.0main", "9.4.0"]);
  main = "1.0.0"; beta = null;
  assert.equal((await look())[2], null);
});

test("Updates: Eine neue Version meldet sich genau einmal, auch aus dem Widget", async () => {
  const version = "99.0.0", make = async (more = "", up = true) => {
    const o = { up }, d = await demo(THURSDAY, { server: r => r.url.endsWith("version.json") ? (o.up ? { version, notes: ["Neues A", "Neues B"] } : null) : null });
    await d.run({ extra: `S.demo = false; S.ready = true; S.school = { server: "abc.webuntis.com", login: "abc", name: "A" }; Keychain.set(KEY_USER, "a"); Keychain.set(KEY_PASS, "b"); store.ok = Date.now(); store.latestAt = 0; ${more}; saveSettings(); saveCache();` });
    d.log.notes.length = 0;
    return Object.assign(d, { o, told: () => d.log.notes.filter(n => /99\.0\.0/.test(n.title)), asked: () => d.log.requests.filter(r => r.url.endsWith("version.json")).length });
  };
  const d = await make();
  assert.ok((await d.run({ widget: "medium" })).texts.length);
  assert.equal(d.told().length, 1);
  assert.equal(d.told()[0].body, "Neues A\nNeues B");
  assert.match(d.told()[0].url, /tab=update$/);
  await d.run({ widget: "medium" });
  await d.run({ extra: "store.latestAt = 0; store.latestTry = 0; await notifyUpdate();" });
  assert.equal(d.told().length, 1, "nur einmal pro Version");
  assert.match(await d.run({ extra: "return notificationHTML(0, 'update', false);" }), /99\.0\.0[\s\S]*Neues A[\s\S]*Neues B/);
  // Abgeschaltet, Beispieldaten oder in der App schon gesehen
  for (const more of ["S.push.updates = false", "S.updates = false", "S.demo = true"]) { const x = await make(more); await x.run({ widget: "medium" }); assert.equal(x.told().length, 0, more); }
  const seen = await make();
  await seen.run({ extra: "await ACTIONS.checkUpdate({ force: true });" });
  await seen.run({ widget: "medium" });
  assert.equal(seen.told().length, 0);
  // Ohne Netz: Das Widget kommt trotzdem, und es fragt nicht jedes Mal neu
  const off = await make("", false), before = off.asked();
  for (let i = 0; i < 3; i++) assert.ok((await off.run({ widget: "medium" })).texts.length);
  assert.equal(off.asked() - before, 1, "höchstens ein Versuch pro Stunde");
});

test("Falsches Passwort: Gong nennt dieselbe Schule bei einem anderen Portal", async () => {
  const { readFileSync } = await import("node:fs");
  const html = readFileSync(new URL("../src/app.html", import.meta.url), "utf8"), twins = new Function(html.match(/function twins[\s\S]*?slice\(0,2\)\}/)[0] + ";return twins")();
  const u = { name: "Goethe-Gymnasium", address: "Hauptstraße 1, 60311 Frankfurt" };
  const list = [u, { type: "sdui", name: "Goethe Gymnasium Frankfurt", address: "" }, { type: "sdui", name: "Goethe-Gymnasium", address: "Kassel" }, { type: "sm", name: "Schiller-Gymnasium", address: "Frankfurt" }, { type: "lanis", name: "Goethe-Gymnasium", address: "Frankfurt" }, { name: "Goethe-Gymnasium 2", address: "Frankfurt" }];
  assert.deepEqual(twins(u, list), [list[1], list[4]]);
  assert.deepEqual(twins(list[1], list).map(x => x.type), [undefined, "lanis"]);
  assert.deepEqual(twins({ name: "Gymnasium", address: "Bonn" }, [{ type: "sdui", name: "Realschule", address: "Bonn" }]), [], "allgemeine Wörter reichen nicht");
  assert.deepEqual([twins(u, undefined), twins(u, [])], [[], []]);
  const d = device({ now: THURSDAY, server: r => r.url.includes("jsonrpc") ? { error: { code: -8504 } } : null });
  const r = await d.run({ extra: `return await ACTIONS.login({ school: { server: "abc.webuntis.com", login: "abc", name: "A" }, user: "a", pass: "b" });` });
  assert.equal(r.wrong, true);
});

test("Schulsuche: ein hängendes Portal hält die Treffer der anderen nicht auf", async () => {
  const hit = { result: { schools: [{ server: "a.webuntis.com", loginName: "a", displayName: "Gem. Hauptschule Zülpich", address: "Zülpich" }] } };
  const d = device({ now: THURSDAY, server: r => r.url.includes("schoolquery2") ? hit : new Promise(() => {}) }), t = Date.now();
  const r = await d.run({ extra: `return await searchSchools("Zülpich");` });
  assert.deepEqual([r.list.length, r.missing], [1, ["Schulmanager", "Sdui", "Schulportal Hessen"]]);
  assert.ok(Date.now() - t < 5000);
});

test("Schulsuche: Verbindungsfehler wird einmal wiederholt und dann genannt", async () => {
  let n = 0;
  const lost = () => { throw new Error("The network connection was lost."); };
  const once = device({ now: THURSDAY, server: r => r.url.includes("schoolquery2") ? (n++ ? { result: { schools: [{ server: "a.webuntis.com", loginName: "a", displayName: "A", address: "" }] } } : lost()) : lost() });
  assert.equal((await once.run({ extra: `return await searchSchools("Test");` })).list.length, 1);
  const never = await device({ now: THURSDAY, server: lost }).run({ extra: `return await ACTIONS.search({ q: "Test" });` });
  assert.match(never.error, /kein Portal \(The network connection was lost/);
});

test("Schulsuche: Abkürzungen führen zum Ort", async () => {
  const asked = [], server = r => { if (!r.url.includes("schoolquery2")) return null; const q = JSON.parse(r.body).params[0].search; asked.push(q); return { result: { schools: q === "Zülpich" ? [{ server: "a.webuntis.com", loginName: "a", displayName: "Gem. Hauptschule Zülpich", address: "" }] : [] } }; };
  const go = q => device({ now: THURSDAY, server }).run({ extra: `return await searchSchools(${JSON.stringify(q)});` });
  const r = await go("GHS Zülpich");
  assert.deepEqual([r.word, r.list.length], ["Zülpich", 1]);
  asked.length = 0;
  assert.equal((await go("Xyz")).list.length, 0);
  await go("Städtisches Gymnasium");
  assert.deepEqual(asked, ["Xyz", "Städtisches Gymnasium", "Städtisches"], "allgemeine Wörter sucht Gong nicht einzeln");
});

// ---------- DieSchulApp ----------
const APP = { type: "schulapp", server: "www.dieschulapp.de", login: "schulapp", name: "DieSchulApp" };
function appServer(o = {}) {
  const log = [], fail = (r, n) => { r.response = { statusCode: n }; return "<h1>nein</h1>"; };
  let sid = 0;
  return Object.assign(r => {
    const u = new URL(r.url), path = u.pathname.replace("/api/1.0/", ""), q = Object.fromEntries(u.searchParams), cookie = (r.headers || {}).Cookie || "";
    log.push({ host: u.hostname, path, q, method: r.method, body: r.body || "" });
    if (u.hostname !== "www.dieschulapp.de") return null;
    if (path === "admin/login/") {
      const b = JSON.parse(r.body);
      if (r.method !== "PUT" || b.user !== "vor.nach" || b.password !== "geheim") return fail(r, 403);
      o.dead = false;
      r.response = { statusCode: o.two ? 202 : 200, cookies: [{ name: "SESSION", value: "s" + ++sid }] };
      return "";
    }
    if (!sid || cookie !== "SESSION=s" + sid || o.dead) return fail(r, 403);
    if (path === "users/me") return o.me || { id: 5, courses: [{ id: 7 }, { id: 3 }], children: [] };
    if (path === "school-settings/") return [{ timetable_availableForGuardiansAndStudents: true, substitutions_availableForGuardiansAndStudents: true, ...o.rights }];
    if (path === "current-timetable/") return o.locked ? fail(r, 403) : { ...(o.students ? { students: o.students } : { entries: (o.plan(q.date) || []) }), vacations: [{ id: 1, name: "Winterferien", startDate: "2026-12-23", endDate: "2027-01-06" }] };
    return fail(r, 404);
  }, { log });
}
const appGo = (more = {}, pass = "geheim") => `return await ACTIONS.login(${JSON.stringify({ school: { ...APP, ...more }, user: "vor.nach", pass })});`;
const appChange = (type, now, was, more = {}) => { const e = appEntry(now), old = was && appEntry(was); return { ...e, ...(type === "canceled" || type === "school-event" ? { courseSubject: { id: 1, teachers: [], subject: null }, room: null } : {}), substitutionType: type, ...(old ? { originalTimeTableEntry: old } : {}), ...more }; };

test("DieSchulApp: anmelden, Ausfall, Vertretung, Raumwechsel, Zusatzstunde und Ferien", async () => {
  const bw = [3, 1, "BW", "Neu", "R1", 1], ma = [3, 2, "M", "Ri", "R1", 2], en = [3, 3, "E", "Smi", "R1", 3], de = [4, 1, "D", "Hof", "R2", 4], ge = [4, 2, "Ge", "Ke", "R2", 5];
  const plan = date => date !== "2026-12-14" ? [bw, ma, en, de, ge].map(appEntry) : [
    appChange("canceled", bw, bw, { message: "Lehrkraft krank" }), appChange("substituted", [3, 2, "M", "Mü", "R4", 2], ma, { changedParts: { teachers: true, room: true } }), appChange("substituted", [3, 3, "Sp", "Smi", "R1", 3], en, { changedParts: { subject: true } }),
    appChange("substituted", [4, 1, "D", "Hof", "R9", 4], de, { changedParts: { room: true } }), appChange("school-event", ge, ge, { displayText: "Wandertag" }), appChange("created", [4, 3, "KL", "Ri", "R2", 9])];
  const server = appServer({ plan }), d = device({ now: THURSDAY, server }), r = await d.run({ extra: appGo() });
  assert.equal(r.error, undefined);
  assert.equal(r.portal, "DieSchulApp");
  assert.ok(server.log.every(x => x.host === "www.dieschulapp.de"));
  assert.equal(server.log.filter(x => x.path === "admin/login/").length, 1);
  assert.deepEqual(server.log.find(x => x.path === "current-timetable/").q, { date: "2026-12-14", week: "true", substitutions: "true", filterBy: "courseSubject.course:in(3|7)" });
  const [thu, fri, next, hols] = await d.run({ extra: `${dayRows} return [show(20261217), show(20261218), show(20261224), store.holidays];` });
  assert.deepEqual(thu, ["800|cancel|BW|Neu|R1|Lehrkraft krank", "845|subst|M|Mü|R4|", "950|subst|Sp|Smi|R1|statt E"]);
  assert.deepEqual(fri, ["800|room|D|Hof|R9|", "845|cancel|Ge|Ke|R2|Wandertag", "950|add|KL|Ri|R2|"]);
  assert.deepEqual([next, hols], [[], [{ a: 20261223, b: 20270106, name: "Winterferien" }]]);
  await d.run({ extra: "await ACTIONS.finish(); await ACTIONS.diagnose();" });
  const text = d.log.copied.at(-1);
  assert.match(text, /substitutionType/);
  assert.match(text, /school-event/);
  assert.ok(!/Neu|Smi|Geheim|R1|lang|geheim|vor\.nach|Wandertag|krank/.test(text), text);
});

test("DieSchulApp: Sitzung erneuern, Eltern, Fehler und fremde Server", async () => {
  const plan = () => [[3, 1, "BW", "Neu", "R1", 1]].map(appEntry), o = { plan }, server = appServer(o), d = device({ now: THURSDAY, server }), logins = () => server.log.filter(x => x.path === "admin/login/").length;
  await d.run({ extra: appGo() });
  await d.run({ extra: "await ACTIONS.finish();" });
  assert.equal(await d.run({ extra: "return await refresh(true);" }), "");
  assert.equal(logins(), 1, "die Sitzung wird weiterverwendet");
  o.dead = true;
  assert.equal(await d.run({ extra: "return await refresh(true);" }), "");
  assert.equal(logins(), 2, "nur eine neue Anmeldung für alle Wochen");
  const go = async (x, more, pass) => (await device({ now: THURSDAY, server: appServer({ plan, ...x }) }).run({ extra: appGo(more, pass) }));
  assert.match((await go({}, {}, "falsch")).error, /Benutzername oder Passwort/);
  assert.match((await go({ two: true })).error, /zweiten Faktor/);
  assert.match((await go({ locked: true })).error, /keinen Stundenplan geschickt \(403\)/);
  assert.match((await go({ rights: { timetable_availableForGuardiansAndStudents: false } })).error, /nicht freigegeben/);
  assert.match((await go({ me: { id: 1 } })).error, /kein Kurs/);
  assert.equal((await go({}, { server: "boese.example" })).error, "Unbekannter Server.");
  // Geschwister im selben Kurs: Nur die Stunden des gewählten Kindes
  const kid = (id, name) => ({ id, forename: name, surname: "Muster", courses: [{ id: 7 }] }), me = { id: 1, courses: [], children: [kid(11, "Mia"), kid(12, "Ole")] };
  const students = [{ student: { id: 11 }, entries: [appEntry([3, 1, "F", "A", "R1", 1])] }, { student: { id: 12 }, entries: [appEntry([3, 1, "L", "B", "R2", 2])] }];
  assert.equal((await go({ me, students })).choose, "child");
  const e = device({ now: THURSDAY, server: appServer({ me, students }) });
  assert.equal((await e.run({ extra: appGo({ child: "12" }) })).error, undefined);
  assert.deepEqual(await e.run({ extra: `${dayRows} return show(20261217);` }), ["800|std|L|B|R2|"]);
});

test("DieSchulApp: über den Namen finden, für alle", async () => {
  const r = await device({ now: THURSDAY, server: () => ({ result: { schools: [] } }) }).run({ extra: `return [(await ACTIONS.search({ q: "DieSchulApp" })).list.length, ...["die schulapp", "https://www.dieschulapp.de/app/login", "Schulappel", "Schule"].map(x => !!appFromText(x))];` });
  assert.deepEqual(r, [1, true, true, false, false]);
});

// Jedes Portal als erste und als weitere Anmeldung, gemischt mit WebUntis und zweimal dasselbe Portal
const PORTALS = {
  WebUntis: () => [{ server: "abc.webuntis.com", login: "abc", name: "Schule A" }, "mama", "eins", twoSchools()],
  "WebUntis mit Schlüssel": () => [{ server: "key.webuntis.com", login: "key", name: "Schule K", auth: "key" }, "max", "GEZDGNBVGY3TQOJQ", r => {
    if (r.url.includes("jsonrpc_intern.do")) { r.response = { cookies: [{ name: "JSESSIONID", value: "S1" }] }; return { result: {} }; }
    if (r.url.endsWith("/api/token/new")) return "T";
    if (r.url.endsWith("/app/data")) return { user: { person: { id: 9 }, roles: [] } };
    return r.url.includes("weekly/data") ? { data: { result: { data: { elements: [{ type: 3, id: 1, name: "BIO" }], elementPeriods: { 9: [{ date: 20261217, startTime: 1100, endTime: 1145, elements: [{ type: 3, id: 1 }], is: {} }] } } } } } : {};
  }],
  Schulmanager: () => [SM, "a@b.de", "geheim", smServer()],
  Sdui: () => [SDUI, "anna", "geheim", sduiServer()],
  "Schulportal Hessen": () => [{ ...LANIS, plan: "all", weg: [] }, "vor.nach", "geheim", lanisServer()],
  IServ: () => [ISERV, "vor.nach", "geheim", iservServer({ app: { plan: [[3, 1, "D", "Neu", "2.02", 1], [3, 2, "Ma", "Ri", "2.02", 2]] } })],
  EduPage: () => [EDU, "henri", "geheim", eduServer({ items: eduPlan })],
  DieSchulApp: () => [APP, "vor.nach", "geheim", appServer({ plan: () => [[3, 1, "BW", "Neu", "R1", 1]].map(appEntry) })],
};
for (const [a, b] of Object.keys(PORTALS).flatMap(p => p === "WebUntis" ? [] : [["WebUntis", p], [p, "WebUntis"], [p, p]])) for (const beta of [true, false]) test(`Zwei Anmeldungen, ${beta ? "Beta" : "normal"}: ${a} und ${b}`, async () => {
  const A = PORTALS[a](), B = a === b ? A : PORTALS[b](), host = x => x[0].server.split(".").slice(-2).join(".");
  const uses = (x, r) => { const h = new URL(r.url).hostname; return x[0].server.endsWith("webuntis.com") ? h === x[0].server : h.endsWith(host(x)); };
  const d = device({ now: THURSDAY, beta, server: r => uses(A, r) ? A[3](r) : uses(B, r) ? B[3](r) : null });
  const enter = (x, more = {}) => `await ACTIONS.login(${JSON.stringify({ school: x[0], user: x[1], pass: x[2], ...more })})`;
  const [one, two] = await d.run({ extra: `const one = ${enter(A)}; await ACTIONS.finish(); return [one, ${enter(B, { account: "neu", name: "Tom", nick: "Lena" })}];` });
  assert.deepEqual([one.error, one.choose, two.error, two.choose], [undefined, undefined, undefined, undefined]);
  assert.deepEqual([one.portal, two.portal], [a, b].map(p => p.replace(" mit Schlüssel", "")));
  assert.deepEqual(two.accounts.map(x => [x.name, x.school.name, x.user]), [["Lena", A[0].name, A[1]], ["Tom", B[0].name, B[1]]]);
  // Später laden beide Widgets und die Automation mit dem jeweils eigenen Login neu, ohne Fehler und ohne Sperre
  const codes = async () => await d.run({ extra: `const c = () => [...new Set(Object.values(store.weeks).flatMap(w => w.p.map(p => p.subj)))].sort().join(); const x = c(); useKid("konto2"); return [x, c()];` }), before = await codes();
  assert.ok(before.every(Boolean), before.join(" / "));
  d.clock.now = "2026-12-17T10:35";
  await d.run({ widget: "medium", param: "tag lena" });
  assert.match((await d.run({ widget: "medium", param: "tag tom" })).texts.join(" "), /^Tom /);
  d.clock.now = "2026-12-17T10:55";
  await d.run({ shortcut: "check" });
  const s = settings(d), ok = f => JSON.parse(d.files[f]).ok;
  assert.deepEqual([s.blocked, s.accounts[0].blocked], [false, false]);
  assert.deepEqual([ok("docs/gong-cache.json"), ok("docs/gong-cache-konto2.json")], Array(2).fill(new Date("2026-12-17T10:55").getTime()));
  assert.deepEqual(await codes(), before);
  assert.deepEqual([d.keys["gong-user"], d.keys["gong-pass"], d.keys["gong-user-konto2"], d.keys["gong-pass-konto2"]], [A[1], A[2], B[1], B[2]]);
});

// ---------- Eigener Plan ----------
// Donnerstag, 17.12.2026 liegt in KW 51. Mathe doppelt, dann Bio, in der B-Woche stattdessen Sport
const OWN = (more = {}) => { const day = (...l) => [0, 1, 2, 3].map(i => l[i] || 0), M = ["Mathe", "112"], none = day();
  return { times: [[800, 845], [845, 930], [945, 1030], [1030, 1115]], ab: true, a: 20261214, free: [], off: [],
    days: [[day(M), none, none, day(M, M, ["Biologie", ""]), day(0, ["Förder Mathe", ""], 0, ["Kunst", ""]), none], [day(["Sport", "Halle"]), none, none, day(M, M, ["Sport", "Halle"]), none, none]], ...more }; };
const saveOwn = (plan = OWN(), more = "") => `await ACTIONS.login({ school: { type: "eigen", eigen: ${JSON.stringify(plan)} }, user: "", pass: ""${more} })`;
const ownDevice = async (plan, now = THURSDAY) => { const d = device({ now }); const state = await d.run({ extra: `await ACTIONS.finish(); return ${saveOwn(plan)};` }); return { d, state }; };

test("Eigener Plan: A- und B-Woche, Widgets und Siri ohne Netz", async () => {
  const { d, state } = await ownDevice();
  assert.equal(state.error, undefined);
  const of = n => state.days.find(x => x.d === n);
  assert.deepEqual(of(20261217).list.map(p => [p.s, p.e, p.name, p.room]), [["08:00", "09:30", "Mathe", "112"], ["09:45", "10:30", "Biologie", ""]]);
  assert.deepEqual(of(20261224).list.map(p => p.name), ["Mathe", "Sport"]);
  assert.match(of(20261217).full, /KW 51, A-Woche$/);
  assert.match(of(20261224).full, /KW 52, B-Woche$/);
  // Selbst eingetippte Fächer heißen, wie man sie nennt
  assert.deepEqual(of(20261218).list.map(p => p.name), ["Förder Mathe", "Kunst"]);
  // Der Wechsel geht über den Jahreswechsel weiter, obwohl KW 53 und KW 1 beide ungerade sind
  const weeks = await d.run({ extra: `return [20261221, 20261228, 20270104, 20270111].map(m => (store.weeks[m].p[0] || {}).subj);` });
  assert.deepEqual(weeks, ["Sport", "Mathe", "Sport", "Mathe"]);
  d.clock.now = "2027-01-04T07:00";
  for (const f of ["small", "medium", "large", "accessoryInline", "accessoryCircular", "accessoryRectangular"]) for (const v of ["jetzt", "tag", "woche", "countdown", "ausfall", "klausur"]) {
    const t = (await d.run({ widget: f, param: v })).texts.join(" ");
    assert.ok(t && !/undefined|NaN|Alles normal|keine Ausfälle/.test(t), `${f} ${v}: ${t}`);
  }
  await d.run({ shortcut: "heute", siri: true });
  assert.match(d.log.output.at(-1), /08:00 bis 08:45: Sport/);
  await d.run({ shortcut: "ausfall", siri: true });
  assert.match(d.log.output.at(-1), /Von selbst erkennt Gong/);
  assert.equal(d.log.requests.filter(r => !r.url.startsWith("https://raw.githubusercontent.com/")).length, 0);
  assert.equal(await d.run({ extra: `return channel();` }), "main", "der eigene Plan hält niemanden in der Beta");
});

test("Eigener Plan: Ausfall für einen Tag markieren und zurücknehmen, ohne Mitteilung an sich selbst", async () => {
  const { d } = await ownDevice();
  d.log.notes.length = 0;
  const kinds = s => s.days.find(x => x.d === 20261217).list.map(p => [p.s, p.e, p.kind]);
  const set = (s, e, off, day = 20261217) => d.run({ extra: `return await ACTIONS.ownDay({ d: ${day}, s: ${s}, e: ${e}, off: ${off} });` });
  assert.deepEqual(kinds(await set(845, 930, true)), [["08:00", "08:45", "std"], ["08:45", "09:30", "cancel"], ["09:45", "10:30", "std"]]);
  assert.deepEqual(kinds(await set(800, 930, true)), [["08:00", "09:30", "cancel"], ["09:45", "10:30", "std"]]);
  const other = (await d.run({ extra: `return appState();` })).days.find(x => x.d === 20261224).list;
  assert.ok(other.every(p => p.kind === "std"), "die Woche danach bleibt");
  assert.deepEqual(kinds(await set(800, 930, false)), [["08:00", "09:30", "std"], ["09:45", "10:30", "std"]]);
  await set(845, 930, true, 20261218);
  assert.deepEqual(d.log.notes.filter(n => !n.at), []);
  assert.match(d.log.notes.filter(n => n.id === "gong-abend").at(-1).body, /Förder Mathe entfällt/);
});

test("Eigener Plan: Ferien und freie Tage", async () => {
  const { d } = await ownDevice();
  const s = await d.run({ extra: `return await ACTIONS.ownFree({ free: [{ a: 20261221, b: 20270103, name: "" }, { a: 20261218, b: 20261218, name: "" }, { a: 20270105, b: 20270104 }, { a: "x", b: 1 }] });` });
  assert.equal(s.school.eigen.free.length, 2);
  assert.deepEqual(s.days.filter(x => x.d === 20261218).map(x => [x.list.length, x.holiday]), [[0, "Freier Tag"]]);
  assert.equal(await d.run({ extra: `buildView(new Date()); return nextSchoolDay(20261218);` }), 20270104);
  // Den Plan bearbeiten lässt sie stehen, weil die Seite den ganzen Plan zurückschickt
  assert.equal((await d.run({ extra: `return ${saveOwn(s.school.eigen)};` })).school.eigen.free.length, 2);
});

test("Eigener Plan: Unsinn wird abgelehnt, vorgeschlagene Fächer werden erkannt", async () => {
  const d = device({ now: THURSDAY });
  const r = await d.run({ extra: `
    const bad = [null, {}, { times: [] }, ${JSON.stringify(OWN({ days: [] }))}, ${JSON.stringify(OWN({ times: [[800, 700]] }))}, ${JSON.stringify(OWN({ times: [[800, 845], [830, 900]] }))}];
    const errors = []; for (const eigen of bad) errors.push(!!(await ACTIONS.login({ school: { type: "eigen", eigen }, user: "", pass: "" })).error);
    const only = ${JSON.stringify(OWN())}; only.days[0] = []; only.ab = false;
    return [errors, cleanOwn(only), S.school, OWN_FIRST.filter(n => subject({ subj: n }).name !== n)];` });
  assert.deepEqual(r, [Array(6).fill(true), null, null, []]);
});

test("Eigener Plan: als zweites Kind, und beim Wechsel zu einem Portal bleibt er als Entwurf", async () => {
  const server = twoSchools(), d = device({ now: THURSDAY, server, beta: true });
  const r = await d.run({ extra: `${FIRST_LOGIN} const a = ${saveOwn(OWN(), `, account: "neu", name: "Tom", nick: "Lena"`)}; await ACTIONS.ownDay({ d: 20261217, s: 800, e: 930, off: true }); return [a, await ACTIONS.kid({ id: "erstes" })];` });
  assert.deepEqual([r[0].own.on, r[1].own.on, r[1].school.name], [true, false, "Schule A"]);
  assert.match((await d.run({ widget: "medium", param: "tag tom" })).texts.join(" "), /^Tom .*Mathe/);
  assert.equal(settings(d).accounts[0].school.eigen.off.length, 2);
  assert.equal(d.keys["gong-user"], "mama");
  // Tom bekommt ein Portal, der getippte Plan ist nicht weg
  await d.run({ extra: `await ACTIONS.login({ school: { server: "xyz.webuntis.com", login: "xyz", name: "Schule B" }, user: "papa", pass: "zwei", account: "konto2" });` });
  assert.deepEqual([settings(d).accounts[0].school.name, settings(d).draft.acc, settings(d).draft.eigen.times.length], ["Schule B", "konto2", 4]);
  assert.ok(server.log.every(([, u]) => u !== "-"), "der Platzhalter geht nie an ein Portal");
  const draft = await d.run({ extra: `await ACTIONS.ownDraft({ acc: "", eigen: ${JSON.stringify(OWN({ days: [] }))} }); return appState().own.draft;` });
  assert.deepEqual([draft.acc, draft.eigen.days[0].length], ["", 6]);
});

// ---------- Noten ----------
// Antworten sind erfunden. WebUntis ist mit echtem Konto bestätigt, Schulmanager noch nicht
const gradeServer = o => r => {
  if (r.url.includes("jsonrpc.do")) { const m = JSON.parse(r.body).method; return m === "authenticate" ? { result: { sessionId: "s1", personId: 9, personType: 5 } } : m === "getCurrentSchoolyear" ? { result: { startDate: 20260901, endDate: 20270731 } } : { result: [] }; }
  if (r.url.includes("weekly/data")) return { data: { result: { data: { elements: [{ type: 3, id: 9, name: "M", longName: "Mathematik" }], elementPeriods: { 9: [{ date: 20261217, startTime: 800, endTime: 845, cellState: "STANDARD", is: {}, elements: [{ type: 3, id: 9 }] }] } } } } };
  if (r.url.includes("/grade/gradeList")) return o.list(r);
  if (r.url.includes("/api/exams?")) return o.exams(r);
  return {};
};
const UNTIS_LOGIN = `ACTIONS.login({ school: { server: "abc.webuntis.com", login: "abc", name: "ABC" }, user: "max", pass: "geheim" })`;

test("Noten: WebUntis zeigt sie je Fach, ohne Doppelte und ohne die von Geschwistern", async () => {
  const o = {
    list: () => ({ data: [{ grade: { date: 20261210, text: "", mark: { name: "2+", markValue: 175 }, examType: { longname: "Klausur" }, exam: { name: "Funktionen" } }, subject: "Mathematik", personId: 9 }, { grade: { date: 20261001, mark: null }, subject: "D" }] }),
    exams: () => ({ data: { exams: [
      { examDate: 20261210, examType: "Klausur", name: "Funktionen", subject: "M", grade: "2+", assignedStudents: [{ id: 9 }] },
      { examDate: 20261120, examType: "Test", name: "", subject: "D", grade: "3", assignedStudents: [{ id: 9 }] },
      { examDate: 20261121, examType: "Test", subject: "D", grade: "5", assignedStudents: [{ id: 10 }] },
      { examDate: 20270121, examType: "Test", subject: "D", grade: "" }] } }),
  };
  const d = device({ now: THURSDAY, server: r => gradeServer(o)(r) });
  const a = await d.run({ extra: `return await ${UNTIS_LOGIN};` });
  assert.equal(a.error, undefined);
  assert.deepEqual(a.info.grades.map(g => [g.name, g.list.map(n => `${n.value} ${n.name}`)]), [["Mathe", ["2+ Funktionen"]], ["Deutsch", ["3 Test"]]]);
  const asked = d.log.requests.map(r => r.url).filter(u => /gradeList|exams\?/.test(u));
  assert.equal(asked.length, 2);
  assert.ok(asked.every(u => u.startsWith("https://abc.webuntis.com/") && u.includes("startDate=20260901")));
  // Fällt eine Abfrage aus, bleiben ihre Noten. Ist die Mitteilung aus, fragen Widgets gar nicht erst
  o.list = r => { r.response = { statusCode: 403 }; return "{}"; };
  const again = await d.run({ extra: `return await ACTIONS.refresh();` });
  assert.equal(again.info.grades.length, 2);
  await d.run({ extra: `await ACTIONS.savePush({ ...S.push, grades: false });` });
  const n = d.log.requests.length;
  d.clock.now = "2026-12-18T07:00";
  await d.run({ widget: "medium" });
  assert.ok(d.log.requests.length > n && !d.log.requests.slice(n).some(r => /gradeList|exams\?/.test(r.url)));
});

test("Noten: neue melden sich einmal, nur mit dem Fach und nie beim ersten Laden", async () => {
  const mark = (date, subject, name) => ({ grade: { date, mark: { name } }, subject }), old = [mark(20261210, "Mathematik", "2+"), mark(20261201, "D", "4")];
  let list = [...old], exams = null, wrong = false;
  const inner = gradeServer({ list: r => list ? { data: list } : ((r.response = { statusCode: 500 }), "{}"), exams: r => exams ? { data: { exams } } : ((r.response = { statusCode: 403 }), "{}") });
  const server = r => wrong && r.url.includes("jsonrpc.do") ? { error: { code: -8504 } } : inner(r);
  const d = device({ now: THURSDAY, server }), notes = () => d.log.notes.filter(n => /Note/.test(n.title)), asked = () => d.log.requests.filter(r => /gradeList/.test(r.url)).length;
  const widget = async (now, family = "medium") => { d.clock.now = now; const n = notes().length; await d.run({ widget: family }); return notes().slice(n).map(x => [x.title, x.body]); };
  await d.run({ extra: `await ${UNTIS_LOGIN}; await ACTIONS.finish();` });
  assert.equal(notes().length, 0, "alte Noten sind nicht neu");
  // Frisch geladen: Das Widget fragt nicht gleich wieder
  list.push(mark(20261217, "Mathematik", "1-"));
  const n = asked();
  assert.deepEqual(await widget("2026-12-17T10:30"), []);
  assert.equal(asked(), n);
  const [[title, body], ...more] = await widget("2026-12-17T11:10");
  assert.equal(title, "Neue Note in Mathe");
  assert.ok(!more.length && !/1-/.test(title + body), "die Note selbst steht nicht dabei");
  const note = notes()[0];
  assert.match(note.url, /tab=grades/);
  assert.equal(note.info.tab, "grades");
  assert.ok(!/1-|2\+/.test(await d.run({ extra: `return notificationHTML(0, "grades", false);` })), "auch beim Gedrückthalten nicht");
  assert.equal((await d.run({ extra: `return appState();` })).info.grades[0].list.length, 2);
  // Ein zweites Widget und die App melden sie nicht noch einmal
  assert.deepEqual(await widget("2026-12-17T11:16", "small"), []);
  await d.run({ extra: `await ACTIONS.refresh();` });
  // Eine leere Antwort oder ein Fehler macht alte Noten nicht neu, eine später freigegebene Abfrage auch nicht
  const all = list;
  list = [];
  assert.deepEqual(await widget("2026-12-17T12:30"), []);
  list = null;
  assert.deepEqual(await widget("2026-12-17T13:40"), []);
  list = all;
  exams = [{ examDate: 20261105, subject: "E", grade: "3" }];
  assert.deepEqual(await widget("2026-12-17T14:50"), []);
  // Mehrere auf einmal sind eine Mitteilung, nachts wartet sie bis zum Ende der Ruhezeit
  list.push(mark(20261218, "D", "2"));
  exams.push({ examDate: 20261216, subject: "E", grade: "1" });
  const night = await widget("2026-12-17T23:10");
  assert.equal(night.length, 1);
  assert.equal(night[0][0], "Neue Noten in 2 Fächern");
  assert.match(night[0][1], /Deutsch/);
  assert.match(night[0][1], /Englisch/);
  assert.ok(notes().at(-1).at, "kommt erst nach der Ruhezeit");
  // Ausgeschaltet: keine Mitteilung, und nach dem Einschalten kommt die alte nicht nach
  await d.run({ extra: `await ACTIONS.savePush({ ...S.push, grades: false });` });
  list.push(mark(20261218, "BIO", "2"));
  assert.deepEqual(await widget("2026-12-18T09:00"), []);
  await d.run({ extra: `await ACTIONS.refresh(); await ACTIONS.savePush({ ...S.push, grades: true });` });
  assert.deepEqual(await widget("2026-12-18T11:00"), []);
  // Stimmt das Passwort nicht mehr, bleibt es bei einem Versuch
  wrong = true;
  const before = d.log.requests.length;
  await widget("2026-12-18T13:00");
  assert.equal(d.log.requests.slice(before).filter(r => r.url.includes("jsonrpc.do")).length, 1);
});

test("Noten: das Update meldet keine alten Noten, und das Kürzel darf sich ändern", async () => {
  const grades = [{ subj: "M", d: 20261210, value: "2", name: "", text: "", src: "liste" }];
  const r = await device({ now: THURSDAY }).run({ extra: `
    const sent = []; push = async t => { sent.push(t); return true; };
    extra = { ...emptyExtra(), at: {}, grades: ${JSON.stringify(grades)} };
    await notifyGrades();
    const load = (...l) => { extra.gradeFrom = ["liste"]; extra.grades = untisGrades(l.map(([subject, date, name]) => ({ subject, grade: { date, mark: { name } } }))); return notifyGrades(); };
    await load(["Mathematik", 20261210, "2"]);
    store.names.M = "Mathematik";
    await load(["Mathematik", 20261210, "2"]);
    await load(["M", 20261210, "2"]);
    const none = sent.length;
    await load(["M", 20261210, "2"], ["M", 20261211, "2"]);
    return [none, sent];` });
  assert.deepEqual(r, [0, ["Neue Note in Mathe"]]);
});

test("Noten: für alle, aber nicht ohne eigenes Konto", async () => {
  const main = device({ now: THURSDAY, beta: false }), beta = device({ now: THURSDAY, beta: true });
  const can = schools => `const out = []; for (const x of ${JSON.stringify(schools)}) { S.demo = false; S.person = { id: 1, type: 5 }; S.school = { server: "abc.webuntis.com", ...x }; out.push(canGrades()); } return out;`;
  assert.deepEqual(await main.run({ extra: can([{}, { auth: "key" }, SM, { auth: "guest" }, { nopass: true }, { type: "sdui" }]) }), [true, true, true, false, false, false]);
  // Wer in 1.15.1 Noten angesehen hat, bleibt deswegen nicht in der Beta
  assert.equal(await beta.run({ extra: `S.ready = true; S.demo = false; S.school = { server: "abc.webuntis.com", login: "abc", noten: true }; return channel();` }), "main");
});

test("Noten: Schulmanager mit Einzelnoten, Zeugnisnoten und den Regeln der Schule", async () => {
  const info = {
    courses: [{ id: 50, subjectId: 1, name: "5a M" }, { id: 51, subjectId: 2 }], typePresets: [{ gradeType: { id: 3, name: "Schulaufgabe" } }],
    indiviualGrades: [{ courseId: 51, studentId: 1, date: "2026-12-01", value: "0~2-", gradeTypeId: 3 }, { courseId: 51, studentId: 2, date: "2026-12-01", value: "0~6" }],
    gradingEvents: [{ courseId: 50, date: "2026-12-10", topic: "Brüche", gradeTypeId: 3, grades: [{ studentId: 1, value: "0~1.5" }, { studentId: 2, value: "0~5" }] }],
    finalGrades: [{ subjectId: 1, studentId: 1, gradingPeriodType: "halfYear", value: "0~2" }],
  };
  const load = async rules => {
    const base = smServer(), asked = [];
    const server = r => {
      const j = base(r);
      if (j && j.results) JSON.parse(r.body).requests.forEach((q, i) => {
        asked.push(q);
        const data = { "get-current-term": { id: 4, start: "2026-08-01", end: "2027-07-31" }, "get-settings": rules, poqa: [{ id: 1, abbreviation: "M", name: "Mathematik" }, { id: 2, abbreviation: "D", name: "Deutsch" }], "get-grading-information-for-student": info }[q.endpointName];
        if (data) j.results[i] = { status: 200, data };
      });
      return j;
    };
    const a = await device({ now: THURSDAY, server }).run({ extra: smLoginCode() });
    assert.equal(a.error, undefined);
    return { got: a.info.grades.map(g => [g.name, g.list.map(n => `${n.value} ${n.name}`)]), asked };
  };
  const all = await load({ grades: { gradesAreVisibleForParents: true, finalGradesAreVisibleForParents: true } });
  assert.deepEqual(all.got, [["Mathe", ["1,5 Brüche", "2 Halbjahr"]], ["Deutsch", ["2- Schulaufgabe"]]]);
  assert.deepEqual(all.asked.find(q => /grading-information/.test(q.endpointName)), { moduleName: "grades", endpointName: "get-grading-information-for-student", parameters: { studentId: 1, termId: 4, start: "2026-08-01", end: "2027-07-31", gradingPeriodType: "entireYear" } });
  assert.deepEqual((await load({ grades: { gradesAreVisibleForParents: false, finalGradesAreVisibleForParents: true } })).got, [["Mathe", ["2 Halbjahr"]]]);
  const none = await load({ grades: { gradesAreVisibleForParents: false, finalGradesAreVisibleForParents: false } });
  assert.deepEqual(none.got, []);
  assert.ok(!none.asked.some(q => /grading-information/.test(q.endpointName)), "gesperrte Noten werden gar nicht abgefragt");
});

// ---------- Prüfungen und Kalender ----------
// Die Antworten sind nach dem Code der WebUntis-Webseite erfunden, WebUntis ist mit echtem Konto bestätigt
const dateServer = (o = {}) => {
  const inner = gradeServer({ list: () => ({ data: [] }), exams: o.exams || (() => ({ data: { exams: [] } })) }), asked = [];
  return Object.assign(r => {
    if (r.url.endsWith("/api/token/new")) return "T";
    if (r.url.endsWith("/app/data")) return { user: {}, tenant: { id: 77 } };
    if (r.url.includes("/timetable/calendar?")) { asked.push(r); return o.calendar ? o.calendar(r) : { integrations: [{ name: "Schuljahreskalender", active: true }] }; }
    if (r.url.includes("/timetable/entries?")) { asked.push(r); return o.entries(r, r.url.match(/start=([\d-]+)/)[1]); }
    if (o.plan && r.url.includes("weekly/data")) return { data: { result: { data: { elements: [{ type: 3, id: 9, name: "M", longName: "Mathematik" }], elementPeriods: { 9: r.url.includes("date=2026-12-14") ? o.plan : [] } } } } };
    return inner(r);
  }, { asked });
};
const EVENT = (title, a, b, more = {}) => ({ type: "PLATFORM_CALENDAR_EVENT", status: "REGULAR", name: "Schuljahreskalender", duration: { start: a, end: b }, position1: { displayName: title }, ...more });

test("Prüfungen: alle nach Datum, Plan und Prüfungsliste ohne Doppelte", async () => {
  const period = (date, s, e) => ({ date, startTime: s, endTime: e, cellState: "EXAM", is: { exam: true }, elements: [{ type: 3, id: 9 }] });
  const exams = [
    { examDate: 20270310, startTime: 800, endTime: 940, examType: "Schularbeit", name: "Vektoren", subject: "M", rooms: ["204"], assignedStudents: [{ id: 9 }] },
    { examDate: 20261218, startTime: 800, endTime: 845, examType: "Test", name: "Brüche", subject: "M" },
    { examDate: 20270112, startTime: 800, endTime: 845, examType: "Test", subject: "D", assignedStudents: [{ id: 10 }] },
    { examDate: 20270111, startTime: 800, endTime: 845, examType: "Test", subject: "D" },
    { examDate: 20261201, startTime: 800, endTime: 845, examType: "Test", subject: "D" }];
  const server = dateServer({ exams: () => ({ data: { exams } }), plan: [period(20261218, 800, 845)], entries: () => ({ days: [] }) }), d = device({ now: THURSDAY, server, beta: true });
  const a = await d.run({ extra: `return await ${UNTIS_LOGIN};` });
  assert.equal(a.error, undefined);
  assert.deepEqual(a.info.exams.map(x => [x.name, x.type, x.text, x.when]), [["Mathe", "Test", "Brüche", "morgen"], ["Deutsch", "Test", "", "25 Tage"], ["Mathe", "Schularbeit", "Vektoren", "83 Tage"]]);
  assert.match(a.info.exams[2].date, /08:00 bis 09:40$/);
  assert.equal(a.info.exams[2].room, "204");
  // Vergangenes verschwindet auch ohne neues Laden
  d.clock.now = "2026-12-18T10:00";
  assert.equal((await d.run({ extra: `return appState();` })).info.exams.length, 2);
});

test("Prüfungen: gesperrte Noten verstecken die Termine nicht", async () => {
  const server = dateServer({ exams: r => { if (r.url.includes("withGrades=true")) { r.response = { statusCode: 403 }; return "{}"; } return { data: { exams: [{ examDate: 20270111, subject: "D", examType: "Test" }] } }; }, entries: () => ({ days: [] }) });
  const a = await device({ now: THURSDAY, server, beta: true }).run({ extra: `return await ${UNTIS_LOGIN};` });
  assert.deepEqual([a.info.exams.map(x => x.name), a.info.grades], [["Deutsch"], []]);
});

test("Kalender: ganztägig, mit Uhrzeit und über mehrere Wochen", async () => {
  const trip = { start: "2026-12-18T00:00", end: "2026-12-23T00:00" };
  const server = dateServer({ entries: (r, mon) => ({ errors: [], days: mon === "2026-12-14" ? [
    { date: "2026-12-17", dayEntries: [EVENT("Heute frei?", "2026-12-17T00:00", "2026-12-17T23:59"), EVENT("Abgesagt", "2026-12-17T00:00", "2026-12-17T23:59", { status: "CANCELLED" }), EVENT("Privat", "2026-12-17T00:00", "2026-12-17T23:59", { type: "PERSONAL_CALENDAR_EVENT" })], gridEntries: [{ type: "EXAM", duration: { start: "2026-12-17T08:00", end: "2026-12-17T08:45" } }] },
    { date: "2026-12-18", dayEntries: [EVENT("Skikurs", "2026-12-18T00:00", "2026-12-19T00:00", { durationTotal: trip })], gridEntries: [EVENT("", "2026-12-18T14:00", "2026-12-18T17:00", { position1: [{ current: { displayName: "Offene Tür" }, removed: null }], position2: [{ current: { displayName: "Aula" } }] })] },
  ] : mon === "2026-12-21" ? [{ date: "2026-12-21", dayEntries: [EVENT("Skikurs", "2026-12-21T00:00", "2026-12-22T00:00", { durationTotal: trip })] }] : [] }) });
  const d = device({ now: THURSDAY, server, beta: true }), a = await d.run({ extra: `return await ${UNTIS_LOGIN};` });
  assert.deepEqual(a.info.calendar.list.map(x => [x.title, x.when, x.place]), [["Heute frei?", "heute", ""], ["Skikurs", "morgen", ""], ["Offene Tür", "morgen", "Aula"]]);
  assert.match(a.info.calendar.list[1].date, /18\..* bis .*22\./);
  assert.match(a.info.calendar.list[2].date, /14:00 bis 17:00/);
  assert.deepEqual(a.days.find(x => x.d === 20261218).cal, ["Skikurs", "14:00 · Offene Tür"]);
  const urls = server.asked.map(r => r.url);
  assert.equal(urls.length, 9);
  assert.ok(server.asked.every(r => r.headers["Tenant-Id"] === "77" && r.headers.Authorization === "Bearer T" && r.url.startsWith("https://abc.webuntis.com/") && (r.method || "GET") === "GET"), "Gong ändert nichts am Kalender");
  assert.ok(urls[1].includes("resourceType=STUDENT&resources=9"));
  // Widgets warten nicht darauf
  d.clock.now = "2026-12-18T07:00";
  await d.run({ widget: "medium" });
  assert.equal(server.asked.length, 9);
});

test("Kalender: keiner da, ausgeblendet oder Fehler, und eine fehlende Woche löscht nichts", async () => {
  const load = async o => (await device({ now: THURSDAY, server: dateServer(o), beta: true }).run({ extra: `return await ${UNTIS_LOGIN};` })).info.calendar;
  let n = 0;
  const none = await load({ calendar: () => ({ integrations: [] }), entries: () => { n++; return { days: [] }; } });
  assert.deepEqual([none.names, none.list, none.error, n], [[], [], "", 0]);
  assert.equal((await load({ calendar: () => ({ integrations: [{ name: "K", active: false }] }), entries: () => ({ days: [] }) })).off, true);
  assert.equal((await load({ entries: () => ({ errorCode: "FORBIDDEN" }) })).error, "FORBIDDEN");
  const o = { entries: (r, mon) => ({ days: mon === "2027-01-04" ? [{ date: "2027-01-08", dayEntries: [EVENT("Konferenz", "2027-01-08T00:00", "2027-01-08T23:59")] }] : [] }) };
  const d = device({ now: THURSDAY, server: r => dateServer(o)(r), beta: true });
  await d.run({ extra: `return await ${UNTIS_LOGIN};` });
  const was = o.entries;
  o.entries = (r, mon) => mon === "2027-01-04" ? { errorCode: "BUSY" } : was(r, mon);
  assert.deepEqual((await d.run({ extra: `return await ACTIONS.refresh();` })).info.calendar.list.map(x => x.title), ["Konferenz"]);
});

test("Prüfungen und Kalender: für alle, und wer sie in der Beta angesehen hat, wechselt zurück", async () => {
  const can = schools => `const out = []; for (const x of ${JSON.stringify(schools)}) { S.demo = false; S.person = { id: 1, type: 5 }; S.school = { server: "abc.webuntis.com", ...x }; out.push([canExams(), canCalendar()]); } return out;`;
  const schools = [{}, { auth: "key" }, { auth: "guest" }, { type: "sdui" }, { type: "iserv" }];
  assert.deepEqual(await device({ now: THURSDAY, beta: true }).run({ extra: can(schools) }), [[true, true], [true, true], [true, false], [true, false], [false, false]]);
  assert.deepEqual(await device({ now: THURSDAY, beta: false }).run({ extra: can(schools) }), [[true, true], [true, true], [true, false], [true, false], [false, false]]);
  const d = device({ now: THURSDAY, beta: true, server: dateServer({ entries: () => ({ days: [] }) }) });
  assert.deepEqual(await d.run({ extra: `await ${UNTIS_LOGIN}; await ACTIONS.finish(); S.school.termine = true; return channel();` }), "main");
});

test("Kalender: Termine stehen im Plan auch am Wochenende und in den Ferien, und in den Widgets", async () => {
  const lesson = date => ({ date, startTime: 800, endTime: 845, cellState: "STANDARD", is: {}, elements: [{ type: 3, id: 9 }] }), days = { "2026-12-19": "Adventmarkt", "2026-12-29": "Bibliothek offen", "2026-12-18": "Skikurs", "2026-12-24": "Weihnachtsferien" };
  const inner = dateServer({ entries: (r, mon) => ({ days: Object.entries(days).filter(([d]) => d >= mon && new Date(d) - new Date(mon) < 7 * 864e5).map(([d, x]) => ({ date: d, dayEntries: [EVENT(x, d + "T00:00", d + "T23:59")] })) }) });
  const server = r => {
    if (r.url.includes("weekly/data")) { const mon = r.url.match(/date=([\d-]+)/)[1], l = { "2026-12-14": [20261217, 20261218], "2027-01-11": [20270112], "2027-01-18": [20270119] }[mon] || []; return { data: { result: { data: { elements: [{ type: 3, id: 9, name: "M", longName: "Mathematik" }], elementPeriods: { 9: l.map(lesson) } } } } }; }
    if (r.url.includes("jsonrpc.do") && JSON.parse(r.body).method === "getHolidays") return { result: [{ startDate: 20261224, endDate: 20270106, longName: "Weihnachtsferien" }] };
    return inner(r);
  };
  const d = device({ now: THURSDAY, server, beta: true }), a = await d.run({ extra: `const r = await ${UNTIS_LOGIN}; await ACTIONS.finish(); return r;` });
  assert.deepEqual(a.days.filter(x => x.cal.length).map(x => [x.d, x.cal]), [[20261218, ["Skikurs"]], [20261219, ["Adventmarkt"]], [20261229, ["Bibliothek offen"]]]);
  assert.deepEqual(a.days.map(x => x.d), [...a.days.map(x => x.d)].sort((x, y) => x - y));
  assert.ok(a.days.some(x => x.d === 20270119), "die zwei Schulwochen danach bleiben");
  d.clock.now = "2026-12-17T20:00";
  for (const [widget, param] of [["medium", "tag"], ["large", "tag"], ["large", "woche"]]) assert.match((await d.run({ widget, param })).texts.join(" "), /Skikurs/, widget + param);
});
