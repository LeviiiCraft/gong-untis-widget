// ---------- Ansichten ----------
function stand(view) {
  const d = new Date(store.ok), clock = hm(d.getHours() * 100 + d.getMinutes());
  return toInt(d) === view.today ? clock : `${DAYS[d.getDay()]} ${clock}`;
}
function title(w, main, sub, view) {
  const h = stack(w);
  txt(h, main, F.heavy(17), T.text);
  if (sub) {
    h.addSpacer(6);
    txt(h, sub, F.med(12), T.dim);
  }
  h.addSpacer();
  if (view.now.getTime() - store.ok > 3 * 36e5) pill(h, tr("Stand {t}", { t: stand(view) }), T.red, T.redSoft, 10);
  return h;
}
const lost = n => n === 1 ? tr("1 Ausfall") : tr("{n} Ausfälle", { n });

// ----- Jetzt -----
function nowBlock(parent, view, width, room, badge, big = false) {
  const p = view.next, s = subject(p), ink = inkOf(p), gone = view.open.filter(q => q.kind === "cancel").length;
  // Wird es eng, zuerst das Symbol kleiner, dann den Namen des Fachs
  const free = room - 61 - (view.running ? 11 : 0), size = big ? 36 : free - 24 < 27 ? 20 : 23;
  if (!big) badge = Math.max(16, Math.min(badge, Math.floor(free - size * 1.2)));
  const top = stack(parent), t = stack(top, { w: badge, h: badge, radius: badge * 0.32, bg: ink(0.2) });
  t.addSpacer();
  icon(t, s.icon, Math.round(badge * 0.54), ink());
  t.addSpacer();
  top.addSpacer();
  const note = TAGS[p.kind] ? tr(TAGS[p.kind]) : gone ? lost(gone) : "";
  if (note) pill(top, note, ink(), ink(0.2), 11);
  parent.addSpacer();
  const wait = view.day === view.today && !view.running ? mins(p.s) - mins(view.t) : 0;
  txt(parent, view.running ? tr("Jetzt") : wait && wait <= 60 ? tr("Gleich, in {m} Min.", { m: wait }) : dayLabel(view.day, view.today), F.semi(12), ink(0.8));
  txt(parent, s.name, F.heavy(size), ink(), 0.5);
  txt(parent, details(roomOf(p), teacherOf(p)) || p.text || " ", F.med(13), ink(0.9), 0.7);
  parent.addSpacer(size < 23 ? 5 : 8);
  if (view.running) {
    bar(parent, width, (mins(view.t) - mins(p.s)) / (mins(p.e) - mins(p.s)), ink(0.95), ink(0.25));
    parent.addSpacer(5);
  }
  const b = stack(parent);
  txt(b, view.running ? tr("noch {m} Min.", { m: mins(p.e) - mins(view.t) }) : hm(p.s), F.semi(12), ink());
  b.addSpacer();
  txt(b, tr("bis {t}", { t: hm(p.e) }), F.med(12), ink(0.8));
}
// Zeile unter dem großen Jetzt-Block: Stunde, Schluss oder Vorschau auf den nächsten Schultag
function nowRow(parent, ink, width, height, { sym, name, sub, right, dim = false, strong = false }) {
  const r = stack(parent, { w: width, h: height, radius: 12, bg: ink(dim ? 0.08 : strong ? 0.26 : 0.17), pad: [0, 10, 0, 10] });
  icon(r, sym, 14, ink(dim ? 0.6 : 1));
  r.addSpacer(8);
  const m = stack(r, { v: true, center: false });
  txt(m, name, F.semi(13), ink(dim ? 0.65 : 1));
  if (sub) txt(m, sub, F.med(10.5), ink(dim ? 0.65 : 0.8), 0.7);
  r.addSpacer(6);
  r.addSpacer();
  txt(r, right, F.semi(12), ink(dim ? 0.6 : 0.9));
}
function nowRows(view, max) {
  const rows = [], lesson = (q, label) => q.kind === "cancel"
    ? { sym: "xmark", name: subject(q).name, sub: details(label, tr("entfällt")), right: hm(q.s), dim: true }
    : { sym: subject(q).icon, name: subject(q).name, sub: details(label, roomOf(q) || clip(q.text, 18), teacherOf(q)), right: hm(q.s) };
  for (const q of view.open.filter(q => q !== view.next)) rows.push(lesson(q));
  if (rows.length >= max) return rows.slice(0, max);
  const held = active(view.list), last = held.length ? Math.max(...held.map(q => q.e)) : view.next.e;
  const left = view.day === view.today ? mins(last) - mins(view.t) : 0;
  rows.push({ sym: "checkmark.circle.fill", name: tr("Schluss"), sub: left > 0 ? tr("in {d}", { d: duration(left) }) : dayLabel(view.day, view.today), right: hm(last), strong: true });
  const d = nextSchoolDay(addDays(view.day, 1));
  if (d) for (const q of active(planDay(d))) {
    if (rows.length >= max) break;
    rows.push(lesson(q, dayLabel(d, view.today)));
  }
  return rows;
}
function viewNow(w, view, family) {
  const p = view.next, ink = inkOf(p), [W, H] = sizes(family), badge = H < 150 ? 24 : 34;
  if (T.glass) ground(w); else w.backgroundGradient = fill(p);
  w.setPadding(14, 14, 14, 14);
  if (family === "small") return nowBlock(w, view, W - 28, H - 28, badge);
  if (family !== "medium") {
    // Groß: oben die aktuelle Stunde, darunter der Rest des Tages, Schluss und der nächste Schultag
    const rh = 44, top = Math.max(150, Math.min(180, H - 28 - 12 - (3 * rh + 12))), max = Math.max(1, Math.floor((H - 28 - top - 12 + 6) / (rh + 6)));
    nowBlock(stack(w, { v: true, w: W - 28, h: top, center: false }), view, W - 28, top, badge, true);
    w.addSpacer(12);
    nowRows(view, max).forEach((r, i) => { if (i) w.addSpacer(6); nowRow(w, ink, W - 28, rh, r); });
    w.addSpacer();
    return;
  }
  const rest = view.open.filter(q => q !== p), list = rest.slice(0, 3);
  const row = stack(w, { center: false }), lw = Math.round((W - 28) * 0.45);
  nowBlock(stack(row, { v: true, w: lw, h: H - 28, center: false }), view, lw, H - 28, badge);
  row.addSpacer(14);
  const rw = W - 28 - lw - 14, right = stack(row, { v: true, w: rw, h: H - 28, center: false });
  if (!list.length) {
    const d = nextSchoolDay(addDays(view.day, 1));
    right.addSpacer();
    icon(right, "checkmark.circle.fill", 26, ink());
    right.addSpacer(6);
    txt(right, tr("Danach Schluss"), F.bold(15), ink());
    if (d) txt(right, tr("{d} ab {t}", { d: dayLabel(d, view.today), t: hm(active(planDay(d))[0].s) }), F.med(12), ink(0.8));
    right.addSpacer();
    return;
  }
  const rh = Math.min(40, Math.floor((H - 40) / 3));
  list.forEach((q, i) => {
    if (i) right.addSpacer(6);
    const off = q.kind === "cancel", r = stack(right, { w: rw, h: rh, radius: 12, bg: ink(off ? 0.08 : 0.17), pad: [0, 10, 0, 10] });
    icon(r, off ? "xmark" : subject(q).icon, 14, ink(off ? 0.6 : 1));
    r.addSpacer(8);
    const m = stack(r, { v: true, center: false });
    txt(m, subject(q).short, F.semi(13), ink(off ? 0.65 : 1));
    const sub = off ? tr("entfällt") : roomOf(q) || clip(q.text, 14);
    if (sub) txt(m, sub, F.med(10.5), ink(off ? 0.65 : 0.8));
    r.addSpacer();
    txt(r, hm(q.s), F.semi(12), ink(off ? 0.6 : 0.9));
  });
  // iOS macht jeden Abstand mindestens 8 Punkte hoch. Drei Zeilen füllen die Spalte schon, mit ihm würde die erste abgeschnitten
  if (list.length < 3) right.addSpacer();
}

