// Gong installieren: in Scriptable einfügen und einmal starten
const url = "https://raw.githubusercontent.com/LeviiiCraft/gong-untis-widget/main/Gong.js";
const code = await new Request(url).loadString();
if (!code.startsWith("// Variables used by Scriptable.") || !code.includes("Script.complete()")) throw new Error("Download unvollständig, bitte noch mal starten.");
const fm = module.filename.includes("/Mobile Documents/") ? FileManager.iCloud() : FileManager.local();
const gong = module.filename.replace(/[^/]+$/, "Gong.js");
fm.writeString(gong, code);
if (gong !== module.filename) fm.remove(module.filename);
Safari.open("scriptable:///run/Gong");
