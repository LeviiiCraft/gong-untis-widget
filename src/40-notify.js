// ---------- Mitteilungen ----------
// Tippen öffnet Gong beim passenden Tag. Gedrückt halten zeigt eine Gong-Ansicht mit dem Plan (siehe notificationView).
// Ein eigenes App-Symbol geht nicht: iOS zeigt bei Scriptable-Mitteilungen immer das Scriptable-Symbol.
const openLink = ({ day, tab } = {}) => `scriptable:///run/${encodeURIComponent(Script.name())}?${tab ? `tab=${tab}` : `day=${day || ""}`}${KID ? `&kind=${encodeURIComponent(KID)}` : ""}`;

// Liegt jetzt in der Ruhezeit, kommt die Mitteilung erst zu deren Ende
function quietEnd(now) {
  const { quiet, quietFrom: a, quietTo: b } = S.push;
  if (!quiet || a === b) return null;
  const t = now.getHours() * 100 + now.getMinutes(), inside = a > b ? t >= a || t < b : t >= a && t < b;
  if (!inside) return null;
  const end = toDate(toInt(now), b);
  if (end <= now) end.setDate(end.getDate() + 1);
  return end;
}
// Sind Mitteilungen für Scriptable aus, wirft jeder Aufruf einen Fehler, mal sogar mit dem falschen Text
// "Access to contacts is not granted". Stundenplan und Anmeldung dürfen daran nie scheitern
let pushError = "";
async function safely(run) {
  try { await run(); return true; } catch (e) { pushError = String((e && e.message) || e); console.warn(`Mitteilung: ${pushError}`); return false; }
}
// Geplante Mitteilungen eines anderen Kindes heißen anders, damit sich die Kinder nicht gegenseitig überschreiben
const ownId = id => KID ? `${id}-${KID}` : id;
const unplan = ids => safely(() => Notification.removePending(ids.map(ownId)));
async function push(title, body, { id = null, at = null, day = 0, tab = "", subtitle = "", action = "" } = {}) {
  const n = new Notification(), link = openLink({ day, tab });
  const kid = shownKid();
  n.title = kid && kid.id !== "selbst" && tab !== "update" ? `${kidLabel(kid)}: ${title}` : title;
  n.body = body;
  if (subtitle) n.subtitle = subtitle;
  n.threadIdentifier = tab ? "gong-" + tab : "gong";
  n.sound = S.push.sound === "none" ? null : S.push.sound || "default";
  n.openURL = link;
  if (action) n.addAction(action, link, false);
  if (S.push.rich) {
    n.scriptName = Script.name();
    n.userInfo = { day, tab, ...(KID ? { kind: KID } : {}) };
    n.preferredContentHeight = 380;
  }
  if (id) n.identifier = ownId(id);
  const when = at || quietEnd(new Date());
  if (when) n.setTriggerDate(when);
  return await safely(() => n.schedule());
}
function describe(p) {
  const n = subject(p).name;
  return p.kind === "cancel" ? tr("{n} entfällt", { n })
    : p.kind === "exam" ? tr("Klausur {n}", { n })
    : p.kind === "room" ? tr("{n} in {r}", { n, r: p.room })
    : p.kind === "shift" ? tr("{n} verlegt auf {t}", { n, t: hm(p.s) })
    : p.kind === "add" ? tr("{n} zusätzlich", { n }) + (p.room ? ", " + p.room : "")
    : p.kind === "event" ? n : tr("{n} geändert", { n }) + (p.room ? ", " + p.room : "");
}
const changes = n => n === 1 ? tr("1 Änderung") : tr("{n} Änderungen", { n });
const homeworkFor = d => extra.homework.filter(h => h.due === d && !h.done && !(S.done || []).includes(h.id));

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
    // Am eigenen Plan ändert nur man selbst etwas, das muss Gong nicht melden
    if (first || !S.push.changes || isOwnPlan()) continue;
    const opts = { day: d, action: tr("Plan ansehen") };
    if (!list.length && store.full[d]) await push(dayName(d), tr("Es ist kein Unterricht mehr eingetragen."), opts);
    else if (lines.length) await push(`${dayLabel(d, today)}: ${changes(lines.length)}`, lines.join("\n"), opts);
    for (const key of Object.keys(seen)) {
      const [kd, ks, code, kind] = key.split("|");
      if (Number(kd) !== d || kind !== "cancel" || fresh[key]) continue;
      if (list.some(p => p.kind !== "cancel" && p.subj === code && p.s <= Number(ks) && p.e > Number(ks) && (d !== today || p.e > t)))
        await push(tr("{d}: doch Unterricht", { d: dayLabel(d, today) }), tr("{t} {n} findet statt.", { t: hm(Number(ks)), n: subject({ subj: code }).name }), opts);
    }
  }
  store.seen = fresh;
  store.full = full;
  await notifyExtras(view);
  await schedule(view);
}