// Termine aus dem Kalender der Schule als Zeile unter dem Plan, im großen Widget
function calendarFoot(w, width, text) {
  const f = stack(w, { w: width, h: 28, radius: 10, bg: T.violetSoft, pad: [0, 10, 0, 10] });
  icon(f, "calendar", 13, T.violet);
  f.addSpacer(7);
  txt(f, clip(text, 60), F.bold(12), T.violet, 0.7);
  f.addSpacer();
}

// ----- Tag -----
function viewDay(w, view, family) {
  const [W, H] = sizes(family), P = 14, real = active(view.list), near = dayDiff(view.today, view.day) < 2;
  // Bei vielen Einzelstunden fallen zuerst die vergangenen weg
  const all = S.look.past ? view.list : view.open, keep = family === "medium" ? 6 : 8, list = all.length > keep ? all.slice(Math.min(all.length - keep, all.filter(p => isPast(view, p)).length)).slice(0, keep) : all;
  ground(w);
  w.setPadding(P, P, P, P);
  if (family === "small") {
    txt(w, near ? dayLabel(view.day, view.today) : dayName(view.day), F.heavy(16), T.text);
    w.addSpacer(7);
    for (const p of view.open.slice(0, Math.floor((H - 2 * P - 26) / 20))) {
      const r = stack(w, { w: W - 2 * P, h: 20 }), off = p.kind === "cancel";
      stack(r, { w: 4, h: 14, radius: 2, ...(off ? { bg: T.red } : { grad: fill(p) }) }).addSpacer();
      r.addSpacer(7);
      txt(r, subject(p).short, F.semi(13), off ? T.dim : T.text);
      r.addSpacer();
      txt(r, off ? tr("entfällt") : hm(p.s), F.med(11.5), off ? T.red : T.dim);
    }
    w.addSpacer();
    return;
  }
  const gone = view.list.filter(p => p.kind === "cancel").length, cal = calendarOn(view.day).join(", "), foot = cal && family !== "medium" ? 36 : 0;
  // Im mittleren Widget stehen die Uhrzeiten schon an den Stunden, dort nimmt ein Termin den Platz oben ein
  const head = title(w, near ? dayLabel(view.day, view.today) : dayName(view.day), cal && !foot ? clip(cal, gone ? 16 : 28) : tr("{a} bis {b}", { a: hm(real[0].s), b: hm(Math.max(...real.map(p => p.e))) }), view);
  if (gone) pill(head, lost(gone), T.red, T.redSoft, 11);
  w.addSpacer(family === "medium" ? 10 : 12);

  if (family === "medium") {
    const g = list.length > 5 ? 5 : 6, n = Math.max(3, list.length), cw = Math.floor((W - 2 * P - (n - 1) * g) / n), ch = H - 2 * P - 32, row = stack(w, { center: false }), slim = ch < 86;
    list.forEach((p, i) => {
      if (i) row.addSpacer(g);
      const off = p.kind === "cancel", past = isPast(view, p), ink = inkOf(p), main = off ? T.dim : past ? T.text : ink(), sub = off || past ? T.dim : ink(0.88);
      const c = stack(row, { v: true, w: cw, h: ch, radius: 13, center: false, pad: slim ? [6, 8, 5, 5] : [9, 8, 8, 5], ...(off ? { bg: T.faint } : past ? { bg: paint(colorsOf(p)[1], T.glass ? 0.16 : 0.4) } : { grad: fill(p) }) });
      if (runs(view, view.day, p)) border(c, 2.5, T.text);
      const top = stack(c);
      icon(top, off ? "xmark" : subject(p).icon, 15, off ? T.red : main);
      top.addSpacer();
      if (!off && TAGS[p.kind]) stack(top, { w: 7, h: 7, radius: 3.5, bg: main }).addSpacer();
      c.addSpacer();
      txt(c, subject(p).short, F.bold(12.5), main, 0.65);
      txt(c, off ? tr("entfällt") : roomOf(p) || " ", F.med(11), off ? T.red : sub, 0.6);
      if (!slim) c.addSpacer(3);
      txt(c, hm(p.s), F.semi(10.5), sub, 0.8);
    });
    w.addSpacer();
    return;
  }
  const g = list.length > 6 ? 5 : 7, rh = Math.min(60, Math.floor((H - 2 * P - 34 - foot - (list.length - 1) * g) / list.length));
  list.forEach((p, i) => {
    if (i) w.addSpacer(g);
    const off = p.kind === "cancel", now = runs(view, view.day, p), past = isPast(view, p), ink = inkOf(p), two = rh >= 36;
    const r = stack(w, { w: W - 2 * P, h: rh, radius: Math.min(15, rh * 0.32), pad: [0, 10, 0, 12], ...(now ? { grad: fill(p) } : { bg: off || past ? T.faint : T.card }) });
    tile(r, p, Math.min(34, rh - 10), now ? ink(0.22) : null);
    r.addSpacer(11);
    const m = stack(r, { v: true, center: false });
    txt(m, subject(p).name, F.bold(two ? 15 : 14), now ? ink() : off || past ? T.dim : T.text);
    if (two) txt(m, off ? tr("{a} bis {b}", { a: hm(p.s), b: hm(p.e) }) : clip(details(roomOf(p), teacherOf(p), p.kind === "event" ? "" : p.text), TAGS[p.kind] ? 21 : 36) || " ", F.med(11.5), now ? ink(0.88) : T.dim, 0.85);
    r.addSpacer(8);
    r.addSpacer();
    if (TAGS[p.kind]) pill(r, tr(TAGS[p.kind]), ...(now ? [ink(), ink(0.22)] : tone(p.kind)), 10.5);
    if (off && two) return;
    r.addSpacer(9);
    const z = stack(r, { v: true, center: false });
    txt(z, hm(p.s), F.bold(13), now ? ink() : past || off ? T.dim : T.text);
    if (two) txt(z, hm(p.e), F.med(11.5), now ? ink(0.85) : T.dim);
  });
  if (foot) { w.addSpacer(8); calendarFoot(w, W - 2 * P, cal); }
  w.addSpacer();
}

