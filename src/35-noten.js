// ---------- Noten ----------
// Eigene Noten aus WebUntis und Schulmanager, nur zum Ansehen in der App. Noch mit keinem echten Konto bestätigt, deshalb nur in der Beta.
// Einen Schnitt rechnet Gong nicht aus: Wie stark eine Note zählt, legt die Schule fest, und ein falscher Schnitt wäre schlimmer als keiner.
// Eine Note: { subj, d, value, name, text, src }. final heißt, es ist eine Zeugnisnote. src ist die Abfrage, aus der sie kommt
const GRADE_SOURCES = ["liste", "klausuren"];
const canGrades = () => BETA && (S.demo || (!!S.school && !!S.person && S.person.type === 5 && (isSM() || (!S.school.type && S.school.auth !== "guest" && !S.school.nopass))));
const isObj = x => !!x && typeof x === "object" && !Array.isArray(x);
const gradeWord = x => typeof x === "string" || typeof x === "number" ? clip(strip(x), 60) : isObj(x) ? gradeWord(x.longName || x.longname || x.name || "") : "";
const sortGrades = list => list.sort((a, b) => b.d - a.d).slice(0, 300);
// Für die Diagnose: nur die Namen der Felder, nie ihr Inhalt
const gradeFields = x => isObj(x) ? Object.keys(x).filter(k => /^[\w-]{1,30}$/.test(k)).slice(0, 30).map(k => isObj(x[k]) ? `${k}(${Object.keys(x[k]).filter(n => /^[\w-]{1,30}$/.test(n)).slice(0, 15).join(" ")})` : k).join(" ") : "";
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
    const exam = gradeWord(g.exam), type = gradeWord(g.examType);
    return { subj: gradeSubject(gradeWord(g.subject)), d, value, name: exam || type, text: details(exam && type !== exam ? type : "", clip(strip(g.text), 120)), src: "liste" };
  }).filter(Boolean);
}
// Noten, die an einer eingetragenen Prüfung hängen
function untisExamGrades(raw, id) {
  return raw.map(x => {
    // Eltern bekommen vielleicht die Prüfungen aller Kinder
    const who = isObj(x) && Array.isArray(x.assignedStudents) ? x.assignedStudents.filter(s => s && s.id) : [];
    if (!isObj(x) || x.gradeProtection === true || (who.length && !who.some(s => s.id === id))) return null;
    const value = untisMark(x.grade), name = gradeWord(x.name), type = gradeWord(x.examType);
    return value ? { subj: gradeSubject(gradeWord(x.subject)), d: Number(x.examDate || x.date) || 0, value, name: name || type, text: details(name && type !== name ? type : "", clip(strip(x.text), 120)), src: "klausuren" } : null;
  }).filter(Boolean);
}
async function untisLoadGrades(session, today) {
  const year = (await rpc("getCurrentSchoolyear", {}, session.sid).catch(() => ({}))).result || {};
  const from = Number(year.startDate) || addDays(today, -300), to = Number(year.endDate) || today, log = {}, found = {};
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
      log[src] = Array.isArray(raw) ? `${status}, ${raw.length} da, ${found[src].length} mit Note: ${gradeFields(raw[0])}` : `${status}, ${j ? gradeFields(j) || "leer" : "kein JSON"}`;
    } catch (e) { log[src] = clip(String((e && e.message) || e), 60); }
  };
  const data = j => isObj(j) ? j.data : null;
  await Promise.all([
    ask("liste", `classreg/grade/gradeList?personId=${session.id}&startDate=${from}&endDate=${to}`, j => { const d = data(j); return isObj(d) ? d.grades : d; }, untisGrades),
    ask("klausuren", `exams?studentId=${session.id}&klasseId=-1&startDate=${from}&endDate=${to}&withGrades=true`, j => (data(j) || {}).exams, l => untisExamGrades(l, session.id)),
  ]);
  store.gradesLog = log;
  // Antwortet eine der beiden Abfragen gerade nicht, bleiben ihre letzten Noten stehen
  const [all, exams] = GRADE_SOURCES.map(src => found[src] || extra.grades.filter(g => g.src === src));
  extra.grades = sortGrades([...all, ...exams.filter(e => !all.some(g => g.subj === e.subj && g.d === e.d && g.value === e.value))]);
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
  const out = [], add = (x, more) => { const value = smMark(x.value); if (value && mine(x)) out.push({ value, src: "liste", ...more }); };
  if (show.single) {
    // Der Tippfehler steht so in der Schnittstelle
    for (const g of [...list(data.indiviualGrades), ...list(data.individualGrades)]) add(g, { subj: gradeSubject(courses[g.courseId] || ""), d: smDay(g.date), name: gradeWord(g.topic) || types[g.gradeTypeId] || "", text: details(gradeWord(g.topic) ? types[g.gradeTypeId] : "", clip(strip(g.comment), 120)) });
    for (const e of list(data.gradingEvents)) for (const g of list(e.grades)) add(g, { subj: gradeSubject(courses[e.courseId] || ""), d: smDay(e.date), name: gradeWord(e.topic) || types[e.gradeTypeId] || "", text: details(gradeWord(e.topic) ? types[e.gradeTypeId] : "", clip(strip(g.comment || e.comment), 120)) });
  }
  if (show.final) for (const g of list(data.finalGrades)) add(g, { subj: gradeSubject(names[g.subjectId] || ""), d: 0, name: tr(SM_FINAL[g.gradingPeriodType] || "Zeugnisnote"), text: "", final: true });
  return sortGrades(out);
}
async function smLoadGrades(session) {
  const [term, settings, subjects] = await smCalls(session, [[null, "get-current-term", {}], [null, "get-settings", {}],
    [null, "poqa", { action: { model: "main/subject", action: "findAll", parameters: [{ attributes: ["id", "name", "abbreviation"] }] } }]]);
  // Was die Schule Schülern auf der Webseite nicht zeigt, zeigt Gong auch nicht
  const rule = k => [(settings || {}).grades, (settings || {})[""]].map(s => isObj(s) ? s[k] : undefined).find(v => v !== undefined) !== false;
  const show = { single: rule("gradesAreVisibleForParents"), final: rule("finalGradesAreVisibleForParents") };
  const seen = `Schuljahr ${term && term.id ? "ja" : "nein"}, Fächer ${Array.isArray(subjects) ? subjects.length : "nein"}, frei ${show.single}/${show.final}`;
  store.gradesLog = { schulmanager: seen };
  if (!show.single && !show.final) { extra.grades = []; return; }
  if (!term || !term.id) throw new Error("Schuljahr");
  const [data] = await smCalls(session, [["grades", "get-grading-information-for-student", { studentId: session.id, termId: term.id, start: term.start, end: term.end, gradingPeriodType: "entireYear" }]]);
  if (!isObj(data)) { store.gradesLog.schulmanager += ", Noten nein"; throw new Error("Noten"); }
  extra.grades = smGrades(data, isObj(subjects) ? subjects.data : subjects, session.id, show);
  store.gradesLog.schulmanager += `, ${extra.grades.length} Noten: ${gradeFields(data)}`;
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
