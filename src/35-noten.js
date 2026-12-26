// ---------- Noten ----------
// Eigene Noten aus WebUntis und Schulmanager, zum Ansehen in der App. Mitteilungen nennen nur das Fach. WebUntis ist mit echtem Konto bestätigt, Schulmanager noch nicht.
// Einen Schnitt rechnet Gong nicht aus: Wie stark eine Note zählt, legt die Schule fest, und ein falscher Schnitt wäre schlimmer als keiner.
// Eine Note: { subj, d, value, name, text, src, key }. final heißt, es ist eine Zeugnisnote. src ist die Abfrage, aus der sie kommt.
// key erkennt sie wieder und nimmt das Fach so, wie das Portal es nennt, denn das Kürzel lernt Gong manchmal erst später
const GRADE_SOURCES = ["liste", "klausuren"];
const canGrades = () => S.demo || (!!S.school && !!S.person && S.person.type === 5 && (isSM() || (!S.school.type && S.school.auth !== "guest" && !S.school.nopass)));
const isObj = x => !!x && typeof x === "object" && !Array.isArray(x);
const gradeWord = x => typeof x === "string" || typeof x === "number" ? clip(strip(x), 60) : isObj(x) ? gradeWord(x.longName || x.longname || x.name || "") : "";
const gradeKey = (...l) => l.join("|");
const sortGrades = list => list.sort((a, b) => b.d - a.d).slice(0, 300);
// Auf dem iPhone heißen Fächer nach ihrem Kürzel. Nennt das Portal den langen Namen, das passende Kürzel suchen
const gradeSubject = label => store.names[label] ? label : Object.keys(store.names).find(k => store.names[k] === label) || label;

// ----- WebUntis -----
// Eine Note steht als mark da, je nach Abfrage als Text oder als Objekt. markValue ist die Note mal 100
function untisMark(m) {
  if (!isObj(m)) return gradeWord(m);
  const name = gradeWord(m.name || m.displayName || m.markDisplayValue || ""), n = Number(m.markValue);
  return name || (n >= 100 ? String(n / 100).replace(".", ",") : "");
}
// Alle eingetragenen Noten. Der Eintrag liegt mal direkt da, mal unter grade
function untisGrades(raw) {
  return raw.map(x => {
    const g = isObj(x) && isObj(x.grade) ? { ...x, ...x.grade } : x || {}, value = untisMark(g.mark || (isObj(g.grade) ? "" : g.grade)), d = Number(g.date) || 0;
    if (!value) return null;
    const exam = gradeWord(g.exam), type = gradeWord(g.examType), label = gradeWord(g.subject);
    return { key: gradeKey(label, d, value), subj: gradeSubject(label), d, value, name: exam || type, text: details(exam && type !== exam ? type : "", clip(strip(g.text), 120)), src: "liste" };
  }).filter(Boolean);
}
// Noten, die an einer eingetragenen Prüfung hängen
function untisExamGrades(raw, id) {
  return raw.map(x => {
    // Eltern bekommen vielleicht die Prüfungen aller Kinder
    const who = isObj(x) && Array.isArray(x.assignedStudents) ? x.assignedStudents.filter(s => s && s.id) : [];
    if (!isObj(x) || x.gradeProtection === true || (who.length && !who.some(s => s.id === id))) return null;
    const value = untisMark(x.grade), name = gradeWord(x.name), type = gradeWord(x.examType), label = gradeWord(x.subject), d = Number(x.examDate || x.date) || 0;
    return value ? { key: gradeKey(label, d, value), subj: gradeSubject(label), d, value, name: name || type, text: details(name && type !== name ? type : "", clip(strip(x.text), 120)), src: "klausuren" } : null;
  }).filter(Boolean);
}
async function untisLoadGrades(session, today) {
  const year = (await rpc("getCurrentSchoolyear", {}, session.sid).catch(() => ({}))).result || {};
  const from = Number(year.startDate) || addDays(today, -300), to = Number(year.endDate) || today, till = Number(year.endDate) || addDays(today, 180), found = {};
  let exams = false;
  const ask = async (src, path, pick, parse) => {
    const r = new Request(`${base()}/api/${path}`);
    r.timeoutInterval = 15;
    r.headers = { Accept: "application/json", Cookie: cookie(session.sid) };
    try {
      const text = await r.loadString(), status = (r.response && r.response.statusCode) || 200;
      let j = null;
      try { j = JSON.parse(text); } catch (e) {}
      const raw = status < 400 ? pick(j) : null;
      if (Array.isArray(raw)) found[src] = parse(raw);
      else console.warn(`grades ${src}: ${status}`);
    } catch (e) { console.warn(`grades ${src}: ${e}`); }
  };
  const data = j => isObj(j) ? j.data : null;
  await Promise.all([
    ask("liste", `classreg/grade/gradeList?personId=${session.id}&startDate=${from}&endDate=${to}`, j => { const d = data(j); return isObj(d) ? d.grades : d; }, untisGrades),
    ask("klausuren", `exams?studentId=${session.id}&klasseId=-1&startDate=${from}&endDate=${till}&withGrades=true`, j => (data(j) || {}).exams, l => { exams = true; extra.exams = untisExams(l, session.id); return untisExamGrades(l, session.id); }),
  ]);
  // Sperrt die Schule nur die Noten, gibt es die Termine der Prüfungen vielleicht trotzdem
  if (!exams && canExams()) await ask("termine", `exams?studentId=${session.id}&klasseId=-1&startDate=${today}&endDate=${till}&withGrades=false`, j => (data(j) || {}).exams, l => { extra.exams = untisExams(l, session.id); });
  // Antwortet eine der beiden Abfragen gerade nicht, bleiben ihre letzten Noten stehen
  const [all, more] = GRADE_SOURCES.map(src => found[src] || extra.grades.filter(g => g.src === src));
  extra.gradeFrom = Object.keys(found);
  extra.grades = sortGrades([...all, ...more.filter(e => !all.some(g => g.subj === e.subj && g.d === e.d && g.value === e.value))]);
}