// ----- Woche -----
// Samstag kommt dazu, wenn er eingestellt ist oder (automatisch) in dieser Woche Unterricht hat
// Sind nach der letzten Stunde Ferien, bleibt diese Woche bis Freitag stehen. Sonst sähe die erste Woche danach aus wie diese
function weekStart(view) {
  const cur = weekOf(view.today), mon = weekOf(view.day || view.today);
  return dayDiff(cur, mon) > 7 && !isWeekend(view.today) && [0, 1, 2, 3, 4].some(i => active(planDay(addDays(cur, i))).length) ? cur : mon;
}
function weekDays(view) {
  const mon = weekStart(view), sat = addDays(mon, 5), mode = S.look.saturday;
  const has = d => active(planDay(d)).length > 0;
  // Woche ab Sonntag: Freitag und Samstag nur, wenn dort Unterricht ist
  if (sundayWeek()) return [0, 1, 2, 3, 4, 5, 6].filter(i => i < 5 || has(addDays(mon, i))).map(i => addDays(mon, i));
  const show = mode === "on" || (mode === "auto" && has(sat));
  return [0, 1, 2, 3, 4, ...(show ? [5] : [])].map(i => addDays(mon, i));
}
function freeBlock(parent, w, h, radius, d, words) {
  const b = stack(parent, { w, h, radius, bg: T.faint });
  b.addSpacer();
  if (words) txt(b, holidayOn(d) ? tr("Ferien") : tr("frei"), F.med(11), T.dim, 0.7);
  b.addSpacer();
}
function weekGrid(parent, view, width, height) {
  const cols = weekDays(view).length, axis = 30, g = 4, cw = Math.floor((width - axis - (cols - 1) * g) / cols), head = 40, body = height - head, grid = timeGrid(), y = m => Math.round(grid.place(m) * body);
  const row = stack(parent, { center: false }), ax = stack(row, { v: true, w: axis, h: height, center: false });
  ax.addSpacer(head + 2);
  const marks = grid.marks.filter((m, i, l) => !i || y(m) - y(l[i - 1]) >= 12);
  marks.forEach((m, i) => {
    const b = stack(ax, { v: true, w: axis, h: (i < marks.length - 1 ? y(marks[i + 1]) : body - 2) - y(m), center: false });
    txt(b, hm(Math.floor(m / 60) * 100 + m % 60), F.med(9), T.dim);
    b.addSpacer();
  });
  weekDays(view).forEach((d, i) => {
    if (i) row.addSpacer(g);
    const today = d === view.today, list = planDay(d), c = stack(row, { v: true, w: cw, h: height, center: false });
    const hd = stack(c, { w: cw, h: head });
    hd.addSpacer();
    const badge = stack(hd, { v: true, w: 34, h: 35, radius: 11, bg: today ? T.today : null });
    badge.addSpacer();
    centered(badge, Math.min(34, cw), l => txt(l, DAYS[weekday(d)], F.semi(9.5), today ? T.badge : T.dim));
    centered(badge, 34, l => txt(l, d % 100, F.heavy(14), today ? T.badge : T.text));
    badge.addSpacer();
    hd.addSpacer();
    if (!list.length) return freeBlock(c, cw, body, 10, d, true);
    let pos = 0;
    for (const p of list) {
      const y0 = y(mins(p.s)), h = Math.max(9, y(mins(p.e)) - y0 - 3), s = subject(p);
      if (y0 < pos) continue;
      if (y0 > pos) c.addSpacer(y0 - pos);
      pos = y0 + h;
      const off = p.kind === "cancel", past = d < view.today || (today && p.e <= view.t), ink = inkOf(p), tall = h >= 33;
      const b = stack(c, { v: true, w: cw, h, radius: Math.min(9, h * 0.38), center: false, pad: [tall ? 5 : 0, 6, 0, 3], ...(off ? { bg: T.redSoft } : { grad: fill(p) }) });
      if (runs(view, d, p)) border(b, 2, T.text);
      const main = off ? T.red : ink(past ? 0.75 : 1);
      if (!tall) b.addSpacer();
      const l = stack(b);
      if (off && !tall) { icon(l, "xmark", 8, T.red); l.addSpacer(3); }
      txt(l, s.short, F.bold(h < 16 ? 9 : 11), main, 0.6);
      l.addSpacer();
      if (!off && TAGS[p.kind] && !tall) { stack(l, { w: 5, h: 5, radius: 2.5, bg: ink() }).addSpacer(); l.addSpacer(2); }
      if (tall) {
        txt(b, off ? tr("entfällt") : clip(roomOf(p), 10) || " ", F.med(9.5), off ? T.red : ink(past ? 0.7 : 0.9), 0.6);
        if (!off && TAGS[p.kind] && h >= 41) txt(b, p.kind === "room" ? tr("Raum neu") : tr(TAGS[p.kind]), F.bold(9), ink(past ? 0.7 : 0.95), 0.6);
      }
      b.addSpacer();
    }
    if (body > pos) c.addSpacer(body - pos);
  });
}
// Kleine Woche: eine Zeile pro Tag. Jede Stunde steht als Balken an ihrer Uhrzeit, rechts daneben, wann Schluss ist
function weekStrip(parent, view, width, height) {
  const week = weekDays(view), n = week.length, g = n > 5 ? 3 : 4, rh = Math.floor((height - (n - 1) * g) / n), lw = 22, ew = 30, bw = width - lw - ew - 8;
  const all = week.flatMap(d => planDay(d).filter(p => mins(p.e) - mins(p.s) <= 600));
  const from = all.length ? Math.min(...all.map(p => mins(p.s))) : 480, to = all.length ? Math.max(...all.map(p => mins(p.e))) : 960;
  const x = m => Math.round(Math.max(0, Math.min(1, (m - from) / (to - from || 1))) * bw);
  week.forEach((d, i) => {
    if (i) parent.addSpacer(g);
    const today = d === view.today, list = planDay(d), held = active(list), row = stack(parent, { w: width, h: rh });
    const day = stack(row, { w: lw, h: rh, radius: 6, bg: today ? T.today : null });
    day.addSpacer();
    txt(day, DAYS[weekday(d)], F.bold(10.5), today ? T.badge : T.dim, 0.7);
    day.addSpacer();
    row.addSpacer(4);
    const track = stack(row, { w: bw, h: rh, radius: 5, bg: T.faint });
    if (!list.length) {
      track.addSpacer();
      txt(track, holidayOn(d) ? tr("Ferien") : tr("frei"), F.med(9.5), T.dim, 0.7);
      track.addSpacer();
    } else {
      let pos = 0;
      // Parallele Stunden: die erste zählt, Ausfälle treten hinter stattfindende Stunden zurück
      for (const p of [...list].sort((a, b) => a.s - b.s || (a.kind === "cancel") - (b.kind === "cancel"))) {
        const x0 = Math.max(pos, x(mins(p.s))), x1 = x(mins(p.e)), w = x1 - x0 - (x1 < bw ? 1 : 0);
        if (w < 3) continue;
        if (x0 > pos) track.addSpacer(x0 - pos);
        const off = p.kind === "cancel", past = d < view.today || (today && p.e <= view.t);
        const b = stack(track, { w, h: rh, radius: 4, ...(off ? { bg: T.redSoft } : { grad: fill(p) }) });
        if (runs(view, d, p)) border(b, 1.5, T.text);
        else if (p.kind === "exam") border(b, 1.5, T.gold);
        b.addSpacer();
        if (off && w >= 9) icon(b, "xmark", 7, T.red);
        else if (!past && w >= 16) txt(b, subject(p).short.slice(0, w >= 26 ? 3 : 2), F.bold(8.5), inkOf(p)(), 0.7);
        b.addSpacer();
        pos = x0 + w;
      }
      track.addSpacer();
    }
    row.addSpacer(4);
    const end = stack(row, { w: ew, h: rh });
    end.addSpacer();
    txt(end, held.length ? hm(Math.max(...held.map(p => p.e))) : "–", F.semi(9.5), today ? T.text : T.dim, 0.7);
  });
}
// Kompakte Woche als Tabelle, kurze Stunden stehen nebeneinander
function weekTable(parent, view, width, height, words) {
  const cols = weekDays(view).length, g = words ? 4 : 3, cw = Math.floor((width - (cols - 1) * g) / cols), head = words ? 17 : 14, { rows } = timeGrid(), n = rows.length;
  const rh = Math.floor((height - head - (n - 1) * g) / n), row = stack(parent, { center: false });
  weekDays(view).forEach((d, i) => {
    if (i) row.addSpacer(g);
    const today = d === view.today, list = planDay(d), c = stack(row, { v: true, w: cw, h: height, center: false }), hd = stack(c, { w: cw, h: head }), size = words ? 11 : 9.5;
    hd.addSpacer();
    txt(hd, words ? `${DAYS[weekday(d)]} ${d % 100}` : DAYS[weekday(d)], (today ? F.heavy : F.semi)(size), today ? T.text : T.dim);
    hd.addSpacer();
    const whole = list.find(p => mins(p.e) - mins(p.s) > 240), full = n * rh + (n - 1) * g;
    if (!list.length) return freeBlock(c, cw, full, words ? 9 : 5, d, words);
    if (whole) {
      const b = stack(c, { w: cw, h: full, radius: words ? 9 : 5, grad: fill(whole) });
      b.addSpacer();
      if (words) txt(b, subject(whole).short, F.bold(11), inkOf(whole)(), 0.6);
      b.addSpacer();
      return;
    }
    rows.forEach(([from, to], k) => {
      if (k) c.addSpacer(g);
      const part = list.filter(p => (k === 0 || mins(p.s) >= from) && (k === n - 1 || mins(p.s) < rows[k + 1][0])).slice(0, 3), line = stack(c, { w: cw, h: rh });
      if (!part.length) return void line.addSpacer();
      const pw = Math.floor((cw - (part.length - 1) * 2) / part.length);
      part.forEach((p, j) => {
        if (j) line.addSpacer(2);
        const off = p.kind === "cancel", past = d < view.today || (today && p.e <= view.t), alone = part.length < 2, s = subject(p);
        const b = stack(line, { w: pw, h: rh, radius: words ? 7 : 4, ...(off ? { bg: T.redSoft } : { grad: fill(p) }) });
        if (runs(view, d, p)) border(b, words ? 2 : 1.5, T.text);
        b.addSpacer();
        if (words && off) icon(b, "xmark", alone ? 8 : 10, T.red);
        if (words && off && alone) b.addSpacer(3);
        if (words && (alone || !off)) txt(b, alone ? s.short : s.short.replace(/^IT-/, "").slice(0, part.length > 2 ? 2 : 3), F.bold(11), off ? T.red : inkOf(p)(past ? 0.75 : 1), 0.6);
        b.addSpacer();
      });
    });
  });
}
function viewWeek(w, view, family) {
  const [W, H] = sizes(family), P = family === "small" ? 12 : 13, week = weekDays(view), mon = week[0], fri = week[week.length - 1], kw = isoWeek(week[1]);
  const gone = week.flatMap(planDay).filter(p => p.kind === "cancel").length;
  ground(w);
  w.setPadding(P, P, P, P);
  if (family === "small") {
    const h = stack(w, { w: W - 2 * P });
    // Die kleine Woche zeigt keine Tageszahlen, deshalb steht bei einer kommenden Woche das Datum oben
    const month = MONTHS[Math.floor(mon / 100) % 100 - 1];
    txt(h, mon > view.today ? LANG === "de" ? `Ab ${mon % 100}. ${month}` : `From ${month} ${mon % 100}` : tr("KW {n}", { n: kw }), F.heavy(14), T.text, 0.7);
    h.addSpacer();
    if (gone) pill(h, `${gone}×`, T.red, T.redSoft, 10);
    w.addSpacer(8);
    weekStrip(w, view, W - 2 * P, H - 2 * P - 28);
  } else if (family === "medium") weekTable(w, view, W - 2 * P, H - 2 * P, true);
  else {
    const h = title(w, tr("KW {n}", { n: kw }), LANG === "de" ? `${mon % 100}. bis ${fri % 100}. ${MONTHS[Math.floor(fri / 100) % 100 - 1]}` : `${MONTHS[Math.floor(mon / 100) % 100 - 1]} ${mon % 100} – ${fri % 100}`, view), foot = view.exam ? 30 : 0;
    // Ein Termin über mehrere Tage steht nur einmal da, mit seinem ersten Tag in dieser Woche
    const seen = new Set(), cal = week.flatMap(d => calendarOn(d).filter(x => !seen.has(x) && seen.add(x)).map(x => `${DAYS[weekday(d)]} ${x}`)).join(", ");
    if (gone) pill(h, lost(gone), T.red, T.redSoft, 11);
    w.addSpacer(8);
    weekGrid(w, view, W - 2 * P, H - 2 * P - 30 - (foot ? foot + 8 : 0) - (cal ? 36 : 0));
    if (cal) { w.addSpacer(8); calendarFoot(w, W - 2 * P, cal); }
    if (foot) {
      w.addSpacer(8);
      const f = stack(w, { w: W - 2 * P, h: foot, radius: 10, bg: T.goldSoft, pad: [0, 10, 0, 10] });
      icon(f, "pencil.and.list.clipboard", 13, T.gold);
      f.addSpacer(7);
      txt(f, tr("Klausur {n}", { n: subject(view.exam).name }), F.bold(12), T.gold);
      f.addSpacer();
      txt(f, `${inDays(dayDiff(view.today, view.exam.d))}, ${hm(view.exam.s)}`, F.semi(12), T.gold);
    }
  }
  w.addSpacer();
}

