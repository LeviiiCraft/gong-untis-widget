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
const question = String(args.shortcutParameter || "").trim().toLowerCase();
if (config.runsInWidget) {
  const family = config.widgetFamily || "medium";
  if (Date.now() - store.ok > FRESH) await refresh(false);
  Script.setWidget(createWidget(buildView(new Date()), family, chosen(family, args.widgetParameter)));
} else if (config.runsInNotification) {
  await notificationView();
} else if (question || config.runsWithSiri) {
  // Kurzbefehle: "check" prüft nur und meldet Änderungen, alles andere ist eine Frage an Gong
  if (question === "check" || Date.now() - store.ok > FRESH) await refresh(false);
  if (question !== "check") {
    const text = siriAnswer(question || "naechste", buildView(new Date()));
    Script.setShortcutOutput(text);
    if (config.runsWithSiri) Speech.speak(text);
  }
} else {
  await runApp(args.queryParameters || {});
}
Script.complete();