// Neue Hausaufgaben, Nachrichten des Tages und Nachrichten im Posteingang
async function notifyExtras(view) {
  await notifyGrades();
  const was = extra.seen, ids = { homework: extra.homework.map(h => h.id), news: extra.news.map(m => m.id), inbox: extra.inbox.filter(m => !m.read).map(m => m.id) };
  extra.seen = ids;
  if (!was) return;
  const isNew = (k, id) => !(was[k] || []).includes(id);
  if (S.push.homework) for (const h of extra.homework.filter(h => !h.done && h.due >= view.today && isNew("homework", h.id)).slice(0, 3))
    await push(tr("Neue Hausaufgabe: {n}", { n: subject({ subj: h.subj }).name }), h.text, { subtitle: tr("bis {d}", { d: dayLabel(h.due, view.today) }), tab: "homework", action: tr("Alle Hausaufgaben") });
  if (S.push.news) for (const m of extra.news.filter(m => isNew("news", m.id)).slice(0, 2))
    await push(m.subject || tr("Nachricht der Schule"), m.text, { subtitle: m.subject ? tr("Nachricht der Schule") : "", tab: "news" });
  if (S.push.inbox) for (const m of extra.inbox.filter(m => !m.read && isNew("inbox", m.id)).slice(0, 3))
    await push(m.from ? tr("Nachricht von {n}", { n: m.from }) : tr("Neue Nachricht"), m.preview || m.subject, { subtitle: m.subject, tab: "inbox" });
}

// Eine neue Version von Gong meldet sich genau einmal. Hat man sie schon in der App gesehen, gar nicht
async function notifyUpdate() {
  useMain();
  if (!S.ready || S.demo || !S.push.updates || S.updates === false) return;
  try { await checkUpdate(false); } catch (e) { return void saveCache(); }
  const u = pendingUpdate();
  if (!u || store.told === u.version) return;
  if (await push(tr("Gong {v} ist da", { v: updateName(u) }), u.notes.join("\n") || tr("Tippe hier, um das Update zu installieren."), { id: "gong-update", tab: "update", action: tr("Ansehen") })) { store.told = u.version; saveCache(); }
}