// ----- Countdown -----
// Ende des letzten Schultags vor d, damit der Ring auch in der freien Zeit voller wird
function lastEnd(d) {
  for (let i = 1; i <= 49; i++) {
    const x = addDays(d, -i), l = active(planDay(x));
    if (l.length) return toDate(x, Math.max(...l.map(p => p.e)));
  }
  return null;
}
// Worauf der Countdown zählt: Schulschluss, in einer Freistunde die nächste Stunde,
// vor der Schule der Beginn und in der freien Zeit (Nachmittag, Wochenende, Ferien) der nächste Schultag
function countdownGoal(view) {
  const { today, t, now } = view, list = active(planDay(today)), at = x => toDate(today, x);
  // Unter drei Tagen (auch übers Wochenende) läuft ein Timer, darüber stehen die Tage
  const goal = (to, from, label, note) => ({ to, label, note, live: to - now < 3 * 864e5, value: days(Math.floor((to - now) / 864e5)), share: from && to > from ? cl01((now - from) / (to - from)) : 0 });
  if (list.length && t < Math.max(...list.map(p => p.e))) {
    const first = list[0].s, last = Math.max(...list.map(p => p.e));
    if (t < first) return goal(at(first), lastEnd(today), tr("bis Beginn"), hm(first));
    if (!list.some(p => p.s <= t && p.e > t)) {
      const next = list.find(p => p.s > t), before = Math.max(...list.filter(p => p.e <= t).map(p => p.e));
      return goal(at(next.s), at(before), tr("bis {d}", { d: subject(next).short }), hm(next.s));
    }
    return goal(at(last), at(first), tr("bis Schluss"), hm(last));
  }
  const d = view.day;
  if (!d) return null;
  const n = dayDiff(today, d), start = active(planDay(d))[0].s;
  const when = n === 1 ? tr("morgen") : n < 7 ? (LONG_NAMES[LANG] || LONG_NAMES.en)[0][weekday(d)] : shortDate(d);
  return goal(toDate(d, start), lastEnd(d), tr("bis {d}", { d: when }), hm(start));
}
const cl01 = x => Math.max(0, Math.min(1, x));
function countdownFacts(view, family) {
  const { today } = view, out = [], g = countdownGoal(view);
  const main = g || { share: 1, value: tr("Frei"), label: "", note: "" };
  const left = (sundayWeek() ? 5 : 6) - weekday(today), hol = view.holiday;
  if (!isWeekend(today) && !(hol && hol.a <= addDays(today, left))) out.push(["sun.max.fill", tr("Wochenende"), left === 1 ? tr("morgen") : days(left), T.green, T.greenSoft]);
  if (hol) out.push(["airplane", family === "medium" ? tr("Ferien") : clip(hol.name, 20), hol.a <= today ? tr("bis {d}", { d: shortDate(hol.b) }) : dayDiff(today, hol.a) === 1 ? tr("morgen") : days(dayDiff(today, hol.a)), T.violet, T.violetSoft]);
  if (view.exam) { const n = dayDiff(today, view.exam.d); out.push(["pencil.and.list.clipboard", family === "medium" ? tr("Klausur") : tr("Klausur {n}", { n: subject(view.exam).name }), n < 2 ? inDays(n) : days(n), T.gold, T.goldSoft]); }
  return { main, out };
}
function viewCountdown(w, view, family) {
  const [W, H] = sizes(family), P = 14, { main, out } = countdownFacts(view, family), big = family !== "small" && family !== "medium";
  ground(w);
  w.setPadding(P, P, P, P);
  const size = big ? Math.min(190, H - 2 * P - out.length * 46 - 14) : H - 2 * P, row = stack(w, { center: !big, v: big });
  const draw = host => {
    const r = stack(host, { v: true, w: size, h: size, image: ring(size, big ? 17 : 12, main.share, "#FFD84A", "#FF7A3D", T.faint) });
    r.addSpacer();
    centered(r, size, c => centered(c, size - (big ? 46 : 34), l => main.live ? timer(l, main.to, F.heavy(big ? 36 : 22), T.text) : txt(l, main.value, F.heavy(big ? 38 : 24), T.text, 0.6)));
    centered(r, size, l => { l.addSpacer(16); txt(l, main.label, F.semi(big ? 14 : 11), T.dim, 0.6); l.addSpacer(16); });
    if (main.note) centered(r, size, l => txt(l, main.note, F.semi(big ? 14 : 11), T.dim, 0.7));
    r.addSpacer();
  };
  if (family === "small") return centered(row, W - 2 * P, draw);
  if (big) centered(row, W - 2 * P, draw); else draw(row);
  row.addSpacer(big ? 12 : 14);
  const lw = big ? W - 2 * P : W - 2 * P - size - 14, side = stack(row, { v: true, w: lw, h: big ? 0 : size, center: false });
  const rh = big ? 40 : Math.min(40, Math.floor((size - 12) / 3));
  const loose = !big && out.length < 3;
  if (loose) side.addSpacer();
  out.forEach(([sym, name, value, fg, bg], i) => {
    if (i) side.addSpacer(6);
    const r = stack(side, { w: lw, h: rh, radius: 12, bg, pad: [0, 10, 0, 10] });
    icon(r, sym, 14, fg);
    r.addSpacer(8);
    txt(r, name, F.semi(13), T.text, 0.65);
    r.addSpacer(6);
    r.addSpacer();
    txt(r, value, F.bold(13), fg, 0.7);
  });
  if (loose) side.addSpacer();
  if (big) w.addSpacer();
}

