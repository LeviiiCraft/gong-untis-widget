// ---------- Fächer ----------
function guessSubject(code) {
  const long = store.names[code] || code, key = `${code}|${long}`.toLowerCase();
  // Wer sein Fach selbst eingetippt hat, will genau das lesen. Farbe und Symbol kommen trotzdem aus der Liste
  for (const [test, name, short, color, icon] of RULES) if (test.test(key) || test.test(long.toLowerCase())) return isOwnPlan() && code !== name ? { name: code, short: code.length < 10 ? code : short, color, icon } : { name, short, color, icon };
  let hash = 0;
  for (const c of code) hash = (hash * 31 + c.charCodeAt(0)) % 997;
  return { name: long.length <= 18 ? long : code, short: code.slice(0, 8), color: hash % PALETTE.length, icon: "book.fill" };
}
// Fach einer Stunde: eigene Einstellungen gehen vor
function subject(p) {
  if (!p.subj) {
    const name = p.text || "Termin";
    return { name: clip(name, 22), short: clip(name.split(/[ -]/)[0], 9), color: 8, icon: "star.fill" };
  }
  const guess = guessSubject(p.subj);
  return { ...guess, name: tr(guess.name), short: tr(guess.short), ...(S.subjects[p.subj] || {}) };
}
const teacher = p => (p.teacher || "").split(", ").map(t => S.teachers[t] || t).join(", ");

// ---------- Plan eines Tages ----------
const overlaps = (a, b) => a.s < b.e && b.s < a.e;
// Zwei Fächer, die sich wöchentlich abwechseln, bisher nur bei IServ. Selbst eingestellt, denn nicht jede Schule trägt das richtig ein:
// S.school.wechsel = [{ wd, s, e, a, subs }], subs[0] gilt in der Woche ab Montag a, subs[1] in der danach und so weiter
const swapsAt = (d, s, e) => (isIserv() && !S.demo && S.school.wechsel || []).filter(w => w.wd === weekday(d) && overlaps(w, { s, e }));
const swapSide = (w, d) => Math.abs(dayDiff(w.a, monday(d)) / 7) % 2;
function swapped(d, list) {
  const out = [];
  for (const p of list) {
    const w = swapsAt(d, p.s, p.e).find(w => w.subs.includes(p.subj)), want = w && w.subs[swapSide(w, d)];
    // Hält Gong den Wechsel für eine Vertretung, ist es keine
    if (!w || p.subj === want) { out.push(w && p.kind === "subst" && !p.text && w.subs.includes(p.was) ? { ...p, kind: "std" } : p); continue; }
    if (list.some(q => q.subj === want && overlaps(p, q))) continue;
    // Eine echte Vertretung durch das andere Fach bleibt stehen
    if (p.kind === "subst" && p.was === want) { out.push(p); continue; }
    const same = Object.values(store.weeks).flatMap(x => x.p).find(q => q.subj === want && weekday(q.d) === w.wd && overlaps(p, q)) || {};
    out.push({ ...p, subj: want, teacher: same.teacher || "", room: same.room || "" });
  }
  return out;
}
// Beginnt die Woche der Schule am Sonntag, schickt WebUntis ihn zusammen mit den Tagen danach
const periods = d => {
  const of = mon => ((store.weeks[mon] || {}).p || []).filter(p => p.d === d), own = of(monday(d));
  return swapped(d, own.length || weekday(d) ? own : of(addDays(d, 1)));
};
// Schulen mit Unterricht ab Sonntag erkennt Gong am Plan. Ein einzelner Sonntag, etwa ein Schulfest, reicht nicht
let sundays = null;
function sundayWeek() {
  if (sundays && sundays.of === planCache) return sundays.yes;
  const found = wd => new Set(Object.values(store.weeks).flatMap(w => w.p.filter(p => weekday(p.d) === wd && p.kind !== "event").map(p => p.d))).size, n = found(0);
  sundays = { of: planCache, yes: n >= 2 && n * 2 > found(1) };
  return sundays.yes;
}
// Erster Tag der Schulwoche, in der d liegt
const weekOf = d => !sundayWeek() ? monday(d) : weekday(d) ? addDays(monday(d), -1) : d;
const isWeekend = d => sundayWeek() ? weekday(d) > 4 : weekday(d) % 6 === 0;
const holidayOn = d => store.holidays.find(h => h.a <= d && d <= h.b) || null;

// Viele Schulen löschen ausgefallene Stunden einfach aus dem Plan. Deshalb der Vergleich mit den
// Wochen gleicher Parität (gerade/ungerade KW): Was davor und danach im Plan steht, gilt als regulär.
function regular(d) {
  // Im eigenen Plan fehlt nie etwas von selbst
  if (isOwnPlan()) return [];
  // EduPage und DieSchulApp lassen ausgefallene Stunden markiert im Plan stehen. Fehlt dort eine, war sie nie geplant
  if ((isEdu() || isApp()) && !S.demo) return [];
  const mon = monday(d), offset = dayDiff(mon, d), parity = isoWeek(mon) % 2;
  const side = dir => Object.keys(store.weeks).map(Number)
    .filter(m => (dir < 0 ? m < mon : m > mon) && isoWeek(m) % 2 === parity)
    .sort((x, y) => dir * (x - y))
    .map(m => periods(addDays(m, offset)).filter(p => p.subj && !["event", "add", "shift"].includes(p.kind)))
    .filter(l => l.length).slice(0, 3);
  const past = side(-1), future = side(1);
  const has = (weeks, p) => weeks.some(l => l.some(q => q.s === p.s && q.subj === p.subj));
  const found = new Map();
  for (const l of [...future, ...past]) for (const p of l) {
    const k = p.s + p.subj;
    if (!found.has(k) && (!past.length || has(past, p)) && (!future.length || has(future, p))) found.set(k, p);
  }
  return [...found.values()];
}

