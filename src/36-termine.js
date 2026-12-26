// ---------- Prüfungen und Kalender ----------
// Alle anstehenden Prüfungen nach Datum und Kalender, die eine Schule an WebUntis angeschlossen hat, zum Beispiel der Schuljahreskalender.
// Beides ist noch mit keinem echten Konto bestätigt, deshalb nur in der Beta
const canDates = () => BETA && (S.demo || (!!S.school && !isOwnPlan()));
const isUntis = () => S.demo || (!!S.school && !S.school.type);
// Nur diese Portale sagen Gong, was eine Prüfung ist
const canExams = () => canDates() && (isUntis() || isSdui() || (isSM() && !smTeaches()));
const canCalendar = () => canDates() && isUntis() && (S.demo || (S.school.auth !== "guest" && !S.school.nopass));

// ----- Prüfungen -----
// Prüfungen bis zum Ende des Schuljahrs. Sie kommen mit derselben Abfrage wie die Noten und nennen oft Art und Thema.
// Eine Prüfung: { d, s, e, subj, name, text, room }
function untisExams(raw, id) {
  const seen = new Set(), today = toInt(new Date());
  return raw.map(x => {
    const who = isObj(x) && Array.isArray(x.assignedStudents) ? x.assignedStudents.filter(s => s && s.id) : [];
    if (!isObj(x) || (who.length && !who.some(s => s.id === id))) return null;
    const d = Number(x.examDate || x.date) || 0, name = gradeWord(x.name), type = gradeWord(x.examType);
    const p = { d, s: Number(x.startTime) || 0, e: Number(x.endTime) || 0, subj: gradeSubject(gradeWord(x.subject)), name: type || name, text: details(type && name !== type ? name : "", clip(strip(x.text), 120)),
      room: (Array.isArray(x.rooms) ? x.rooms : []).map(gradeWord).filter(Boolean).join(", ") };
    const key = [p.d, p.s, p.subj, p.name, p.text].join("|");
    if (d < today || seen.has(key)) return null;
    seen.add(key);
    return p;
  }).filter(Boolean).slice(0, 100);
}
// Der Plan kennt Prüfungen nur für die geladenen Wochen, dafür mit Raumwechsel und Ausfall. Beides zusammen ergibt die ganze Liste
function examList(today, t) {
  const out = upcoming(today, t, 63, p => p.kind === "exam").map(p => ({ d: p.d, s: p.s, e: p.e, subj: p.subj, room: p.room, name: "", text: p.text || "" }));
  for (const x of extra.exams || []) {
    if (x.d < today || (x.d === today && x.e && x.e <= t)) continue;
    const same = out.find(p => p.d === x.d && !p.known && ((p.subj && p.subj === x.subj) || overlaps(p, x)));
    if (same) Object.assign(same, { known: true, name: x.name, text: x.text || same.text, room: same.room || x.room, subj: same.subj || x.subj });
    else out.push({ ...x, known: true });
  }
  return out.sort((a, b) => a.d - b.d || a.s - b.s);
}
function examRows(view) {
  if (!canExams()) return null;
  return examList(view.today, view.t).map(p => {
    const s = subject(p.subj ? p : { ...p, text: p.name || p.text || tr("Prüfung") }), c = PALETTE[s.color] || PALETTE[0], n = dayDiff(view.today, p.d);
    return { name: s.name, icon: s.icon, c1: c[0], c2: c[1], dark: !!c[2], when: n < 2 ? inDays(n) : days(n), soon: n < 8, type: p.name, room: p.room, text: p.text,
      date: p.s ? `${dayName(p.d)}, ${hm(p.s)}${p.e > p.s ? ` ${tr("bis")} ${hm(p.e)}` : ""}` : dayName(p.d) };
  });
}