// ----- Ausfälle und Klausuren -----
function listRow(w, view, p, width, height, exams) {
  const off = p.kind === "cancel", r = stack(w, { w: width, h: height, radius: 13, bg: T.card, pad: [0, 9, 0, 10] });
  tile(r, p, Math.min(32, height - 10));
  r.addSpacer(10);
  const m = stack(r, { v: true, center: false }), n = dayDiff(view.today, p.d);
  txt(m, subject(p).name, F.bold(14), T.text);
  txt(m, details(`${n < 2 ? dayLabel(p.d, view.today) : dayName(p.d)}, ${hm(p.s)}`, off ? "" : roomOf(p)), F.med(11), T.dim, 0.8);
  r.addSpacer(6);
  r.addSpacer();
  if (exams) pill(r, n < 2 ? inDays(n) : days(n), T.gold, T.goldSoft, 11);
  else pill(r, tr(TAGS[p.kind]), ...tone(p.kind), 10.5);
}
function viewList(w, view, family, exams) {
  const [W, H] = sizes(family), P = 14;
  const list = upcoming(view.today, view.t, exams ? 60 : 14, p => exams ? p.kind === "exam" : !["std", "exam", "event"].includes(p.kind));
  const gone = list.filter(p => p.kind === "cancel"), first = exams ? list[0] : gone[0] || list[0];
  ground(w);
  w.setPadding(P, P, P, P);
  if (!first) {
    w.addSpacer();
    icon(w, exams ? "party.popper.fill" : "checkmark.circle.fill", 30, T.green);
    w.addSpacer(8);
    txt(w, exams ? tr("Keine Klausur") : isOwnPlan() ? tr("Nichts markiert") : tr("Alles normal"), F.heavy(17), T.text);
    txt(w, exams ? tr("nichts eingetragen") : tr("nächste 2 Wochen"), F.med(12), T.dim);
    w.addSpacer();
    return;
  }
  if (family === "small") {
    const n = dayDiff(view.today, first.d), top = stack(w, { w: W - 2 * P }), count = exams ? n : gone.length || list.length;
    txt(top, exams ? tr("Klausur") : gone.length ? tr("Ausfälle") : tr("Änderungen"), F.bold(14), exams ? T.gold : gone.length ? T.red : T.green);
    top.addSpacer();
    tile(top, first, 28);
    w.addSpacer();
    txt(w, exams && n < 2 ? (n ? tr("Morgen") : tr("Heute")) : count, F.heavy(exams && n < 2 ? 30 : Math.min(42, Math.floor((H - (exams ? 108 : 94)) / 1.2))), T.text, 0.6);
    if (exams && n > 1) txt(w, tr("Tage"), F.semi(12), T.dim);
    w.addSpacer(3);
    txt(w, subject(first).name, F.bold(15), T.text);
    txt(w, `${n < 2 ? dayLabel(first.d, view.today) : dayName(first.d)}, ${hm(first.s)}`, F.med(12), T.dim);
    return;
  }
  const medium = family === "medium", head = title(w, exams ? tr("Klausuren") : medium ? tr("Ausfälle") : tr("Ausfälle und Änderungen"), "", view);
  if (!exams && gone.length) pill(head, lost(gone.length), T.red, T.redSoft, 11);
  if (!exams && medium) list.sort((a, b) => (b.kind === "cancel") - (a.kind === "cancel"));
  w.addSpacer(9);
  if (exams && !medium) {
    // Groß: die nächste Klausur hervorgehoben, darunter die weiteren
    const hero = 104, rh = 46, room = H - 2 * P - 31 - hero - 10, max = Math.max(0, Math.floor((room + 6) / (rh + 6)));
    examHero(w, view, first, W - 2 * P, hero);
    w.addSpacer(10);
    list.slice(1, 1 + max).forEach((p, i) => { if (i) w.addSpacer(6); listRow(w, view, p, W - 2 * P, rh, true); });
    if (list.length === 1) centered(w, W - 2 * P, l => txt(l, tr("Sonst nichts in den nächsten 8 Wochen"), F.med(12), T.dim));
    w.addSpacer();
    return;
  }
  const max = medium ? 2 : 6, rh = Math.min(50, Math.floor((H - 2 * P - 31 - (max - 1) * 6) / max));
  list.slice(0, max).forEach((p, i) => { if (i) w.addSpacer(6); listRow(w, view, p, W - 2 * P, rh, exams); });
  w.addSpacer();
}
function examHero(w, view, p, width, height) {
  const n = dayDiff(view.today, p.d), h = stack(w, { w: width, h: height, radius: 18, bg: T.goldSoft, pad: [0, 16, 0, 14] });
  const left = stack(h, { v: true, w: n < 2 ? 92 : 66, center: false });
  txt(left, n < 2 ? (n ? tr("Morgen") : tr("Heute")) : n, F.heavy(n < 2 ? 24 : 44), T.gold, 0.6);
  if (n > 1) txt(left, tr("Tage"), F.semi(13), T.gold);
  h.addSpacer(10);
  const m = stack(h, { v: true, center: false });
  txt(m, tr("Nächste Klausur"), F.semi(11.5), T.gold);
  txt(m, subject(p).name, F.heavy(20), T.text, 0.6);
  txt(m, details(`${dayName(p.d)}, ${hm(p.s)}`, roomOf(p)), F.med(12), T.dim, 0.75);
  h.addSpacer(8);
  h.addSpacer();
  tile(h, p, 40);
}