let planCache = {};
const planDay = d => planCache[d] || (planCache[d] = makeDay(d));
function makeDay(d) {
  const real = periods(d), live = real.filter(p => p.kind !== "cancel");
  if (!real.length) return [];
  const gone = real.filter(p => p.kind === "cancel" && !live.some(q => overlaps(p, q)));
  const movedAway = p => Object.values(store.weeks).some(w => w.p.some(q => q.fd === d && q.fs === p.s && q.subj === p.subj));
  for (const p of regular(d)) {
    if (real.some(q => overlaps(p, q)) || movedAway(p)) continue;
    gone.push({ ...p, d, kind: "cancel", text: "" });
  }
  const out = [];
  for (const p of [...live, ...gone].sort((a, b) => a.s - b.s || a.e - b.e)) {
    const same = out.find(q => q.kind === p.kind && q.subj === p.subj && q.text === p.text &&
      (p.kind === "event" ? p.s <= q.e : q.room === p.room && q.teacher === p.teacher && mins(p.s) - mins(q.e) >= 0 && mins(p.s) - mins(q.e) <= 10));
    if (same) same.e = Math.max(same.e, p.e);
    else out.push({ ...p });
  }
  return out;
}

const active = l => l.filter(p => p.kind !== "cancel");
function nextSchoolDay(from) {
  for (let i = 0; i < 62; i++) { const d = addDays(from, i); if (active(planDay(d)).length) return d; }
  return 0;
}
function upcoming(today, t, days, test) {
  const out = [];
  for (let i = 0; i < days; i++) {
    const d = addDays(today, i);
    out.push(...planDay(d).filter(p => test(p) && (d !== today || p.e > t)).map(p => ({ ...p, d })));
  }
  return out;
}

function buildView(now) {
  planCache = {};
  const today = toInt(now), t = now.getHours() * 100 + now.getMinutes(), todays = active(planDay(today));
  const day = todays.some(p => p.e > t) ? today : nextSchoolDay(addDays(today, 1));
  const list = day ? planDay(day) : [], open = day === today ? list.filter(p => p.e > t) : list, next = active(open)[0] || null;
  const running = !!next && day === today && next.s <= t;
  return { now, today, t, day, list, open, next, running, exam: upcoming(today, t, 60, p => p.kind === "exam")[0] || null, holiday: store.holidays.find(h => h.b >= today) || null };
}
const isPast = (view, p) => view.day === view.today && p.e <= view.t;
const runs = (view, d, p) => d === view.today && p.s <= view.t && p.e > view.t && p.kind !== "cancel";

// ---------- Zeitraster ----------
// Aus den Stunden aller geladenen Wochen: kurze Pausen bleiben sichtbar, lange werden gekürzt
function timeGrid() {
  const spans = [...new Set(Object.values(store.weeks).flatMap(w => w.p.filter(p => p.kind !== "event").map(p => mins(p.s) * 10000 + mins(p.e))))]
    .map(x => [Math.floor(x / 10000), x % 10000]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (!spans.length) spans.push([480, 570], [590, 680], [695, 785]);
  const blocks = [];
  for (const [a, b] of spans) {
    const last = blocks[blocks.length - 1];
    if (last && a <= last[1]) last[1] = Math.max(last[1], b); else blocks.push([a, b]);
  }
  const raster = [];
  let pos = 0;
  blocks.forEach(([a, b], i) => {
    if (i) pos += Math.min(9, 4 + (a - blocks[i - 1][1]) * 0.25);
    raster.push([a, pos], [b, pos += b - a]);
  });
  const place = m => {
    if (m <= raster[0][0]) return 0;
    const i = raster.findIndex(([x]) => x >= m);
    if (i < 0) return 1;
    const [a, p] = raster[i - 1], [b, q] = raster[i];
    return (p + (m - a) / (b - a || 1) * (q - p)) / pos;
  };
  // Zeilen für die kompakten Wochen: etwa Doppelstunden, höchstens fünf
  const rows = [];
  for (const [a, b] of spans) {
    const r = rows[rows.length - 1];
    if (!r || a - r[1] >= 8 || (a >= r[1] && r[1] - r[0] >= 80)) rows.push([a, b]);
    else if (a >= r[1] || b - r[0] <= 100) r[1] = Math.max(r[1], b);
  }
  while (rows.length > 4) {
    let best = 0;
    for (let i = 1; i < rows.length - 1; i++) if (rows[i + 1][1] - rows[i][0] <= rows[best + 1][1] - rows[best][0]) best = i;
    rows.splice(best, 2, [rows[best][0], rows[best + 1][1]]);
  }
  return { place, marks: blocks.map(b => b[0]), rows };
}