// ----- Schulmanager -----
// Eine Note kommt als "System~Note~Zusatz", zum Beispiel "0~2+"
const SM_FINAL = { firstInterim: "1. Zwischenbericht", secondInterim: "2. Zwischenbericht", thirdInterim: "3. Zwischenbericht", halfYear: "Halbjahr", conversion: "Übertritt", entireYear: "Ganzes Schuljahr", firstSemester: "1. Halbjahr", secondSemester: "2. Halbjahr" };
const smMark = v => { const [, key, more] = String(v || "").split("~"); return key ? key.replace(".", ",") : more ? tr("ohne Note") : ""; };
function smGrades(data, subjects, id, show) {
  const list = l => Array.isArray(l) ? l.filter(isObj) : [], names = {}, courses = {}, types = {}, mine = x => !x.studentId || x.studentId === id;
  for (const s of list(subjects)) names[s.id] = String(s.abbreviation || s.name || "").trim();
  for (const c of list(data.courses)) courses[c.id] = names[c.subjectId] || gradeWord(c.name);
  for (const p of list(data.typePresets)) if (isObj(p.gradeType)) types[p.gradeType.id] = gradeWord(p.gradeType);
  const out = [], add = (x, label, when, more) => { const value = smMark(x.value); if (value && mine(x)) out.push({ key: gradeKey(label, when, x.value), subj: gradeSubject(label), value, src: "liste", ...more }); };
  if (show.single) {
    // Der Tippfehler steht so in der Schnittstelle
    for (const g of [...list(data.indiviualGrades), ...list(data.individualGrades)]) add(g, courses[g.courseId] || "", smDay(g.date), { d: smDay(g.date), name: gradeWord(g.topic) || types[g.gradeTypeId] || "", text: details(gradeWord(g.topic) ? types[g.gradeTypeId] : "", clip(strip(g.comment), 120)) });
    for (const e of list(data.gradingEvents)) for (const g of list(e.grades)) add(g, courses[e.courseId] || "", smDay(e.date), { d: smDay(e.date), name: gradeWord(e.topic) || types[e.gradeTypeId] || "", text: details(gradeWord(e.topic) ? types[e.gradeTypeId] : "", clip(strip(g.comment || e.comment), 120)) });
  }
  if (show.final) for (const g of list(data.finalGrades)) add(g, names[g.subjectId] || "", g.gradingPeriodType || "", { d: 0, name: tr(SM_FINAL[g.gradingPeriodType] || "Zeugnisnote"), text: "", final: true });
  return sortGrades(out);
}
async function smLoadGrades(session) {
  const [term, settings, subjects] = await smCalls(session, [[null, "get-current-term", {}], [null, "get-settings", {}],
    [null, "poqa", { action: { model: "main/subject", action: "findAll", parameters: [{ attributes: ["id", "name", "abbreviation"] }] } }]]);
  // Was die Schule Schülern auf der Webseite nicht zeigt, zeigt Gong auch nicht
  const rule = k => [(settings || {}).grades, (settings || {})[""]].map(s => isObj(s) ? s[k] : undefined).find(v => v !== undefined) !== false;
  const show = { single: rule("gradesAreVisibleForParents"), final: rule("finalGradesAreVisibleForParents") };
  if (!show.single && !show.final) { extra.grades = []; return; }
  if (!term || !term.id) throw new Error("Schuljahr");
  const [data] = await smCalls(session, [["grades", "get-grading-information-for-student", { studentId: session.id, termId: term.id, start: term.start, end: term.end, gradingPeriodType: "entireYear" }]]);
  if (!isObj(data)) throw new Error("Noten");
  extra.gradeFrom = ["liste"];
  extra.grades = smGrades(data, isObj(subjects) ? subjects.data : subjects, session.id, show);
}