// ----- Sperrbildschirm -----
// Was eine Ansicht auf dem Sperrbildschirm zeigt: inline = eine Zeile über der Uhr, circle = zwei kurze Zeilen, rows = drei Zeilen
function lockFacts(view, kind) {
  const { today, day } = view, name = p => subject(p).name, short = p => subject(p).short, wd = d => d === today ? "" : DAYS[weekday(d)] + " ";
  if (kind === "tag") {
    const real = active(view.list), end = hm(Math.max(...real.map(p => p.e))), from = hm(real[0].s), isToday = day === today;
    const label = dayDiff(today, day) < 2 ? dayLabel(day, today) : dayName(day), head = `${label}, ${isToday && real[0].s <= view.t ? tr("bis {b}", { b: end }) : tr("{a} bis {b}", { a: from, b: end })}`;
    const list = view.open.map(p => p.kind === "cancel" ? `${short(p)} ✕` : short(p)), half = list.length > 4 ? Math.ceil(list.length / 2) : list.length;
    return { inline: head, circle: isToday ? [tr("bis"), end] : [DAYS[weekday(day)], from], rows: [head, list.slice(0, half).join(" · "), list.slice(half).join(" · ")] };
  }
  if (kind === "woche") {
    const week = weekDays(view), kw = tr("KW {n}", { n: isoWeek(week[1]) }), gone = week.flatMap(planDay).filter(p => p.kind === "cancel").length;
    const ends = week.map(d => { const l = active(planDay(d)); return `${DAYS[weekday(d)]} ${l.length ? hm(Math.max(...l.map(p => p.e))) : tr("frei")}`; });
    return { inline: `${kw}: ${gone ? lost(gone) : isOwnPlan() ? ownSideName(week[1]) || tr("Eigener Plan") : tr("keine Ausfälle")}`, circle: [kw, gone ? `${gone} ✕` : isOwnPlan() ? (ownSideName(week[1]) || "–")[0] : "✓"], rows: [`${tr("Schulschluss")}, ${kw}${gone ? `, ${gone} ✕` : ""}`, ends.slice(0, 3).join("  "), ends.slice(3).join("  ")] };
  }
  if (kind === "countdown") {
    const g = countdownGoal(view);
    // Über der Uhr kann kein Zähler laufen, deshalb steht dort die Uhrzeit
    return { inline: g.live ? `${g.label} ${g.note}` : `${g.label}: ${g.value}`, circle: [g.label, g.value], rows: [g.label, g.value, g.note], to: g.live ? g.to : null };
  }
  if (kind === "klausur") {
    const [p, q] = upcoming(today, view.t, 60, x => x.kind === "exam"), n = p && dayDiff(today, p.d);
    if (!p) return { inline: tr("Keine Klausur"), circle: [tr("Klausur"), "–"], rows: [tr("Keine Klausur"), tr("nichts eingetragen"), ""] };
    return { inline: `${tr("Klausur {n}", { n: short(p) })} ${inDays(n)}`, circle: [short(p), n < 2 ? (n ? tr("Morgen") : tr("Heute")) : days(n)],
      rows: [`${tr("Klausur {n}", { n: name(p) })}`, `${inDays(n)}, ${wd(p.d)}${hm(p.s)}  ${roomOf(p)}`.trim(), q ? tr("Dann {n}", { n: `${name(q)}, ${shortDate(q.d)}` }) : ""] };
  }
  const list = upcoming(today, view.t, 14, p => !["std", "exam", "event"].includes(p.kind)), gone = list.filter(p => p.kind === "cancel").length;
  const calm = isOwnPlan() ? tr("Nichts markiert") : tr("Alles normal");
  if (!list.length) return { inline: calm, circle: [tr("Ausfälle"), "0"], rows: [calm, tr("nächste 2 Wochen"), ""] };
  // Ausfälle zuerst, wie im mittleren Widget
  const lines = [...list].sort((a, b) => (b.kind === "cancel") - (a.kind === "cancel")).map(p => `${wd(p.d)}${hm(p.s)} ${short(p)} ${p.kind === "cancel" ? tr("entfällt") : tr(TAGS[p.kind] || "Geändert")}`);
  return { inline: lines[0], circle: gone ? [tr("Ausfälle"), String(gone)] : [tr("Änderungen"), String(list.length)], rows: [gone ? lost(gone) : tr("Änderungen"), lines[0], lines[1] || ""] };
}
function lockWidget(w, view, family, kind) {
  const line = (str, f) => { const x = w.addText(str); x.font = f; x.lineLimit = 1; x.minimumScaleFactor = 0.6; return x; };
  const count = (to, f) => { const x = w.addDate(to); x.applyTimerStyle(); x.font = f; x.lineLimit = 1; x.minimumScaleFactor = 0.5; return x; };
  const round = family === "accessoryCircular";
  if (round) w.addAccessoryWidgetBackground = true;
  if (kind !== "jetzt") {
    const f = lockFacts(view, kind);
    if (family === "accessoryInline") return void w.addText(f.inline);
    if (round) {
      line(f.circle[0], F.med(11)).centerAlignText();
      (f.to ? count(f.to, F.bold(13)) : line(f.circle[1], F.bold(14))).centerAlignText();
      return;
    }
    f.rows.forEach((str, i) => { if (i === 1 && f.to) count(f.to, F.bold(20)); else if (str) line(str, i ? F.med(13) : F.bold(kind === "countdown" ? 13 : 15)); });
    return;
  }
  const p = view.next, s = subject(p), when = view.day === view.today ? "" : DAYS[weekday(view.day)] + " ";
  if (family === "accessoryInline") return void w.addText(`${when}${hm(p.s)} ${s.short} ${roomOf(p)}`.trim());
  if (round) {
    line(s.short, F.bold(12)).centerAlignText();
    line(hm(p.s), F.med(12)).centerAlignText();
    return;
  }
  const gone = view.open.filter(q => q.kind === "cancel"), after = active(view.open)[1];
  line(s.name, F.bold(16));
  line(`${when}${tr("{a} bis {b}", { a: hm(p.s), b: hm(p.e) })}  ${roomOf(p)}`, F.med(13));
  line(gone.length ? tr("{n} entfällt", { n: subject(gone[0]).name }) + (gone.length > 1 ? ` +${gone.length - 1}` : "") : after ? tr("Dann {n}", { n: subject(after).name }) : tr("Danach Schluss"), F.med(13));
}

