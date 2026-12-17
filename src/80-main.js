// ---------- Start ----------
async function refresh(all) {
  if (!hasLogin() || S.blocked) return "";
  try {
    await update(toInt(new Date()), all);
    await notify(buildView(new Date()));
    saveSettings();
    saveCache();
    return "";
  } catch (e) {
    console.warn(String(e));
    // Nach einem falschen Passwort nicht weiter probieren, sonst sperrt Untis das Konto
    if (e.message === "LOGIN") { S.blocked = true; saveSettings(); }
    return e.message || String(e);
  }
}

// Mehrere Widgets laden oft kurz nacheinander. Nur das erste fragt WebUntis, die anderen nehmen den frischen Plan
const FRESH = 4 * 60e3;
if (config.runsInWidget) {
  const family = config.widgetFamily || "medium";
  if (Date.now() - store.ok > FRESH) await refresh(false);
  Script.setWidget(createWidget(buildView(new Date()), family, chosen(family, args.widgetParameter)));
} else if (args.shortcutParameter || config.runsWithSiri) {
  await refresh(false);   // Kurzbefehle-Automation: nur prüfen und melden
} else {
  await runApp();
}
Script.complete();
