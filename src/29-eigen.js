// ---------- Eigener Plan ----------
// Für alle ohne Online-Stundenplan: Die Stunden trägt man selbst ein, geladen wird nichts.
// Der Plan steht in S.school.eigen, eine Schule mit type "eigen" läuft hierüber:
//   times: [[800, 845], …] gelten für jeden Tag, ab: A- und B-Woche, a: ein Montag, dessen Woche A ist
//   days: [A, B], darin Montag bis Samstag, darin je Stunde [Fach, Raum] oder 0
//   free: freie Tage und Ferien [{ a, b, name }], off: selbst markierte Ausfälle als "Datum|Stunde"
const isOwnPlan = () => !!S.school && S.school.type === "eigen" && !S.demo;
const OWN_HOURS = 12;
const OWN_FIRST = ["Mathe", "Deutsch", "Englisch", "Sport", "Biologie", "Physik", "Chemie", "Geschichte", "Geographie", "Politik", "Kunst", "Musik", "Religion", "Ethik",
  "Informatik", "Wirtschaft", "Französisch", "Latein", "Spanisch", "Technik", "Psychologie", "Theater"];

// Nur was Gong kennt, kommt in die Einstellungen. Ohne eine einzige Stunde gibt es null, außer bei einem Entwurf
function cleanOwn(x, draft = false) {
  if (!x || typeof x !== "object") return null;
  const list = v => Array.isArray(v) ? v : [], day = v => /^20\d{6}$/.test(v) && toInt(toDate(Number(v))) === Number(v), word = (v, n) => String(v || "").replace(/[|\n]/g, " ").trim().slice(0, n);
  const clock = v => Number.isInteger(v) && v >= 0 && v < 2400 && v % 100 < 60;
  const times = list(x.times).slice(0, OWN_HOURS).map(t => list(t).slice(0, 2));
  if (!times.length || times.some(([a, b], i) => !clock(a) || !clock(b) || b <= a || (i && a < times[i - 1][1]))) return null;
  const days = [0, 1].map(w => [0, 1, 2, 3, 4, 5].map(d => times.map((_, n) => { const c = list(list(list(x.days)[w])[d])[n], subj = word(list(c)[0], 24); return subj ? [subj, word(c[1], 12)] : 0; })));
  const free = list(x.free).filter(f => f && day(f.a) && day(f.b) && f.a <= f.b).slice(0, 40).map(f => ({ a: Number(f.a), b: Number(f.b), name: word(f.name, 24) })).sort((p, q) => p.a - q.a);
  const out = { times, ab: !!x.ab, a: day(x.a) ? monday(Number(x.a)) : monday(toInt(new Date())), days, free, off: list(x.off).filter(k => /^20\d{6}\|\d+$/.test(k)).slice(-200) };
  return draft || (out.ab ? days : [days[0]]).some(w => w.some(d => d.some(Boolean))) ? out : null;
}
// 0 in der A-Woche, 1 in der B-Woche. Gezählt wird Woche für Woche, denn nach KW 53 kommt mit KW 1 wieder eine ungerade
const ownSide = (o, d) => o.ab ? Math.abs(dayDiff(o.a, monday(d)) / 7) % 2 : 0;
const ownSideName = d => isOwnPlan() && S.school.eigen.ab ? tr(ownSide(S.school.eigen, d) ? "B-Woche" : "A-Woche") : "";
const ownHours = d => { const o = S.school.eigen; return weekday(d) ? o.days[ownSide(o, d)][weekday(d) - 1] : []; };
const ownFreeName = f => f.name || (f.a === f.b ? tr("Freier Tag") : tr("Ferien"));

// Baut alle Wochen neu, im selben Format wie parseWeek bei WebUntis
function ownUpdate(today) {
  const o = S.school.eigen, cur = monday(today), stamp = Date.now();
  store.weeks = {};
  store.names = {};
  for (let n = -1; n <= 9; n++) {
    const mon = addDays(cur, n * 7), p = [];
    for (let i = 0; i < 6; i++) {
      const d = addDays(mon, i);
      if (o.free.some(f => f.a <= d && d <= f.b)) continue;
      ownHours(d).forEach((c, h) => { if (c) p.push({ d, s: o.times[h][0], e: o.times[h][1], subj: c[0], teacher: "", room: c[1], kind: o.off.includes(`${d}|${h}`) ? "cancel" : "std", text: "", fd: 0, fs: 0 }); });
    }
    store.weeks[mon] = { t: stamp, p };
  }
  store.holidays = o.free.filter(f => f.b >= today).map(f => ({ a: f.a, b: f.b, name: ownFreeName(f) }));
  store.ok = stamp;
}
// Stunden, die zwischen s und e liegen, an diesem einen Tag ausfallen lassen oder zurückholen
function ownCancel(d, s, e, off) {
  const o = S.school.eigen, hit = ownHours(d).map((c, h) => c && o.times[h][0] >= s && o.times[h][1] <= e ? `${d}|${h}` : "").filter(Boolean), old = addDays(toInt(new Date()), -21);
  o.off = [...o.off.filter(k => !hit.includes(k) && Number(k.split("|")[0]) >= old), ...(off ? hit : [])];
}
// Was die App zum Eintragen braucht. Beim Zuordnen der A- und B-Woche zeigt sie die nächsten vier Wochen
function ownState(today) {
  const mon = monday(isWeekend(today) ? addDays(today, 2) : today);
  return {
    on: isOwnPlan(), draft: S.draft || null, days: LONG_NAMES[LANG][0].slice(1), short: DAYS.slice(1), hours: OWN_HOURS,
    weeks: [0, 1, 2, 3].map(n => { const d = addDays(mon, n * 7); return { d, label: dayName(d) }; }),
    subjects: OWN_FIRST.map(code => { const s = subject({ subj: code }), c = PALETTE[s.color] || PALETTE[0]; return { code, name: s.name, c1: c[0], c2: c[1], dark: !!c[2], icon: s.icon }; }),
  };
}
