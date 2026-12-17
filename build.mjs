// Baut aus src/ die eine Datei, die in Scriptable kommt, und version.json für den Update-Check in der App
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
const root = new URL("./", import.meta.url), dir = new URL("./src/", import.meta.url), read = f => readFileSync(new URL(f, dir), "utf8");
const parts = readdirSync(dir).filter(f => f.endsWith(".js")).sort().map(f => [f, read(f)]);
const html = read("app.html").replace(/\n\s+/g, "\n");
const out = parts.map(([f, code]) => (f.startsWith("70") ? `const APP_HTML = ${JSON.stringify(html).replace(/<\/script/g, "<\\/script")};\n\n` : "") + code).join("\n");

const version = out.match(/^const VERSION = "(\d+\.\d+\.\d+)";$/m)[1];
const pkg = JSON.parse(readFileSync(new URL("package.json", root), "utf8"));
if (pkg.version !== version) throw new Error(`package.json hat ${pkg.version}, src/00-config.js hat ${version}`);
// Neuigkeiten für die App: die Punkte unter der obersten Version im CHANGELOG
const log = readFileSync(new URL("CHANGELOG.md", root), "utf8").split(/^## /m).slice(1);
if (!log.length || !log[0].startsWith(version)) throw new Error(`CHANGELOG.md beginnt nicht mit ${version}`);
const notes = log[0].split("\n").filter(l => l.startsWith("- ")).map(l => l.slice(2).replace(/\*\*|`/g, "").trim());

writeFileSync(new URL("Gong.js", root), out);
writeFileSync(new URL("version.json", root), JSON.stringify({ version, notes }, null, 2) + "\n");
console.log(`Gong.js ${version}, ${Math.round(out.length / 1024)} KB`);
