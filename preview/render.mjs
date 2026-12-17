// Rendert Widgets mit Beispieldaten als HTML-Galerie, zum Anschauen ohne iPhone.
// node preview/render.mjs [Zeit] [light|dark] [Designs] [Filter]
// z. B. node preview/render.mjs 2026-12-17T14:20 dark ozean,wald "jetzt large"
import { writeFileSync } from "node:fs";
import { device } from "../test/scriptable.mjs";

const [now = "2026-12-17T10:05", mode = "light", themes = "auto,ozean", filter = "."] = process.argv.slice(2), dark = mode === "dark";
const d = device({ now });
await d.run({ extra: "await ACTIONS.demo(); await ACTIONS.finish();" });
const items = await d.run({ extra: `
  const view = buildView(new Date()), out = [], test = new RegExp(${JSON.stringify(filter)});
  for (const theme of ${JSON.stringify(themes.split(","))}) for (const f of ["small", "medium", "large"]) for (const v of Object.keys(VIEWS))
    if (test.test(v + " " + f)) out.push({ label: v + " " + f + " " + theme, ...previewHTML(view, f, { view: v, theme }, ${dark}) });
  return out;` });

// SF Symbols gibt es nur auf dem iPhone, hier steht ein Punkt dafür
const dot = encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10'><circle cx='5' cy='5' r='4.2'/></svg>`);
const html = `<!doctype html><meta charset=utf-8><title>Gong Widgets</title><style>
:root{--dot:url("data:image/svg+xml,${dot}")}
body{background:${dark ? "#333" : "#e8e8e4"};font:12px system-ui;display:flex;flex-wrap:wrap;gap:22px;padding:20px;margin:0}
figure{margin:0}figcaption{color:#888;margin-top:4px}
.widget,.widget u{display:flex;min-width:0;text-decoration:none;box-sizing:border-box}.widget{overflow:hidden;border-radius:22px}.widget s{display:block;text-decoration:none;min-width:0;min-height:0}
.widget .t{white-space:nowrap;flex-shrink:0;line-height:1.2;font-family:ui-rounded,"SF Pro Rounded",-apple-system,system-ui,sans-serif}.widget .fix{overflow:hidden}
.sf{display:inline-block;flex-shrink:0;-webkit-mask:var(--dot) center/contain no-repeat !important;mask:var(--dot) center/contain no-repeat !important}
</style>${items.map(i => `<figure>${i.html}<figcaption>${i.label}</figcaption></figure>`).join("")}
<script>
// Wie minimumScaleFactor in Scriptable: zu lange Texte werden kleiner
document.querySelectorAll(".t").forEach(t => {
  const box = t.closest(".fix,.widget"), min = parseFloat(t.style.fontSize) * t.dataset.m;
  const over = () => t.getBoundingClientRect().right > box.getBoundingClientRect().right - parseFloat(getComputedStyle(box).paddingRight) + .5 || box.scrollWidth > box.clientWidth + .5;
  for (let s = parseFloat(t.style.fontSize); s > min && over();) t.style.fontSize = (s = Math.max(min, s * .96)) + "px";
});
</script>`;
writeFileSync(new URL(`./widgets-${mode}.html`, import.meta.url), html);
console.log(`preview/widgets-${mode}.html: ${items.length} Widgets`);