// Parameter wie "woche ozean" geht vor der Auswahl in der App
function chosen(family, param) {
  const words = String(param || "").toLowerCase().split(/[\s,]+/), saved = S.views[family] || {};
  const alias = { "ausfälle": "ausfall", "änderungen": "ausfall", klausuren: "klausur", heute: "tag", now: "jetzt", day: "tag", today: "tag", week: "woche", cancelled: "ausfall", changes: "ausfall", exams: "klausur", exam: "klausur", glass: "glas", custom: "eigen", light: "hell", dark: "dunkel", black: "schwarz", midnight: "mitternacht", ocean: "ozean", forest: "wald", sunset: "abendrot" };
  const find = map => words.map(x => alias[x] || x).find(x => Object.keys(map).includes(x));
  return { view: find(VIEWS) || saved.view || DEFAULTS[family] || (family.startsWith("accessory") ? "jetzt" : "tag"), theme: find(THEMES) || saved.theme || "auto" };
}
function drawWidget(w, view, family, choice) {
  const lock = family.startsWith("accessory");
  setTheme(choice.theme);
  const message = !hasLogin() || !S.ready && !HTML ? tr("Öffne Gong in Scriptable, um es einzurichten")
    : S.blocked ? tr("Anmeldung abgelehnt. Öffne Gong und melde dich neu an")
    : choice.other ? tr(KIDS_BETA)
    : !store.ok ? tr("{p} ist gerade nicht erreichbar", { p: portal() })
    : !view.next ? tr("Kein Unterricht eingetragen") : "";
  if (message) {
    if (!lock) {
      ground(w);
      w.setPadding(16, 16, 16, 16);
      icon(w, "bell.fill", 26, T.gold);
      w.addSpacer(8);
    }
    const x = w.addText(message);
    x.font = F.semi(lock ? 12 : 14);
    if (!lock) x.textColor = T.text;
  } else if (lock) lockWidget(w, view, family, choice.view);
  else {
    if (NAME) {
      const row = stack(w, { h: NAME_H }), fresh = choice.view === "jetzt" && !T.glass;
      txt(row, NAME, F.heavy(12), fresh ? inkOf(view.next)(0.85) : T.gold, 0.7);
      row.addSpacer();
    }
    ({ jetzt: viewNow, tag: viewDay, woche: viewWeek, countdown: viewCountdown, ausfall: (a, b, c) => viewList(a, b, c, false), klausur: (a, b, c) => viewList(a, b, c, true) })[choice.view](w, view, family);
  }
}
function createWidget(view, family, choice) {
  const w = new ListWidget();
  drawWidget(w, view, family, choice);
  // Nächster Stundenwechsel, spätestens nach 15 bzw. 45 Minuten. iOS entscheidet am Ende selbst
  const busy = !isWeekend(view.today) && view.t >= 600 && view.t < 1700, limit = view.now.getTime() + (busy ? 15 : 45) * 60e3;
  const turn = view.day === view.today ? view.open.flatMap(p => [p.s, p.e]).map(t => toDate(view.today, t).getTime() + 5e3).filter(t => t > view.now.getTime()) : [];
  // Der Countdown zählt nach Ablauf sonst hoch: Pünktlich zum Ziel neu zeichnen
  const goal = choice && choice.view === "countdown" && countdownGoal(view);
  if (goal && goal.to > view.now) turn.push(goal.to.getTime() + 1e3);
  w.refreshAfterDate = new Date(Math.min(limit, ...turn));
  return w;
}
function previewHTML(view, family, choice, dark) {
  const [w, h] = fullSize(family), b = new Box(true);
  HTML = { dark };
  try {
    drawWidget(b, view, family, choice);
    return { w, h, html: b.html(`width:${w}px;height:${h}px`, "widget") };
  } finally { HTML = null; }
}