// Geplante Erinnerungen: Vorabend, Morgenübersicht und Klausuren. Sie werden bei jedem Laden neu gesetzt.
async function schedule(view) {
  const old = ["gong-abend", "gong-morgen", ...(store.planned || [])];
  await unplan(old);
  store.planned = [];
  await planEvening(view);
  await planMorning(view);
  await planExams(view);
}
async function planEvening(view) {
  await unplan(["gong-abend"]);
  const next = nextSchoolDay(addDays(view.today, 1));
  if (!S.push.evening || !next) return;
  const special = planDay(next).filter(p => p.kind !== "std"), real = active(planDay(next)), hw = homeworkFor(next);
  const at = toDate(addDays(next, -1), S.push.hour * 100), lines = special.map(describe);
  if (hw.length) lines.push(tr("Hausaufgaben: {l}", { l: hw.map(h => subject({ subj: h.subj }).name).join(", ") }));
  if (lines.length && at > view.now)
    await push(tr("{d} {a} bis {b}", { d: dayLabel(next, addDays(next, -1)), a: hm(real[0].s), b: hm(Math.max(...real.map(p => p.e))) }), lines.join("\n"), { id: "gong-abend", at, day: next, action: tr("Plan ansehen") });
}
// Morgens eine kurze Übersicht über den Schultag, auch wenn sich nichts geändert hat
async function planMorning(view) {
  if (!S.push.morning) return;
  const t = S.push.morningAt, d = view.t < t && active(planDay(view.today)).length ? view.today : nextSchoolDay(addDays(view.today, 1));
  if (!d) return;
  const real = active(planDay(d)), gone = planDay(d).filter(p => p.kind === "cancel").length, exam = planDay(d).find(p => p.kind === "exam"), hw = homeworkFor(d);
  const body = [
    gone ? tr("{n} entfällt heute", { n: plural(gone, "Stunde", "Stunden") }) : isOwnPlan() ? tr("Nach deinem eigenen Plan.") : tr("Alles nach Plan."),
    exam ? tr("Klausur {n} um {t}", { n: subject(exam).name, t: hm(exam.s) }) : "",
    hw.length ? tr("Hausaufgaben: {l}", { l: hw.map(h => subject({ subj: h.subj }).name).join(", ") }) : "",
  ].filter(Boolean).join("\n");
  await push(tr("Heute {a} bis {b}, zuerst {n}", { a: hm(real[0].s), b: hm(Math.max(...real.map(p => p.e))), n: subject(real[0]).name }), body,
    { id: "gong-morgen", at: toDate(d, t), day: d, action: tr("Plan ansehen") });
}
async function planExams(view) {
  const n = S.push.exams;
  if (!n) return;
  for (const p of upcoming(view.today, view.t, 45, p => p.kind === "exam")) {
    const at = toDate(addDays(p.d, -n), S.push.hour * 100), id = `gong-klausur-${p.d}-${p.s}`;
    if (at <= view.now) continue;
    store.planned.push(id);
    await push(tr("Klausur {n} {w}", { n: subject(p).name, w: inDays(n) }), details(`${dayName(p.d)}, ${hm(p.s)}`, p.room), { id, at, day: p.d, action: tr("Plan ansehen") });
  }
}

