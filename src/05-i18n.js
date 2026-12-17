// ---------- Sprachen ----------
// Texte stehen im Code auf Deutsch. tr() sucht die Übersetzung, fehlt sie, bleibt es Deutsch.
// Platzhalter in geschweiften Klammern: tr("in {n} Tagen", { n: 3 })
// Neue Sprache: ein Objekt wie EN anlegen, in LANGS eintragen, fertig. Der Test prüft, dass nichts fehlt.
const LANGS = { de: ["Deutsch", null], en: ["English", () => EN] };
let LANG = "de", DICT = null;
let DAYS = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
let MONTHS = ["Jan", "Feb", "März", "Apr", "Mai", "Juni", "Juli", "Aug", "Sep", "Okt", "Nov", "Dez"];
// Ausgeschrieben für Siri, sonst liest sie "Dez" statt "Dezember"
const LONG_NAMES = {
  de: [["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"], ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"]],
  en: [["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]],
};
// true, solange eine Antwort für Siri entsteht
let SPOKEN = false;
const DATE_NAMES = {
  de: [DAYS, MONTHS],
  en: [["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], ["Jan", "Feb", "Mar", "Apr", "May", "June", "July", "Aug", "Sep", "Oct", "Nov", "Dec"]],
};
function tr(text, vars) {
  let out = (DICT && DICT[text]) || text;
  if (vars) out = out.replace(/\{(\w+)\}/g, (m, k) => k in vars ? vars[k] : m);
  return out;
}
// "auto" folgt der Sprache des iPhones
function setLang(choice) {
  let lang = choice && LANGS[choice] ? choice : "de";
  if (!choice || choice === "auto") {
    const pref = (typeof Device !== "undefined" && Device.preferredLanguages ? Device.preferredLanguages() : []).concat([Device.language ? Device.language() : "de"]);
    lang = pref.map(l => String(l).slice(0, 2).toLowerCase()).find(l => LANGS[l]) || "en";
  }
  LANG = lang;
  DICT = LANGS[lang][1] ? LANGS[lang][1]() : null;
  [DAYS, MONTHS] = DATE_NAMES[lang] || DATE_NAMES.en;
}
