// ---------- Siri und Kurzbefehle ----------
// Ein Kurzbefehl mit der Aktion „Script ausführen“ (Scriptable), Script Gong und einem dieser Parameter.
// Siri liest die Antwort vor, in der Kurzbefehle-App kommt sie als Text zurück.
// [Code, kurzer Titel, Frage]. Die Frage ist zugleich der Name des Kurzbefehls, also genau das, was man zu Siri sagt
const QUESTIONS = [
  ["naechste", "Nächste Stunde", "Was ist meine nächste Stunde"],
  ["raum", "Nächster Raum", "In welchen Raum muss ich"],
  ["heute", "Stundenplan heute", "Was ist mein Stundenplan heute"],
  ["morgen", "Stundenplan morgen", "Was ist mein Stundenplan morgen"],
  ["schluss", "Schulschluss", "Wann ist heute Schule aus"],
  ["ausfall", "Ausfälle", "Fällt Unterricht aus"],
  ["klausur", "Nächste Klausur", "Wann ist die nächste Klausur"],
  ["hausaufgaben", "Hausaufgaben", "Was sind meine Hausaufgaben"],
];
// Fertige Kurzbefehle als iCloud-Links: tippen, „Hinzufügen“, fertig. "frag" versteht jede Frage, die anderen sind je eine Frage.
// Anlegen und teilen geht nur auf einem iPhone oder Mac, die Anleitung steht in docs/kurzbefehle.md
const SHORTCUT_LINKS = {
  frag: "https://www.icloud.com/shortcuts/a195f828e0d041aeafed2814a2e8b93a",
  naechste: "https://www.icloud.com/shortcuts/3971bd9263204f058492c3ba0df2d8c5",
  raum: "https://www.icloud.com/shortcuts/f147b44bba684a6ebae22879780e9a7d",
  heute: "https://www.icloud.com/shortcuts/f8b1d85e63d94c91828bb0655d3db25a",
  morgen: "https://www.icloud.com/shortcuts/753b749e34f64c72837d5c7d347a22b5",
  schluss: "https://www.icloud.com/shortcuts/a4f23876b3a44c9a920d3f89e860dc46",
  ausfall: "https://www.icloud.com/shortcuts/4741cfac574740f6b2534605a70b4c42",
  klausur: "https://www.icloud.com/shortcuts/7f21294cba9949598bf3a2170ddf8432",
  hausaufgaben: "https://www.icloud.com/shortcuts/f995539a79f94d7089ba194754cea649",
};
const shortcutLink = code => /^https:\/\/www\.icloud\.com\/shortcuts\/[0-9a-f]{32}$/.test(SHORTCUT_LINKS[code] || "") ? SHORTCUT_LINKS[code] : "";
// Frei gesprochene Fragen ("wann hab ich heute aus?") einer Frage zuordnen. Die Reihenfolge zählt:
// "was habe ich morgen auf" sind Hausaufgaben, nicht der Plan von morgen
const UNDERSTAND = [
  [/hausaufgab|aufgaben|\bauf\b\W*$|homework|assignment/, "hausaufgaben"],
  [/klausur|klassenarbeit|arbeit|\btest|prüfung|exam/, "klausur"],
  [/fällt|fallt|ausfall|entfällt|entfall|vertret|cancel/, "ausfall"],
  [/\braum|\bsaal|\bwohin\b|\bwo\b|\broom\b|\bwhere\b/, "raum"],
  [/schluss|wann.*\baus\b|feierabend|wie lange noch|wann.*(fertig|frei|ende)|when.*(done|finish|over)|end of/, "schluss"],
  [/morgen|tomorrow/, "morgen"],
  [/heute|tag\b|today|my day/, "heute"],
];
const understand = text => (UNDERSTAND.find(([re]) => re.test(String(text).toLowerCase())) || [0, "naechste"])[1];
const QUESTION_ALIAS = { next: "naechste", nächste: "naechste", room: "raum", saal: "raum", today: "heute", tomorrow: "morgen", end: "schluss", cancelled: "ausfall", ausfälle: "ausfall", exam: "klausur", exams: "klausur", homework: "hausaufgaben" };
const where = p => p.room ? tr(" in {r}", { r: p.room }) : "";
// Mitten im Satz: "heute", "morgen" oder "am Mo, 21. Dez"
const spoken = (d, today) => { const n = dayDiff(today, d); return n === 0 ? tr("heute") : n === 1 ? tr("morgen") : tr("am {d}", { d: dayName(d) }); };
const until = (d, today) => { const n = dayDiff(today, d); return n === 0 ? tr("heute") : n === 1 ? tr("morgen") : dayName(d); };
// An freien Tagen: wann es weitergeht
function ahead(d, today) {
  const n = nextSchoolDay(addDays(d, 1)), first = n && active(planDay(n))[0];
  return first ? " " + tr("Weiter geht es {d} um {t}", { d: spoken(n, today), t: hm(first.s) }) + "." : "";
}
function dayText(d, today) {
  const list = planDay(d), real = active(list), label = dayLabel(d, today), hol = holidayOn(d);
  if (!real.length) return (hol && !(isOwnPlan() && hol.a === hol.b) ? tr("{d} sind Ferien: {n}.", { d: label, n: hol.name }) : tr("{d} ist kein Unterricht.", { d: label })) + ahead(d, today);
  const gone = list.filter(p => p.kind === "cancel").map(p => subject(p).name), names = [...new Set(real.map(p => subject(p).name))];
  return [tr("{d} von {a} bis {b}: {l}.", { d: label, a: hm(real[0].s), b: hm(Math.max(...real.map(p => p.e))), l: names.join(", ") }),
    gone.length ? tr("Es entfällt {l}.", { l: gone.join(", ") }) : ""].filter(Boolean).join(" ");
}
const questionCode = question => QUESTION_ALIAS[question] || (QUESTIONS.some(x => x[0] === question) ? question : understand(question));
// Abkürzungen aus Untis-Texten (Hausaufgaben) ausschreiben, damit Siri sie richtig vorliest
const SPEAK = {
  de: [[/\bS\.\s*(?=\d)/g, "Seite "], [/\bNr\.\s*/g, "Nummer "], [/\bAufg\.\s*/g, "Aufgabe "], [/\bz\.\s?B\./g, "zum Beispiel"], [/\bbzw\./g, "beziehungsweise"],
    [/\busw\./g, "und so weiter"], [/\bggf\./g, "gegebenenfalls"], [/\bStd\./g, "Stunden"], [/\bMin\./g, "Minuten"], [/\bAB\b/g, "Arbeitsblatt"], [/\bHA\b/g, "Hausaufgabe"]],
  en: [[/\bp\.\s*(?=\d)/g, "page "], [/\bpp\.\s*/g, "pages "], [/\bEx\.\s*/gi, "exercise "], [/\bNo\.\s*(?=\d)/g, "number "], [/\be\.g\./g, "for example"]],
};
const speakable = text => (SPEAK[LANG] || []).reduce((s, [re, to]) => s.replace(re, to), text).replace(/\.\.+/g, ".").replace(/\s{2,}/g, " ").trim();
function siriAnswer(question, view) {
  SPOKEN = true;
  try {
    // Kam WebUntis nicht rechtzeitig und ist der letzte Stand alt, sagt Siri, von wann er ist
    const at = store.ok ? toInt(new Date(store.ok)) : 0, old = at && Date.now() - store.ok > 3 * 36e5 && hasLogin() && !S.demo;
    const note = old ? " " + tr("Das ist der Stand von {d}, {t} Uhr.", { d: at === view.today ? tr("heute") : dayName(at), t: hm(new Date(store.ok).getHours() * 100 + new Date(store.ok).getMinutes()) }) : "";
    return speakable(answer(questionCode(question), view)) + note;
  } finally { SPOKEN = false; }
}
function answer(q, view) {
  const { today, t } = view;
  if (!hasLogin()) return tr("Gong ist noch nicht eingerichtet. Öffne Gong in Scriptable.");
  if (q === "heute") return dayText(today, today);
  if (q === "morgen") return dayText(addDays(today, 1), today);
  if (q === "schluss") {
    const real = active(planDay(today)), last = real.length ? Math.max(...real.map(p => p.e)) : 0;
    if (last > t) return tr("Noch {d}, dann hast du um {t} Schluss.", { t: hm(last), d: duration(mins(last) - mins(t)) });
    return (real.length ? tr("Heute ist schon Schluss.") : tr("Heute ist kein Unterricht.")) + ahead(today, today);
  }
  if (q === "ausfall") {
    const gone = upcoming(today, t, 14, p => p.kind === "cancel");
    if (!gone.length && isOwnPlan()) return tr("Du hast keinen Ausfall markiert. Von selbst erkennt Gong bei einem eigenen Plan keine.");
    if (!gone.length) return tr("In den nächsten zwei Wochen fällt nichts aus.");
    return tr("Es entfällt: {l}.", { l: gone.slice(0, 4).map(p => tr("{n} {d} um {t}", { n: subject(p).name, d: spoken(p.d, today), t: hm(p.s) })).join(", ") }) + (gone.length > 4 ? " " + tr("Und {n} weitere.", { n: gone.length - 4 }) : "");
  }
  if (q === "klausur") {
    const p = view.exam;
    return p ? tr("Klausur {n} {d} um {t}.", { n: subject(p).name, d: spoken(p.d, today), t: hm(p.s) }) + (dayDiff(today, p.d) > 1 ? " " + tr("Das ist {w}.", { w: inDays(dayDiff(today, p.d)) }) : "") : tr("In den nächsten Wochen ist keine Klausur eingetragen.");
  }
  if (q === "hausaufgaben") {
    if (isOwnPlan()) return tr("Hausaufgaben kennt Gong bei einem eigenen Plan nicht.");
    const open = extra.homework.filter(h => !h.done && h.due >= today);
    if (!open.length) return tr("Du hast keine offenen Hausaufgaben.");
    return open.slice(0, 3).map(h => tr("{n} bis {d}: {x}", { n: subject({ subj: h.subj }).name, d: until(h.due, today), x: clip(h.text, 120).replace(/[.!]$/, "") })).join(". ") + ".";
  }
  if (q === "raum") {
    // Kurz nach dem Klingeln ist man noch auf dem Weg zur laufenden Stunde, danach zählt die nächste
    const now = view.next, p = now && view.running && mins(t) - mins(now.s) >= 10 ? active(view.open).find(x => x.s >= now.e) : now;
    if (!p) return now ? tr("Danach hast du Schluss.") : tr("Es ist kein Unterricht eingetragen.");
    const x = { n: subject(p).name, d: spoken(view.day, today), t: hm(p.s), r: p.room };
    return p.room ? tr("Raum {r}: {n} {d} um {t}.", x) : tr("Für {n} {d} um {t} ist kein Raum eingetragen.", x);
  }
  // naechste und alles Unbekannte
  const p = view.next;
  if (!p) return tr("Es ist kein Unterricht eingetragen.");
  if (view.running) {
    const after = active(view.open)[1];
    return tr("Gerade hast du {n}{r} bis {e}.", { n: subject(p).name, r: where(p), e: hm(p.e) }) + (after ? " " + tr("Danach {n} um {t}{r}.", { n: subject(after).name, t: hm(after.s), r: where(after) }) : " " + tr("Danach hast du Schluss."));
  }
  return tr("{d} um {t}: {n}{r}.", { d: dayLabel(view.day, today), t: hm(p.s), n: subject(p).name, r: where(p) });
}
