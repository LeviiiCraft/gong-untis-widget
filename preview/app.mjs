// Rendert die App-Oberfläche mit Beispieldaten als Seite für den Browser. Die Knöpfe antworten hier nicht.
// node preview/app.mjs [Zeit] [update|-] [de|en]
import { writeFileSync } from "node:fs";
import { device } from "../test/scriptable.mjs";
const d = device({ now: process.argv[2] || "2026-12-17T10:05", lang: process.argv[4] || "de" });
await d.run({ extra: "await ACTIONS.demo(); await ACTIONS.finish();" });
const html = await d.run({ extra: `
  ${process.argv[3] === "update" ? `store.latest = { version: "1.2.0", notes: ["Beispiel: neue Ansicht", "Beispiel: schnellere Widgets"] };` : ""}
  return APP_HTML.replace("/*ICONS*/", () => ":root{" + [...new Set([...ICONS, ...UI_SYMBOLS])].map(n => "--" + iconVar(n) + ":var(--dot)").join(";") + "}").replace("/*START*/null", () => inline(appState()));` });
const dot = encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10'><circle cx='5' cy='5' r='4'/></svg>`);
writeFileSync(new URL("./app-preview.html", import.meta.url), html.replace("<style>", `<style>:root{--dot:url("data:image/svg+xml,${dot}")}`));
