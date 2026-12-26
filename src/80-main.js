// ---------- Start ----------
async function refresh(all, quick = null) {
  if (!hasLogin() || S.blocked) return "";
  try {
    await update(toInt(new Date()), all, null, quick);
    await notify(buildView(new Date()));
    saveSettings();
    saveCache();
    return "";
  } catch (e) {
    console.warn(String(e));
    // Nach einem falschen Passwort nicht weiter probieren, sonst sperrt das Portal das Konto oder schickt immer neue Codes
    // Fehlt nur bei einem anderen Kind eine Auswahl, läuft Gong für das erste weiter
    if (["LOGIN", "CODE", "CAPTCHA"].includes(e.message) || (e.message === "WAHL" && (!KID || ACC))) { S.blocked = true; saveSettings(); }
    const hint = (e.classes || []).length ? " " + tr("Melde dich unter Mehr → Ändern noch mal an, dann kannst du deine Klasse auswählen.") : "";
    return (e.message || String(e)) + hint;
  }
}

// Mehrere Widgets laden oft kurz nacheinander. Nur das erste fragt WebUntis, die anderen nehmen den frischen Plan
const FRESH = 4 * 60e3, SIRI_FRESH = 60e3, SIRI_WAIT = 6000;
// Fragen kommen aus der Kurzbefehle-App (Parameter) oder aus einem in Scriptable angelegten Siri-Kurzbefehl (Argument "frage")
const siriArgs = args.siriShortcutArguments || {};
let question = String(args.shortcutParameter || siriArgs.frage || siriArgs.question || Object.values(siriArgs)[0] || "").trim().toLowerCase();
if (config.runsInWidget) {
  // Aus 1.12.0 übrig: geplante Mitteilungen und Pläne der anderen Kinder würden sonst veralten
  if (!MULTI) await forgetKids(kidsInUse(S.kids));
  const family = config.widgetFamily || "medium", hit = findKid(args.widgetParameter);
  const other = otherKid(args.widgetParameter);
  if (hit) { useKid(hit.kid.id); NAME = kidLabel(hit.kid); }
  if (Date.now() - store.ok > FRESH) await refresh(false);
  const widget = createWidget(buildView(new Date()), family, { ...chosen(family, args.widgetParameter), other });
  // Antippen öffnet Gong gleich bei diesem Kind
  if (KID) widget.url = openLink();
  if (other) widget.url = BETA_PAGE;
  Script.setWidget(widget);
  // Erst wenn das Widget fertig ist, damit es nie auf Noten oder GitHub wartet
  await gradesLater();
  await notifyUpdate();
} else if (config.runsInNotification) {
  await notificationView();
} else if (question || config.runsWithSiri) {
  // Kurzbefehle: "check" prüft nur und meldet Änderungen, alles andere ist eine Frage an Gong.
  // Siri gibt Scripts nur wenige Sekunden. Dauert es länger, holt iOS Scriptable nach vorn.
  // Deshalb lädt Gong für eine Frage nur das Nötigste und antwortet spätestens nach SIRI_WAIT mit dem letzten Stand.
  const other = otherKid(question), hit = findKid(question) || !other && findKid(question, S.kids);
  if (hit) { useKid(hit.kid.id); question = hit.rest || "naechste"; }
  if (question === "check") {
    await refresh(false);
    for (const k of kidsInUse()) { useKid(k.id); if (KID) await refresh(false); }
    await notifyUpdate();
  }
  else if (!other && Date.now() - store.ok > SIRI_FRESH) {
    const code = questionCode(question || "naechste");
    await Promise.race([refresh(false, { extras: code === "hausaufgaben" ? ["homework"] : [] }), new Promise(r => Timer.schedule(SIRI_WAIT, false, r))]);
  }
  if (question !== "check") {
    const text = other ? tr(KIDS_BETA) : siriAnswer(question || "naechste", buildView(new Date()));
    Script.setShortcutOutput(text);
    // Aus der Kurzbefehle-App liest Siri das Ergebnis selbst vor, sonst würde es doppelt gesprochen
    if (config.runsWithSiri && !args.shortcutParameter) Speech.speak(text);
  }
} else {
  if (!MULTI) await forgetKids(kidsInUse(S.kids));
  await runApp(args.queryParameters || {});
}
Script.complete();