// Für die App: je Fach eine Karte, das Fach mit der neuesten Note zuerst
function gradeGroups() {
  if (!canGrades()) return null;
  const by = {};
  for (const g of extra.grades) (by[g.subj] = by[g.subj] || []).push(g);
  return Object.entries(by).map(([code, list]) => {
    const s = subject({ subj: code }), c = PALETTE[s.color] || PALETTE[0];
    return { name: code ? s.name : tr("Ohne Fach"), icon: s.icon, c1: c[0], c2: c[1], dark: !!c[2], list: list.map(g => ({ value: g.value, name: g.name || tr("Note"), text: details(g.d ? dayName(g.d) : "", g.text), final: !!g.final })) };
  });
}

// ----- Mitteilung bei einer neuen Note -----
// Sie nennt nur das Fach, denn den Sperrbildschirm sehen auch andere. Was beim ersten Laden schon da war, meldet Gong nicht,
// und zwar für jede Abfrage einzeln: Geht eine erst später, wären sonst alle ihre alten Noten neu.
// gradeFrom sind die Abfragen, die gerade geantwortet haben, gradeSeen merkt sich, was schon bekannt ist
const gradeKeys = g => g.final ? [g.key] : [g.key, gradeKey(g.subj, g.d, g.value)];
async function notifyGrades() {
  const from = extra.gradeFrom || [], was = extra.gradeSeen || { from: [], keys: [] };
  if (!from.length) return;
  const known = new Set(was.keys), loaded = extra.grades.filter(g => g.key && from.includes(g.src));
  const fresh = loaded.filter(g => was.from.includes(g.src) && !gradeKeys(g).some(k => known.has(k)));
  extra.gradeFrom = [];
  // Fehlt eine Note einmal in der Antwort, soll sie danach nicht als neu gelten, deshalb kommt hier nur dazu
  extra.gradeSeen = { from: [...new Set([...was.from, ...from])], keys: [...new Set([...loaded.flatMap(gradeKeys), ...was.keys])].slice(0, 1500) };
  if (!fresh.length || !S.push.grades) return;
  const names = [...new Set(fresh.map(g => g.subj ? subject({ subj: g.subj }).name : tr("Ohne Fach")))];
  await push(names.length === 1 ? tr("Neue Note in {n}", { n: names[0] }) : tr("Neue Noten in {n} Fächern", { n: names.length }),
    details(names.length > 1 ? names.join(", ") : "", tr("Tippe hier, um in Gong nachzusehen.")), { tab: "grades", action: tr("Ansehen") });
}
// Ein Widget sieht erst nach neuen Noten, wenn es selbst schon fertig ist, höchstens einmal in der Stunde.
// Hat gerade nicht einmal der Plan geladen, versucht es das gar nicht, damit eine kaputte Anmeldung nicht doppelt zählt
async function gradesLater() {
  if (S.demo || S.blocked || !S.push.grades || !hasLogin() || !canGrades() || Date.now() - store.ok > FRESH) return;
  // Inzwischen kann ein anderes Widget oder die App gespeichert haben, deshalb den letzten Stand von der Datei nehmen
  const latest = () => readJSON(FILES.extra, emptyExtra()), save = () => fm.writeString(FILES.extra, JSON.stringify(extra));
  extra = latest();
  if (Date.now() - (extra.at.grades || 0) < EXTRA_EVERY.grades) return;
  // Gleich eintragen, damit mehrere Widgets nicht dieselbe Note melden
  extra.at.grades = Date.now();
  save();
  const today = toInt(new Date());
  try {
    const session = await (isSM() ? smOpen() : login(Keychain.get(KEY_USER), Keychain.get(KEY_PASS)));
    try {
      if (isSM() ? session.teacher : session.type !== 5) return;
      await (isSM() ? smLoadGrades(session) : untisLoadGrades(session, today));
    } finally { if (!isSM()) await rpc("logout", {}, session.sid).catch(() => {}); }
    const { grades, exams, gradeFrom } = extra;
    extra = { ...latest(), grades, exams, gradeFrom };
    await notifyGrades();
    save();
  } catch (e) { console.warn(`grades: ${e}`); }
}