// ----- Kalender -----
// WebUntis schickt die Termine zusammen mit der neuen Stundenplan-Ansicht: ganztägige in dayEntries, die anderen in gridEntries.
// position1 ist der Titel, position2 der Ort. So liest sie auch die Webseite. Private Kalender (PERSONAL_…) lässt Gong weg
const CAL_WEEKS = 8, CAL_EVENT = "PLATFORM_CALENDAR_EVENT";
const calText = x => Array.isArray(x) ? x.map(calText).filter(Boolean).join(", ") : !isObj(x) ? "" : clip(strip(x.displayName || x.longName || x.shortName || ""), 120) || calText(x.current);
function calTime(x) {
  const m = String(x || "").match(/^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?/);
  return m ? { d: Number(m[1] + m[2] + m[3]), t: Number((m[4] || "0") + (m[5] || "00")) } : null;
}
// Ein Termin: { cal, title, place, a, b, s, e }. a und b sind der erste und letzte Tag. Ganztägige haben s und e gleich 0
function parseCalendar(data) {
  const out = [];
  for (const day of Array.isArray(data.days) ? data.days : []) {
    for (const [list, whole] of [[day.dayEntries, true], [day.gridEntries, false]]) for (const x of Array.isArray(list) ? list : []) {
      if (!isObj(x) || x.type !== CAL_EVENT || x.status === "CANCELLED") continue;
      // durationTotal gibt es bei Terminen über mehrere Tage
      const span = [x.durationTotal, x.duration].find(r => isObj(r) && calTime(r.start) && calTime(r.end)) || { start: day.date, end: day.date };
      const from = calTime(span.start), to = calTime(span.end), title = calText(x.position1);
      if (!from || !to || !title) continue;
      // Ein Ende um Mitternacht meint den Tag davor
      const b = to.t === 0 && to.d > from.d ? addDays(to.d, -1) : Math.max(from.d, to.d);
      out.push({ cal: gradeWord(x.name), title, place: calText(x.position2), a: from.d, b, s: whole ? 0 : from.t, e: whole ? 0 : to.t });
    }
  }
  return out;
}
const sortCalendar = list => {
  const seen = new Set(), key = x => [x.cal, x.title, x.a, x.b, x.s].join("|");
  return list.filter(x => !seen.has(key(x)) && seen.add(key(x))).sort((x, y) => x.a - y.a || x.s - y.s || x.b - y.b).slice(0, 300);
};
async function untisLoadCalendar(session, today) {
  const h = { Cookie: cookie(session.sid), Authorization: `Bearer ${await bearer(session.sid)}` }, api = `${base()}/api/rest/view/v1`;
  // Die Webseite nennt bei jeder Abfrage die Nummer der Schule
  const tenant = await get(`${api}/app/data`, h).then(d => d.tenant && d.tenant.id).catch(() => null);
  if (tenant) h["Tenant-Id"] = String(tenant);
  const mine = session.type !== 1, kind = mine ? "MY_TIMETABLE" : "STANDARD";
  // Welche Kalender es gibt. Ohne Antwort trotzdem nach Terminen fragen
  const found = await get(`${api}/timetable/calendar?myTimetable=${mine}&timetableType=${kind}`, h).then(d => d && Array.isArray(d.integrations) ? d.integrations.filter(isObj) : null).catch(() => null);
  const old = extra.calendar || {}, info = { names: (found || []).map(x => gradeWord(x.name)).filter(Boolean), off: !!found && found.length > 0 && found.every(x => x.active === false), error: "", list: [] };
  if (found && !found.length) { extra.calendar = info; return; }
  const type = { 1: "CLASS", 2: "TEACHER" }[session.type] || "STUDENT", weeks = Array.from({ length: CAL_WEEKS }, (x, i) => addDays(monday(today), i * 7)), missing = [];
  let why = "";
  const got = await Promise.all(weeks.map(async mon => {
    try {
      const d = await get(`${api}/timetable/entries?start=${iso(mon)}&end=${iso(addDays(mon, 6))}&resourceType=${type}&resources=${session.id}&periodTypes=&timetableType=${kind}&layout=START_TIME`, h);
      if (!d || !Array.isArray(d.days)) throw new Error(String((d && (d.errorCode || d.status || d.error)) || "leer"));
      const e = (Array.isArray(d.errors) ? d.errors : []).find(x => isObj(x) && x.source);
      if (e) { why = why || `${gradeWord(e.source)}: ${gradeWord(e.error)}`; missing.push(mon); }
      return parseCalendar(d);
    } catch (e) { why = why || clip(String(e.message || e), 60); missing.push(mon); return []; }
  }));
  // Fehlt eine Woche, bleiben ihre bekannten Termine stehen
  const kept = (old.list || []).filter(x => missing.some(m => x.a <= addDays(m, 6) && x.b >= m));
  extra.calendar = { ...info, list: sortCalendar([...got.flat(), ...kept]), error: missing.length === weeks.length ? why : "" };
}
const calendarList = today => (extra.calendar && extra.calendar.list || []).filter(x => x.b >= today);
function calendarRows(today) {
  if (!canCalendar()) return null;
  const { names = [], off = false, error = "" } = extra.calendar || {};
  return { names, off, error, asked: !!extra.at.calendar || S.demo, list: calendarList(today).map(x => ({ title: x.title, place: x.place, cal: x.cal, now: x.a <= today,
    when: x.a < today ? tr("läuft gerade") : x.a === today ? tr("heute") : inDays(dayDiff(today, x.a)),
    date: x.a !== x.b ? `${dayName(x.a)} ${tr("bis")} ${dayName(x.b)}` : x.e > x.s ? `${dayName(x.a)}, ${hm(x.s)} ${tr("bis")} ${hm(x.e)}` : dayName(x.a) })) };
}
// Termine eines Tages für den Plan. Heißt einer wie die Ferien, die dort schon stehen, reicht das einmal
function calendarOn(d, holiday) {
  if (!canCalendar()) return [];
  const free = String(holiday || "").toLowerCase();
  return calendarList(d).filter(x => x.a <= d && !(free && (free.includes(x.title.toLowerCase()) || x.title.toLowerCase().includes(free)))).map(x => details(x.e > x.s && x.a === x.b ? hm(x.s) : "", x.title));
}
