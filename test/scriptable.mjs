// Kleine Attrappe der Scriptable-APIs, damit Gong.js in Node läuft
import { readFileSync } from "node:fs";
const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;

// Verhält sich wie Scriptable: Wer während des Einblendens JavaScript auswertet, bekommt eine leere Seite
export class StrictWebView {
  static blank = false; static html = ""; static answers = []; static close = null;
  async loadHTML(html) { StrictWebView.html = html; }
  present() { this.since = Date.now(); return new Promise(r => { StrictWebView.close = r; }); }
  evaluateJavaScript(js, callback) {
    if (this.since && Date.now() - this.since < 900) StrictWebView.blank = true;
    if (!callback) { StrictWebView.answers.push(js); return Promise.resolve("ok"); }
    const m = StrictWebView.messages.shift();
    return m ? Promise.resolve(JSON.stringify(m)) : new Promise(() => {});
  }
}

// So meldet sich Scriptable, wenn Mitteilungen aus sind
const DENIED = "Access to contacts is not granted. Grant access from the system Settings.";
export function device({ now, files = {}, keys = {}, server = null, width = 393, webView = null, icon = () => "", lang = "de", ios = "18.2", muted = false, beta = null } = {}) {
  const log = { notes: [], requests: [], errors: [], opened: [], removed: [], spoken: [], output: [], copied: [], alerts: [] };
  class Plain { constructor(...a) { this.args = a; } }
  class Size { constructor(w, h) { this.width = w; this.height = h; } }
  class Color { constructor(hex, alpha = 1) { if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error("Farbe " + hex); this.hex = hex; this.alpha = alpha; } static dynamic(a, b) { return new Color(b.hex); } }
  class Stack {
    kids = [];
    addStack() { const s = new Stack(); this.kids.push(s); return s; }
    addText(text) { if (typeof text !== "string") throw new Error("addText braucht Text"); const t = { text, centerAlignText() {} }; this.kids.push(t); return t; }
    addDate(date) { if (!(date instanceof Date) || isNaN(date)) throw new Error("addDate braucht ein Datum"); const t = { text: "timer " + date.toISOString(), date, applyTimerStyle() { t.timer = true; }, centerAlignText() {} }; this.kids.push(t); return t; }
    addImage(image) { const i = { image }; this.kids.push(i); return i; }
    addSpacer() {} layoutVertically() {} centerAlignContent() {}
    setPadding(...p) { if (p.length !== 4 || p.some(x => typeof x !== "number")) throw new Error("Padding " + p); }
    get texts() { return this.kids.flatMap(k => k.text !== undefined ? [k.text] : k.texts || []); }
  }
  class ListWidget extends Stack { async presentSmall() {} async presentMedium() {} async presentLarge() {} }
  class DrawContext { setStrokeColor() {} setLineWidth() {} strokeEllipse() {} setFillColor() {} fillEllipse() {} getImage() { return {}; } }
  class SFSymbol { static named(name) { const s = new SFSymbol(); s.image = { name }; return s; } applyFont() {} }
  class Notification {
    setTriggerDate(d) { this.at = d; }
    addAction(title, url) { (this.actions = this.actions || []).push({ title, url }); }
    async schedule() { if (muted) throw new Error(DENIED); log.notes.push({ id: this.identifier, title: this.title, subtitle: this.subtitle, body: this.body, at: this.at, url: this.openURL, actions: this.actions || [], sound: this.sound, info: this.userInfo }); }
    static async removePending(ids) { if (muted) throw new Error(DENIED); log.removed.push(...ids); }
  }
  class Request {
    constructor(url) { this.url = url; }
    async load() { log.requests.push(this); const r = server ? await server(this) : null; if (r === null || r === undefined) throw new Error("offline");
      // Weiterleitung wie in Scriptable: onRedirect entscheidet, null heißt nicht folgen
      const to = this.response && this.response.redirect; if (to && this.onRedirect && this.onRedirect(new Request(to))) throw new Error("folgt der Weiterleitung"); return r; }
    async loadJSON() { const r = await this.load(); return typeof r === "string" ? JSON.parse(r) : r; }
    async loadString() { const r = await this.load(); return typeof r === "string" ? r : JSON.stringify(r); }
  }
  const Data = { fromString: s => ({ toBase64String: () => Buffer.from(s).toString("base64") }), fromBase64String: s => ({ toRawString: () => Buffer.from(s, "base64").toString() }), fromPNG: i => ({ toBase64String: () => icon(i.name) }) };
  const manager = { documentsDirectory: () => "docs", joinPath: (a, b) => a + "/" + b, fileExists: f => f in files, readString: f => files[f], writeString: (f, s) => { files[f] = s; }, remove: f => { delete files[f]; log.removed.push(f); },
    listContents: dir => [...new Set(Object.keys(files).filter(f => f.startsWith(dir)).map(f => f.slice(dir.length).split("/")[0]))], isDirectory: f => Object.keys(files).some(k => k.startsWith(f.replace(/\/*$/, "/"))) };
  class Alert { addAction(t) { this.action = t; } async present() { log.alerts.push(this.title); return 0; } }
  const Keychain = { contains: k => k in keys, get: k => { if (!(k in keys)) throw new Error("Schlüssel fehlt"); return keys[k]; }, set: (k, v) => { keys[k] = v; }, remove: k => { delete keys[k]; } };
  const clock = { now };

  // extra: zusätzlicher Code am Ende, um interne Funktionen zu erreichen
  async function run({ widget = null, param = "", shortcut = null, extra = null, siri = false, siriArgs = null, notification = null, query = {}, file = "Gong.js", filename = "scripts/Gong.js" } = {}) {
    let shown = null;
    class FakeDate extends Date { constructor(...a) { if (a.length) super(...a); else super(FakeDate.now()); } static now() { return clock.now ? new Date(clock.now).getTime() : Date.now(); } }
    const env = {
      Date: FakeDate, FileManager: { local: () => manager, iCloud: () => manager }, module: { filename }, Safari: { open: url => log.opened.push(url) }, Keychain, Data, Color, Size, Point: Plain, Rect: Plain, LinearGradient: Plain, DrawContext, ListWidget, SFSymbol, Notification, Request, Alert,
      Font: new Proxy({}, { get: (_, name) => size => ({ name, size }) }), Device: { screenSize: () => new Size(width, 852), language: () => lang, preferredLanguages: () => [lang + "-DE"], systemVersion: () => ios, isUsingDarkAppearance: () => false }, Speech: { speak: t => log.spoken.push(t) }, Pasteboard: { copyString: t => log.copied.push(t) }, WebView: webView, Timer: { schedule: (ms, repeats, f) => setTimeout(f, ms) },
      console: { log() {}, warn: m => log.errors.push(m), error: m => log.errors.push(m) },
      Script: { name: () => "Gong", setWidget: w => { shown = w; }, setShortcutOutput: v => log.output.push(v), complete() {} },
      config: { runsInWidget: !!widget, widgetFamily: widget, runsWithSiri: siri, runsInNotification: !!notification }, args: { widgetParameter: param, shortcutParameter: shortcut, siriShortcutArguments: siriArgs, notification, queryParameters: query },
    };
    let code = readFileSync(new URL("../" + file, import.meta.url), "utf8");
    // Dieselbe Datei als Beta oder als normale Version
    if (beta !== null) code = code.replace(/^const BETA = \w+;$/m, `const BETA = ${beta};`);
    if (extra) code = code.slice(0, code.indexOf("if (config.runsInWidget) {")) + extra;
    const result = await new AsyncFunction(...Object.keys(env), code)(...Object.values(env));
    return extra ? result : shown;
  }
  return { run, log, files, keys, clock };
}
