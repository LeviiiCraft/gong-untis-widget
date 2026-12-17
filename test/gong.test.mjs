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
    return n;` });
  assert.equal(n, 8 * 6 * 3);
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
