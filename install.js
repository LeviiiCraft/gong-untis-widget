// Gong installieren: in Scriptable einfügen und einmal starten
const url = "https://raw.githubusercontent.com/LeviiiCraft/gong-untis-widget/main/Gong.js";
const code = await new Request(url + "?" + Date.now()).loadString();
if (!code.startsWith("// Variables used by Scriptable.") || !code.includes("Script.complete()")) throw new Error("Download unvollständig, bitte noch mal starten.");
const fm = module.filename.includes("/Mobile Documents/") ? FileManager.iCloud() : FileManager.local();
const dir = module.filename.replace(/[^/]+$/, "");
// Liegt Gong schon da, auch in einem Ordner, wird es dort ersetzt. Erst löschen, sonst startet Scriptable das alte
const old = [dir, ...fm.listContents(dir).filter(f => !f.startsWith(".")).map(f => dir + f + "/").filter(f => fm.isDirectory(f))].map(f => f + "Gong.js").filter(f => fm.fileExists(f));
for (const f of old.length ? old : [dir + "Gong.js"]) {
  if (f !== module.filename && fm.fileExists(f)) fm.remove(f);
  fm.writeString(f, code);
}
const ok = new Alert();
ok.title = `Gong ${(code.match(/^const VERSION = "(.+)";$/m) || [])[1]} ist installiert`;
ok.addAction("Gong öffnen");
await ok.present();
Safari.open("scriptable:///run/Gong");