// ---------- Ansicht in der Mitteilung ----------
// Beim Gedrückthalten läuft Gong in der Mitteilung und zeigt Logo, Tagesplan oder die passende Liste
const BELL = `<svg viewBox="0 0 24 24" width="22" height="22" fill="#2B1D00" aria-hidden="true"><path d="M12 2.2a1.6 1.6 0 0 0-1.6 1.6v.5A6.2 6.2 0 0 0 5.8 10.4v3.7l-1.7 2.5a1 1 0 0 0 .8 1.6h14.2a1 1 0 0 0 .8-1.6l-1.7-2.5v-3.7a6.2 6.2 0 0 0-4.6-6.1v-.5A1.6 1.6 0 0 0 12 2.2zM9.4 19.4a2.6 2.6 0 0 0 5.2 0z"/></svg>`;
function notificationHTML(day, tab, dark) {
  const today = toInt(new Date()), e = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const row = (left, title, sub, tag = "", color = "") => `<div class="r">${left}<div class="g"><b>${e(title)}</b><small>${e(sub)}</small></div>${tag ? `<span class="tag" style="${color}">${e(tag)}</span>` : ""}</div>`;
  const tile = p => { const c = colorsOf(p); return p.kind === "cancel" ? `<i class="x">×</i>` : `<i style="background:linear-gradient(135deg,${c[0]},${c[1]});color:${c[2] ? "#2B1D00" : "#fff"}">${e(subject(p).short.slice(0, 2))}</i>`; };
  let title, body;
  if (tab === "homework") {
    title = tr("Hausaufgaben");
    body = extra.homework.filter(h => !h.done && h.due >= today).slice(0, 6).map(h => row(tile({ subj: h.subj }), subject({ subj: h.subj }).name, h.text, dayLabel(h.due, today))).join("");
  } else if (tab === "news" || tab === "inbox") {
    title = tab === "news" ? tr("Nachrichten der Schule") : tr("Posteingang");
    body = (tab === "news" ? extra.news : extra.inbox).slice(0, 4).map(m => `<div class="m"><b>${e(m.subject || m.from)}</b><p>${e(m.text || m.preview)}</p></div>`).join("");
  } else if (tab === "grades") {
    // Die Note selbst steht nur in der App
    title = tr("Noten");
    body = `<div class="m"><b>${e(tr("Du hast eine neue Note."))}</b><p>${e(tr("Tippe hier, um in Gong nachzusehen."))}</p></div>`;
  } else if (tab === "update" && pendingUpdate()) {
    const u = pendingUpdate();
    title = tr("Gong {v} ist da", { v: updateName(u) });
    body = u.notes.map(n => `<div class="m"><b>${e(n)}</b></div>`).join("");
  } else {
    const d = day || buildView(new Date()).day || today;
    title = dayLabel(d, today);
    body = planDay(d).map(p => row(`<time>${hm(p.s)}</time>${tile(p)}`, subject(p).name, p.kind === "cancel" ? tr("entfällt") : details(p.room, teacher(p), p.kind === "event" ? "" : p.text), TAGS[p.kind] ? tr(TAGS[p.kind]) : "",
      p.kind === "cancel" ? "background:#FFE3E5;color:#C81E3A" : p.kind === "exam" ? "background:#FFEFC4;color:#805300" : "background:#DDF4E6;color:#0B7F48")).join("");
  }
  return `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>
:root{color-scheme:light dark}body{margin:0;padding:14px 16px;font:500 15px/1.3 ui-rounded,-apple-system,sans-serif;background:${dark ? "#151922" : "#F4F6FA"};color:${dark ? "#fff" : "#14161B"}}
header{display:flex;align-items:center;gap:10px;margin-bottom:12px}.logo{width:34px;height:34px;border-radius:11px;background:${S.look.accent};display:grid;place-items:center}
h1{font-size:19px;margin:0}header small{display:block;color:#8a919e;font-size:12px}
.r{display:flex;align-items:center;gap:10px;padding:7px 0}.g{flex:1;min-width:0}.g b,.g small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.g small{color:#8a919e;font-size:12.5px}
time{width:40px;font-size:13px;font-weight:700;color:#8a919e}i{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;font:800 12px ui-rounded,sans-serif;font-style:normal;flex-shrink:0}i.x{background:#FFE3E5;color:#C81E3A;font-size:20px}
.tag{font-size:11.5px;font-weight:700;padding:3px 8px;border-radius:8px}.m{padding:8px 0}.m p{margin:4px 0 0;color:#8a919e;font-size:13.5px}
</style><header><div class="logo">${BELL}</div><div><h1>${e(title)}</h1><small>Gong</small></div></header>${body || `<p style="color:#8a919e">${e(tr("Nichts eingetragen"))}</p>`}`;
}
async function notificationView() {
  const info = (args.notification && args.notification.userInfo) || {}, web = new WebView();
  if (info.kind) useKid(info.kind);
  if (info.kind && !MULTI && !shownKid()) {
    await web.loadHTML(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>:root{color-scheme:light dark}body{font:500 16px/1.4 ui-rounded,-apple-system,sans-serif;padding:16px}</style>${tr(KIDS_BETA)}`);
    return void await web.present(false);
  }
  await web.loadHTML(notificationHTML(Number(info.day) || 0, info.tab || "", Device.isUsingDarkAppearance ? Device.isUsingDarkAppearance() : false));
  await web.present(false);
}
