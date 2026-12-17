// ---------- Mitteilungen ----------
async function push(title, body, id, date) {
  const n = new Notification();
  n.title = title;
  n.body = body;
  n.threadIdentifier = "gong";
  n.scriptName = Script.name();
  if (id) n.identifier = id;
  if (date) n.setTriggerDate(date);
  await n.schedule();
}
function describe(p) {
  const n = subject(p).name;
  return p.kind === "cancel" ? `${n} entfällt`
    : p.kind === "exam" ? `Klausur ${n}`
    : p.kind === "room" ? `${n} in ${p.room}`
    : p.kind === "shift" ? `${n} verlegt auf ${hm(p.s)}`
    : p.kind === "add" ? `${n} zusätzlich${p.room ? ", " + p.room : ""}`
    : p.kind === "event" ? n : `${n} geändert${p.room ? ", " + p.room : ""}`;
}

async function notify(view) {
  const { today, t } = view, first = !store.seen, seen = store.seen || {}, fresh = {}, full = {}, end = addDays(monday(today), 13);
  for (let d = today; d <= end; d = addDays(d, 1)) {
    const list = planDay(d), lines = [];
    if (list.length) full[d] = 1;
    for (const p of list) {
      if (p.kind === "std" || (d === today && p.e <= t)) continue;
      const key = [d, p.s, p.subj, p.kind, p.room, p.text].join("|");
      fresh[key] = 1;
      if (!seen[key]) lines.push(`${hm(p.s)} ${describe(p)}${p.text && p.kind !== "event" ? ` (${p.text})` : ""}`);
    }
    if (first || !S.push.changes) continue;
    if (!list.length && store.full[d]) await push(dayName(d), "Es ist kein Unterricht mehr eingetragen.");
    else if (lines.length) await push(`${dayLabel(d, today)}: ${lines.length === 1 ? "1 Änderung" : `${lines.length} Änderungen`}`, lines.join("\n"));
    for (const key of Object.keys(seen)) {
      const [kd, ks, code, kind] = key.split("|");
      if (Number(kd) !== d || kind !== "cancel" || fresh[key]) continue;
      if (list.some(p => p.kind !== "cancel" && p.subj === code && p.s <= Number(ks) && p.e > Number(ks) && (d !== today || p.e > t)))
        await push(`${dayLabel(d, today)}: doch Unterricht`, `${hm(Number(ks))} ${subject({ subj: code }).name} findet statt.`);
    }
  }
  store.seen = fresh;
  store.full = full;
  await planEvening(view);
}
// Erinnerung am Vorabend, nur wenn am nächsten Schultag etwas anders ist
async function planEvening(view) {
  await Notification.removePending(["gong-abend"]);
  const next = nextSchoolDay(addDays(view.today, 1));
  if (!S.push.evening || !next) return;
  const special = planDay(next).filter(p => p.kind !== "std"), real = active(planDay(next)), at = toDate(addDays(next, -1), S.push.hour * 100);
  if (special.length && at > view.now)
    await push(`Morgen ${hm(real[0].s)} bis ${hm(Math.max(...real.map(p => p.e)))}`, special.map(describe).join(", "), "gong-abend", at);
}
