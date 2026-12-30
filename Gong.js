// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: yellow; icon-glyph: bell;

// Gong: Stundenplan-Widgets für WebUntis und Schulmanager Online. Inoffiziell, nicht mit den Anbietern verbunden.
// Diese Datei wird aus src/ gebaut (node build.mjs).
// Copyright (C) 2026 LeviiiCraft. Alle Rechte vorbehalten. Private Nutzung erlaubt, Weitergabe nur mit Erlaubnis:
// https://github.com/LeviiiCraft/gong-untis-widget/blob/main/LICENSE

const VERSION = "1.17.1";
// Zeigt, was noch niemand mit echtem Konto bestätigt hat. Nur im Branch beta an
const BETA = true;
// Mehrere Kinder in einem Elternkonto sind noch mit keinem echten Konto bestätigt, deshalb nur in der Beta. Kinder mit eigenem Login (S.accounts) gehen überall
const MULTI = BETA;
const KIDS_BETA = "Mehrere Kinder in einem Elternkonto gehen gerade nur in der Beta: gong-widget.github.io/beta", BETA_PAGE = "https://gong-widget.github.io/beta";
const REPO = "LeviiiCraft/gong-untis-widget";

// Farben für Fächer: [hell, dunkel, dunkle Schrift]
const PALETTE = [
  ["#FF6A63", "#DC2F3E"], ["#FF9550", "#E8591C"], ["#FFD84A", "#FBB016", true], ["#7CCB4B", "#3E9A2B"],
  ["#22BFA9", "#0B8C7D"], ["#3DB4F7", "#1682CF"], ["#4F86FF", "#2450DB"], ["#7A78FF", "#4B43D6"],
  ["#A77BFF", "#7340E0"], ["#FF7AB2", "#D93A82"], ["#B9835A", "#885636"], ["#A3968A", "#776B60"],
  ["#7E9689", "#566B5F"], ["#7F93B5", "#566B90"], ["#66748E", "#434E64"],
];
const ICONS = [
  "book.fill", "text.book.closed.fill", "character.book.closed.fill", "quote.bubble.fill", "globe.europe.africa.fill", "x.squareroot",
  "function", "flask.fill", "testtube.2", "atom", "leaf.fill", "building.columns.fill", "map.fill", "cpu.fill",
  "chevron.left.forwardslash.chevron.right", "desktopcomputer", "music.note", "paintpalette.fill", "figure.run", "bubble.left.and.bubble.right.fill",
  "heart.fill", "eurosign.circle.fill", "theatermasks.fill", "person.3.fill", "hammer.fill", "star.fill",
];
// Erkennung von Fächern: [Muster, Name, Kurzname, Farbe, Symbol]. Geprüft wird "kürzel|langname" in Kleinbuchstaben
const RULES = [
  [/chem.*(lab|prakt|üb)|^ch?e?-?lü/, "Chemie Labor", "Labor", 4, "testtube.2"],
  [/hard/, "IT-Hardware", "IT-HW", 14, "cpu.fill"],
  [/soft/, "IT-Software", "IT-SW", 13, "chevron.left.forwardslash.chevron.right"],
  [/gemeinschaftsk|^g-?gk\b|^ggk/, "GGK", "GGK", 10, "building.columns.fill"],
  [/deutsch|german|^(d|de|deu)\b/, "Deutsch", "Deutsch", 0, "text.book.closed.fill"],
  [/math|^(m|ma|mat)\b/, "Mathe", "Mathe", 6, "x.squareroot"],
  [/englis|^(e|en|eng)\b/, "Englisch", "Englisch", 2, "globe.europe.africa.fill"],
  [/franz|french|^(f|fr|frz)\b/, "Französisch", "Franz.", 7, "quote.bubble.fill"],
  [/latein|latin|^(l|lat)\b/, "Latein", "Latein", 11, "character.book.closed.fill"],
  [/spanis|spanish|^(spa|span)\b/, "Spanisch", "Spanisch", 1, "quote.bubble.fill"],
  [/chemie|chemistry|^(c|ch|che)\b/, "Chemie", "Chemie", 5, "flask.fill"],
  [/physik|physics|^(ph|phy)\b/, "Physik", "Physik", 8, "atom"],
  [/biolog|^(b|bi|bio)\b/, "Biologie", "Bio", 3, "leaf.fill"],
  [/geschicht|history|^(hi|his|hist)\b|^(g|ge|ges|gesch)\b/, "Geschichte", "Gesch.", 10, "building.columns.fill"],
  [/geogra|erdkunde|^(geo|ek|gwk)\b/, "Geographie", "Geo", 3, "map.fill"],
  [/politi|sozialk|civics|citizenship|^(pol|powi|sk|gk|wbs)\b/, "Politik", "Politik", 1, "person.3.fill"],
  [/wirtschaft|econom|business|^(wi|wir|bwl|vwl|rw)\b/, "Wirtschaft", "Wirt.", 13, "eurosign.circle.fill"],
  [/informatik|comput|^(cs|ict)\b|^(inf|if|info|it)\b/, "Informatik", "Info", 14, "desktopcomputer"],
  [/ethik|ethics|philos|^(eth|et|pp)\b/, "Ethik", "Ethik", 11, "bubble.left.and.bubble.right.fill"],
  [/relig|^(rel|rk|rev|ev|kr|er)\b/, "Religion", "Reli", 11, "heart.fill"],
  [/musik|music|^(mu|mus)\b/, "Musik", "Musik", 9, "music.note"],
  [/kunst|\bart\b|^(bk|ku|kun|be)\b/, "Kunst", "Kunst", 9, "paintpalette.fill"],
  [/sport|physical ed|^(pe)\b|^(s|sp|spo|bsp)\b/, "Sport", "Sport", 12, "figure.run"],
  [/technik|werken|^(te|nwt|aes)\b/, "Technik", "Technik", 14, "hammer.fill"],
  [/psycho|^(psy|pu)\b/, "Psychologie", "Psycho", 9, "heart.fill"],
  [/theater|theatre|drama|^(dsp|th)\b/, "Theater", "Theater", 0, "theatermasks.fill"],
];

const TAGS = { cancel: "Entfällt", exam: "Klausur", room: "Neuer Raum", subst: "Geändert", shift: "Verlegt", add: "Zusatz", event: "Termin" };
const VIEWS = { jetzt: "Jetzt", tag: "Tag", woche: "Woche", countdown: "Countdown", ausfall: "Ausfälle", klausur: "Klausuren" };
const DEFAULTS = { small: "jetzt", medium: "tag", large: "woche", extraLarge: "woche" };

// Designs: [Name, Verlauf oben, Verlauf unten]. "auto" folgt hell und dunkel von iOS
const THEMES = {
  auto: ["Automatisch", "#F4F6FA", "#151922"],
  hell: ["Hell", "#FFFFFF", "#EEF1F7"],
  dunkel: ["Dunkel", "#1B1F2A", "#101319"],
  schwarz: ["Schwarz", "#000000", "#000000"],
  mitternacht: ["Mitternacht", "#2B3A8C", "#0B1030"],
  ozean: ["Ozean", "#0E7C9B", "#0A2A4A"],
  wald: ["Wald", "#2F7A56", "#0E2B25"],
  abendrot: ["Abendrot", "#E0564A", "#4A1D4F"],
  glas: ["Glas", "#5B6475", "#2A303C"],
  eigen: ["Eigenes", "#FF7A59", "#6A3DE8"],
};
// Glas: ab iOS 27.2 zeigt das Widget den Hintergrund durch, iOS legt seinen Glas-Effekt darüber
const GLASS_FROM = 27.2;
const SOUNDS = { default: "Standard", popup: "Pop", event: "Ereignis", complete: "Fertig", piano_success: "Klavier", none: "Lautlos" };

const DEFAULT_SETTINGS = {
  school: null, person: null, demo: false, blocked: false, refused: null, ready: false,
  subjects: {}, teachers: {}, views: {}, kids: [], accounts: [], draft: null, nick: "", updates: true, lang: "auto",
  // Mitteilungen: Uhrzeiten als 1930 für 19:30, Ruhezeit von quietFrom bis quietTo, exams = Tage vorher (0 = aus)
  push: { changes: true, evening: true, hour: 19, morning: false, morningAt: 630, exams: 2, homework: true, news: true, inbox: true, grades: true, updates: true, quiet: true, quietFrom: 2200, quietTo: 630, sound: "default", rich: true },
  // Anpassungen: was die Widgets zeigen, eigene Designfarben, Akzentfarbe der App
  look: { teacher: true, room: true, past: true, saturday: "auto", colors: ["#FF7A59", "#6A3DE8"], accent: "#FFC93C" },
};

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

// ---------- English ----------
// Schlüssel sind die deutschen Texte aus dem Code. Fehlt einer, zeigt Gong Deutsch, der Test meldet es.
const EN = {
  // Datum und Zeit
  "Heute": "Today", "Morgen": "Tomorrow", "heute": "today", "morgen": "tomorrow", "in {n} Tagen": "in {n} days", "am {d}": "on {d}",
  "1 Tag": "1 day", "{n} Tage": "{n} days", "Tage": "days", "{m} Min.": "{m} min", "{h} Std.": "{h} h", "bis": "to", "KW {n}": "Week {n}",
  "{a} bis {b}": "{a} to {b}", "bis {t}": "until {t}", "bis {d}": "until {d}", "in {d}": "in {d}", "{d} ab {t}": "{d} from {t}",
  // Ansichten, Designs, Markierungen
  "Jetzt": "Now", "Tag": "Day", "Woche": "Week", "Countdown": "Countdown", "Ausfälle": "Cancelled", "Klausuren": "Exams",
  "Automatisch": "Automatic", "Hell": "Light", "Dunkel": "Dark", "Schwarz": "Black", "Mitternacht": "Midnight", "Ozean": "Ocean", "Wald": "Forest", "Abendrot": "Sunset", "Glas": "Glass", "Eigenes": "Custom",
  "Entfällt": "Cancelled", "Klausur": "Exam", "Neuer Raum": "New room", "Geändert": "Changed", "Verlegt": "Moved", "Zusatz": "Extra", "Termin": "Event",
  "Standard": "Default", "Pop": "Pop", "Ereignis": "Event", "Fertig": "Done", "Klavier": "Piano", "Lautlos": "Silent",
  "Klein": "Small", "Mittel": "Medium", "Groß": "Large", "Immer": "Always", "Nie": "Never",
  "1 Ausfall": "1 cancellation", "{n} Ausfälle": "{n} cancellations", "Stunde": "lesson", "Stunden": "lessons",
  // Fächer
  "Chemie Labor": "Chemistry Lab", "Labor": "Lab", "IT-Hardware": "IT Hardware", "IT-HW": "IT-HW", "IT-Software": "IT Software", "IT-SW": "IT-SW", "GGK": "GGK",
  "Deutsch": "German", "Mathe": "Maths", "Englisch": "English", "Französisch": "French", "Franz.": "French", "Latein": "Latin", "Spanisch": "Spanish",
  "Chemie": "Chemistry", "Physik": "Physics", "Biologie": "Biology", "Bio": "Bio", "Geschichte": "History", "Gesch.": "History", "Geographie": "Geography", "Geo": "Geo",
  "Politik": "Politics", "Wirtschaft": "Economics", "Wirt.": "Econ", "Informatik": "Computing", "Info": "Computing", "Ethik": "Ethics", "Religion": "Religion", "Reli": "RE",
  "Musik": "Music", "Kunst": "Art", "Sport": "PE", "Technik": "Technology", "Psychologie": "Psychology", "Psycho": "Psych", "Theater": "Drama",
  // Widgets
  "Stand {t}": "As of {t}", "Gleich, in {m} Min.": "Soon, in {m} min", "noch {m} Min.": "{m} min left", "Schluss": "Done for the day", "Danach Schluss": "Then you're done",
  "entfällt": "cancelled", "frei": "free", "Ferien": "Holidays", "Raum neu": "New room", "bis Schluss": "until done", "bis Beginn": "until start", "Frei": "Free",
  "Wochenende": "Weekend", "Keine Klausur": "No exams", "Alles normal": "All normal", "nichts eingetragen": "nothing scheduled", "nächste 2 Wochen": "next 2 weeks",
  "Änderungen": "Changes", "Ausfälle und Änderungen": "Cancellations and changes", "Sonst nichts in den nächsten 8 Wochen": "Nothing else in the next 8 weeks",
  "Nächste Klausur": "Next exam", "Dann {n}": "Then {n}", "Klausur {n}": "{n} exam", "{n} entfällt": "{n} cancelled",
  "Öffne Gong in Scriptable, um es einzurichten": "Open Gong in Scriptable to set it up", "Anmeldung abgelehnt. Öffne Gong und melde dich neu an": "Login rejected. Open Gong and sign in again",
  "{p} ist gerade nicht erreichbar": "{p} can't be reached right now", "Kein Unterricht eingetragen": "No lessons scheduled",
  // Mitteilungen
  "{n} in {r}": "{n} in {r}", "{n} verlegt auf {t}": "{n} moved to {t}", "{n} zusätzlich": "{n} added", "{n} geändert": "{n} changed",
  "1 Änderung": "1 change", "{n} Änderungen": "{n} changes", "Plan ansehen": "View plan", "Es ist kein Unterricht mehr eingetragen.": "No lessons are scheduled any more.",
  "{d}: doch Unterricht": "{d}: lesson is back on", "{t} {n} findet statt.": "{t} {n} is happening.", "Neue Hausaufgabe: {n}": "New homework: {n}", "Alle Hausaufgaben": "All homework",
  "Nachricht der Schule": "Message from school", "Nachricht von {n}": "Message from {n}", "Neue Nachricht": "New message", "Hausaufgaben: {l}": "Homework: {l}",
  "{d} {a} bis {b}": "{d} {a} to {b}", "{n} entfällt heute": "{n} cancelled today", "Alles nach Plan.": "Everything as planned.", "Klausur {n} um {t}": "{n} exam at {t}",
  "Heute {a} bis {b}, zuerst {n}": "Today {a} to {b}, first {n}", "Klausur {n} {w}": "{n} exam {w}", "Hausaufgaben": "Homework", "Nachrichten der Schule": "School messages",
  "Posteingang": "Inbox", "Nichts eingetragen": "Nothing scheduled", "Gong ist bereit": "Gong is ready",
  "So sehen deine Mitteilungen aus. Halte sie gedrückt für die Gong-Ansicht.": "This is what your notifications look like. Press and hold for the Gong view.",
  // Siri "Nächste Stunde": "Next lesson",
  " in {r}": " in {r}", "{d} sind Ferien: {n}.": "{d} is a holiday: {n}.", "{d} ist kein Unterricht.": "{d} there are no lessons.", "{d} von {a} bis {b}: {l}.": "{d} from {a} to {b}: {l}.",
  "Es entfällt {l}.": "Cancelled: {l}.", "Gong ist noch nicht eingerichtet. Öffne Gong in Scriptable.": "Gong isn't set up yet. Open Gong in Scriptable.",
  "Noch {d}, dann hast du um {t} Schluss.": "{d} to go, you're done at {t}.", "Heute ist schon Schluss. {d} geht es um {t} los.": "You're done for today. {d} you start at {t}.",
  "Heute ist kein Unterricht.": "There are no lessons today.", "In den nächsten zwei Wochen fällt nichts aus.": "Nothing is cancelled in the next two weeks.", "Es entfällt: {l}.": "Cancelled: {l}.",
  "{n} {d} um {t}": "{n} {d} at {t}", "Und {n} weitere.": "And {n} more.", "Klausur {n} {d} um {t}.": "{n} exam {d} at {t}.", "Das ist {w}.": "That's {w}.",
  "In den nächsten Wochen ist keine Klausur eingetragen.": "No exams are scheduled for the next few weeks.", "Du hast keine offenen Hausaufgaben.": "You have no open homework.",
  "{n} bis {d}: {x}": "{n} due {d}: {x}", "Es ist kein Unterricht eingetragen.": "No lessons are scheduled.", "Gerade hast du {n}{r} bis {e}.": "You have {n}{r} until {e}.",
  "Danach {n} um {t}{r}.": "Then {n} at {t}{r}.", "Danach hast du Schluss.": "Then you're done.", "{d} um {t}: {n}{r}.": "{d} at {t}: {n}{r}.",
  // Ohne Konto
  "Deine Schule zeigt ohne Konto keine Klassen.": "Your school doesn't show any classes without an account.", "Ohne Konto": "Without an account",
  "Deine Schule hat den Zugang ohne Konto nicht freigegeben. Melde dich mit deinem Login an.": "Your school hasn't enabled access without an account. Sign in with your login.",
  "Ohne Konto zeigt WebUntis keine Hausaufgaben.": "WebUntis doesn't show homework without an account.",
  "Gong zeigt den Plan der ganzen Klasse, auch mit Kursen, die du nicht hast.": "Gong shows the whole class's timetable, including courses you don't take.",
  // Schulportal Hessen
  "Das Schulportal Hessen ist gerade nicht erreichbar. Versuch es später noch mal.": "Schulportal Hessen isn't available right now. Try again later.",
  "Das Schulportal hat anders geantwortet als erwartet ({w}).": "The Schulportal answered differently than expected ({w}).",
  "Zu viele falsche Versuche. Warte {n} Sekunden und versuch es dann noch mal.": "Too many failed attempts. Wait {n} seconds, then try again.",
  "Plan der Klasse": "Class timetable", "Mein persönlicher Plan": "My personal timetable", "Welcher Plan?": "Which timetable?",
  "Im Schulportal steht kein Stundenplan, den Gong lesen kann.": "There is no timetable in the Schulportal that Gong can read.",
  "Zu deinem Plan fehlen die Uhrzeiten. Melde dich in Gong unter Mehr neu an.": "Your timetable has no lesson times. Sign in again in Gong under More.",
  "Benutzername oder Passwort stimmt nicht, oder es ist die falsche Schule. Der Benutzername ist meistens vorname.nachname.": "Wrong username or password, or it's the wrong school. The username is usually firstname.lastname.",
  "Stimmt dein persönlicher Plan nicht ganz, nimm den der Klasse. Danach wählst du deine Kurse.": "If your personal timetable isn't quite right, use the class one. You then choose your courses.",
  "Wann sind die Stunden?": "When are your lessons?", "Im Schulportal stehen keine Uhrzeiten. Fang oben an: Änderst du eine Zeit, rücken die danach mit.": "The Schulportal doesn't list lesson times. Start at the top: when you change a time, the later ones move along.",
  "{n}. Stunde": "Lesson {n}", "Beginn": "Start", "Ende": "End", "Eine Stunde endet zu spät oder fängt zu früh an. Schau die Zeiten noch mal durch.": "A lesson ends too late or starts too early. Check the times again.",
  "Welche Kurse hast du?": "Which courses do you take?", "Diese Kurse finden gleichzeitig mit anderen statt. Tippe alle an, in die du gehst. Die anderen blendet Gong aus.": "These courses run at the same time as others. Tap all the ones you take. Gong hides the rest.",
  "Alle zeigen": "Show all",
  // IServ
  "IServ, EduPage oder Adresse eingeben": "Enter IServ, EduPage or address", "Öffne WebUntis, IServ oder EduPage im Browser und kopier die Adresse hierher. Bei IServ geht auch deine IServ-Mailadresse, bei EduPage und DieSchulApp einfach der Name des Portals.": "Open WebUntis, IServ or EduPage in your browser and copy the address here. For IServ, your IServ email address works too, for EduPage and DieSchulApp just type the name.",
  "Unter dieser Adresse findet Gong weder WebUntis noch IServ oder EduPage. Sie sieht etwa so aus: schule.webuntis.com, schule.de oder schule.edupage.org": "Gong can't find WebUntis, IServ or EduPage at this address. It looks like this: school.webuntis.com, school.de or school.edupage.org",
  "In diesem IServ-Plan stehen keine Uhrzeiten. Fang oben an: Änderst du eine Zeit, rücken die danach mit.": "This IServ timetable doesn't list lesson times. Start at the top: when you change a time, the later ones move along.",
  "Benutzername oder Passwort stimmt nicht. Der Benutzername ist meistens vorname.nachname, wie auf der IServ-Seite deiner Schule.": "Wrong username or password. The username is usually firstname.lastname, as on your school's IServ page.",
  "IServ leitet zu einer fremden Anmeldung weiter ({w}). Das kann Gong noch nicht.": "IServ redirects to an external sign-in ({w}). Gong can't do that yet.", "IServ bekommt gerade zu viele Anfragen. Versuch es in ein paar Minuten noch mal.": "IServ is getting too many requests right now. Try again in a few minutes.",
  "IServ hat anders geantwortet als erwartet ({w}).": "IServ responded differently than expected ({w}).", "IServ hat dein Konto nach zu vielen Versuchen kurz gesperrt. Warte ein paar Minuten.": "IServ briefly locked your account after too many attempts. Wait a few minutes.",
  "Du hast in IServ noch das Startpasswort. Ändere es zuerst auf der Seite deiner Schule.": "You still have the initial IServ password. Change it on your school's page first.",
  "In IServ ist kein Stundenplan freigeschaltet, den Gong lesen kann.": "IServ has no timetable enabled that Gong can read.", "IServ hat keinen Stundenplan geschickt": "IServ didn't send a timetable", "Vertretung": "Substitution",
  // DieSchulApp
  "DieSchulApp hat anders geantwortet als erwartet ({w}).": "DieSchulApp responded differently than expected ({w}).", "DieSchulApp bekommt gerade zu viele Anfragen. Versuch es in ein paar Minuten noch mal.": "DieSchulApp is getting too many requests right now. Try again in a few minutes.",
  "Dein Konto bei DieSchulApp verlangt einen zweiten Faktor. Das kann Gong noch nicht.": "Your DieSchulApp account requires a second factor. Gong can't do that yet.",
  "Deine Schule hat den Stundenplan in DieSchulApp nicht freigegeben.": "Your school hasn't enabled the timetable in DieSchulApp.", "In DieSchulApp ist dir noch kein Kurs zugeordnet.": "You haven't been assigned to a course in DieSchulApp yet.",
  "DieSchulApp hat keinen Stundenplan geschickt": "DieSchulApp didn't send a timetable",
  // EduPage
  "Diese EduPage-Adresse gibt es nicht. Prüf sie noch mal oder gib nur „edupage“ ein.": "This EduPage address doesn't exist. Check it again or just type “edupage”.",
  "EduPage hat die Anmeldung abgelehnt ({w}). Prüfe Benutzername, Passwort und Schule.": "EduPage rejected the sign-in ({w}). Check your username, password and school.",
  "EduPage will gerade prüfen, ob du ein Mensch bist. Melde dich einmal im Browser bei EduPage an, warte ein paar Minuten und versuch es dann noch mal.": "EduPage wants to check that you're human. Sign in to EduPage once in your browser, wait a few minutes and then try again.",
  "Dein EduPage-Konto verlangt einen zweiten Faktor. Das kann Gong noch nicht.": "Your EduPage account requires a second factor. Gong can't do that yet.",
  "Anmelden mit Google, Microsoft oder zweitem Faktor geht bei EduPage noch nicht.": "Signing in with Google, Microsoft or a second factor doesn't work for EduPage yet.",
  "EduPage hat anders geantwortet als erwartet ({w}).": "EduPage responded differently than expected ({w}).", "EduPage hat keinen Stundenplan geschickt": "EduPage didn't send a timetable",
  "EduPage leitet zu einer fremden Seite weiter ({w}). Das kann Gong noch nicht.": "EduPage redirects to an external page ({w}). Gong can't do that yet.", "statt {f}": "instead of {f}",
  // Sdui
  "{p}-Diagnose kopieren": "Copy {p} diagnostics", "Enthält nur, wo Gong nach dem Plan gesucht hat, wie viele Stunden angekommen sind und wie die Datenfelder heißen. Keine Namen, keine Fächer, kein Login.": "Only contains where Gong looked for the timetable, how many lessons arrived and what the data fields are called. No names, no subjects, no login.", "Kopiert": "Copied",
  "Sdui antwortet gerade nicht richtig ({w}).": "Sdui isn't responding properly right now ({w}).", "Sdui hat keinen Stundenplan geschickt": "Sdui didn't send a timetable",
  "Sdui hat die Anmeldung abgelehnt ({w}). Prüfe Login und Schule. Steht bei euch „Einloggen mit Sdui“, geht es noch nicht.": "Sdui rejected the sign-in ({w}). Check your login and school. If your school shows “Einloggen mit Sdui”, it doesn't work yet.",
  "Hausaufgaben kann Gong aus {p} noch nicht laden.": "Gong can't load homework from {p} yet.",
  // Schulmanager und Anmeldung mit Schlüssel
  "Schulmanager antwortet gerade nicht richtig (Fehler {n}).": "Schulmanager isn't responding properly right now (error {n}).", "Schulmanager hat keinen Stundenplan geschickt": "Schulmanager didn't send a timetable",
  "Schulmanager hat keine Uhrzeiten zu den Stunden geschickt": "Schulmanager didn't send lesson times", "Aufgegeben am {d}": "Set on {d}", "WebUntis hat keine Sitzung geöffnet": "WebUntis didn't open a session",
  "E-Mail oder Passwort stimmt nicht, oder es ist die falsche Schule.": "Wrong email or password, or the wrong school.", "Benutzername oder Schlüssel stimmt nicht.": "Wrong username or key.",
  "Der Code stimmt nicht oder ist abgelaufen.": "The code is wrong or has expired.", "Die Uhr deines iPhones geht falsch. Stell sie auf automatisch und versuch es noch mal.": "Your iPhone's clock is off. Set it to automatic and try again.",
  "Bei WebUntis gibt es zu viele Treffer. Fehlt deine Schule, gib noch den Ort dazu ein.": "WebUntis has too many results. If your school is missing, add the town.",
  "Mit dem Schlüssel für die Untis-App. Das klappt auch, wenn du dich sonst über Microsoft, IServ oder mit Zwei-Faktor anmeldest.": "With the key for the Untis app. This also works if you normally sign in with Microsoft, IServ or two-factor.",
  "Öffne WebUntis im Browser und melde dich wie gewohnt an.": "Open WebUntis in your browser and sign in as usual.",
  "Tippe auf deinen Namen, dann auf „Freigaben“ und bei „Zugriff über Untis Mobile“ auf „Anzeigen“.": "Tap your name, then “Data access”, and “Display” next to “Access via Untis Mobile”.",
  "Übertrag Benutzername und Schlüssel hierher.": "Copy the username and key here.", "E-Mail oder Benutzername": "Email or username", "Schlüssel": "Key", "Gib Benutzername und Schlüssel ein.": "Enter your username and key.",
  "Anmelden über Microsoft oder IServ geht bei {p} noch nicht.": "Signing in with Microsoft or IServ doesn't work for {p} yet.", "Mit Passwort anmelden": "Sign in with password", "Microsoft, IServ oder Zwei-Faktor?": "Microsoft, IServ or two-factor?",
  "Der Schlüssel ist so geheim wie ein Passwort. Er bleibt im Schlüsselbund dieses iPhones, Gong schickt nur Einmalcodes daraus an {s}.": "The key is as secret as a password. It stays in this iPhone's keychain, Gong only sends one-time codes made from it to {s}.",
  "Dein Konto gehört zu einer Lehrkraft und zu mindestens einem Kind. Du kannst später im Plan wechseln.": "Your account belongs to a teacher and to at least one child. You can switch later in the timetable.",
  "Schulmanager hat dich angemeldet, aber an deinem Konto hängt kein Stundenplan. Frag deine Schule, ob es verknüpft ist.": "Schulmanager signed you in, but your account has no timetable. Ask your school whether it is linked.",
  "Zu deinem Konto gehören mehrere Kinder.": "Your account has several children.", "Dein Konto gehört zu einer Lehrkraft und zu mindestens einem Kind.": "Your account belongs to a teacher and to at least one child.",
  "Anmelden über IServ oder ein Schul-Login geht bei Schulmanager bisher nur in der Beta: gong-widget.github.io/beta": "Signing in with IServ or a school login only works in the beta for Schulmanager so far: gong-widget.github.io/beta",
  "Mehrere Kinder in einem Elternkonto gehen gerade nur in der Beta: gong-widget.github.io/beta": "Several children in one parent account only work in the beta right now: gong-widget.github.io/beta",
  "Schul-Login": "School login", "Deine Schule bietet diese Anmeldung bei Schulmanager nicht an.": "Your school doesn't offer this sign-in for Schulmanager.", "Geschafft": "Done", "Tippe jetzt oben auf „Close“, dann lädt Gong deinen Stundenplan.": "Now tap “Close” at the top and Gong will load your timetable.",
  "Die Anmeldung ist nicht bei Gong angekommen. Versuch es noch mal und schließ das Fenster erst, wenn dort „Geschafft“ steht.": "The sign-in didn't reach Gong. Try again and only close the window once it says “Done”.", "Schulmanager hat die Anmeldung gerade abgelehnt. Gong versucht es später noch mal. Eilt es, melde dich unter Mehr → Ändern neu an.": "Schulmanager just rejected the sign-in. Gong will try again later. If it's urgent, sign in again under More → Change.", "Schulmanager hat die Anmeldung nicht angenommen. Versuch es noch mal.": "Schulmanager didn't accept the sign-in. Please try again.",
  "Auf welche Schule geht {n}?": "Which school does {n} go to?", "Weiteres Kind hinzufügen": "Add another child", "Mit eigenem Login, auch an einer anderen Schule": "With its own login, also at another school",
  "Danach suchst du die Schule und meldest dich mit dem Login für dieses Kind an. Oben im Plan wechselst du dann zwischen den Kindern.": "Next, find the school and sign in with this child's login. You can then switch between the children at the top of the timetable.",
  "Die Vornamen bleiben auf diesem iPhone.": "The first names stay on this iPhone.", "Vorname vom Kind, das schon in Gong ist": "First name of the child already in Gong", "Vorname vom neuen Kind": "First name of the new child", "Trag bitte den Vornamen ein.": "Please enter the first name.",
  "{n} entfernen": "Remove {n}", "{n} entfernen?": "Remove {n}?", "Entfernen": "Remove", "Login und Plan von {n} werden von diesem iPhone gelöscht. Alles andere bleibt.": "The login and timetable for {n} will be deleted from this iPhone. Everything else stays.",
  "Zu diesem Login gehören mehrere Kinder. Wähl {n} aus.": "This login has several children. Choose {n}.", "Die Anmeldung wurde abgelehnt. Melde dich unter Mehr → Ändern neu an.": "The sign-in was rejected. Sign in again under More → Change.",
  "Wessen Stundenplan?": "Whose timetable?", "Welche Schule?": "Which school?", "Zu deinem Konto gehören mehrere Kinder. Nimm erst mal eins, zwischen den anderen wechselst du später im Plan.": "Your account has several children. Pick one for now, you can switch between them later in the timetable.", "Kind": "Child", "Kind {n}": "Child {n}", "Ich": "Me", "Ein Widget für jedes Kind": "A widget for each child", "Für welches Kind ist das Widget? Der Name kommt mit in den Parameter und steht dann oben im Widget.": "Which child is the widget for? The name becomes part of the parameter and appears at the top of the widget.", "So bekommt ein Widget seinen Parameter:": "How to give a widget its parameter:", "Mein eigener Plan": "My own timetable", "Sdui nennt zu deinem Konto mehrere Personen. Bist du selbst Schülerin oder Schüler, nimm deinen eigenen Plan.": "Sdui lists several people for your account. If you are a student yourself, choose your own timetable.", "Mit dieser E-Mail gibt es mehrere Konten.": "There are several accounts with this email.",
  "Code eingeben": "Enter code", "Code": "Code", "Dein Konto ist mit Zwei-Faktor geschützt. Der Code kommt per E-Mail oder aus deiner Authenticator-App.": "Your account is protected with two-factor. The code comes by email or from your authenticator app.",
  "Entweder ist nichts eingetragen, oder deine Schule zeigt Hausaufgaben in Schulmanager nicht an.": "Either nothing is entered, or your school doesn't show homework in Schulmanager.",
  // Untis
  "Kein persönlicher Stundenplan gefunden": "No personal timetable found", "Melde dich unter Mehr → Ändern noch mal an, dann kannst du deine Klasse auswählen.": "Sign in again under More → Change to choose your class.", "Welche Klasse?": "Which class?", "Dein Konto hat keinen eigenen Stundenplan. Gong zeigt dann den Plan deiner Klasse.": "Your account has no timetable of its own. Gong will show your class timetable instead.",
  "Eine Klasse zu diesem Konto war auch nicht zu finden.": "No class matching this account was found either.", "Untis hat keinen Stundenplan geschickt": "Untis didn't send a timetable",
  "Buch S. 84, Aufgaben 3 bis 6": "Book p. 84, exercises 3 to 6", "Vokabeln Unit 4 lernen": "Learn vocabulary for unit 4", "Erörterung fertig schreiben": "Finish the essay",
  "Wandertag": "School trip", "Am Freitag ist Wandertag. Treffpunkt 8:00 am Haupteingang.": "School trip on Friday. Meet at 8:00 at the main entrance.",
  "Elternsprechtag": "Parents' evening", "Die Anmeldung für den Elternsprechtag ist jetzt offen.": "Booking for parents' evening is now open.",
  "Krankheit": "Illness", "entschuldigt": "excused", "Arzttermin": "Doctor's appointment", "offen": "open",
  // App
  "Weiter geht es {d} um {t}": "Back {d} at {t}", "Beginn in {d}": "Starts in {d}", "Schluss in {d}": "Done in {d}",
  "Deine Schule bietet auch die Anmeldung mit {n} an. Nutzt du die, tippe unten auf „Microsoft, IServ oder Zwei-Faktor?“.": "Your school also offers signing in with {n}. If you use that, tap “Microsoft, IServ or two-factor?” below.",
  "Benutzername oder Passwort stimmt nicht.": "Wrong username or password.", "Diese Schule kennt der Untis-Server nicht. Prüfe die Adresse.": "The Untis server doesn't know this school. Check the address.",
  "Keine Verbindung zu {p}. Prüfe dein Internet und versuch es noch mal.": "Can't reach {p}. Check your connection and try again.",
  "Unbekannter Server.": "Unknown server.", "Unbekannte Aktion": "Unknown action", "Gong wurde unterbrochen": "Gong was interrupted",
  "Starte das Script noch mal. Passiert es wieder, melde diesen Text bitte auf GitHub:": "Run the script again. If it happens again, please report this text on GitHub:",
  "Das Update kam nicht vollständig an. Versuch es später noch mal.": "The update didn't download completely. Try again later.", "Du hast schon die neueste Version.": "You already have the latest version.",
  "Zurück": "Back", "Dein Stundenplan aus WebUntis, Schulmanager, IServ und anderen Schulportalen auf dem Home-Bildschirm. Mit Ausfällen, Klausuren und Countdown bis Schluss.": "Your timetable from WebUntis, Schulmanager, IServ and other school portals on your Home Screen. With cancellations, exams and a countdown to the end of the day.",
  "Einrichten": "Set up", "Erst mal mit Beispieldaten ansehen": "Try it with sample data first", "Einen Moment": "One moment", "Auf welche Schule gehst du?": "Which school do you go to?",
  "Such nach Name oder Ort.": "Search by name or town.", "z. B. Goethe-Gymnasium": "e.g. Goethe-Gymnasium", "Schule suchen": "Search schools",
  "Noch etwas genauer, mindestens 3 Buchstaben.": "A bit more, at least 3 letters.", "Suche …": "Searching …", "Du kannst auch die Adresse eingeben.": "You can also enter the address.",
  "Zu viele Treffer. Gib noch den Ort dazu ein.": "Too many results. Add the town.", "Nichts gefunden. Versuch es nur mit dem Ort oder gib die Adresse ein.": "Nothing found. Try just the town or enter the address.",
  "Adresse eingeben": "Enter address", "Adresse": "Address", "Weiter": "Continue",
  "Melde dich an": "Sign in", "Mit den gleichen Daten wie bei {p}.": "With the same details as on {p}.", "Benutzername": "Username", "Passwort": "Password", "Passwort anzeigen": "Show password",
  "Dein Passwort bleibt im Schlüsselbund dieses iPhones. Gong schickt es nur an {s}.": "Your password stays in this iPhone's keychain. Gong only sends it to {s}.",
  "Das Passwort ist leer. Meldet ihr euch an deiner Schule alle mit demselben Benutzernamen und ohne Passwort an?": "The password is empty. Does everyone at your school sign in with the same username and no password?", "Ohne Passwort anmelden": "Sign in without a password",
  "WebUntis hat die Anmeldung ohne Passwort abgelehnt. Prüfe Benutzername und Schule.": "WebUntis rejected the sign-in without a password. Check the username and school.",
  "Anmelden": "Sign in", "Gib Benutzername und Passwort ein.": "Enter your username and password.", "Hole deinen Stundenplan": "Getting your timetable", "Das dauert beim ersten Mal ein paar Sekunden.": "The first time takes a few seconds.",
  "Angemeldet": "Signed in", "Deine Fächer": "Your subjects", "Noch keine Fächer": "No subjects yet",
  "Gong hat Namen, Farben und Symbole vorgeschlagen. Tippe auf ein Fach, um es zu ändern.": "Gong suggested names, colours and symbols. Tap a subject to change it.",
  "In deinem Plan steht gerade nichts. Sobald Stunden eingetragen sind, tauchen sie hier auf.": "Your timetable is empty right now. Lessons show up here once they're scheduled.",
  "Passt so": "Looks good", "Fach": "Subject", "Name": "Name", "Kurz, für kleine Widgets": "Short, for small widgets", "Kurzname": "Short name", "Farbe {n}": "Colour {n}", "Symbol {n}": "Symbol {n}",
  "Speichern": "Save", "Vorschlag wiederherstellen": "Restore suggestion", "Früher": "Earlier", "Später": "Later", "1 Tag vorher": "1 day before", "{n} Tage vorher": "{n} days before", "Aus": "Off",
  "Sobald Gong etwas Neues entdeckt": "As soon as Gong spots something new", "Erinnerung am Vorabend": "Reminder the evening before",
  "Nur wenn am nächsten Schultag etwas anders ist oder Hausaufgaben anstehen": "Only when the next school day is different or homework is due", "Uhrzeit": "Time",
  "Übersicht am Morgen": "Morning overview", "Jeden Schultag: wann es losgeht, was ausfällt, was ansteht": "Every school day: when you start, what's cancelled, what's coming up",
  "Klausur-Erinnerung": "Exam reminder", "Aus {p}": "From {p}", "Neue Hausaufgaben": "New homework", "Die Nachrichten des Tages aus WebUntis": "Messages of the day from WebUntis",
  "Neue Nachrichten an dich": "New messages to you", "Ruhezeit": "Quiet hours", "Nachts nicht stören": "Don't disturb at night", "Mitteilungen kommen dann erst am Ende der Ruhezeit": "Notifications arrive when quiet hours end",
  "Von": "From", "Bis": "To", "Ton": "Sound", "Aussehen": "Appearance", "Gong-Ansicht beim Gedrückthalten": "Gong view on press and hold", "Zeigt Logo und Tagesplan direkt in der Mitteilung": "Shows the logo and day plan right in the notification",
  "Morgen: 1 Änderung": "Tomorrow: 1 change", "jetzt": "now", "08:00 Mathe entfällt": "08:00 Maths cancelled", "Weißt du Bescheid, bevor du losfährst?": "Know before you leave?",
  "Gong meldet sich nur, wenn sich wirklich etwas ändert.": "Gong only notifies you when something actually changes.", "Mehr Arten, Ruhezeit und Töne findest du später im Tab Mitteilungen.": "More types, quiet hours and sounds are in the Notifications tab later.",
  "Mitteilungen erlauben": "Allow notifications", "Weiter ohne Mitteilungen": "Continue without notifications", "Mitteilungen": "Notifications",
  "Gong meldet sich, wenn sich in deinem Plan etwas ändert, und erinnert dich an das, was ansteht.": "Gong lets you know when your timetable changes and reminds you of what's coming up.",
  "Links steht immer das Symbol von Scriptable, das legt iOS fest. Halte eine Mitteilung gedrückt, dann zeigt Gong sie mit Logo und Plan. Tippen öffnet den passenden Tag.": "The icon on the left is always Scriptable's, iOS decides that. Press and hold a notification and Gong shows it with its logo and your plan. Tapping opens the right day.",
  "Stundenplan": "Timetable", "Test-Mitteilung schicken": "Send a test notification", "Mitteilungen sind aus. Erlaube sie in den iOS-Einstellungen unter Mitteilungen → Scriptable.": "Notifications are off. Allow them in iOS Settings under Notifications → Scriptable.", "Mitteilung ist unterwegs": "Notification is on its way",
  "So legst du eine Frage an": "How to add a question", "Öffne die App Kurzbefehle und tippe auf +.": "Open the Shortcuts app and tap +.", "Füge „Run Script“ von Scriptable hinzu und wähle Gong.": "Add “Run Script” from Scriptable and choose Gong.",
  "Trag bei Parameter das Wort aus der Liste ein, zum Beispiel {c}.": "Enter the word from the list as the parameter, for example {c}.",
  "Nenn den Kurzbefehl genau wie die Frage, zum Beispiel „Was ist meine nächste Stunde“. Dann fragst du: „Hey Siri, was ist meine nächste Stunde?“": "Name the shortcut exactly like the question, for example “What's my next lesson”. Then ask: “Hey Siri, what's my next lesson?”",
  "Kurzbefehle öffnen": "Open Shortcuts", "Frag Siri nach deinem Plan": "Ask Siri about your timetable",
  "Mit Kurzbefehlen beantwortet Gong Fragen, auch auf der Apple Watch und im Auto. Das geht jederzeit später unter Mehr.": "With Shortcuts, Gong answers questions, on Apple Watch and in the car too. You can do this any time later under More.",
  "Mehr": "More", "Mit Kurzbefehlen beantwortet Gong Fragen, auch auf der Apple Watch und im Auto.": "With Shortcuts, Gong answers questions, on Apple Watch and in the car too.",
  "Größe": "Size", "Design": "Theme", "Ab iOS {v} wird das Widget durchsichtig und iOS legt seinen Glas-Effekt darüber. Vorher siehst du einen dunklen Verlauf.": "From iOS {v} the widget becomes see-through and iOS adds its glass effect. Before that you see a dark gradient.", "Steht dein Home-Bildschirm auf Transparent oder Getönt, nimm immer Glas. iOS färbt dort alles weiß, und nur Glas bleibt lesbar.": "If your Home Screen is set to Clear or Tinted, always use Glass. iOS turns everything white there, and only Glass stays readable.",
  "Oben": "Top", "Unten": "Bottom", "Gespeichert für {s}": "Saved for {s}",
  "Halte deinen Home-Bildschirm gedrückt, tippe oben auf „Bearbeiten“ und dann auf „Widget hinzufügen“.": "Press and hold your Home Screen, tap “Edit” at the top, then “Add Widget”.",
  "Such nach Scriptable und wähle eine Größe.": "Search for Scriptable and pick a size.", "Halte das neue Widget gedrückt, tippe auf „Widget bearbeiten“ und wähle bei Script „Gong“.": "Press and hold the new widget, tap “Edit Widget” and choose “Gong” as the script.",
  "Such dir deinen Look aus": "Pick your look", "Wisch durch die Ansichten. Jede Größe kann anders aussehen.": "Swipe through the views. Each size can look different.",
  "Fast geschafft": "Almost done", "Jetzt noch das Widget auf den Home-Bildschirm legen:": "Now put the widget on your Home Screen:", "Zu meinem Stundenplan": "Go to my timetable",
  "Bereiche": "Sections", "Erledigt": "Done", "Noch kein Plan": "No timetable yet", "Sobald deine Schule Stunden einträgt, stehen sie hier.": "Lessons show up here once your school adds them.",
  "Aktualisieren": "Refresh", "Gong {v} ist da": "Gong {v} is here", "Ansehen": "View", "Das sind Beispieldaten.": "This is sample data.", "Kein Unterricht": "No lessons",
  "Genieß die freie Zeit.": "Enjoy the time off.", "Für diesen Tag steht nichts im Plan.": "Nothing is scheduled for this day.", "Hausaufgaben für diesen Tag": "Homework due this day",
  "Noch nicht geladen": "Not loaded yet", "Aktualisiert": "Refreshed", "Noch nichts geladen": "Nothing loaded yet",
  "Zieh im Plan einmal Aktualisieren. Manche Schulen schalten das nicht frei.": "Tap Refresh in the plan once. Some schools don't enable this.",
  "Alles erledigt.": "All done.", "Erledigt und vorbei": "Done and past", "Keine Hausaufgaben": "No homework", "In WebUntis ist gerade nichts eingetragen.": "Nothing is entered in WebUntis right now.",
  "Ungelesen": "Unread", "Nachrichten": "Messages", "Nachrichten des Tages": "Messages of the day", "Ganze Nachrichten und Antworten gibt es in der Untis-App.": "Full messages and replies are in the Untis app.",
  "Keine Nachrichten": "No messages", "Heute gibt es nichts Neues von der Schule.": "Nothing new from school today.", "Abwesenheiten": "Absences", "nicht entschuldigt": "not excused",
  "Stunden, ungefähr": "lessons, roughly", "Abwesend": "Absent", "Keine Abwesenheiten": "No absences", "In diesem Schuljahr ist nichts eingetragen.": "Nothing recorded this school year.",
  "Plan": "Plan", "Schule": "School", "Widgets": "Widgets", "Bereich": "Section", "Was die Widgets zeigen": "What widgets show", "Raum": "Room", "Lehrkraft": "Teacher",
  "Vergangene Stunden": "Past lessons", "In der Tagesansicht": "In the day view", "Samstag in der Woche": "Saturday in the week", "Hinzufügen": "Add",
  "Fächer": "Subjects", "Tippe auf ein Fach für Name, Farbe und Symbol.": "Tap a subject for its name, colour and symbol.", "Lehrkräfte": "Teachers",
  "Gib den Kürzeln Namen, dann stehen sie auch in den Widgets.": "Give the initials names and they show in your widgets too.", "Name für {c}": "Name for {c}",
  "Konto": "Account", "Beispieldaten": "Sample data", "Kein Konto verbunden": "No account connected", "Ändern": "Change", "Anpassen": "Customise",
  "Fächer und Lehrkräfte": "Subjects and teachers", "Namen, Farben und Symbole": "Names, colours and symbols", "Frag nach deiner nächsten Stunde": "Ask about your next lesson",
  "Sprache": "Language", "Farbe der App": "App colour", "Pünktlich am Morgen": "On time in the morning",
  "iOS entscheidet selbst, wann Widgets neu laden. Mit einer Automation prüft Gong den Plan zu einer festen Zeit:": "iOS decides when widgets reload. With an automation, Gong checks your plan at a fixed time:",
  "Öffne die App Kurzbefehle und tippe auf „Automation“.": "Open the Shortcuts app and tap “Automation”.", "Wähle „Tageszeit“, zum Beispiel 6:30, und „Sofort ausführen“.": "Choose “Time of Day”, for example 6:30, and “Run Immediately”.",
  "Füge „Run Script“ von Scriptable hinzu, wähle Gong und trage als Parameter {c} ein.": "Add “Run Script” from Scriptable, choose Gong and enter {c} as the parameter.",
  "Updates": "Updates", "Version {v} ist verfügbar": "Version {v} is available", "Du hast die neueste Version": "You have the latest version", "Nach Updates suchen": "Check for updates",
  "Automatisch nachsehen": "Check automatically", "Fragt höchstens zweimal am Tag bei GitHub nach": "Asks GitHub at most twice a day", "Datenschutz": "Privacy",
  "Gong hat keinen Server. Dein Login liegt im Schlüsselbund, dein Plan nur auf diesem iPhone. Dein Plan und dein Login gehen ausschließlich an das Portal deiner Schule, WebUntis, Schulmanager, Sdui, IServ, EduPage, DieSchulApp oder das Schulportal Hessen. Nur die Schulsuche fragt WebUntis, Schulmanager und Sdui. Die Schulliste vom Schulportal lädt Gong ganz, dein Suchwort geht nicht dorthin. Für Updates fragt Gong bei GitHub nach der neuesten Versionsnummer, ohne Daten von dir mitzuschicken.": "Gong has no server. Your login is in the keychain and your plan only on this iPhone. Your plan and login only go to your school's portal, WebUntis, Schulmanager, Sdui, IServ, EduPage, DieSchulApp or Schulportal Hessen. Only the school search asks WebUntis, Schulmanager and Sdui. Gong loads the whole Schulportal school list, your search term isn't sent there. For updates, Gong asks GitHub for the latest version number without sending any of your data.",
  "Problem melden": "Report a problem", "Gong auf GitHub": "Gong on GitHub", "Beispieldaten löschen": "Delete sample data", "Abmelden und alles löschen": "Sign out and delete everything",
  "Gong {v}. Inoffiziell, nicht mit Untis, Schulmanager, Sdui, IServ, EduPage, DieSchulApp oder dem Schulportal Hessen verbunden.": "Gong {v}. Unofficial, not affiliated with Untis, Schulmanager, Sdui, IServ, EduPage, DieSchulApp or Schulportal Hessen.", "Wirklich alles löschen?": "Really delete everything?",
  "Login, Fächer, Designs und der gespeicherte Plan werden von diesem iPhone entfernt.": "Your login, subjects, themes and saved plan are removed from this iPhone.", "Alles löschen": "Delete everything", "Abbrechen": "Cancel",
  "Du hast {v}. Deine Einstellungen und dein Login bleiben erhalten.": "You have {v}. Your settings and login are kept.", "Jetzt installieren": "Install now", "Alle Änderungen ansehen": "See all changes",
  "Lädt …": "Loading …", "Noch mal versuchen": "Try again", "Installiert": "Installed",
  "Schließ Gong und öffne es neu, dann läuft Version {v}. Deine Widgets nehmen sie beim nächsten Laden von selbst.": "Close Gong and open it again to run version {v}. Your widgets pick it up on their next reload.",
  "{p} hat die Anmeldung abgelehnt. Hast du dein Passwort geändert? Dann melde dich neu an.": "{p} rejected the login. Did you change your password? Then sign in again.",
  "Direkt aus Scriptable": "Right from Scriptable", "Zu Siri hinzufügen": "Add to Siri",   "Tippe bei einer Frage auf „Zu Siri hinzufügen“. Gong kopiert das Wort und öffnet seine Einstellungen in Scriptable.": "Tap “Add to Siri” on a question. Gong copies the word and opens its settings in Scriptable.",
  "Tippe dort auf „Add to Siri“.": "Tap “Add to Siri” there.",
  "Füge ein Argument hinzu: Name {k}, als Wert fügst du das kopierte Wort ein.": "Add an argument: name {k}, and paste the copied word as its value.",
  "Sprich die Frage ein, zum Beispiel „Was ist meine nächste Stunde?“": "Record the question, for example “What's my next lesson?”",
  "So kannst du die Antwort auch in eigenen Kurzbefehlen weiterverwenden.": "This way you can also use the answer in your own shortcuts.", "„{c}“ kopiert": "“{c}” copied",
  "Kurzbefehl laden": "Get shortcut", "Frag Gong": "Ask Gong", "Ein Kurzbefehl für alle Fragen": "One shortcut for every question",
  "Sag „Hey Siri, Frag Gong“ und dann deine Frage, zum Beispiel „Wann ist heute Schule aus?“": "Say “Hey Siri, Ask Gong” and then your question, for example “When does school end today?”",
  "Tippe auf „Kurzbefehl laden“ und dann in der Kurzbefehle-App auf „Kurzbefehl hinzufügen“. Mehr ist nicht zu tun.": "Tap “Get shortcut”, then “Add Shortcut” in the Shortcuts app. That's all.",
  "Einzelne Fragen": "Single questions", "Oder selbst bauen": "Or build it yourself", "Füge „Ergebnis anzeigen“ hinzu, dann liest Siri die Antwort vor.": "Add “Show Result” so Siri reads the answer out loud.",
  "Mehrere auf einmal": "Several at once", "Ausgewählte hinzufügen ({n})": "Add selected ({n})", "{i} von {n}": "{i} of {n}", "Nächster": "Next",
  "Frag jetzt Siri, zum Beispiel „Hey Siri, was ist meine nächste Stunde?“": "Now ask Siri, for example “Hey Siri, what's my next lesson?”",
  "Tippe in Kurzbefehle unten auf „Kurzbefehl hinzufügen“.": "In Shortcuts, tap “Add Shortcut” at the bottom.", "Komm zurück zu Scriptable. Gong öffnet dann den nächsten.": "Come back to Scriptable. Gong then opens the next one.",
  "Nächster Raum": "Next room", "In welchen Raum muss ich": "Which room do I go to", "Raum {r}: {n} {d} um {t}.": "Room {r}: {n} {d} at {t}.", "Für {n} {d} um {t} ist kein Raum eingetragen.": "No room is entered for {n} {d} at {t}.",
  "Nächste Stunde": "Next lesson", "Schulschluss": "End of school", "Stundenplan heute": "Timetable today", "Stundenplan morgen": "Timetable tomorrow",
  "Was ist meine nächste Stunde": "What's my next lesson", "Was ist mein Stundenplan heute": "What's my timetable today", "Was ist mein Stundenplan morgen": "What's my timetable tomorrow",
  "Wann ist heute Schule aus": "When does school end today", "Fällt Unterricht aus": "Are any lessons cancelled", "Wann ist die nächste Klausur": "When is my next exam", "Was sind meine Hausaufgaben": "What's my homework",
  "1 Stunde": "1 hour", "{h} Stunden": "{h} hours", "1 Minute": "1 minute", "{m} Minuten": "{m} minutes", "{a} und {b}": "{a} and {b}",
  "Heute ist schon Schluss.": "You're done for today.",
  "Das ist der Stand von {d}, {t} Uhr.": "This is from {d}, {t}.",
  "alle kleinen Widgets": "all small widgets", "alle mittleren Widgets": "all medium widgets", "alle großen Widgets": "all large widgets",
  "Gilt für {s}": "Applies to {s}", "Für {s} übernehmen": "Use for {s}", "Kopieren": "Copy",
  "Gilt für jedes Widget dieser Größe, bei dem das Feld Parameter leer ist.": "Applies to every widget of this size whose Parameter field is empty.",
  "Ein Widget soll etwas anderes zeigen?": "Want one widget to show something else?",
  "Zum Beispiel ein großes Widget mit der Woche und ein zweites großes mit den Klausuren. Dafür gibt es das Feld Parameter:": "For example, one large widget with the week and a second large one with your exams. That's what the Parameter field is for:",
  "Wähl oben Ansicht und Design aus. Übernehmen musst du dafür nichts.": "Pick a view and theme above. You don't need to tap Use.",
  "Halte das Widget auf dem Home-Bildschirm gedrückt und tippe auf „Widget bearbeiten“.": "Touch and hold the widget on your Home Screen and tap “Edit Widget”.",
  "Tippe ins Feld „Parameter“ und füge diesen Text ein:": "Tap the “Parameter” field and paste this text:",
  "Auf dem Sperrbildschirm gehen dieselben Ansichten: Halte ihn gedrückt, tippe auf „Anpassen“ und dann auf das Widget. Designs gibt es dort nicht, die Farbe bestimmt iOS.": "The lock screen supports the same views: hold it, tap “Customize”, then tap the widget. There are no themes there, iOS picks the color.",
  "Version {v} wird gerade noch verteilt. Versuch es in fünf Minuten noch mal.": "Version {v} is still rolling out. Try again in five minutes.",
  "Deine Schule gibt es auch bei {p}. Meldest du dich sonst dort an?": "Your school is also on {p}. Is that where you normally sign in?", "Mit {p} anmelden": "Sign in with {p}",
  "Gerade antwortet kein Portal ({w}). Versuch es gleich noch mal.": "No portal is responding right now ({w}). Try again in a moment.",
  "Gerade keine Antwort von {p}. Fehlt deine Schule, such gleich noch mal.": "No response from {p} right now. If your school is missing, search again in a moment.",
  "Nichts Genaues gefunden. Das gibt es zu „{w}“:": "No exact match. Here is what we found for “{w}”:",
  "Neue Version von Gong": "New version of Gong", "Eine Mitteilung pro Update, mit allem, was neu ist": "One notification per update, with everything that's new", "Tippe hier, um das Update zu installieren.": "Tap here to install the update.",
  "bis {b}": "until {b}", "bis": "until", "Schulschluss": "School ends", "keine Ausfälle": "no cancellations",
  "Ein Widget mit Parameter ignoriert die Auswahl oben. Löschst du den Text wieder, folgt es ihr.": "A widget with a parameter ignores the choice above. Delete the text and it follows it again.",
  // Eigener Plan
  "Eigener Plan": "Your own timetable",
  "Freier Tag": "Day off",
  "Nach deinem eigenen Plan.": "Based on your own timetable.",
  "Du hast keinen Ausfall markiert. Von selbst erkennt Gong bei einem eigenen Plan keine.": "You haven't marked any cancellations. Gong can't detect them on its own with your own timetable.",
  "Hausaufgaben kennt Gong bei einem eigenen Plan nicht.": "Gong doesn't know your homework when you enter your own timetable.",
  "Nichts markiert": "Nothing marked",
  "Selbst eingetragen": "Entered by you",
  "Trag mindestens eine Stunde ein.": "Enter at least one lesson.",
  "Kein Online-Plan? Selbst eintragen": "No online timetable? Enter it yourself",
  "Fang oben an: Änderst du eine Zeit, rücken die danach mit. Stunden ohne Unterricht dürfen drinbleiben.": "Start at the top: when you change a time, the ones after it move along. Periods without lessons can stay.",
  "Stunde weg": "Remove period",
  "Stunde dazu": "Add period",
  "Trag deinen Plan selbst ein": "Enter your timetable yourself",
  "Für alle, deren Schule keinen Online-Stundenplan hat. Du tippst deine Fächer einmal an, danach laufen Widgets, Countdown und Siri von allein.": "For everyone whose school has no online timetable. Tap in your subjects once, then widgets, countdown and Siri run by themselves.",
  "Gong kann dir hier keine Ausfälle, Vertretungen oder Raumwechsel melden, denn davon erfährt es nichts. Fällt etwas aus, markierst du es selbst.": "Gong can't tell you about cancellations, substitutions or room changes here, because it never hears about them. If something is cancelled, you mark it yourself.",
  "Ist jede Woche gleich?": "Is every week the same?",
  "Jede gleich": "All the same",
  "A- und B-Woche": "A and B weeks",
  "Stimmt das so? Sonst tausch A und B. Das geht auch später noch.": "Is this right? If not, swap A and B. You can also do that later.",
  "Woche ab {d}": "Week from {d}",
  "A und B tauschen": "Swap A and B",
  "Dein Plan bleibt auf diesem iPhone.": "Your timetable stays on this iPhone.",
  "A-Woche": "Week A",
  "B-Woche": "Week B",
  "Tippe unten deine Fächer der Reihe nach an. Den Raum trägst du ein, wenn du eine Stunde antippst.": "Tap your subjects below in order. To add a room, tap a lesson.",
  "Uhrzeiten": "Times",
  "Bei einem Portal anmelden": "Sign in to a portal",
  "Anderes Fach": "Other subject",
  "Weiter zur B-Woche": "Continue to week B",
  "Weiter: {d}": "Next: {d}",
  "Eintragen": "Add",
  "Änderungen verwerfen?": "Discard changes?",
  "Du hast deinen Plan geändert, aber noch nicht gespeichert.": "You changed your timetable but haven't saved it yet.",
  "Verwerfen": "Discard",
  "Erst mal alles aus der A-Woche übernehmen": "Start with a copy of week A",
  "Fach antippen": "Tap a subject",
  "Tippe zuerst auf eine Stunde.": "Tap a period first.",
  "Speichere deinen Plan": "Saving your timetable",
  "Gespeichert": "Saved",
  "Findet doch statt": "It's on after all",
  "Fällt aus": "Cancelled",
  "Nur {a} bis {b} findet statt": "Only {a} to {b} is on",
  "Nur {a} bis {b} fällt aus": "Only {a} to {b} is cancelled",
  "Gilt nur für diesen einen Tag.": "Only applies to this one day.",
  "Ferien oder freier Tag": "Holidays or day off",
  "In dieser Zeit zeigt Gong keinen Unterricht.": "Gong shows no lessons during this time.",
  "Name, zum Beispiel Ferien": "Name, for example holidays",
  "Erster Tag": "First day",
  "Letzter Tag": "Last day",
  "Eingetragen": "Added",
  "Der letzte Tag liegt vor dem ersten.": "The last day is before the first.",
  "Nur wenn du für den nächsten Schultag einen Ausfall markiert hast": "Only if you marked a cancellation for the next school day",
  "Soll Gong dich erinnern?": "Should Gong remind you?",
  "Zum Beispiel morgens, wann es losgeht und was du zuerst hast.": "For example in the morning, when school starts and what you have first.",
  "Gong erinnert dich an deinen Schultag. Ausfälle kann es bei einem eigenen Plan nicht melden.": "Gong reminds you of your school day. It can't report cancellations for your own timetable.",
  "Plan bearbeiten": "Edit timetable",
  "Wechseln sich zwei Fächer jede Woche ab, tippe beide an.": "If two subjects alternate every week, tap both.",
  "Wechselt eine Stunde jede Woche das Fach? Tippe sie an.": "Does a lesson change subject every week? Tap it.",
  "Jede zweite Woche ein anderes Fach?": "A different subject every other week?",
  "Dann tippe das andere Fach an. In dieser Woche bleibt {a}, in der nächsten kommt das andere, dann wieder von vorn.": "Then tap the other subject. This week stays {a}, next week is the other one, and so on.",
  "In dieser Woche {a}, in der nächsten {b}, dann wieder von vorn.": "{a} this week, {b} next week, and so on.",
  "Wochen tauschen": "Swap weeks",
  "Was hast du wann?": "What do you have when?",
  "{a} und {b} stehen gleichzeitig in deinem Plan. Wechseln sie sich jede Woche ab, tippe an, was am {d} dran ist.": "{a} and {b} are in your timetable at the same time. If they alternate every week, tap the one you have on {d}.",
  "Kein Wechsel, immer beide zeigen": "They don't alternate, always show both",
  "Du kannst das später ändern: Tippe im Plan auf die Stunde.": "You can change this later: tap the lesson in your timetable.",
  "Wechsel entfernen": "Stop alternating",
  "Fällt etwas aus? Tippe auf die Stunde. Von selbst erfährt Gong das hier nicht.": "Something cancelled? Tap the lesson. Gong won't find out on its own here.",
  "Noten": "Grades",
  "Note": "Grade",
  "Keine Noten": "No grades", "Neue Noten": "New grades", "Nur das Fach, die Note steht nicht dabei": "Subject only, never the grade itself",
  "Neue Note in {n}": "New grade in {n}", "Neue Noten in {n} Fächern": "New grades in {n} subjects", "Du hast eine neue Note.": "You have a new grade.", "Tippe hier, um in Gong nachzusehen.": "Tap here to check in Gong.",
  "Ohne Fach": "No subject",
  "ohne Note": "no grade",
  "Zeugnisnote": "Report grade",
  "Entweder ist nichts eingetragen, oder deine Schule zeigt Noten in {p} nicht an.": "Either nothing has been entered or your school doesn't show grades in {p}.",
  "Gong zeigt nur, was deine Schule freigibt. Verlass dich im Zweifel auf {p}.": "Gong only shows what your school shares. If in doubt, trust {p}.",
  "1. Zwischenbericht": "1st interim report",
  "2. Zwischenbericht": "2nd interim report",
  "3. Zwischenbericht": "3rd interim report",
  "Halbjahr": "Half-year",
  "Übertritt": "Transition",
  "Ganzes Schuljahr": "Whole school year",
  "1. Halbjahr": "1st half-year",
  "2. Halbjahr": "2nd half-year",
  "Test": "Test",
  "Mündlich": "Oral",
  "Vokabeltest": "Vocabulary test",
  "Funktionen": "Functions",
  "Erörterung": "Essay",
  "Prüfung": "Exam", "Prüfungen": "Exams", "Kalender": "Calendar", "Schuljahreskalender": "School year calendar", "läuft gerade": "now",
  "Tag der offenen Tür": "Open day", "Aula": "Main hall", "Projektwoche": "Project week",
  "Keine Prüfungen": "No exams", "In {p} ist gerade keine eingetragen.": "There are none in {p} right now.",
  "Gong kennt nur Prüfungen, die deine Schule in {p} einträgt.": "Gong only knows exams your school enters in {p}.",
  "Kalender nicht geladen": "Calendar not loaded", "WebUntis hat die Termine nicht geschickt ({w}).": "WebUntis didn't send the events ({w}).",
  "Kalender ausgeblendet": "Calendar hidden", "Blende ihn in WebUntis im Stundenplan ein und tippe hier im Plan auf Aktualisieren.": "Show it in the WebUntis timetable, then tap refresh in the timetable here.",
  "Keine Termine": "No events", "In den nächsten 8 Wochen ist nichts eingetragen.": "Nothing is entered for the next 8 weeks.",
  "Kein Kalender": "No calendar", "WebUntis nennt für dein Konto keinen Kalender der Schule.": "WebUntis lists no school calendar for your account.",
  "Aus WebUntis: {n}.": "From WebUntis: {n}.", "Gong zeigt die nächsten 8 Wochen.": "Gong shows the next 8 weeks.",
};

// ---------- Datum ----------
const toInt = d => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
const toDate = (i, t = 1200) => new Date(Math.floor(i / 10000), Math.floor(i / 100) % 100 - 1, i % 100, Math.floor(t / 100), t % 100);
const addDays = (i, n) => { const d = toDate(i); d.setDate(d.getDate() + n); return toInt(d); };
const weekday = i => toDate(i).getDay();
const monday = i => addDays(i, -((weekday(i) + 6) % 7));
const dayDiff = (a, b) => Math.round((toDate(b) - toDate(a)) / 864e5);
const iso = i => `${String(i).slice(0, 4)}-${String(i).slice(4, 6)}-${String(i).slice(6)}`;
const mins = t => Math.floor(t / 100) * 60 + t % 100;
const hm = t => `${String(Math.floor(t / 100)).padStart(2, "0")}:${String(t % 100).padStart(2, "0")}`;
function isoWeek(i) {
  const d = toDate(i);
  d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7);
  const first = new Date(d.getFullYear(), 0, 4, 12);
  return 1 + Math.round(((d - first) / 864e5 - 3 + (first.getDay() + 6) % 7) / 7);
}
function dayName(i) {
  const [days, months] = SPOKEN ? LONG_NAMES[LANG] || LONG_NAMES.en : [DAYS, MONTHS], m = months[Math.floor(i / 100) % 100 - 1];
  return LANG === "de" ? `${days[weekday(i)]}, ${i % 100}. ${m}` : `${days[weekday(i)]}, ${m} ${i % 100}`;
}
const shortDate = i => LANG === "de" ? `${i % 100}.${Math.floor(i / 100) % 100}.` : `${Math.floor(i / 100) % 100}/${i % 100}`;
function dayLabel(i, today) {
  const n = dayDiff(today, i);
  return n === 0 ? tr("Heute") : n === 1 ? tr("Morgen") : dayName(i);
}
const inDays = n => n === 0 ? tr("heute") : n === 1 ? tr("morgen") : tr("in {n} Tagen", { n });
const days = n => n === 1 ? tr("1 Tag") : tr("{n} Tage", { n });
function duration(m) {
  if (SPOKEN) {
    const h = Math.floor(m / 60), r = m % 60, hours = h === 1 ? tr("1 Stunde") : tr("{h} Stunden", { h }), mins = r === 1 ? tr("1 Minute") : tr("{m} Minuten", { m: r });
    return !h ? mins : !r ? hours : tr("{a} und {b}", { a: hours, b: mins });
  }
  return m < 60 ? tr("{m} Min.", { m }) : tr("{h} Std.", { h: Math.floor(m / 60) }) + (m % 60 ? " " + tr("{m} Min.", { m: m % 60 }) : "");
}
const clip = (str, n) => str.length > n ? str.slice(0, n - 1).trim() + "…" : str;
const details = (...l) => l.filter(Boolean).join(" · ");
const plural = (n, one, many) => `${n} ${n === 1 ? tr(one) : tr(many)}`;

// ---------- Speicher ----------
// Login liegt im iOS-Schlüsselbund, Einstellungen und geladener Plan als Dateien nur auf diesem Gerät
const MAIN_KEYS = { user: "gong-user", pass: "gong-pass", token: "gong-token", device: "gong-device" };
let KEY_USER = MAIN_KEYS.user, KEY_PASS = MAIN_KEYS.pass, KEY_TOKEN = MAIN_KEYS.token, KEY_DEVICE = MAIN_KEYS.device;
const fm = FileManager.local();
const file = name => fm.joinPath(fm.documentsDirectory(), name);
const FILES = { settings: file("gong-settings.json"), cache: file("gong-cache.json"), extra: file("gong-extra.json") };
function readJSON(path, fallback) {
  try { if (fm.fileExists(path)) return { ...fallback, ...JSON.parse(fm.readString(path)) }; } catch (e) { console.warn(String(e)); }
  return { ...fallback };
}
const emptyCache = () => ({ weeks: {}, names: {}, holidays: [], seen: null, full: {}, ok: 0, holidaysAt: 0 });
// Hausaufgaben, Nachrichten und Abwesenheiten liegen getrennt, damit der Plan-Cache klein bleibt
const emptyExtra = () => ({ homework: [], news: [], inbox: [], absences: [], grades: [], gradeFrom: [], gradeSeen: null, exams: [], calendar: null, at: {}, seen: null });
const defaults = () => JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
function loadSettings() {
  const s = readJSON(FILES.settings, defaults()), d = defaults();
  for (const k of ["push", "look"]) s[k] = { ...d[k], ...(s[k] || {}) };
  return s;
}
let S = loadSettings();
let store = readJSON(FILES.cache, emptyCache());
let extra = readJSON(FILES.extra, emptyExtra());
setLang(S.lang);
// Zeigt Gong gerade ein anderes Kind, bleibt gespeichert, wessen Plan sonst gilt
const saveSettings = () => {
  if (ACC) for (const k of OWN) ACC[k] = S[k];
  fm.writeString(FILES.settings, JSON.stringify({ ...S, ...(MAIN || {}) }));
};
const saveCache = () => { fm.writeString(FILES.cache, JSON.stringify(store)); fm.writeString(FILES.extra, JSON.stringify(extra)); };

// ---------- Mehrere Kinder ----------
// Ein Elternkonto kann mehrere Kinder haben. S.kids sind alle, S.school.child ist das Kind, das die App normalerweise zeigt.
// Für ein anderes Kind tauscht useKid Plan, Zwischenspeicher und Sitzung aus. Login und Einstellungen gelten für alle
// Kinder mit eigener Anmeldung, zum Beispiel an einer anderen Schule, stehen in S.accounts: { id, name, ...OWN }.
// OWN gehört zu jeder Anmeldung einzeln, denn dasselbe Kürzel kann an zwei Schulen etwas anderes heißen. ACC ist die gerade benutzte
let MAIN = null, KID = "", KIDS = null, ACC = null;
const OWN = ["school", "person", "blocked", "refused", "subjects", "teachers", "done"];
const own = from => Object.fromEntries(OWN.map(k => [k, from[k]]));
const kidFiles = id => { const k = String(id).replace(/[^\w-]/g, "_"); return { token: `gong-token-${k}`, cache: file(`gong-cache-${k}.json`), extra: file(`gong-extra-${k}.json`) }; };
const reload = () => { store = readJSON(FILES.cache, emptyCache()); extra = readJSON(FILES.extra, emptyExtra()); };
const useKeys = k => { KEY_USER = k.user; KEY_PASS = k.pass; KEY_TOKEN = k.token; KEY_DEVICE = k.device; };
const accountKeys = id => ({ user: `gong-user-${id}`, pass: `gong-pass-${id}`, token: kidFiles(id).token, device: `gong-device-${id}` });
const newAccount = name => {
  let n = 2;
  while (S.accounts.some(a => a.id === `konto${n}`)) n++;
  return { id: `konto${n}`, name, school: null, person: null, blocked: false, refused: null, subjects: {}, teachers: {}, done: [] };
};
function useAccount(acc) {
  useMain();
  const f = kidFiles(acc.id);
  MAIN = own(S);
  ACC = acc;
  KID = acc.id;
  Object.assign(S, own(acc));
  useKeys(accountKeys(acc.id));
  FILES.cache = f.cache;
  FILES.extra = f.extra;
  reload();
}
function useMain() {
  if (!MAIN) return;
  Object.assign(S, MAIN);
  MAIN = null;
  KID = "";
  ACC = null;
  useKeys(MAIN_KEYS);
  Object.assign(FILES, { cache: file("gong-cache.json"), extra: file("gong-extra.json") });
  reload();
}
function useKid(id) {
  useMain();
  const acc = S.accounts.find(a => a.id === String(id));
  if (acc && !S.demo) return useAccount(acc);
  const kid = S.kids.find(k => String(k.id) === String(id));
  if (!MULTI || S.demo || !S.school || !kid || String(S.school.child) === String(id)) return;
  const f = kidFiles(id), { weg, wechsel, ...school } = S.school;
  MAIN = { school: S.school, person: S.person };
  KID = String(id);
  // Bei WebUntis reicht die Nummer des Kindes, die anderen Portale suchen den Plan über school.child. weg und wechsel gehören zum ersten Kind
  Object.assign(S, { school: { ...school, child: kid.id }, person: school.type ? null : { id: kid.id, type: 5 } });
  KEY_TOKEN = f.token;
  FILES.cache = f.cache;
  FILES.extra = f.extra;
  reload();
}
// Portale melden hier alle Kinder. Ist noch keins gewählt, fragt die App
function askChild(list) {
  KIDS = list;
  if (!list.some(k => k.id === S.school.child)) throw smAsk(list, "child");
}
// Alle, zwischen denen man wechseln kann: die Kinder der ersten Anmeldung, dann die mit eigener Anmeldung.
// Gehört zur ersten Anmeldung nur ein Kind, kennt Gong den Namen nur aus der App (S.nick). Ohne MULTI zählt sie immer als ein Kind
const FIRST = "erstes";
const siblings = () => MULTI && S.kids.length > 1 ? S.kids : [];
const family = () => !S.accounts.length ? siblings() : [...(siblings().length ? siblings() : [{ id: FIRST, name: S.nick }]), ...S.accounts];
const kidIndex = k => family().findIndex(o => o.id === k.id);
// Manche Portale nennen den Nachnamen zuerst. Was nur bei einem Kind vorkommt, ist deshalb der Vorname
const kidWords = (k, all = family()) => k.id === "selbst" ? ["selbst"] : String(k.name).toLowerCase().split(/[\s,]+/).filter(w => w && !VIEWS[w] && !THEMES[w] && !all.some(o => o.id !== k.id && String(o.name).toLowerCase().split(/[\s,]+/).includes(w)));
const kidParam = k => kidWords(k)[0] || `kind${kidIndex(k) + 1}`;
const kidLabel = k => k.id === "selbst" ? tr("Ich") : String(k.name).split(/[\s,]+/).find(w => w.toLowerCase() === kidWords(k)[0]) || tr("Kind {n}", { n: kidIndex(k) + 1 });
// Sucht in einem Parameter oder einer Frage nach einem Kind: "tag tom", "kind2" oder "was hat Tom morgen". rest ist der Text ohne den Namen
function findKid(text, all = family()) {
  if (S.demo || all.length < 2) return null;
  const words = String(text || "").toLowerCase().split(/[\s,?!.„“"]+/).filter(Boolean);
  for (const [i, w] of words.entries()) {
    const n = (w.match(/^kind(\d)$/) || [])[1] || (w === "kind" && /^\d$/.test(words[i + 1]) ? words[i + 1] : 0);
    const kid = n ? all[n - 1] : all.find(k => kidWords(k, all).some(x => x === w || x + "s" === w));
    if (kid) return { kid, rest: words.filter((x, j) => j !== i && !(n && w === "kind" && j === i + 1)).join(" ") };
  }
  return null;
}
// Der Name des Kindes, das gerade gezeigt wird. Leer, wenn es nur eins gibt
const shownKid = () => S.demo || !S.school || family().length < 2 ? null : ACC || (siblings().length ? S.kids.find(k => String(k.id) === String(S.school.child)) : family()[0]) || null;
// Ohne MULTI darf ein Widget oder eine Frage für ein anderes Kind im selben Elternkonto nie still den Plan des ersten zeigen.
// true, wenn genau das passieren würde. Ein Kind mit eigenem Login und demselben Namen geht vor
const otherKid = text => { const hit = !MULTI && !findKid(text) && findKid(text, S.kids); return !!hit && String(hit.kid.id) !== String(S.school && S.school.child); };
const kidsInUse = (list = family()) => list.filter(k => fm.fileExists(kidFiles(k.id).cache));
// Vor einer neuen Anmeldung und beim Löschen: nichts von den Kindern bleibt zurück
async function forgetKids(kids) {
  for (const k of kids) {
    const f = kidFiles(k.id), { planned } = readJSON(f.cache, {});
    if (fm.fileExists(f.cache)) await safely(() => Notification.removePending(["gong-abend", "gong-morgen", ...(planned || [])].map(x => `${x}-${k.id}`)));
    for (const x of [f.cache, f.extra]) if (fm.fileExists(x)) fm.remove(x);
    for (const x of Object.values(accountKeys(k.id))) if (Keychain.contains(x)) Keychain.remove(x);
  }
}

const hasLogin = () => S.demo || (Keychain.contains(KEY_USER) && Keychain.contains(KEY_PASS) && !!S.school);

// ---------- Einmalcode ----------
// Wer sich bei WebUntis über Microsoft, IServ oder mit Zwei-Faktor anmeldet, hat im Profil einen Schlüssel für die Untis-App.
// Daraus entsteht wie in der App alle 30 Sekunden ein Code (TOTP, RFC 6238). Scriptable hat dafür nichts eingebaut.
function sha1(bytes) {
  const rol = (x, n) => (x << n) | (x >>> (32 - n)), bits = bytes.length * 8, m = [...bytes, 0x80];
  while (m.length % 64 !== 56) m.push(0);
  for (let i = 7; i >= 0; i--) m.push(Math.floor(bits / 2 ** (8 * i)) & 255);
  let h = [0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476, 0xC3D2E1F0];
  for (let o = 0; o < m.length; o += 64) {
    const w = [];
    for (let i = 0; i < 80; i++) w[i] = i < 16 ? (m[o + i * 4] << 24) | (m[o + i * 4 + 1] << 16) | (m[o + i * 4 + 2] << 8) | m[o + i * 4 + 3] : rol(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
    let [a, b, c, d, e] = h;
    for (let i = 0; i < 80; i++) {
      const [f, k] = i < 20 ? [(b & c) | (~b & d), 0x5A827999] : i < 40 ? [b ^ c ^ d, 0x6ED9EBA1] : i < 60 ? [(b & c) | (b & d) | (c & d), 0x8F1BBCDC] : [b ^ c ^ d, 0xCA62C1D6];
      const t = (rol(a, 5) + f + e + k + w[i]) | 0;
      e = d; d = c; c = rol(b, 30); b = a; a = t;
    }
    h = [h[0] + a, h[1] + b, h[2] + c, h[3] + d, h[4] + e].map(x => x | 0);
  }
  return h.flatMap(x => [24, 16, 8, 0].map(n => (x >>> n) & 255));
}
function totp(secret, ms) {
  let buf = 0, n = 0;
  const key = [];
  for (const c of String(secret).toUpperCase().replace(/[\s=-]/g, "")) {
    const v = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c);
    if (v < 0) throw new Error("LOGIN");
    buf = ((buf << 5) | v) & 4095; n += 5;
    if (n >= 8) { n -= 8; key.push((buf >> n) & 255); }
  }
  const pad = x => Array.from({ length: 64 }, (_, i) => (key[i] || 0) ^ x), step = Math.floor(ms / 30000);
  const time = [7, 6, 5, 4, 3, 2, 1, 0].map(i => Math.floor(step / 2 ** (8 * i)) & 255);
  const h = sha1([...pad(0x5c), ...sha1([...pad(0x36), ...time])]), o = h[19] & 15;
  return String((((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 1e6).padStart(6, "0");
}
// Inhalt des QR-Codes: untis://setschool?url=…&school=…&user=…&key=…
function keyFromLink(text) {
  if (!/^untis:\/\//i.test(text)) return null;
  const q = {};
  for (const part of text.split("?").slice(1).join("?").split("&")) { const [k, v = ""] = part.split("="); try { q[k] = decodeURIComponent(v.replace(/\+/g, " ")); } catch (e) {} }
  const server = String(q.url || "").replace(/^https?:\/\//, "").replace(/\/.*$/, "").toLowerCase();
  return q.key && q.user && q.school && server ? { server, login: q.school, user: q.user, key: q.key } : null;
}

// ---------- WebUntis ----------
const base = () => `https://${S.school.server}/WebUntis`;
const cookie = sid => `JSESSIONID=${sid}; schoolname="_${Data.fromString(S.school.login).toBase64String()}"`;

async function post(url, body, headers = {}) {
  const r = new Request(url);
  r.method = "POST";
  r.timeoutInterval = 15;
  r.headers = { "Content-Type": "application/json", Accept: "application/json", ...headers };
  r.body = typeof body === "string" ? body : JSON.stringify(body);
  return { json: await r.loadJSON(), response: r.response || {} };
}
async function get(url, headers) {
  const r = new Request(url);
  r.timeoutInterval = 15;
  r.headers = { Accept: "application/json", ...headers };
  return await r.loadJSON();
}
const rpc = async (method, params, sid) =>
  (await post(`${base()}/jsonrpc.do?school=${encodeURIComponent(S.school.login)}`, { id: "gong", jsonrpc: "2.0", method, params }, sid ? { Cookie: cookie(sid) } : {})).json;

// Sucht gleichzeitig in allen Portalen. Fällt eins aus oder braucht es zu lange, reichen die Treffer der anderen
const SEARCH_WAIT = 3000, SEARCH_PORTALS = ["WebUntis", "Schulmanager", "Sdui", "Schulportal Hessen"];
async function askPortals(query) {
  const got = [], started = Date.now();
  const ask = async f => {
    try { return await f(query); } catch (e) {
      // iOS verliert manchmal die Verbindung, wenn Scriptable gerade erst nach vorn kommt. Dann klappt es beim zweiten Mal
      if (Date.now() - started > SEARCH_WAIT) throw e;
      return await f(query);
    }
  };
  await new Promise(done => {
    let late = false;
    const all = [untisSchools, smSchools, sduiSchools, lanisSchools], hits = r => !!r && ((r.list || r).length > 0 || !!r.many);
    const check = () => { if (got.filter(Boolean).length === all.length || (late && got.some(hits))) done(); };
    all.forEach((f, i) => ask(f).catch(error => ({ error })).then(r => { got[i] = r; check(); }));
    Timer.schedule(SEARCH_WAIT, false, () => { late = true; check(); });
  });
  const a = got[0] || {}, found = SEARCH_PORTALS.map((p, i) => { const r = got[i], l = i ? r : r && r.list; return Array.isArray(l) ? l : []; }), list = [];
  for (let i = 0; i < Math.max(...found.map(l => l.length)); i++) list.push(...found.map(l => l[i]).filter(Boolean));
  const missing = SEARCH_PORTALS.filter((p, i) => !got[i] || got[i].error);
  return { list, many: !!a.many && !list.length, more: !!a.many, missing, error: missing.length === SEARCH_PORTALS.length ? a.error : null };
}
// Abkürzungen wie GHS kennt kein Portal. Gibt es zur ganzen Eingabe nichts, hilft oft das letzte eigene Wort, meistens der Ort
const SCHOOL_WORD = /schulen?$|gymnasium$|kolleg$|^(gym|am|an|der|die|das|dem|den|im|in|bei|und|für|von|zu|zum|zur|str|straße|sankt|bad)$/i;
async function searchSchools(query) {
  const first = await askPortals(query);
  if (first.error) return { error: tr("Gerade antwortet kein Portal ({w}). Versuch es gleich noch mal.", { w: clip(String(first.error.message || first.error), 90) }) };
  if (first.list.length || first.many) return first;
  const words = query.split(/[\s,]+/).filter(Boolean), own = words.filter(w => w.length > 3 && !/\d/.test(w) && !SCHOOL_WORD.test(w)).reverse();
  if (words.length < 2) return first;
  for (const word of own.slice(0, 2)) {
    const r = await askPortals(word);
    if (r.list.length) return { ...r, word };
  }
  return first;
}
// dieselbe Suche wie in der Untis-App
async function untisSchools(query) {
  const { json } = await post("https://schoolsearch.webuntis.com/schoolquery2", { id: "gong", jsonrpc: "2.0", method: "searchSchool", params: [{ search: query }] });
  if (json.error) return json.error.code === -6003 ? { many: true, list: [] } : { list: [] };
  return { list: ((json.result && json.result.schools) || []).slice(0, 25).map(s => ({ server: s.server, login: s.loginName, name: s.displayName, address: s.address || "" })) };
}
// Adresse aus dem Browser, z. B. https://schule.webuntis.com/WebUntis/?school=meine-schule#/basic/login
function schoolFromURL(text) {
  const m = String(text).trim().match(/^(?:https:\/\/)?([a-z0-9-]+\.webuntis\.com)(?:[/?#]|$)/i);
  if (!m) return null;
  const q = text.match(/[?&]school=([^&#]+)/), server = m[1].toLowerCase();
  const login = q ? decodeURIComponent(q[1].replace(/\+/g, " ")) : server.split(".")[0];
  return { server, login, name: login, address: server };
}

// Name der Fremdanmeldung, die die Schule auf ihrer WebUntis-Seite anbietet, sonst "". Mit ihr gibt es oft kein WebUntis-Passwort.
// Der Knopftext kann auch da stehen, wenn die Anmeldung ausgeschaltet ist, deshalb zählt nur der Schalter
async function ssoName() {
  try {
    const r = new Request(`${base()}/?school=${encodeURIComponent(S.school.login)}`);
    r.timeoutInterval = 8;
    const html = await r.loadString();
    if (/"ssoOidc":\s*true/.test(html)) {
      const m = html.match(/"oidcProviderLabel":\s*("(?:[^"\\]|\\.)*")/), label = m ? JSON.parse(m[1]) : "";
      return label.replace(/^(anmelden mit|login mit|log ?in with|sign in with)\s+/i, "").trim().slice(0, 40) || "OpenID";
    }
    return /"ssoOffice365":\s*true/.test(html) ? "Microsoft" : /"ssoSamlProviders":\s*\[\s*[^\]\s]/.test(html) ? "SAML" : "";
  } catch (e) { return ""; }
}

// Schlüssel für die Untis-App statt Passwort, siehe 15-totp.js
async function keyLogin(user, key) {
  const now = Date.now(), { json, response } = await post(`${base()}/jsonrpc_intern.do?m=getUserData2017&school=${encodeURIComponent(S.school.login)}&v=i2.2`,
    { id: "gong", jsonrpc: "2.0", method: "getUserData2017", params: [{ auth: { clientTime: now, user, otp: totp(key, now) } }] });
  if (json.error) {
    const c = json.error.code;
    throw new Error(c === -8524 ? "UHR" : c === -8500 ? "SCHULE" : c <= -8500 && c > -8600 ? "LOGIN" : json.error.message || "WebUntis " + c);
  }
  const c = (response.cookies || []).find(x => x.name === "JSESSIONID");
  if (!c) throw new Error(tr("WebUntis hat keine Sitzung geöffnet"));
  return { sid: c.value, user, ...(S.person || await whoAmI(c.value)) };
}
// Gastzugang wie "Anonym anmelden" in der Untis-App. Er zeigt nur, was die Schule öffentlich freigegeben hat.
// Benutzername und Einmalcode sind dafür bei allen Schulen gleich
const GUEST = "#anonymous#";
async function guestLogin() {
  const { json, response } = await post(`${base()}/jsonrpc_intern.do?m=getUserData2017&school=${encodeURIComponent(S.school.login)}&v=i2.2`,
    { id: "gong", jsonrpc: "2.0", method: "getUserData2017", params: [{ auth: { clientTime: Date.now(), user: GUEST, otp: 100170 } }] });
  const c = (response.cookies || []).find(x => x.name === "JSESSIONID");
  if (json.error || !c) throw new Error(json.error && json.error.code === -8500 ? "SCHULE" : json.error && json.error.code === -8524 ? "UHR" : "GAST");
  // Ein Gast hat keinen eigenen Plan, also immer den einer Klasse. Beim ersten Mal hängt die Liste zur Auswahl am Fehler
  const person = S.person && S.person.type === 1 ? S.person : await findClass(c.value, GUEST, 0, new Error(tr("Deine Schule zeigt ohne Konto keine Klassen.")));
  return { sid: c.value, user: GUEST, klasse: 0, guest: true, ...person };
}
async function login(user, pass) {
  if (S.school.auth === "guest") return await guestLogin();
  if (S.school.auth === "key") return await keyLogin(user, pass);
  const j = await rpc("authenticate", { user, password: pass, client: "Gong" });
  let sid = j.result && j.result.sessionId, person = sid ? { id: j.result.personId, type: j.result.personType } : null;
  const klasse = (sid && j.result.klasseId) || 0;
  if (!sid) {
    // Ohne Passwort lehnt JSON-RPC vielleicht auch dann ab, wenn das Formular geht
    if (j.error && j.error.code === -8504 && !S.school.nopass) throw new Error("LOGIN");
    if (j.error && j.error.code === -8500) throw new Error("SCHULE");
    // Zweiter Weg: das Anmeldeformular der Webseite
    const form = Object.entries({ school: S.school.login, j_username: user, j_password: pass, token: "" }).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");
    const { json, response } = await post(`${base()}/j_spring_security_check`, form, { "Content-Type": "application/x-www-form-urlencoded" });
    const c = (response.cookies || []).find(x => x.name === "JSESSIONID");
    if (json.state !== "SUCCESS" || !c) throw new Error("LOGIN");
    sid = c.value;
  }
  // Ein Login ohne Passwort gehört der ganzen Schule. Was Untis dazu nennt, ist also nicht der eigene Plan, deshalb gleich nach der Klasse fragen
  if (S.school.nopass && !S.person) {
    const found = await findClass(sid, user, 0, new Error(tr("Kein persönlicher Stundenplan gefunden"))).catch(e => { if (e.classes.length) throw e; return klasse > 0 ? { id: klasse, type: 1 } : null; });
    if (found) return { sid, user, klasse: 0, ...found };
  }
  // Hat jemand ein Kind gewählt, gilt das und nicht, was Untis bei der Anmeldung nennt
  if (S.school.child) person = S.person;
  // Hat schon einmal nur der Klassenplan funktioniert, gleich wieder den nehmen
  if (S.person && S.person.type === 1 && !(person && person.type === 2)) person = S.person;
  if (!person || ![1, 2, 5].includes(person.type) || !(person.id > 0)) person = S.person || await whoAmI(sid).catch(e => { if (e.message === "WAHL") throw e; return findClass(sid, user, klasse, e); });
  return { sid, user, klasse, ...person };
}
// Gemeinsamer Login einer ganzen Klasse: Er hat keinen eigenen Plan, also gilt der Plan der Klasse.
// Nennt Untis sie nicht, heißt das Konto meist wie die Klasse. Sonst hängt die Liste der Klassen am Fehler
async function findClass(sid, user, klasse, error) {
  if (klasse > 0) return { id: klasse, type: 1 };
  let list = (await rpc("getKlassen", {}, sid).catch(() => ({}))).result || [];
  if (!list.length) {
    const j = await get(`${base()}/api/public/timetable/weekly/pageconfig?type=1`, { Cookie: cookie(sid) }).catch(() => null);
    list = (j && j.data && Array.isArray(j.data.elements) && j.data.elements) || [];
  }
  list = list.filter(k => k && k.id > 0 && k.name);
  const flat = s => String(s || "").toLowerCase().replace(/[\s_-]+/g, "");
  const hit = list.find(k => flat(k.name) === flat(user)) || list.find(k => flat(k.longName) === flat(user)) || (list.length === 1 ? list[0] : null);
  if (hit) return { id: hit.id, type: 1 };
  error.classes = list.map(k => ({ id: k.id, name: String(k.name) })).sort((a, b) => a.name.localeCompare(b.name, "de", { numeric: true }));
  if (!list.length) error.message += ` ${tr("Eine Klasse zu diesem Konto war auch nicht zu finden.")}`;
  throw error;
}
// Für Eltern und Schulen ohne JSON-RPC: eigene Nummer oder die des Kindes aus den App-Daten lesen
// Manche Schnittstellen wollen zusätzlich einen Token, den es für die laufende Sitzung gibt
async function bearer(sid) {
  const r = new Request(`${base()}/api/token/new`);
  r.timeoutInterval = 15;
  r.headers = { Cookie: cookie(sid) };
  return await r.loadString();
}
async function whoAmI(sid) {
  const d = await get(`${base()}/api/rest/view/v1/app/data`, { Cookie: cookie(sid), Authorization: `Bearer ${await bearer(sid)}` });
  const u = d.user || {}, kids = (Array.isArray(u.students) ? u.students : []).filter(s => s && s.id).map((s, i) => ({ id: s.id, name: String(s.displayName || s.name || "").trim() || tr("Kind {n}", { n: i + 1 }) }));
  if (kids.length > 1) { if (MULTI || ACC) askChild(kids); else { KIDS = kids; if (!S.school.child) S.school = { ...S.school, child: kids[0].id }; } }
  if (kids.length) return { id: (kids.find(k => k.id === S.school.child) || kids[0]).id, type: 5 };
  if (u.person && u.person.id) return { id: u.person.id, type: (u.roles || []).includes("TEACHER") ? 2 : 5 };
  throw new Error(tr("Kein persönlicher Stundenplan gefunden"));
}

async function fetchWeek(session, mon) {
  if (session.sm) return await smWeek(session, mon);
  if (session.sdui) return await sduiWeek(session, mon);
  if (session.lanis) return await lanisWeek(session, mon);
  if (session.iserv) return await iservWeek(session, mon);
  if (session.edupage) return await eduWeek(session, mon);
  if (session.schulapp) return await appWeek(session, mon);
  const j = await get(`${base()}/api/public/timetable/weekly/data?elementType=${session.type}&elementId=${session.id}&date=${iso(mon)}&formatId=1`, { Cookie: cookie(session.sid) });
  const data = j && j.data && j.data.result && j.data.result.data;
  if (!data || !data.elementPeriods) {
    const other = await rpcWeek(session, mon).catch(() => null);
    if (other) return other;
    // Den Grund von Untis mit anzeigen, sonst lässt sich von außen nicht helfen
    const x = (j && j.data && j.data.error) || {}, why = (x.data && x.data.messageKey) || x.messageKey || (j && (j.errorCode || j.errorMessage)) || "leer";
    throw Object.assign(new Error(`${tr("Untis hat keinen Stundenplan geschickt")} (${clip(String(why), 60)}, ${session.type})`), { noPlan: true });
  }
  return parseWeek(data, session.id);
}

// Zweiter Weg zum Plan über JSON-RPC, falls eine Schule die Wochenansicht sperrt. Eine Abfrage reicht für alle Wochen
async function rpcWeek(session, mon) {
  const key = `${session.type}/${session.id}`, cur = monday(toInt(new Date())), from = addDays(cur, -42), to = addDays(cur, 62);
  const load = async (a, b) => {
    const fields = ["id", "name", "longname"];
    const r = await rpc("getTimetable", { options: { element: { id: session.id, type: session.type }, startDate: a, endDate: b, showInfo: true, showSubstText: true, showLsText: true,
      teacherFields: ["id", "name"], subjectFields: fields, roomFields: ["id", "name"] } }, session.sid);
    return Array.isArray(r.result) ? r.result : null;
  };
  session.rpc = session.rpc || {};
  // Über das Schuljahr hinaus lehnt Untis ab, dann nur die eine Woche. Ein ganz leerer Plan zählt als keiner
  const all = await (session.rpc[key] = session.rpc[key] || load(from, to)), list = all || await load(mon, addDays(mon, 6));
  return list && list.length ? parseRpc(list.filter(p => p.date >= mon && p.date <= addDays(mon, 6))) : null;
}
function parseRpc(list) {
  const join = l => (l || []).map(e => e.name).filter(Boolean).join(", ");
  return list.map(p => {
    for (const e of p.su || []) if (e.name) store.names[e.name] = e.longname || e.name;
    const subj = join(p.su), moved = [...(p.te || []), ...(p.su || [])].some(e => e.orgid), room = (p.ro || []).some(e => e.orgid);
    const kind = p.code === "cancelled" ? "cancel" : p.lstype === "ex" ? "exam" : !subj && (p.lstext || p.info) ? "event"
      : moved ? "subst" : room ? "room" : p.code === "irregular" ? "subst" : "std";
    return { d: p.date, s: p.startTime, e: p.endTime, subj, teacher: join(p.te), room: join(p.ro), kind, text: p.substText || p.info || (kind === "event" ? p.lstext : "") || "", fd: 0, fs: 0 };
  });
}

function parseWeek(data, id) {
  const names = {};
  for (const e of data.elements || []) {
    names[e.type + "/" + e.id] = e.name;
    if (e.type === 3) store.names[e.name] = e.longName || e.name;
  }
  return (data.elementPeriods[id] || []).map(p => {
    const join = t => (p.elements || []).filter(e => e.type === t && e.id).map(e => names[t + "/" + e.id] || "").filter(Boolean).join(", ");
    const is = p.is || {}, state = p.cellState || "";
    // FREE: manche Schulen tragen Entfall als "unterrichtsfrei" ein
    const kind = is.cancelled || is.free || /CANCEL|FREE/.test(state) ? "cancel"
      : is.event ? "event" : is.exam || p.exam ? "exam"
      : is.shift || state === "SHIFT" ? "shift" : is.additional || state === "ADDITIONAL" ? "add"
      : is.roomSubstitution || state === "ROOMSUBSTITUTION" ? "room"
      : is.substitution || /SUBST/.test(state) ? "subst" : "std";
    const move = p.rescheduleInfo && !p.rescheduleInfo.isSource ? p.rescheduleInfo : null;
    return {
      d: p.date, s: p.startTime, e: p.endTime, subj: join(3), teacher: join(2), room: join(4), kind,
      text: p.substText || p.periodText || p.periodInfo || (kind === "event" ? p.lessonText : "") || "",
      fd: move ? move.date : 0, fs: move ? move.startTime : 0,
    };
  });
}

// Lädt diese und nächste Woche frisch, dazu Vergleichswochen für die Ausfall-Erkennung
// quick: für Siri nur diese und nächste Woche, damit die Antwort in wenigen Sekunden kommt. quick.extras nennt, was zusätzlich geladen wird
async function update(today, all, ready, quick = null) {
  if (isOwnPlan()) return ownUpdate(today);
  const cur = monday(today), stamp = Date.now();
  const session = S.demo ? null : ready || await (isSM() ? smOpen() : isSdui() ? sduiOpen() : isLanis() ? lanisOpen() : isIserv() ? iservOpen() : isEdu() ? eduOpen() : isApp() ? appOpen() : login(Keychain.get(KEY_USER), Keychain.get(KEY_PASS)));
  if (session) session.all = !!all;
  if (session && session.sdui) sduiReady(session);
  // Im Schulportal kommen alle Wochen aus einer Abfrage, deshalb jedes Mal alle
  const lanis = !!session && !!session.lanis, untis = !!session && !session.sm && !session.sdui && !session.iserv && !session.edupage && !session.schulapp && !lanis;
  const load = async mon => { store.weeks[mon] = { t: stamp, p: S.demo ? parseWeek(demoWeek(mon, cur), 1) : await fetchWeek(session, mon) }; };
  // Manche Schulen geben nur eine der beiden Wochen frei, dann reicht die
  const both = async () => {
    const failed = (await Promise.allSettled([load(cur), load(addDays(cur, 7))])).filter(r => r.status === "rejected").map(r => r.reason);
    const hard = failed.find(e => !e.noPlan) || (failed.length === 2 && failed[0]);
    if (hard) throw hard;
  };
  try { await both(); } catch (e) {
    // Ein eigener Plan, der schon einmal ging, wird nie durch den der Klasse ersetzt. S.person allein beweist das nicht,
    // denn bis 1.4.1 stand es schon vor dem ersten geladenen Plan fest
    if (!e.noPlan || (KID && !ACC) || session.type === 2 || (store.ok && S.person && S.person.type !== 1)) throw e;
    const found = await findClass(session.sid, session.user, session.klasse, e);
    if (session.type === 1 && session.id === found.id) throw e;
    Object.assign(session, found);
    await both();
  }
  if (session) S.person = { id: session.id, type: session.type };
  if (session && KIDS && !ACC) S.kids = KIDS;
  KIDS = null;

  const todo = [];
  if (!quick) for (const n of [2, 3, 4, 5, 6, 7, 8, -1, -2, -3, -4, -5, -6]) {
    const mon = addDays(cur, n * 7), w = store.weeks[mon];
    const stale = !w || (lanis && n > 0) || (n > 0 ? stamp - w.t > 3 * 864e5 : w.t < toDate(addDays(mon, 5)).getTime());
    if (stale) todo.push(mon);
  }
  await Promise.all(todo.slice(0, all || lanis ? 20 : 4).map(mon => load(mon).catch(() => {})));
  for (const k of Object.keys(store.weeks)) if (Number(k) < addDays(cur, -49)) delete store.weeks[k];

  if (!quick && stamp - store.holidaysAt > 864e5) {
    try {
      const list = S.demo ? demoHolidays(cur) : lanis ? lanisFree(today).map(h => ({ startDate: h.a, endDate: h.b, name: h.name })) : session.sm || session.sdui || session.iserv || session.edupage || session.schulapp ? [] : (await rpc("getHolidays", {}, session.sid)).result || [];
      store.holidays = list.map(h => ({ a: h.startDate, b: h.endDate, name: h.longName || h.name })).filter(h => h.b >= today).sort((x, y) => x.a - y.a).slice(0, 12);
    } catch (e) {}
    store.holidaysAt = stamp;
  }
  // Bei Sdui, IServ, EduPage und DieSchulApp kommen Ferien mit dem Stundenplan, schon bekannte aus nicht neu geladenen Wochen bleiben
  if (session && (session.sdui || session.iserv || session.edupage || session.schulapp)) store.holidays = sduiHolidays([...store.holidays, ...(session.free || [])], today);
  if (session && session.sm) await smExtras(session, all, quick && (quick.extras || []));
  else if (untis && !session.guest) await fetchExtras(session, today, all, quick && (quick.extras || []));
  else if (S.demo && all) extra = { ...demoExtras(today), seen: extra.seen };
  store.ok = stamp;
  if (untis) { try { await rpc("logout", {}, session.sid); } catch (e) {} }
}

// ---------- Mehr aus Untis ----------
// Hausaufgaben, Nachrichten des Tages, Posteingang und Abwesenheiten. Jede Abfrage darf scheitern,
// denn nicht jede Schule schaltet alles frei. Dann bleibt der letzte Stand.
const strip = html => String(html || "").replace(/<br\s*\/?>|<\/p>|<\/li>/gi, "\n").replace(/<[^>]+>/g, "")
  .replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&")
  .replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
const EXTRA_EVERY = { homework: 30 * 60e3, news: 30 * 60e3, inbox: 30 * 60e3, absences: 12 * 36e5, grades: 36e5, calendar: 12 * 36e5 };
function parseHomework(d, kid = 0) {
  if (!d || !Array.isArray(d.homeworks)) return [];
  // Eltern bekommen die Hausaufgaben aller Kinder, records nennt zu jeder die Nummern der Kinder
  const other = new Set(!kid ? [] : (Array.isArray(d.records) ? d.records : []).filter(r => r && Array.isArray(r.elementIds) && r.elementIds.length && !r.elementIds.includes(kid)).map(r => r.homeworkId));
  const lessons = {};
  for (const l of d.lessons || []) lessons[l.id] = l;
  return d.homeworks.filter(h => h && h.dueDate && !other.has(h.id)).map(h => ({
    id: h.id, date: h.date || 0, due: h.dueDate, subj: String((lessons[h.lessonId] || {}).subject || ""),
    text: clip(strip(h.text), 400), remark: clip(strip(h.remark), 200), done: !!h.completed,
  })).sort((a, b) => a.due - b.due).slice(0, 40);
}
const parseNews = d => ((d && d.messagesOfDay) || []).slice(0, 10).map(m => ({ id: m.id, subject: clip(strip(m.subject), 80), text: clip(strip(m.text), 600) }));
const parseInbox = d => ((d && d.incomingMessages) || []).slice(0, 20).map(m => ({
  id: m.id, subject: clip(strip(m.subject), 80), preview: clip(strip(m.contentPreview), 200), from: (m.sender && m.sender.displayName) || "", at: String(m.sentDateTime || ""), read: !!m.isMessageRead,
}));
const parseAbsences = d => ((d && d.absences) || []).map(a => ({
  a: a.startDate, b: a.endDate, s: a.startTime, e: a.endTime, reason: clip(strip(a.reason), 40), text: clip(strip(a.text), 120), ok: !!a.isExcused, status: clip(strip(a.excuseStatus), 30),
})).sort((x, y) => y.a - x.a || y.s - x.s).slice(0, 60);

async function fetchExtras(session, today, all, only = null) {
  const h = { Cookie: cookie(session.sid) }, now = Date.now();
  const jobs = {
    homework: async () => { extra.homework = parseHomework((await get(`${base()}/api/homeworks/lessons?startDate=${addDays(today, -7)}&endDate=${addDays(today, 28)}`, h)).data, (ACC ? S.school.child : S.kids.length > 1) ? session.id : 0); },
    news: async () => { extra.news = parseNews((await get(`${base()}/api/public/news/newsWidgetData?date=${today}`, h)).data); },
    inbox: async () => { extra.inbox = parseInbox(await get(`${base()}/api/rest/view/v1/messages`, { ...h, Authorization: `Bearer ${await bearer(session.sid)}` })); },
    absences: async () => {
      if (session.type !== 5) return;
      extra.absences = parseAbsences((await get(`${base()}/api/classreg/absences/students?startDate=${addDays(today, -300)}&endDate=${today}&studentId=${session.id}&excuseStatusId=-1`, h)).data);
    },
    // Widgets zeigen keine Noten und sollen nicht darauf warten, gradesLater sieht danach nach
    ...(canGrades() && !config.runsInWidget ? { grades: () => untisLoadGrades(session, today) } : {}),
    ...(canCalendar() && !config.runsInWidget ? { calendar: () => untisLoadCalendar(session, today) } : {}),
  };
  await Promise.all(Object.entries(jobs).filter(([k]) => (!only || only.includes(k)) && (all || now - (extra.at[k] || 0) > EXTRA_EVERY[k]))
    .map(([k, run]) => run().then(() => { extra.at[k] = now; }, e => console.warn(`${k}: ${e}`))));
}

// ---------- Demo ----------
// Erfundener Stundenplan im Format von WebUntis, zum Ausprobieren und Testen
function demoWeek(mon, cur) {
  const plan = {
    1: [[800, "D", "Deutsch", "Wb", "204"], [950, "M", "Mathematik", "Kl", "112"], [1135, "BIO", "Biologie", "Fa", "B03"]],
    2: [[800, "E", "Englisch", "Ro", "204"], [950, "PH", "Physik", "Ad", "P01"], [1135, "G", "Geschichte", "Wb", "204"], [1400, "SPO", "Sport", "Ha", "Halle"]],
    3: [[950, "M", "Mathematik", "Kl", "112"], [1135, "INF", "Informatik", "Ad", "PC2"], [1400, "BK", "Kunst", "Li", "K1"]],
    4: [[800, "CH", "Chemie", "Fa", "C02"], [950, "E", "Englisch", "Ro", "204"], [1135, "D", "Deutsch", "Wb", "204"], [1400, "MU", "Musik", "Li", "M1"]],
    5: [[800, "GEO", "Geographie", "Ha", "201"], [950, "M", "Mathematik", "Kl", "112"], [1135, "ETH", "Ethik", "Ro", "118"]],
  };
  const ids = {}, elements = [], out = [], n = dayDiff(cur, mon) / 7;
  const el = (type, name, longName) => {
    const k = type + name;
    if (!ids[k]) { ids[k] = elements.length + 1; elements.push({ type, id: ids[k], name, longName: longName || name }); }
    return { type, id: ids[k], orgId: 0, state: "REGULAR" };
  };
  if (n === 3 || n === 4) return { elementPeriods: {}, elements };
  const half = t => { const m = mins(t) + 45; return Math.floor(m / 60) * 100 + m % 60; };
  for (let day = 1; day <= 5; day++) for (const [s, code, long, t, room] of plan[day]) {
    const date = addDays(mon, day - 1), k = `${n}/${day}/${s}`, extra = {};
    if (["0/2/1400", "0/4/1135", "1/1/800", "1/3/1400"].includes(k)) continue;
    if (k === "0/3/1135" || k === "1/2/950") Object.assign(extra, { cellState: "ROOMSUBSTITUTION", is: { roomSubstitution: true } });
    if (k === "0/4/950" || k === "1/4/800") Object.assign(extra, { cellState: "SUBSTITUTION", is: { substitution: true }, substText: "Aufgaben im Heft" });
    if (k === "1/2/800" || k === "2/5/950" || k === "5/1/950") Object.assign(extra, { cellState: "EXAM", is: { exam: true }, exam: { id: 1 } });
    for (const a of [s, half(s)]) out.push({
      date, startTime: a, endTime: half(a), cellState: "STANDARD", is: { standard: true },
      elements: [el(2, t), el(3, code, long), el(4, extra.cellState === "ROOMSUBSTITUTION" ? "A1" + day : room)], ...extra,
    });
  }
  return { elementPeriods: { 1: out }, elements };
}
const demoHolidays = cur => [{ startDate: addDays(cur, 19), endDate: addDays(cur, 34), longName: tr("Ferien") }];
function demoExtras(today) {
  const day = n => nextSchoolDayFrom(today, n), t = Date.now();
  return {
    homework: [
      { id: 1, date: addDays(today, -2), due: day(1), subj: "M", text: tr("Buch S. 84, Aufgaben 3 bis 6"), remark: "", done: false },
      { id: 2, date: addDays(today, -1), due: day(3), subj: "E", text: tr("Vokabeln Unit 4 lernen"), remark: "", done: false },
      { id: 3, date: addDays(today, -6), due: addDays(today, -1), subj: "D", text: tr("Erörterung fertig schreiben"), remark: "", done: true },
    ],
    news: [{ id: 1, subject: tr("Wandertag"), text: tr("Am Freitag ist Wandertag. Treffpunkt 8:00 am Haupteingang.") }],
    inbox: [{ id: 1, subject: tr("Elternsprechtag"), preview: tr("Die Anmeldung für den Elternsprechtag ist jetzt offen."), from: "Sekretariat", at: new Date(t - 36e5).toISOString(), read: false }],
    absences: [
      { a: addDays(today, -23), b: addDays(today, -23), s: 800, e: 1305, reason: tr("Krankheit"), text: "", ok: true, status: tr("entschuldigt") },
      { a: addDays(today, -9), b: addDays(today, -9), s: 950, e: 1120, reason: tr("Arzttermin"), text: "", ok: false, status: tr("offen") },
    ],
    grades: [["M", 8, "2+", "Klausur", tr("Funktionen")], ["M", 30, "3", "Test", ""], ["D", 12, "2", "Klausur", tr("Erörterung")], ["E", 5, "1-", "Mündlich", ""], ["E", 26, "2", "Vokabeltest", ""]]
      .map(([subj, ago, value, name, text]) => ({ subj, d: addDays(today, -ago), value, name: tr(name), text, src: "liste" })).sort((a, b) => b.d - a.d),
    // Der Plan der Beispieldaten kennt die nächsten Prüfungen schon, hier kommt eine weit entfernte dazu
    exams: [{ d: day(48), s: 800, e: 930, subj: "D", name: tr("Klausur"), text: tr("Erörterung"), room: "204" }],
    calendar: { names: [tr("Schuljahreskalender")], off: false, error: "", list: [
      { title: tr("Tag der offenen Tür"), place: tr("Aula"), a: day(2), b: day(2), s: 1400, e: 1700 },
      { title: tr("Projektwoche"), place: "", a: day(5), b: day(9), s: 0, e: 0 },
      { title: tr("Elternsprechtag"), place: "", a: day(12), b: day(12), s: 0, e: 0 },
    ].map(x => ({ cal: tr("Schuljahreskalender"), ...x })) },
    at: {},
  };
}
// Werktag in n Schultagen ohne Wochenende, nur für Beispieldaten
function nextSchoolDayFrom(d, n) {
  while (n > 0) { d = addDays(d, 1); if (weekday(d) % 6) n--; }
  return d;
}

// ---------- Schulmanager Online ----------
// Inoffiziell: dieselben Abfragen wie die Webseite login.schulmanager-online.de. Eine Schule mit type "sm" läuft hierüber.
const SM_HOST = "login.schulmanager-online.de";
const isSM = () => !!S.school && S.school.type === "sm";
const portal = () => isSM() ? "Schulmanager" : isSdui() ? "Sdui" : isLanis() ? LANIS : isIserv() ? "IServ" : isEdu() ? "EduPage" : isApp() ? "DieSchulApp" : isOwnPlan() ? tr("Eigener Plan") : "WebUntis";
// Die Webseite schickt hier ihre Versionsnummer mit, der Server nimmt auch diesen Platzhalter
const SM_BUNDLE = "0000000000";

async function smPost(path, body, jwt = "") {
  const r = new Request(`https://${SM_HOST}/api/${path}`);
  r.method = "POST";
  r.timeoutInterval = 15;
  r.headers = { "Content-Type": "application/json", Accept: "application/json", ...(jwt ? { Authorization: `Bearer ${jwt}` } : {}) };
  r.body = JSON.stringify(body);
  const text = await r.loadString(), status = (r.response && r.response.statusCode) || 200;
  if (status === 401) return { status };
  let json = null;
  try { json = JSON.parse(text); } catch (e) {}
  if (status >= 400 || !json) throw new Error(tr("Schulmanager antwortet gerade nicht richtig (Fehler {n}).", { n: status }));
  return { status, json };
}

// Mit Bindestrich findet Schulmanager oft nichts ("Goethe-Gymnasium"), mit Leerzeichen beides
async function smSchools(text) {
  const query = text.replace(/[-–]+/g, " ").replace(/\s+/g, " ").trim();
  const { json } = await smPost("calls", { bundleVersion: SM_BUNDLE, requests: [{ moduleName: null, endpointName: "find-schools", parameters: { query } }] });
  const list = json && json.results && json.results[0] && json.results[0].data;
  return (Array.isArray(list) ? list : []).filter(s => s && s.id && s.name).slice(0, 25)
    .map(s => ({ type: "sm", id: s.id, server: SM_HOST, login: "", name: s.name, address: [s.street, [s.zipcode, s.city].filter(Boolean).join(" ")].filter(Boolean).join(", ") }));
}

// Fehler, bei denen die App noch etwas wissen muss: CODE = Zwei-Faktor-Code, WAHL = welches Konto oder Kind
const smAsk = (list, what) => Object.assign(new Error("WAHL"), { list, what });
const readKey = k => { try { return Keychain.contains(k) ? JSON.parse(Keychain.get(k)) : null; } catch (e) { return null; } };
// Nach der Anmeldung eines Elternkontos wartet die Sitzung hier, bis das Kind gewählt ist
let smPending = null;

async function smLogin(user, pass, code = "") {
  const { id, userId, child } = S.school;
  if (child && smPending && smPending.user === user && smPending.pass === pass) return smSession(smPending.json);
  const { status, json } = await smPost("login", {
    emailOrUsername: user, password: pass, mobileApp: !!code, twoFactorCode: code || null,
    userId: userId || null, institutionId: userId ? null : id || null,
  });
  if (status === 401) throw new Error(code ? "CODE" : "LOGIN");
  if (Array.isArray(json.multipleAccounts)) throw smAsk(json.multipleAccounts.map(a => ({ id: a.id, name: String(a.label || a.id) })), "userId");
  if (json.requireTwoFactorEmailCode || json.requireTOTP) throw new Error("CODE");
  json.device = (code && json.userDevice) || null;
  smPending = { user, pass, json };
  return smSession(json);
}
// Mit Zwei-Faktor-Code angemeldete Geräte merkt sich Schulmanager, danach geht es ohne Passwort und Code
async function smDeviceLogin(device, reason = "detected-logged-out") {
  const { status, json } = await smPost("login-with-user-device", { device, reason });
  if (status === 401) throw new Error("CODE");
  json.device = json.userDevice || device;
  if (reason === "oidc-login") smPending = { user: SM_WEB, school: S.school.id, json };
  return smSession(json);
}
function smSession(json) {
  if (!json.jwt) throw new Error(tr("Schulmanager antwortet gerade nicht richtig (Fehler {n}).", { n: "JWT" }));
  const u = json.user || {}, parents = (u.associatedParents || []).map(p => p && p.student);
  const students = (parents.some(Boolean) ? parents : [u.associatedStudent, ...(u.associatedStudents || [])]).filter(s => s && s.id);
  // Lehrerkonto: eigener Plan. Hat die Lehrkraft auch Kinder an der Schule, fragt die App beim Anmelden, sonst bleibt es beim bisherigen Plan
  const teacher = (u.associatedTeachers || []).find(t => t && t.id), own = { id: "selbst", name: tr("Mein eigener Plan") };
  if (!students.length && !teacher) throw new Error(tr("Schulmanager hat dich angemeldet, aber an deinem Konto hängt kein Stundenplan. Frag deine Schule, ob es verknüpft ist."));
  const name = s => [s.firstname, s.lastname].filter(Boolean).join(" ") || String(s.id);
  const both = teacher && students.length, me = teacher && (!students.length || S.school.child === "selbst");
  if (students.length > 1 || (both && (S.school.child || !S.person))) askChild([...(both ? [own] : []), ...students.map(s => ({ id: s.id, name: name(s) }))]);
  const s = me ? teacher : students.length > 1 ? students.find(x => x.id === S.school.child) : students[0];
  if (!s) throw new Error(tr("Kein persönlicher Stundenplan gefunden"));
  const session = { sm: true, jwt: json.jwt, id: s.id, ...(me ? { type: 2, teacher: { id: s.id, abbreviation: s.abbreviation, firstname: s.firstname, lastname: s.lastname } }
    : { type: 5, student: { id: s.id, firstname: s.firstname, lastname: s.lastname, sex: s.sex, classId: s.classId } }) };
  Keychain.set(KEY_TOKEN, JSON.stringify(session));
  // Ein Gerät gehört genau zu einem Konto, das alte darf nach einem Wechsel nicht bleiben
  if (json.device) Keychain.set(KEY_DEVICE, JSON.stringify(json.device));
  else if (Keychain.contains(KEY_DEVICE)) Keychain.remove(KEY_DEVICE);
  smPending = null;
  return session;
}

// ----- Microsoft, IServ und andere Schul-Logins -----
// Geht wie in der App von Schulmanager: Die Anmeldung läuft auf der Seite des Anbieters, Gong sieht das Passwort nie.
// Am Ende bekommt Gong einen Geräteschlüssel wie nach einem Zwei-Faktor-Code. Mit einem echten Konto bestätigt ist nur Microsoft (SM_OPEN),
// IServ und eigene Schul-Logins gibt es deshalb nur in der Beta
const SM_WEB = "#web#", SM_OPEN = "o365";
const smAllowed = p => BETA || p.sso === SM_OPEN;
const smWebUser = () => isSM() && !!S.school.web;
async function smProviders(id) {
  const ask = endpointName => ({ moduleName: null, endpointName, parameters: { institutionId: id } });
  const { json } = await smPost("calls", { bundleVersion: SM_BUNDLE, requests: [ask("get-sso-provider"), ask("get-id-broker-kc-idp-hint")] });
  const [sso, hint] = ((json && json.results) || []).map(x => x && x.status === 200 && typeof x.data === "string" ? x.data : "");
  return [sso && { web: "oidc", sso, name: { o365: "Microsoft", iserv: "IServ" }[sso] || tr("Schul-Login") }, hint && { web: "broker", hint, name: tr("Schul-Login") }].filter(Boolean);
}
// Nur Schulmanager selbst darf einen Schlüssel liefern
function smWebDevice(url) {
  const m = String(url || "").match(/^https:\/\/login\.schulmanager-online\.de\/oidc-empty-page\/?#userdevice=(.+)$/);
  try { const d = m && JSON.parse(decodeURIComponent(m[1])); return d && typeof d === "object" && d.id ? d : null; } catch (e) { return null; }
}
// Hierhin schickt der Anbieter nach der Anmeldung zurück, mit einem Code, der nur einmal gilt
const smReturn = url => new RegExp(`^https://${SM_HOST.replace(/\./g, "\\.")}/[^?#]*\\?`).test(String(url || "")) && /[?&]code=/.test(url);
const SM_LOOK = 2500;
async function smWebLogin() {
  const { id, web: way, child } = S.school;
  if (child && smPending && smPending.user === SM_WEB && smPending.school === id) return smSession(smPending.json);
  const provider = (await smProviders(id)).find(p => p.web === way && smAllowed(p)), web = new WebView();
  if (!provider) throw new Error(tr("Deine Schule bietet diese Anmeldung bei Schulmanager nicht an."));
  const start = way === "oidc" ? `https://${SM_HOST}/oidc/${encodeURIComponent(id)}?mobile-app=true` : `https://${SM_HOST}/id-broker?kc_idp_hint=${encodeURIComponent(provider.hint)}&mobile-app=true`;
  let device = null, arrived, shown = 0, closed = false, again = false, doubled = false;
  const here = new Promise(r => { arrived = r; }), used = new Set();
  // Ist das Fenster schon beim Laden fertig, bricht Gong die Seite selbst ab. Das ist dann kein Fehler
  const open = () => Promise.race([here, web.loadURL(start).catch(e => { if (!device && !doubled) throw e; })]);
  // Der Code von Microsoft gilt nur einmal. Wurde er doppelt eingelöst, zeigt Schulmanager AADSTS54005. Gelesen wird nur die Seite von Schulmanager
  const spent = async () => /AADSTS54005/.test(String(await web.evaluateJavaScript(`location.host === "${SM_HOST}" && document.body ? document.body.innerText.slice(0, 500) : ""`).catch(() => "")));
  // Nach der Rückkehr zu Schulmanager nachsehen, ob es geklappt hat. Wenn nicht, einmal mit einem neuen Code von vorn
  const watch = async () => {
    for (let i = 1; i <= 3; i++) {
      await pause(SM_LOOK);
      if (device || closed || again) return;
      if (!shown || Date.now() - shown < SETTLE) continue;
      if (!await spent() && !(doubled && i === 3)) continue;
      if (device || closed || again) return;
      again = true;
      return void await open().catch(e => console.warn(`Neustart der Anmeldung: ${e}`));
    }
  };
  web.shouldAllowRequest = r => {
    const found = smWebDevice(r.url);
    if (!found) {
      if (!smReturn(r.url)) return true;
      // Dieselbe Rückkehr-Adresse nie zweimal laden. Nach dem Neustart greift das nicht mehr, falls Scriptable eine Seite nur doppelt meldet
      if (used.has(r.url) && !again) { doubled = true; return false; }
      used.add(r.url);
      if (!again) watch();
      return true;
    }
    device = found;
    arrived();
    // Scriptable kann das Fenster nicht selbst schließen
    web.loadHTML(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>:root{color-scheme:light dark}body{font:500 19px/1.4 ui-rounded,-apple-system,sans-serif;text-align:center;padding:30vh 28px 0}h1{font-size:30px;margin:0 0 10px}</style><h1>${tr("Geschafft")}</h1>${tr("Tippe jetzt oben auf „Close“, dann lädt Gong deinen Stundenplan.")}`);
    return false;
  };
  await open();
  if (!device && !again && await spent()) { again = true; await open(); }
  if (!device) { shown = Date.now(); await web.present(true); }
  closed = true;
  if (!device) device = smWebDevice(await web.evaluateJavaScript("location.href").catch(() => ""));
  if (!device) throw new Error(tr("Die Anmeldung ist nicht bei Gong angekommen. Versuch es noch mal und schließ das Fenster erst, wenn dort „Geschafft“ steht.") + (again ? " (54005)" : ""));
  try { return await smDeviceLogin(device, "oidc-login"); }
  catch (e) { throw e.message === "CODE" ? new Error(tr("Schulmanager hat die Anmeldung nicht angenommen. Versuch es noch mal.")) : e; }
}
// Lehnt Schulmanager den Geräteschlüssel einmal ab, kann das vorübergehend sein. Gong behält ihn deshalb und fragt erst nach einer
// Stunde und dann nach drei Stunden wieder. Erst nach der dritten Ablehnung muss man sich neu anmelden
const SM_WAIT = [36e5, 3 * 36e5];
function smPatience() {
  const r = S.refused;
  if (r && Date.now() - r.at < SM_WAIT[r.n - 1]) throw new Error(tr("Schulmanager hat die Anmeldung gerade abgelehnt. Gong versucht es später noch mal. Eilt es, melde dich unter Mehr → Ändern neu an."));
}
function smRefused() {
  const n = ((S.refused && S.refused.n) || 0) + 1;
  if (n > SM_WAIT.length) { if (Keychain.contains(KEY_DEVICE)) Keychain.remove(KEY_DEVICE); throw new Error("CODE"); }
  S.refused = { n, at: Date.now() };
  saveSettings();
  smPatience();
}
async function smFresh() {
  const d = readKey(KEY_DEVICE);
  if (!d && !smWebUser()) return smLogin(Keychain.get(KEY_USER), Keychain.get(KEY_PASS));
  smPatience();
  if (!d) return smRefused();
  let session;
  try { session = await smDeviceLogin(d); } catch (e) {
    if (e.message !== "CODE") throw e;
    // Vielleicht hat ein anderes Widget inzwischen einen neueren Schlüssel gespeichert
    const newer = readKey(KEY_DEVICE);
    if (!newer || JSON.stringify(newer) === JSON.stringify(d)) return smRefused();
    try { session = await smDeviceLogin(newer); } catch (x) { if (x.message !== "CODE") throw x; return smRefused(); }
  }
  S.refused = null;
  return session;
}
// Die letzte Sitzung weiterverwenden, damit sich nicht jedes Widget neu anmeldet
const smOpen = async () => { smPatience(); return readKey(KEY_TOKEN) || await smFresh(); };

async function smCalls(session, requests) {
  const body = { bundleVersion: SM_BUNDLE, requests: requests.map(([moduleName, endpointName, parameters]) => ({ moduleName, endpointName, parameters })) };
  const sent = session.jwt;
  let r = await smPost("calls", body, sent);
  if (r.status === 401) {
    // Abgelaufen: einmal neu anmelden, auch wenn mehrere Wochen gleichzeitig laden
    if (session.jwt === sent) {
      session.renew = session.renew || smFresh().then(s => { session.jwt = s.jwt; }).finally(() => { session.renew = null; });
      await session.renew;
    }
    r = await smPost("calls", body, session.jwt);
    if (r.status === 401) throw new Error(tr("Schulmanager antwortet gerade nicht richtig (Fehler {n}).", { n: 401 }));
  }
  return (r.json.results || []).map(x => x && (!x.status || x.status === 200) ? x.data : null);
}

async function smWeek(session, mon) {
  const range = { start: iso(mon), end: iso(addDays(mon, 6)) }, { teacher } = session, { id, classId } = session.student || {};
  const [lessons, hours, exams] = await smCalls(session, [
    ["schedules", "get-actual-lessons", { ...(teacher ? { teacher } : { student: session.student }), ...range }],
    ["schedules", "get-class-hours", teacher ? {} : { classId }],
    // Klausuren gibt es über diese Abfrage nur für Schüler
    ...(teacher ? [] : [["exams", "get-exams", { student: { id }, ...range }]]),
  ]);
  if (!Array.isArray(lessons)) throw new Error(tr("Schulmanager hat keinen Stundenplan geschickt"));
  return smParse(lessons, hours, exams, !!teacher);
}

const smDay = s => Number(String(s || "").slice(0, 10).replace(/-/g, "")) || 0;
const smTime = s => { const m = String(s || "").match(/^(\d{1,2}):(\d{2})/); return m ? Number(m[1]) * 100 + Number(m[2]) : -1; };
// Bringt Stunden, Uhrzeiten und Klausuren in dasselbe Format wie parseWeek bei WebUntis
// Im Plan einer Lehrkraft steht die Klasse dort, wo sonst die Lehrkraft steht
const smTeaches = () => isSM() && !!S.person && S.person.type === 2;
function smParse(lessons, hours, exams, teaches = false) {
  const byId = {};
  for (const h of Array.isArray(hours) ? hours : []) byId[h.id] = h;
  // Uhrzeiten können je Wochentag anders sein, Index 0 ist Sonntag
  const time = (hour, d, key) => {
    const h = (hour && byId[hour.id]) || hour || {};
    return smTime((h[key + "ByDay"] || [])[weekday(d)] || h[key]);
  };
  const info = l => {
    const s = (l && l.subject) || {}, subj = String(s.abbreviation || (l && l.subjectLabel) || s.name || "").trim();
    if (subj) store.names[subj] = s.name || subj;
    return { subj, room: ((l && l.room) || {}).name || "", teacher: (teaches ? ((l && l.classes) || []).map(x => x && x.name) : ((l && l.teachers) || []).map(x => x.abbreviation || x.lastname)).filter(Boolean).join(", ") };
  };
  let missing = 0;
  const out = [];
  for (const l of lessons) {
    const d = smDay(l && l.date);
    if (!d) continue;
    const s = time(l.classHour, d, "from"), e = time(l.classHour, d, "until");
    if (s < 0 || e < 0) { missing++; continue; }
    const before = (l.originalLessons || [])[0] || null, now = l.actualLesson || null, text = clip(strip(l.comment), 200);
    const base = { d, s, e, fd: 0, fs: 0 };
    if (l.event || l.type === "event") {
      const label = clip(strip((l.event || {}).text) || text || tr("Termin"), 200);
      const last = out.find(p => p.kind === "event" && p.d === d && p.text === label && s >= p.s && mins(s) - mins(p.e) <= 30);
      if (last) last.e = Math.max(last.e, e);
      else out.push({ ...base, subj: "", teacher: "", room: "", kind: "event", text: label });
    } else if (l.type === "cancelledLesson" || l.isCancelled || !now) {
      if (before || now) out.push({ ...base, ...info(before || now), kind: "cancel", text });
    } else {
      const a = info(now), b = before && info(before);
      const kind = b ? (a.subj === b.subj && a.teacher === b.teacher && a.room !== b.room ? "room" : "subst")
        : l.type === "changedLesson" || l.isSubstitution ? "subst" : l.isNew || (l.type && l.type !== "regularLesson") ? "add" : "std";
      out.push({ ...base, ...a, kind, text });
    }
  }
  if (missing && !out.length) throw new Error(tr("Schulmanager hat keine Uhrzeiten zu den Stunden geschickt"));
  for (const x of Array.isArray(exams) ? exams : []) {
    const d = smDay(x && x.date);
    if (!d) continue;
    const i = info(x), text = clip(strip(x.comment) || (x.type || {}).name || "", 200);
    const s = time(x.startClassHour, d, "from"), e = time(x.endClassHour || x.startClassHour, d, "until");
    const live = out.filter(p => p.d === d && p.kind !== "cancel" && p.kind !== "event");
    const same = live.filter(p => p.subj === i.subj && (s < 0 || (p.s < e && s < p.e)));
    if (same.length) for (const p of same) Object.assign(p, { kind: "exam", text: text || p.text });
    // Steht die Stunde nicht im Plan, eigener Eintrag. Ohne Uhrzeit gilt der Beginn des Schultags
    else if (s >= 0 && e > s) out.push({ d, s, e, ...i, subj: i.subj || String(x.subjectText || ""), kind: "exam", text, fd: 0, fs: 0 });
    else if (live.length) { const f = live.reduce((a, b) => (b.s < a.s ? b : a)); out.push({ d, s: f.s, e: f.e, ...i, subj: i.subj || String(x.subjectText || ""), kind: "exam", text, fd: 0, fs: 0 }); }
  }
  return out;
}

// Schulmanager nennt nur den Tag, an dem die Hausaufgabe aufgegeben wurde. Fällig ist sie für Gong in der nächsten Stunde des Fachs
function smHomework(data) {
  const list = Array.isArray(data) ? data : (data && data.homeworks) || [];
  const all = Object.values(store.weeks).flatMap(w => w.p).filter(p => p.subj && p.kind !== "cancel");
  return list.map(h => {
    const date = smDay(h && h.date), text = clip(strip(h && h.homework), 400);
    if (!date || !text) return null;
    const label = String((h.subject && (h.subject.abbreviation || h.subject.name)) || h.subject || "").trim();
    const subj = store.names[label] ? label : Object.keys(store.names).find(k => store.names[k] === label) || label;
    const next = all.filter(p => p.subj === subj && p.d > date).map(p => p.d);
    let id = 7;
    for (const c of `${date}|${label}|${text}`) id = (id * 31 + c.charCodeAt(0)) % 2147483647;
    return { id, date, due: next.length ? Math.min(...next) : addDays(date, 7), subj, text, remark: tr("Aufgegeben am {d}", { d: dayName(date) }), done: false };
  }).filter(Boolean).sort((a, b) => a.due - b.due).slice(-40);
}
async function smExtras(session, all, only) {
  const due = k => (!only || only.includes(k)) && (all || Date.now() - (extra.at[k] || 0) > EXTRA_EVERY[k]);
  if (session.teacher) return;
  await Promise.all([
    due("homework") && smCalls(session, [["classbook", "get-homework", { student: { id: session.id } }]]).then(([data]) => {
      if (data) extra.homework = smHomework(data);
      extra.at.homework = Date.now();
    }).catch(e => console.warn(`homework: ${e}`)),
    // Widgets zeigen keine Noten und sollen nicht darauf warten, gradesLater sieht danach nach
    due("grades") && canGrades() && !config.runsInWidget && smLoadGrades(session).then(() => { extra.at.grades = Date.now(); }).catch(e => console.warn(`grades: ${e}`)),
  ]);
}

// ---------- Sdui ----------
// Inoffiziell: dieselben Abfragen wie die Webseite sdui.app. Eine Schule mit type "sdui" läuft hierüber.
// Noch mit keinem echten Konto bestätigt, deshalb findet die Schulsuche Sdui nur in der Beta.
const SDUI_HOST = "api.sdui.app";
const isSdui = () => !!S.school && S.school.type === "sdui";

async function sduiCall(path, { token = "", body = null } = {}) {
  const r = new Request(`https://${SDUI_HOST}/v1/${path}`);
  r.method = body ? "POST" : "GET";
  r.timeoutInterval = 15;
  r.headers = { Accept: "application/json", ...(body ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) };
  if (body) r.body = JSON.stringify(body);
  const text = await r.loadString(), status = (r.response && r.response.statusCode) || 200;
  let json = null;
  try { json = JSON.parse(text); } catch (e) {}
  const errors = json && json.meta && Array.isArray(json.meta.errors) ? json.meta.errors : [];
  return { status, ok: status < 400 && !!json && json.status === "SUCCESS", data: json && json.data, why: clip(strip(errors.map(String).join(" ")), 100) || String(status) };
}
const sduiError = r => new Error(tr("Sdui antwortet gerade nicht richtig ({w}).", { w: r.why }));

async function sduiSchools(text) {
  const r = await sduiCall(`leads?search=${encodeURIComponent(text.trim())}`);
  if (!r.ok) throw sduiError(r);
  return (Array.isArray(r.data) ? r.data : []).filter(s => s && s.slink && s.name && s.has_sdui !== false).slice(0, 25)
    .map(s => ({ type: "sdui", id: s.id, server: SDUI_HOST, login: s.slink, name: s.name, address: s.city || "" }));
}

// Die eigene Nummer steht im Token
function sduiSelf(token) {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return Number(JSON.parse(Data.fromBase64String(part + "=".repeat((4 - part.length % 4) % 4)).toRawString()).sub) || 0;
  } catch (e) { return 0; }
}
// Der Stundenplan hängt nicht an der Nummer aus dem Token, sondern an der des Benutzers, manchmal wohl auch an der Klasse.
// Deshalb der Reihe nach fragen und nehmen, was Stunden liefert. found: false heißt, überall war es leer, zum Beispiel in den Sommerferien
async function sduiPlan(token, me, people, self, child) {
  const ids = l => [].concat(l || []).map(x => Number(x && typeof x === "object" ? x.id : x)).filter(n => n > 0), tries = [];
  const add = (what, kind, list) => { for (const id of list) if (!tries.some(t => t.kind === kind && t.id === id)) tries.push({ what, kind, id }); };
  if (child) add("Kind", "users", [child]);
  else {
    add("Benutzer", "users", ids([me.id, me.user_id]));
    add("Familie", "users", people.map(p => p.id));
    add("Token", "users", ids(self));
    add("Klasse", "grades", ids([me.grade, me.grade_id]).concat(ids(me.grades)));
  }
  if (!tries.length) throw new Error(tr("Kein persönlicher Stundenplan gefunden"));
  const cur = monday(toInt(new Date())), log = [];
  let hit = null;
  for (const t of tries.slice(0, 6)) {
    const r = await sduiCall(`timetables/${t.kind}/${t.id}/timetable?begins_at=${iso(addDays(cur, -14))}&ends_at=${iso(addDays(cur, 13))}`, { token }).catch(() => ({ status: 0 }));
    const n = sduiLessons(r).length;
    log.push(`${t.what}: ${r.status}, ${n}`);
    if (n) { hit = t; break; }
  }
  const t = hit || tries[0];
  return { id: t.id, path: `timetables/${t.kind}/${t.id}/timetable`, found: !!hit, log };
}
const sduiLessons = r => (r.ok && (Array.isArray(r.data) ? r.data : r.data && r.data.lessons)) || [];

// known: Sitzung, bei der der richtige Plan schon gefunden war
async function sduiLogin(user, pass, known = null) {
  const r = await sduiCall("auth/login", { body: { identifier: user, password: pass, showError: true, slink: S.school.login, token: "" } });
  if (r.status >= 500 || [404, 410, 429].includes(r.status)) throw sduiError(r);
  const token = r.ok && r.data && r.data.access_token;
  // Schulen mit der neuen Anmeldung lehnen auch richtige Passwörter ab, deshalb kommt der Grund von Sdui mit
  if (!token) throw Object.assign(new Error("LOGIN"), { why: r.why });
  const until = Date.now() + (Number(r.data.expires_in) || 300) * 1000, keep = s => { Keychain.set(KEY_TOKEN, JSON.stringify(s)); return s; };
  if (known && known.found) return keep({ sdui: true, token, id: known.id, path: known.path, found: true, type: 5, until });
  const [family, own] = await Promise.all(["users/self/family", "users/self"].map(p => sduiCall(p, { token }).catch(() => ({}))));
  const people = (family.ok && Array.isArray(family.data) ? family.data : []).filter(p => p && Number(p.id) > 0)
    .map(p => ({ id: Number(p.id), name: [p.firstname, p.lastname].filter(Boolean).join(" ") || String(p.id) }));
  const me = (own.ok && own.data) || {}, self = sduiSelf(token), mine = [me.id, me.user_id, self].map(Number), others = people.filter(p => !mine.includes(p.id));
  // Zur Familie zählt Sdui auch Eltern. Wer sich selbst anmeldet, muss deshalb auch den eigenen Plan wählen können
  const { child } = S.school, isMe = child === "selbst" || mine.includes(child);
  if (others.length > 1 && !isMe) askChild([{ id: "selbst", name: tr("Mein eigener Plan") }, ...others]);
  else if (others.length > 1) KIDS = [{ id: "selbst", name: tr("Mein eigener Plan") }, ...others];
  if (child && !isMe && !people.some(p => p.id === child)) throw new Error(tr("Kein persönlicher Stundenplan gefunden"));
  const plan = await sduiPlan(token, me, isMe ? [] : others, self, isMe ? null : child);
  // Für die Diagnose: welche Wege es gab und welche Felder Sdui nennt, ohne deren Inhalt
  sduiLog = { versuche: plan.log, familie: people.length, felder: Object.keys(me).slice(0, 60).join(" ") };
  return keep({ sdui: true, token, id: plan.id, path: plan.path, found: plan.found, type: 5, until });
}
let sduiLog = null;
function sduiFresh() {
  const s = readKey(KEY_TOKEN);
  return sduiLogin(Keychain.get(KEY_USER), Keychain.get(KEY_PASS), s && s.sdui && s.path ? s : null);
}
// Hat sich herausgestellt, dass der Plan woanders liegt, gelten die alten, leeren Wochen nicht mehr
function sduiReady(session) {
  if (sduiLog) store.sduiLog = sduiLog;
  if (store.sduiPath !== session.path) Object.assign(store, { sduiPath: session.path, weeks: {}, holidays: [], seen: null, sdui: {} });
}
// Die letzte Sitzung weiterverwenden, damit sich nicht jedes Widget neu anmeldet
async function sduiOpen() {
  const s = readKey(KEY_TOKEN);
  return s && s.sdui && s.path && s.until - 60e3 > Date.now() ? s : await sduiFresh();
}

// Sdui gibt höchstens 28 Tage auf einmal her. Vier Wochen teilen sich deshalb eine Abfrage
async function sduiWeek(session, mon) {
  const cur = monday(toInt(new Date())), from = addDays(cur, Math.floor(dayDiff(cur, mon) / 28) * 28);
  session.blocks = session.blocks || {};
  const all = await (session.blocks[from] = session.blocks[from] || sduiLoad(session, from, addDays(from, 27)));
  const list = all.filter(p => p.d >= mon && p.d <= addDays(mon, 6));
  // Ein Tester sah in Sdui Stunden, die in der Vier-Wochen-Abfrage fehlten. Eine leere Woche deshalb einzeln nachfragen
  return list.length || from !== cur ? list : await sduiLoad(session, mon, addDays(mon, 6));
}
async function sduiLoad(session, from, to) {
  const path = `${session.path}?begins_at=${iso(from)}&ends_at=${iso(to)}`, sent = session.token;
  let r = await sduiCall(path, { token: sent });
  if (r.status === 401) {
    // Abgelaufen: einmal neu anmelden, auch wenn mehrere Abfragen gleichzeitig laufen
    if (session.token === sent) {
      session.renew = session.renew || sduiFresh().then(s => { session.token = s.token; }).finally(() => { session.renew = null; });
      await session.renew;
    }
    r = await sduiCall(path, { token: session.token });
  }
  if (!r.ok || !r.data || !(Array.isArray(r.data) || Array.isArray(r.data.lessons))) throw new Error(`${tr("Sdui hat keinen Stundenplan geschickt")} (${r.why})`);
  const raw = sduiLessons(r), { list, free } = sduiParse(raw), count = l => l.reduce((o, k) => ({ ...o, [k]: (o[k] || 0) + 1 }), {});
  // Für die Diagnose: roh geschickt, übernommen und frei
  store.sdui = { ...store.sdui, [`${from}-${to}`]: { roh: count(raw.map(l => { const t = l ? Number(l.begins_at) : 0; return `${t > 0 ? toInt(new Date(t * 1000)) : "ohne Zeit"} ${clip(String((l && l.kind) || "-"), 24)}`; })), da: count(list.map(p => p.d)), frei: free.map(h => `${h.a}-${h.b}`) } };
  for (const k of Object.keys(store.sdui)) if (Number(k.slice(9)) < addDays(toInt(new Date()), -14)) delete store.sdui[k];
  session.free = [...(session.free || []), ...free];
  return list;
}

// Bringt die Stunden in dasselbe Format wie parseWeek bei WebUntis. free sind Ferien und freie Tage
function sduiParse(lessons) {
  const list = [], free = [], names = l => (l || []).map(x => x && (x.shortcut || x.name)).filter(Boolean).join(", ");
  for (const l of lessons) {
    const a = l ? Number(l.begins_at) : 0, b = l ? Number(l.ends_at) : 0;
    if (!(a > 0 && b > a)) continue;
    const start = new Date(a * 1000), end = new Date(b * 1000), d = toInt(start), clock = x => x.getHours() * 100 + x.getMinutes();
    const m = l.meta || {}, code = String(l.kind || "").toUpperCase(), course = (l.course && l.course.subject) || {};
    const long = String(course.name || m.displayname || ""), subj = String(m.shortname || course.shortcut || m.displayname || course.name || "").trim();
    // Endet ein freier Tag um Mitternacht, gehört der nächste nicht mehr dazu
    if (code === "HOLIDAY") { free.push({ a: d, b: toInt(new Date(b * 1000 - 1000)), name: String(m.displayname || tr("Ferien")) }); continue; }
    const kind = /^CANC/.test(code) ? "cancel" : /EXAM|TEST/.test(code) ? "exam" : code === "EVENT" ? "event" : /ROOM|BOOKABLE/.test(code) ? "room"
      : ["SUBSTITUTION", "TEACHER_SWITCH", "GRADE_MISSING"].includes(code) ? "subst" : /^(ADDITIONAL|EXTRA)/.test(code) ? "add" : "std";
    // Ganztägige Termine würden Schulbeginn und Schluss verschieben
    if (toInt(end) !== d || (kind === "event" && b - a > 8 * 3600)) continue;
    if (kind !== "event" && subj) store.names[subj] = long || subj;
    // Unbekannte Arten bleiben normale Stunden, der Text von Sdui erklärt sie
    const text = clip(strip(l.comment) || (kind === "event" ? long || subj : /^(|REGULAR)$/.test(code) ? "" : String(m.displayname_kind || "")), 200);
    list.push({ d, s: clock(start), e: clock(end), subj: kind === "event" ? "" : subj, teacher: names(l.teachers), room: names(l.bookables), kind, text, fd: 0, fs: 0 });
  }
  return { list, free };
}
// Sdui nennt Ferien oft Tag für Tag. Gleiche Namen mit höchstens einem Wochenende dazwischen sind ein Zeitraum
function sduiHolidays(free, today) {
  const out = [];
  for (const h of [...free].sort((x, y) => x.a - y.a)) {
    const last = out.find(o => o.name === h.name && dayDiff(o.b, h.a) <= 3);
    if (last) last.b = Math.max(last.b, h.b);
    else out.push({ ...h });
  }
  return out.filter(h => h.b >= today).slice(0, 12);
}

// ---------- Schulportal Hessen (Lanis) ----------
// Inoffiziell: Gong liest dieselben Seiten wie der Browser. Eine Schule mit type "lanis" läuft hierüber.
// Noch mit keinem echten Konto bestätigt, deshalb findet die Schulsuche das Schulportal nur in der Beta.
const LANIS = "Schulportal Hessen", LANIS_HOST = "start.schulportal.hessen.de";
const isLanis = () => !!S.school && S.school.type === "lanis";

// ----- HTML lesen -----
// Widgets haben keinen Browser, deshalb ein kleiner eigener Leser: Knoten mit tag, attr, kids. Text steht als { text } dazwischen
const HTML_VOID = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/;
const HTML_ENDS = { td: /^(td|th)$/, th: /^(td|th)$/, tr: /^(tr|td|th)$/, tbody: /^(thead|tbody|tfoot|tr|td|th)$/, tfoot: /^(thead|tbody|tr|td|th)$/, li: /^li$/, option: /^option$/ };
const HTML_CHARS = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", auml: "ä", ouml: "ö", uuml: "ü", Auml: "Ä", Ouml: "Ö", Uuml: "Ü", szlig: "ß", ndash: "–", mdash: "–" };
const unescapeHTML = s => s.replace(/&(?:#(\d+)|#x([0-9a-f]+)|(\w+));/gi, (m, d, x, n) => d || x ? String.fromCodePoint(Math.min(0x10ffff, d ? Number(d) : parseInt(x, 16))) : HTML_CHARS[n] || m);
function parseHTML(html) {
  const root = { tag: "", attr: {}, kids: [], up: null };
  let at = root;
  const re = /<(\/?)([a-z][\w:-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>|([^<]+)|</gi;
  for (const [, end, name, rest, text] of String(html).replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1\s*>/gi, "").matchAll(re)) {
    if (!name) { if (text) at.kids.push({ text: unescapeHTML(text) }); continue; }
    const tag = name.toLowerCase();
    if (end) {
      // Ein vergessenes oder überzähliges Ende darf die Tabelle nicht zerreißen
      let n = at;
      while (n.up && n.tag !== tag && (/^(table|t|td|th|tr|tbody|thead|tfoot)$/.test(tag) || !/^(td|th|table)$/.test(n.tag))) n = n.up;
      if (n.up && n.tag === tag) at = n.up;
      continue;
    }
    while (HTML_ENDS[tag] && HTML_ENDS[tag].test(at.tag)) at = at.up;
    const attr = {};
    for (const [, k, a, b, c] of rest.matchAll(/([^\s=/"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) attr[k.toLowerCase()] = unescapeHTML(a || b || c || "");
    const node = { tag, attr, kids: [], up: at };
    at.kids.push(node);
    if (!HTML_VOID.test(tag) && !/\/$/.test(rest)) at = node;
  }
  return root;
}
const nodes = (n, test, out = []) => { for (const k of n.kids || []) if (k.tag) { if (test(k)) out.push(k); nodes(k, test, out); } return out; };
const tidy = s => s.replace(/\s+/g, " ").trim();
const textOf = n => n.text !== undefined ? n.text : n.tag === "br" ? " " : (n.kids || []).map(textOf).join("");
const wordsOf = n => n ? tidy(textOf(n)) : "";
const hasClass = (n, c) => (n.attr.class || "").split(/\s+/).includes(c);

// ----- Anfragen -----
// Weiterleitungen folgt Gong selbst: So sieht es, ob die Anmeldung geklappt hat, und Cookies gehen nur an das Schulportal
async function lanisCall(url, jar, form = null, headers = {}) {
  const m = String(url).match(/^https:\/\/([a-z0-9.-]+)(?:[/?#]|$)/i);
  if (!m || !/(^|\.)schulportal\.hessen\.de$/i.test(m[1])) throw new Error(tr("Unbekannter Server."));
  const r = new Request(url), cookies = Object.entries(jar).map(([k, v]) => `${k}=${v}`).join("; ");
  let to = "";
  r.method = form ? "POST" : "GET";
  r.timeoutInterval = 15;
  r.onRedirect = next => { to = next.url; return null; };
  r.headers = { ...(form ? { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" } : {}), ...(cookies ? { Cookie: cookies } : {}), ...headers };
  if (form) r.body = Object.entries(form).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");
  const text = await r.loadString(), status = (r.response && r.response.statusCode) || 200;
  for (const c of (r.response && r.response.cookies) || []) if (c && c.name) jar[c.name] = c.value;
  if (status >= 500 || /pädagogischen Organisation steht Ihnen aktuell nicht zur Verfügung/.test(text)) throw new Error(tr("Das Schulportal Hessen ist gerade nicht erreichbar. Versuch es später noch mal."));
  return { status, text, to };
}
const lanisOdd = (step, r) => new Error(tr("Das Schulportal hat anders geantwortet als erwartet ({w}).", { w: `${step}, ${r.status}` }));

// Die Schulliste ist öffentlich. Gong lädt sie ganz und sucht selbst, das Suchwort bleibt auf dem iPhone
let lanisList = null;
async function lanisSchools(query) {
  if (!lanisList) {
    const json = await get("https://startcache.schulportal.hessen.de/exporteur.php?a=schoollist");
    lanisList = (Array.isArray(json) ? json : []).flatMap(k => (k && k.Schulen) || []).filter(s => s && /^\d+$/.test(s.Id) && s.Name);
  }
  const fold = s => String(s || "").toLowerCase().replace(/ß/g, "ss").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue"), words = fold(query).split(/[\s,-]+/).filter(Boolean);
  return lanisList.filter(s => { const all = fold(`${s.Name} ${s.Ort}`); return words.length && words.every(w => all.includes(w)); }).slice(0, 25)
    .map(s => ({ type: "lanis", id: Number(s.Id), server: LANIS_HOST, login: String(s.Id), name: s.Name, address: s.Ort || "" }));
}

// ----- Anmelden -----
async function lanisSession(user, pass) {
  const jar = {}, id = S.school.login;
  const r = await lanisCall(`https://login.schulportal.hessen.de/?i=${encodeURIComponent(id)}`, jar, { user2: user, user: `${id}.${user}`, password: pass });
  if (!r.to) {
    const lock = nodes(parseHTML(r.text), n => n.attr.id === "authErrorLocktime")[0];
    if (lock) throw new Error(tr("Zu viele falsche Versuche. Warte {n} Sekunden und versuch es dann noch mal.", { n: wordsOf(lock) || "60" }));
    if (r.status !== 200) throw lanisOdd("Anmeldung", r);
    throw new Error("LOGIN");
  }
  const c = await lanisCall("https://connect.schulportal.hessen.de/", jar);
  if (!c.to) throw lanisOdd("Verbindung", c);
  let next = c.to;
  for (let i = 0; next && i < 5; i++) next = (await lanisCall(next, jar)).to;
  if (!jar.sid) throw lanisOdd("Sitzung", { status: Object.keys(jar).length });
  const session = { lanis: true, jar, id: Number(id), type: 5, until: Date.now() + 15 * 60e3 };
  Keychain.set(KEY_TOKEN, JSON.stringify(session));
  return session;
}
// Beim Einrichten kommen mehrere Fragen nacheinander. Dafür meldet sich Gong nur einmal an, und der Plan bleibt so lange im Speicher
let lanisOpenLogin = null;
async function lanisLogin(user, pass) {
  const key = JSON.stringify([S.school.login, user, pass]);
  if (!lanisOpenLogin || lanisOpenLogin.key !== key || Date.now() > lanisOpenLogin.session.until) {
    lanisOpenLogin = null;
    lanisOpenLogin = { key, session: Object.assign(await lanisSession(user, pass), { setup: true }) };
  }
  // Gelingt der Rest nicht, beim nächsten Versuch frisch laden
  const { session } = lanisOpenLogin;
  session.page = lanisPlan(session).catch(e => { lanisOpenLogin = null; throw e; });
  const page = await lanisPlan(session), { plan, zeiten, weg } = S.school;
  if (page.own && page.all && !plan) throw smAsk([{ id: "all", name: tr("Plan der Klasse") }, { id: "own", name: tr("Mein persönlicher Plan") }], "plan");
  const table = lanisTable(page);
  if (!table.hours.every(h => h.e > h.s) && !zeiten) throw smAsk(table.hours.map(h => ({ id: h.n, name: String(h.n) })), "zeiten");
  const extra = lanisParallel(table);
  if (extra.length && !weg) throw smAsk(extra, "weg");
  lanisOpenLogin = null;
  return session;
}
async function lanisOpen() {
  const s = readKey(KEY_TOKEN);
  return s && s.lanis && s.jar && s.until > Date.now() ? s : await lanisSession(Keychain.get(KEY_USER), Keychain.get(KEY_PASS));
}
// Eine Seite aus dem Portal. Ist die Sitzung abgelaufen, leitet es zur Anmeldung um, dann einmal neu anmelden
async function lanisPage(session, path, form = null, again = true) {
  let url = `https://${LANIS_HOST}/${path}`;
  for (let i = 0; i < 5; i++) {
    const r = await lanisCall(url, session.jar, i ? null : form, form ? { "X-Requested-With": "XMLHttpRequest", Accept: "*/*" } : {});
    const login = !r.to && /name=["']?password["'\s>]/i.test(r.text);
    if (!r.to && !login) return r;
    // Beim Einrichten steht im Schlüsselbund womöglich noch das Konto eines anderen Portals, das darf nie hierher
    if (login || !r.to.startsWith(`https://${LANIS_HOST}/${path.split("?")[0]}`)) {
      if (!again || session.setup) throw lanisOdd(path.split(/[.?]/)[0], { status: r.to.replace(/^https:\/\/|[?#].*$/g, "").slice(0, 60) });
      const fresh = session.renew = session.renew || lanisSession(Keychain.get(KEY_USER), Keychain.get(KEY_PASS));
      session.jar = (await fresh).jar;
      return await lanisPage(session, path, form, false);
    }
    url = r.to;
  }
  throw lanisOdd(path.split(/[.?]/)[0], { status: "Umleitung" });
}

// ----- Stundenplan -----
const lanisPlan = session => session.page = session.page || lanisPlanLoad(session);
async function lanisPlanLoad(session) {
  const r = await lanisPage(session, "stundenplan.php"), doc = parseHTML(r.text), byId = id => nodes(doc, n => n.attr.id === id)[0];
  const [all, own] = ["all", "own"].map(id => { const n = byId(id), t = n && lanisRead(n); return t && t.list.length ? t : null; });
  // Manche Seiten haben nur eine Tabelle ohne diese beiden Bereiche
  const lone = all || own ? null : lanisRead(doc), week = byId("aktuelleWoche");
  const page = { all: all || (lone && lone.list.length ? lone : null), own, week: ((wordsOf(week).toUpperCase().match(/(?:^|[^A-Z])([A-D])(?![A-Z])/) || [])[1]) || "",
    group: lanisGroup(doc) };
  // Für die Diagnose: nur Aufbau und Anzahl, keine Namen, Fächer oder Räume
  lanisLog = { plan: { klasse: all ? all.list.length : -1, eigener: own ? own.list.length : -1, stunden: ((all || own || lone) || { hours: [] }).hours.length, zeiten: ((all || own || lone) || { hours: [] }).hours.filter(h => h.e > h.s).length, wochen: page.week, tabellen: nodes(doc, n => n.tag === "table").length, verschlüsselt: /<encoded>/i.test(r.text) } };
  if (!page.all && !page.own) {
    const ids = nodes(doc, n => n.attr.id && !/\d{3}/.test(n.attr.id)).map(n => n.attr.id).slice(0, 12).join(" ");
    throw new Error(`${tr("Im Schulportal steht kein Stundenplan, den Gong lesen kann.")} (${lanisLog.plan.tabellen}: ${clip(ids, 100)})`);
  }
  return page;
}
// Die Klasse steht nur in der Überschrift: "Gesamtplan der R9b"
function lanisGroup(doc) {
  for (const n of [...nodes(doc, k => /^(h\d|a|li|span|b|strong|p|div|caption|option)$/.test(k.tag))].reverse()) {
    const m = !nodes(n, k => k.tag === "table").length && wordsOf(n).match(/(?:Gesamtplan|Stundenplan)\s+der\s+(?:Klasse\s+)?([\wÄÖÜäöü/-]+)/);
    if (m) return m[1];
  }
  return "";
}
let lanisLog = null;
// Eine Tabelle: Zeilen sind Stunden, Spalten sind Tage, eine Zelle kann mehrere Kurse und mehrere Stunden enthalten
function lanisRead(root) {
  const table = nodes(root, n => n.tag === "table" && nodes(n, k => hasClass(k, "stunde")).length)[0] || nodes(root, n => n.tag === "tbody")[0];
  const out = { hours: [], list: [] };
  if (!table) return out;
  const busy = {}, days = {}, names = ["mo", "di", "mi", "do", "fr", "sa"];
  let y = 0;
  for (const tr0 of nodes(table, n => n.tag === "tr")) {
    const cells = tr0.kids.filter(k => k.tag === "td" || k.tag === "th");
    if (!cells.length) continue;
    const head = cells.map(c => names.indexOf(wordsOf(c).slice(0, 2).toLowerCase()));
    if (!nodes(tr0, n => hasClass(n, "stunde")).length && head.filter(i => i >= 0).length > 1) { head.forEach((d, x) => { if (d >= 0) days[x] = d; }); continue; }
    // Kopf- und Leerzeilen sind keine Stunde: keine Nummer, keine Uhrzeit, kein Unterricht, und keine Doppelstunde reicht hinein
    if (!nodes(tr0, n => hasClass(n, "stunde")).length && !/\d/.test(wordsOf(cells[0])) && !Object.keys(busy).some(k => k.startsWith(`${y}/`))) continue;
    let x = 0;
    for (const c of cells) {
      while (busy[`${y}/${x}`]) x++;
      const span = Math.min(20, Math.max(1, Number(c.attr.rowspan) || 1)), wide = Math.min(8, Math.max(1, Number(c.attr.colspan) || 1));
      for (let i = 0; i < span; i++) for (let k = 0; k < wide; k++) busy[`${y + i}/${x + k}`] = true;
      if (!x) {
        const text = wordsOf(c), m = text.match(/(\d{1,2})[:.](\d\d)\s*(?:Uhr\s*)?[-–]\s*(\d{1,2})[:.](\d\d)/), nr = (m ? text.replace(m[0], " ") : text).match(/\d{1,2}/);
        out.hours[y] = { n: nr ? Number(nr[0]) : y + 1, s: m ? Number(m[1]) * 100 + Number(m[2]) : 0, e: m ? Number(m[3]) * 100 + Number(m[4]) : 0 };
      } else {
        const day = Object.keys(days).length ? days[x] : x - 1;
        if (day >= 0 && day < 6) for (const l of nodes(c, n => hasClass(n, "stunde"))) {
          const part = test => wordsOf(nodes(l, test)[0]), badge = part(n => hasClass(n, "badge")), week = (badge.toUpperCase().match(/^([A-D])(?:[ -]*WOCHE)?$/) || [])[1] || "";
          const subj = part(n => n.tag === "b" || n.tag === "strong"), room = tidy(l.kids.filter(k => k.text !== undefined).map(k => k.text).join(" "));
          if (subj || room) for (let i = 0; i < span; i++) out.list.push({ day, y: y + i, subj: subj || room, teacher: part(n => n.tag === "small"), room: subj ? room : "", week });
        }
      }
      x += wide;
    }
    if (!out.hours[y]) out.hours[y] = { n: y + 1, s: 0, e: 0 };
    y++;
  }
  // Eine Zelle kann über das Ende der Tabelle hinausreichen
  out.list = out.list.filter(l => l.y < y);
  return out;
}
const lanisTable = page => (S.school.plan === "own" && page.own) || page.all || page.own;
const lanisKey = l => `${l.subj}|${l.teacher}`;
// Kurse, die zur gleichen Zeit wie andere stattfinden. Welche davon man hat, weiß nur, wer sie besucht
function lanisParallel(table) {
  const found = {};
  for (const l of table.list) {
    const same = table.list.filter(o => o.day === l.day && o.y === l.y && (!o.week || !l.week || o.week === l.week));
    if (new Set(same.map(lanisKey)).size < 2) continue;
    const f = found[lanisKey(l)] = found[lanisKey(l)] || { id: lanisKey(l), name: l.subj, teacher: l.teacher, at: [] };
    f.at.push(`${DAYS[l.day + 1]} ${table.hours[l.y].n}.`);
  }
  return Object.values(found).map(f => ({ id: f.id, name: f.name, sub: [f.teacher, [...new Set(f.at)].slice(0, 6).join(", ")].filter(Boolean).join(" · ") })).sort((a, b) => a.name.localeCompare(b.name));
}
// Uhrzeiten aus dem Plan, sonst die eingetragenen
function lanisTimes(table) {
  const own = Array.isArray(S.school.zeiten) ? S.school.zeiten : [];
  return table.hours.map((h, i) => h.e > h.s ? [h.s, h.e] : own[i] && own[i][1] > own[i][0] ? own[i] : null);
}

// ----- Ferien -----
// Der Plan im Portal kennt keine Ferien. Termine: Hessisches Kultusministerium, abgeglichen über openholidaysapi.org
const HESSEN = [[20260629, 20260807, "Sommerferien"], [20261005, 20261017, "Herbstferien"], [20261223, 20270112, "Weihnachtsferien"], [20270322, 20270402, "Osterferien"], [20270628, 20270806, "Sommerferien"],
  [20271004, 20271016, "Herbstferien"], [20271223, 20280111, "Weihnachtsferien"], [20280403, 20280414, "Osterferien"], [20280703, 20280811, "Sommerferien"], [20281009, 20281020, "Herbstferien"],
  [20281227, 20290112, "Weihnachtsferien"], [20290329, 20290413, "Osterferien"], [20290716, 20290824, "Sommerferien"]];
function lanisHolidays(year) {
  // Ostersonntag nach Gauß, die beweglichen Feiertage hängen daran
  const a = year % 19, b = Math.floor(year / 100), c = year % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114, easter = year * 10000 + Math.floor(n / 31) * 100 + n % 31 + 1;
  const day = (d, name) => ({ a: d, b: d, name });
  return [day(addDays(easter, -2), "Karfreitag"), day(addDays(easter, 1), "Ostermontag"), day(year * 10000 + 501, "Tag der Arbeit"), day(addDays(easter, 39), "Christi Himmelfahrt"), day(addDays(easter, 50), "Pfingstmontag"),
    day(addDays(easter, 60), "Fronleichnam"), day(year * 10000 + 1003, "Tag der Deutschen Einheit"), ...HESSEN.filter(x => Math.floor(x[0] / 10000) === year).map(([x, y, name]) => ({ a: x, b: y, name }))];
}
const lanisFree = today => { const y = Math.floor(today / 10000); return [y - 1, y, y + 1].flatMap(lanisHolidays).sort((p, q) => p.a - q.a); };

// ----- Vertretungsplan -----
const lanisSubs = session => session.subs = session.subs || lanisSubsLoad(session).catch(e => { if (lanisLog) lanisLog.vertretung = clip(String(e.message || e), 80); return []; });
async function lanisSubsLoad(session) {
  const r = await lanisPage(session, "vertretungsplan.php"), doc = parseHTML(r.text), num = (d, m, y) => Number(y) * 10000 + Number(m) * 100 + Number(d), rows = [], done = new Set(), log = {};
  for (const t of nodes(doc, n => n.tag === "table" && /^vtable/.test(n.attr.id || ""))) {
    const m = t.attr.id.match(/(\d\d)[._](\d\d)[._](\d{4})/), fields = nodes(t, n => n.tag === "th").map(n => n.attr["data-field"] || wordsOf(n));
    if (!m || !fields.includes("Stunde")) continue;
    const d = num(m[1], m[2], m[3]), found = nodes(t, n => n.tag === "tr").map(x => x.kids.filter(k => k.tag === "td")).filter(c => c.length > 1 && !c.some(k => k.attr.colspan));
    if (found.length) { done.add(d); rows.push(...found.map(c => ({ d, ...Object.fromEntries(fields.map((f, i) => [f, wordsOf(c[i])])) }))); }
    log[d] = `Tabelle ${found.length}: ${fields.join(" ")}`;
  }
  // Andere Schulen laden die Zeilen erst nach, dann einzeln je Tag fragen
  const dates = [...new Set([...r.text.matchAll(/data-tag\s*=\s*["'](\d\d\.\d\d\.\d{4})/g)].map(m => m[1]))];
  await Promise.all(dates.slice(0, 5).map(async tag => {
    const d = num(...tag.split("."));
    if (done.has(d)) return;
    let list = null;
    try { list = JSON.parse((await lanisPage(session, "vertretungsplan.php?a=my", { tag, ganzerPlan: "false" })).text); } catch (e) {}
    if (Array.isArray(list)) rows.push(...list.filter(Boolean).map(x => ({ d, ...Object.fromEntries(Object.entries(x).map(([k, v]) => [k, typeof v === "object" ? "" : wordsOf(parseHTML(String(v)))])) })));
    log[d] = `${log[d] || ""} Abfrage ${Array.isArray(list) ? list.length : "leer"}`.trim();
  }));
  if (lanisLog) lanisLog.vertretung = log;
  return rows;
}
const lanisSame = (a, b) => { const f = s => String(s || "").toLowerCase().replace(/[^a-z0-9äöüß]/g, ""); return !!f(a) && f(a) === f(b); };
// Trägt die Vertretungen in die Stunden eines Tages ein
function lanisApply(list, rows, group, times, hours) {
  const inGroup = r => !!group && (r.Klasse || "").split(/[\s,;/]+/).some(k => lanisSame(k, group)), strict = rows.some(inGroup);
  let used = 0;
  for (const r of rows) {
    if (strict && !inGroup(r)) continue;
    const [a, b = a] = (r.Stunde || "").match(/\d+/g) || [], old = r.Fach_alt || r.Fach, note = clip([r.Hinweis, r.Hinweis2].filter(Boolean).join(" "), 200), kind0 = `${r.Art || ""}`.toLowerCase();
    const cancel = /entf|ausfall|fällt|frei/.test(kind0);
    for (let n = Number(a); n && n <= Number(b); n++) {
      const at = list.filter(p => p.n === n), hit = at.filter(p => lanisSame(p.subj, old)), byTeacher = at.filter(p => r.Lehrer && lanisSame(p.teacher, r.Lehrer));
      const p = hit.length > 1 ? hit.find(x => byTeacher.includes(x)) || hit[0] : hit[0] || byTeacher[0] || (!old && at.length === 1 ? at[0] : null);
      if (p) {
        used++;
        const room = r.Raum && !lanisSame(r.Raum, p.room), teacher = r.Vertreter && !lanisSame(r.Vertreter, p.teacher), subj = r.Fach && !lanisSame(r.Fach, p.subj);
        Object.assign(p, cancel ? { kind: "cancel" } : { kind: (room || /raum/.test(kind0)) && !teacher && !subj ? "room" : "subst", ...(subj ? { subj: r.Fach } : {}), ...(teacher ? { teacher: r.Vertreter } : {}), ...(room ? { room: r.Raum } : {}) });
        p.text = note || (cancel || /^(vertretung|raum.*|)$/.test(kind0) ? "" : clip(r.Art, 60));
      } else if (!cancel && r.Fach && inGroup(r) && !at.length) {
        // Zusätzliche Stunde: nur, wenn sicher ist, dass sie die eigene Klasse betrifft
        const y = hours.findIndex(h => h.n === n), t = times[y];
        if (t) { used++; list.push({ n, s: t[0], e: t[1], subj: r.Fach, teacher: r.Vertreter || r.Lehrer || "", room: r.Raum || "", kind: "add", text: note }); }
      }
    }
  }
  return used;
}

// Eine Woche im selben Format wie parseWeek bei WebUntis
async function lanisWeek(session, mon) {
  const page = await lanisPlan(session), subs = await lanisSubs(session), today = toInt(new Date()), table = lanisTable(page), times = lanisTimes(table), weg = new Set(S.school.weg || []);
  if (!times.some(Boolean)) throw new Error(tr("Zu deinem Plan fehlen die Uhrzeiten. Melde dich in Gong unter Mehr neu an."));
  const letters = [...new Set(table.list.map(l => l.week).filter(Boolean))].sort(), free = lanisFree(today), now = letters.indexOf(page.week);
  // Ohne bekannte Woche lieber alle Stunden zeigen als die falsche Hälfte
  const letter = letters.length > 1 && now >= 0 ? letters[(((now + dayDiff(monday(today), mon) / 7) % letters.length) + letters.length) % letters.length] : "";
  const old = (store.weeks[mon] || { p: [] }).p, out = [];
  for (let i = 0; i < 6; i++) {
    const d = addDays(mon, i), kept = old.filter(p => p.d === d);
    // Der Vertretungsplan zeigt nur kommende Tage. Was für vergangene schon bekannt war, bleibt
    if (d < today && kept.length) { out.push(...kept); continue; }
    if (free.some(h => h.a <= d && d <= h.b)) continue;
    const list = table.list.filter(l => l.day === i && times[l.y] && (!letter || !l.week || l.week === letter) && !weg.has(lanisKey(l)))
      .map(l => ({ n: table.hours[l.y].n, s: times[l.y][0], e: times[l.y][1], subj: l.subj, teacher: l.teacher, room: l.room, kind: "std", text: "" }));
    const rows = subs.filter(r => r.d === d), used = rows.length ? lanisApply(list, rows, page.group, times, table.hours) : 0;
    if (rows.length && lanisLog) lanisLog.eingetragen = { ...lanisLog.eingetragen, [d]: `${used} von ${rows.length}` };
    for (const { n, ...p } of list) out.push({ d, ...p, fd: 0, fs: 0 });
  }
  for (const p of out) if (p.subj && !store.names[p.subj]) store.names[p.subj] = p.subj;
  if (lanisLog) store.lanisLog = lanisLog;
  return out.sort((a, b) => a.d - b.d || a.s - b.s);
}

// ---------- IServ ----------
// Inoffiziell: Gong fragt dasselbe ab wie die Webseite der Schule. Eine Schule mit type "iserv" läuft hierüber.
// Wege und Felder nach dem freien Projekt Ranzenpost (github.com/githuber110/ranzenpost). Dafür gilt:
//   MIT License
//
//   Copyright (c) 2026 githuber110
//
//   Permission is hereby granted, free of charge, to any person obtaining a copy
//   of this software and associated documentation files (the "Software"), to deal
//   in the Software without restriction, including without limitation the rights
//   to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
//   copies of the Software, and to permit persons to whom the Software is
//   furnished to do so, subject to the following conditions:
//
//   The above copyright notice and this permission notice shall be included in all
//   copies or substantial portions of the Software.
//
//   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
//   IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
//   FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
//   AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
//   LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
//   OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
//   SOFTWARE.
// IServ hat zwei Stundenplan-Module: das neue, bunte aus der Schul-App ("app") und das alte, schlichte ("alt").
// Bisher an einer Schule mit echtem Konto bestätigt, Ausfälle und Vertretungen noch nicht.
const isIserv = () => !!S.school && S.school.type === "iserv";
const ISERV_HOST = /^(?=.{4,253}$)(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;
const ISERV_API = "/iserv/dieschulapp/api/1.0/", ISERV_ALT = "/iserv/time-table/";
const iservQuery = o => Object.entries(o).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");

// ----- Anfragen -----
// Ein Verweis auf derselben Seite, ausgeschrieben. JavaScript in Scriptable kennt kein URL
function iservLink(to, from) {
  to = String(to || "").trim();
  if (/^[a-z][a-z0-9+.-]*:/i.test(to)) return to;
  const [, root, path] = from.match(/^(https:\/\/[^/?#]+)([^?#]*)/);
  return to.startsWith("//") ? `https:${to}` : to.startsWith("/") ? root + to : to.startsWith("?") ? root + path + to : to ? root + path.replace(/[^/]*$/, "") + to : from;
}
const iservHostOf = url => ((String(url).match(/^https:\/\/([a-z0-9.-]+)(?:[/?#]|$)/i) || [])[1] || "").toLowerCase();
const iservPath = url => url.replace(/^https:\/\/[^/]+|[?#].*$/g, "");
// Wohin eine Zwischenseite sofort weiterleitet. Was nur ohne JavaScript gilt oder erst nach Minuten neu lädt, zählt nicht
function iservRefresh(text) {
  if (!/http-equiv=["']?refresh/i.test(text)) return "";
  const doc = parseHTML(text.replace(/<noscript[\s\S]*?<\/noscript\s*>/gi, "")), n = nodes(doc, k => k.tag === "meta" && /^refresh$/i.test(k.attr["http-equiv"] || ""))[0];
  const m = n && !nodes(doc, k => k.attr.name === "_password").length && (n.attr.content || "").match(/^\s*[0-5](?:\.\d+)?\s*[;,]\s*url\s*=\s*['"]?([^'"]+)/i);
  return m ? m[1].trim() : "";
}
// Weiterleitungen folgt Gong selbst, damit Passwort und Cookies nie an einen anderen Server gehen.
// anyHost nur für die Suche nach der Adresse, da ist noch nichts Geheimes im Spiel
async function iservGo(url, jar, { form = null, json = false, anyHost = false } = {}) {
  const home = iservHostOf(url);
  for (let i = 0; i < 12; i++) {
    const host = iservHostOf(url);
    if (!ISERV_HOST.test(host) || (host !== home && !anyHost)) throw new Error(tr("IServ leitet zu einer fremden Anmeldung weiter ({w}). Das kann Gong noch nicht.", { w: clip(host || "?", 60) }));
    const r = new Request(url), cookies = Object.entries(jar).map(([k, v]) => `${k}=${v}`).join("; ");
    let to = "";
    r.method = form ? "POST" : "GET";
    r.timeoutInterval = anyHost ? 8 : 15;
    r.onRedirect = next => { to = next.url; return null; };
    r.headers = { Accept: json ? "application/json" : "text/html,*/*", ...(form ? { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" } : {}), ...(cookies ? { Cookie: cookies } : {}) };
    if (form) r.body = Object.entries(form).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join("&");
    const text = await r.loadString(), status = (r.response && r.response.statusCode) || 200;
    for (const c of (r.response && r.response.cookies) || []) if (c && c.name) { if (c.value && c.value !== "deleted") jar[c.name] = c.value; else delete jar[c.name]; }
    if (status === 429) throw new Error(tr("IServ bekommt gerade zu viele Anfragen. Versuch es in ein paar Minuten noch mal."));
    // Nach der Anmeldung leitet IServ einmal über die Seite selbst weiter statt über den Server
    if (!to && !json) to = iservRefresh(text);
    if (!to) return { status, text, url };
    url = iservLink(to, url).replace(/#.*$/, "");
    form = null;
  }
  throw iservOdd("Umleitung", { status: 0 });
}
const iservOdd = (step, r) => new Error(tr("IServ hat anders geantwortet als erwartet ({w}).", { w: `${step}, ${r.status}` }));
// Ein Formular samt versteckter Felder. has entscheidet, welches gemeint ist
function iservForm(page, has) {
  for (const f of nodes(parseHTML(page.text), n => n.tag === "form")) {
    const fields = {};
    for (const n of nodes(f, k => k.tag === "input" && !!k.attr.name && !/^(submit|button)$/i.test(k.attr.type || ""))) fields[n.attr.name] = n.attr.value || "";
    if (has(fields)) return { action: iservLink(f.attr.action, page.url), fields };
  }
  return null;
}
const iservLoginForm = page => iservForm(page, f => "_password" in f);
const iservCodeForm = page => iservForm(page, f => "otp" in f || Object.keys(f).some(k => k.startsWith("two_factor_login_form[")));

// Die Anmeldeseite. Scriptable merkt sich Cookies offenbar auch selbst: Ist von vorher noch jemand angemeldet, zeigt IServ kein Formular.
// Dann erst abmelden, damit nie die alte Sitzung für ein anderes Konto gilt. Die zweite Adresse löscht auch „Angemeldet bleiben“
async function iservStart(host, opts = {}) {
  let jar = {}, page = await iservGo(`https://${host}/iserv/`, jar, opts);
  if (page.status === 200 && !iservLoginForm(page) && iservPath(page.url).startsWith("/iserv/")) {
    const home = `https://${iservHostOf(page.url)}/iserv/`;
    for (const path of ["app/logout", "auth/logout?finished=1"]) await iservGo(home + path, jar, opts).catch(() => {});
    jar = {};
    page = await iservGo(home, jar, opts);
  }
  return { jar, page, form: iservLoginForm(page) };
}

// Ein Verzeichnis aller Schulen gibt es bei IServ nicht. Gong nimmt die Adresse oder die IServ-Mailadresse, vorname.nachname@schule.de
async function iservFromURL(text) {
  const host = String(text).trim().toLowerCase().replace(/^https?:\/\//, "").replace(/[/?#].*$/, "").replace(/^.*@/, "");
  if (!ISERV_HOST.test(host) || /(^|\.)webuntis\.com$/.test(host)) return null;
  for (const h of [host, ...(/^(www|iserv)\./.test(host) ? [] : [`iserv.${host}`]), ...(host.startsWith("www.") ? [host.slice(4), `iserv.${host.slice(4)}`] : [])]) {
    const start = await iservStart(h, { anyHost: true }).catch(() => null);
    if (start && start.form && iservPath(start.page.url).startsWith("/iserv/")) { const server = iservHostOf(start.page.url); return { type: "iserv", server, login: server, name: server, address: "IServ" }; }
  }
  return null;
}

// ----- Anmelden -----
async function iservSession(user, pass, code = "") {
  const host = S.school.server, { jar, page: start, form } = await iservStart(host);
  if (!form) throw iservOdd("Anmeldung", start);
  const send = (f, more) => iservGo(f.action, jar, { form: { ...f.fields, ...more, ...("_remember_me" in f.fields ? { _remember_me: "on" } : {}) } });
  // Wer die Mailadresse eingibt, meint den Teil davor
  let page = await send(form, { _username: user.replace(/@.*$/, ""), _password: pass });
  if (page.status >= 500) throw iservOdd("Anmeldung", page);
  const two = iservCodeForm(page);
  if (two) {
    if (!code) throw new Error("CODE");
    const digits = Object.fromEntries(code.split("").map((c, i) => [`two_factor_login_form[two_factor_code_digit_${i + 1}]`, c]).filter(([k]) => k in two.fields));
    page = await send(two, { ...digits, ...("otp" in two.fields ? { otp: code } : {}) });
    if (iservCodeForm(page) || iservLoginForm(page)) throw new Error("CODE");
  } else if (iservLoginForm(page)) {
    const text = wordsOf(parseHTML(page.text)).toLowerCase();
    if (/gesperrt|zu viele|locked/.test(text)) throw new Error(tr("IServ hat dein Konto nach zu vielen Versuchen kurz gesperrt. Warte ein paar Minuten."));
    if (/standardpasswort/.test(text)) throw new Error(tr("Du hast in IServ noch das Startpasswort. Ändere es zuerst auf der Seite deiner Schule."));
    throw new Error("LOGIN");
  }
  if (!jar.IServSession) throw iservOdd("Sitzung", page);
  return { iserv: true, host, jar, type: 5, id: 1 };
}
function iservSave(session) {
  const { iserv, host, jar, type, id, plan } = session;
  if (!session.setup) Keychain.set(KEY_TOKEN, JSON.stringify({ iserv, host, jar, type, id, plan }));
}
// Abgelaufen: Mit dem gemerkten Cookie öffnet IServ meist ohne Passwort eine neue Sitzung, das erspart auch den Zwei-Faktor-Code
async function iservRenew(session) {
  const page = await iservGo(`https://${session.host}/iserv/`, session.jar);
  if (iservLoginForm(page) || iservCodeForm(page)) {
    // Beim Einrichten steht im Schlüsselbund womöglich noch das Konto eines anderen Portals, das darf nie hierher
    if (session.setup) throw iservOdd("Sitzung", page);
    session.jar = (await iservSession(Keychain.get(KEY_USER), Keychain.get(KEY_PASS))).jar;
  }
  iservSave(session);
}
// Eine Seite oder Abfrage aus IServ. Ist die Sitzung abgelaufen, einmal erneuern, auch wenn mehrere Abfragen gleichzeitig laufen
async function iservGet(session, path, json = true) {
  const url = `https://${session.host}${path}`, lost = r => r.status === 401 || !!iservLoginForm(r), round = session.round || 0;
  let r = await iservGo(url, session.jar, { json });
  if (lost(r)) {
    if ((session.round || 0) === round) {
      session.renew = session.renew || iservRenew(session).then(() => { session.round = round + 1; }).finally(() => { session.renew = null; });
      await session.renew;
    }
    r = await iservGo(url, session.jar, { json });
    if (lost(r)) throw iservOdd(iservPath(url).replace("/iserv/", ""), r);
  }
  let data = null;
  if (json && r.status === 200) try { data = JSON.parse(r.text); } catch (e) {}
  return { status: r.status, data, text: r.text, path: iservPath(r.url) };
}

// Beim Einrichten kommen mehrere Fragen nacheinander. Dafür meldet sich Gong nur einmal an, ein Zwei-Faktor-Code gilt auch nur einmal
let iservPending = null;
async function iservLogin(user, pass, code = "") {
  const key = JSON.stringify([S.school.server, user, pass]);
  if (!iservPending || iservPending.key !== key || Date.now() > iservPending.until) {
    iservPending = null;
    iservPending = { key, until: Date.now() + 10 * 60e3, session: Object.assign(await iservSession(user, pass, code), { setup: true }) };
  }
  const { session } = iservPending;
  try {
    await iservFind(session);
    const { plan } = session, { zeiten, weg } = S.school, weeks = await iservProbe(session);
    const seen = weeks.flatMap(w => [...w.plain, ...w.cur]).map(l => l.n);
    if (plan.kind === "alt" && !Object.keys(plan.slots).length && !zeiten) throw smAsk(Array.from({ length: Math.min(14, Math.max(8, ...seen)) }, (_, i) => ({ id: i + 1, name: String(i + 1) })), "zeiten");
    const extra = iservParallel(weeks);
    if (extra.length && !weg) throw smAsk(extra, "weg");
    const pairs = S.school.wechsel ? [] : iservPairs(weeks, plan.slots);
    if (pairs.length) throw smAsk(pairs, "wechsel");
  } catch (e) {
    // Gelingt der Rest nicht, beim nächsten Versuch frisch anfangen
    if (e.message !== "WAHL") iservPending = null;
    throw e;
  }
  iservPending = null;
  session.setup = false;
  iservSave(session);
  return session;
}
async function iservOpen() {
  const s = readKey(KEY_TOKEN), session = s && s.iserv && s.jar && s.host === S.school.server ? s : await iservSession(Keychain.get(KEY_USER), Keychain.get(KEY_PASS));
  // Noch nirgends Stunden gefunden, zum Beispiel in den Ferien: ab und zu noch mal in beiden Modulen nachsehen
  if (!session.plan || (!session.plan.found && Date.now() - session.plan.at > 6 * 36e5)) await iservFind(session);
  iservSave(session);
  return session;
}

// ----- Welches Modul? -----
const iservList = x => Array.isArray(x) ? x.filter(e => e && typeof e === "object") : [];
const iservClock = s => { const m = String(s || "").match(/^(\d{1,2}):(\d\d)/); return m ? Number(m[1]) * 100 + Number(m[2]) : 0; };
const ISERV_ME = ["id", "displayname", "forename", "surname", "roles", "mainCourse", "mainCourse.id", "courses", "courses.id", "children", "children.id", "children.displayname", "children.forename", "children.surname",
  "children.mainCourse", "children.mainCourse.id", "children.courses", "children.courses.id"].join(",");
async function iservFind(session) {
  if (session.setup && session.plan && session.childOf === S.school.child) return;
  const soft = p => p.catch(e => { if (["LOGIN", "CODE"].includes(e.message)) throw e; return { status: 0, data: null, text: "", path: "", why: e }; });
  const [me, set, slotList, alt] = await Promise.all([
    soft(iservGet(session, `${ISERV_API}users/me?${iservQuery({ fields: ISERV_ME })}`)), soft(iservGet(session, `${ISERV_API}school-settings/`)),
    soft(iservGet(session, `${ISERV_API}timetable-slots/?${iservQuery({ filterBy: "type:is(lesson)" })}`)), soft(iservGet(session, ISERV_ALT, false))]);
  if ([me, set, slotList, alt].every(r => !r.status)) throw me.why;
  const { child } = S.school, rights = (Array.isArray(set.data) ? set.data[0] : set.data) || {}, self = me.data && typeof me.data === "object" ? me.data : {}, kids = iservList(self.children);
  const ids = u => [...new Set([...iservList(u.courses).map(c => Number(c.id)), ...(iservList(u.courses).length ? [] : [Number((u.mainCourse || {}).id)])].filter(n => n > 0))].sort((a, b) => a - b);
  const slots = Object.fromEntries(iservList(slotList.data).map(s => [Number(s.number), [iservClock(s.startTime), iservClock(s.endTime)]]).filter(([n, t]) => n >= 0 && t[1] > t[0]));
  const page = parseHTML(alt.text), altOK = alt.status === 200 && alt.path.startsWith(ISERV_ALT) && nodes(page, n => /^timetable-/.test(n.attr.id || "")).length > 0;
  const options = nodes(page, n => n.tag === "select" && n.attr.id === "timetable-filter-child-select").flatMap(n => nodes(n, o => o.tag === "option" && !!o.attr.value)).map(o => ({ id: o.attr.value, name: wordsOf(o) }));
  const appOK = me.status === 200 && rights.timetable_availableForGuardiansAndStudents !== false && (kids.length ? kids : [self]).some(u => ids(u).length);
  // Für die Diagnose: nur Aufbau und Anzahl, keine Namen, Fächer oder Räume
  const log = session.log = { app: `${me.status}, Rechte ${set.status} ${rights.timetable_availableForGuardiansAndStudents}/${rights.substitutions_availableForGuardiansAndStudents}, Kurse ${ids(self).length}, Kinder ${kids.length}, Zeiten ${slotList.status} ${Object.keys(slots).length}`,
    alt: `${alt.status}, ${altOK ? "erkannt" : "nicht erkannt"}, Kinder ${options.length}`, versuche: [] };
  const people = appOK && kids.length ? kids.map(k => ({ id: String(k.id), name: [k.forename, k.surname].filter(Boolean).join(" ") || String(k.displayname || k.id) })) : altOK ? options : [];
  if (people.length > 1) askChild(people);
  const who = people.length ? people.find(p => p.id === child) || people[0] : null, tries = [];
  const user = appOK && kids.length ? kids.find(k => String(k.id) === who.id) : self;
  if (appOK && ids(user).length) tries.push({ kind: "app", courses: ids(user), subs: rights.substitutions_availableForGuardiansAndStudents === true });
  // Beide Module kennen ein Kind unter verschiedenen Nummern, der Name verbindet sie. Lieber kein Plan als der vom Geschwisterkind
  const words = s => String(s).toLowerCase().split(/[\s,]+/).filter(Boolean).sort().join(" "), same = who && (options.find(o => o.id === who.id) || options.find(o => words(o.name) === words(who.name)) || (people.length === 1 && options.length === 1 ? options[0] : null));
  if (altOK && (!options.length || same || !who)) tries.push({ kind: "alt", child: same ? same.id : "" });
  if (!tries.length) throw new Error(`${tr("In IServ ist kein Stundenplan freigeschaltet, den Gong lesen kann.")} (${me.status}, ${set.status}, ${alt.status})`);
  let found = null;
  for (const t of tries) {
    Object.assign(session, { plan: { ...t, slots, at: Date.now(), found: false }, raw: {} });
    const n = await iservProbe(session).then(w => w.reduce((sum, x) => sum + x.cur.length + x.plain.length, 0), e => { log.versuche.push(`${t.kind}: ${clip(String(e.message || e), 80)}`); t.error = e; return -1; });
    if (n >= 0) log.versuche.push(`${t.kind}: ${n}`);
    if (n > 0) { session.plan.found = true; found = session.plan; break; }
  }
  if (!found) {
    const open = tries.find(t => !t.error);
    if (!open) throw tries[0].error;
    const { error, ...plan } = open;
    Object.assign(session, { plan: { ...plan, slots, at: Date.now(), found: false }, raw: {} });
  }
  session.childOf = child;
}
// Mehrere Wochen, damit auch in kurzen Ferien etwas zu sehen ist
const iservProbe = session => Promise.all([0, 7, 14, 21].map(n => iservRaw(session, addDays(monday(toInt(new Date())), n))));

// ----- Stunden lesen -----
// Eine Woche: cur ist der Plan mit Vertretungen, plain der reguläre, changes die einzelnen Änderungen des alten Moduls
function iservRaw(session, mon) {
  session.raw = session.raw || {};
  return session.raw[mon] = session.raw[mon] || (session.plan.kind === "app" ? iservApp : iservAlt)(session, mon);
}
function iservFail(session, mon, r) {
  // Vielleicht hat die Schule das Modul gewechselt, dann beim nächsten Laden neu suchen. Ferne Wochen dürfen fehlen
  if (mon === monday(toInt(new Date()))) { Object.assign(session.plan, { found: false, at: 0 }); iservSave(session); }
  return new Error(`${tr("IServ hat keinen Stundenplan geschickt")} (${session.plan.kind}, ${r.status})`);
}
async function iservApp(session, mon) {
  const { courses, subs } = session.plan;
  const ask = s => iservGet(session, `${ISERV_API}current-timetable/?${iservQuery({ date: iso(mon), week: "true", substitutions: String(s), filterBy: `courseSubject.course:in(${courses.join("|")})` })}`);
  const [r, regular] = await Promise.all([ask(!!subs), subs ? ask(false).catch(() => ({})) : {}]);
  if (!r.data || typeof r.data !== "object") throw iservFail(session, mon, r);
  const free = iservList(r.data.vacations).map(v => ({ a: iservDay(v.startDate), b: iservDay(v.endDate), name: String(v.name || tr("Ferien")) })).filter(v => v.a && v.b >= v.a);
  session.free = [...(session.free || []), ...free];
  const raw = iservEntries(r.data);
  return { cur: iservLessons(r.data, mon), plain: regular.data ? iservLessons(regular.data, mon) : [], changes: [], free, log: { felder: iservFields(raw) } };
}
const iservEntries = d => (Array.isArray(d.students) ? iservList(d.students).flatMap(s => iservList(s.entries)) : iservList(d.entries));
function iservLessons(data, mon) {
  const seen = new Set(), out = [];
  for (const e of iservEntries(data)) {
    // Bei einem Ausfall steht die eigentliche Stunde in originalTimeTableEntry
    const mark = iservMark(e), first = e.originalTimeTableEntry || {}, x = mark === "cancel" && first.courseSubject ? first : e, c = x.courseSubject || {}, subj = c.subject || {}, slot = e.timeTableSlot || first.timeTableSlot || {}, n = Number(slot.number);
    const date = iservDay(e.date), at = e.weekday ?? first.weekday, day = date ? dayDiff(mon, date) : at === undefined || at === null ? -1 : Number(at), key = `${e.id}/${day}/${n}/${mark}`;
    if (!(day >= 0 && day < 7) || !(n >= 0) || (e.id && seen.has(key))) continue;
    seen.add(key);
    const code = String(subj.acronym || subj.name || "").trim();
    out.push({ d: addDays(mon, day), n, s: iservClock(slot.startTime), e: iservClock(slot.endTime), subj: iservText(code), long: String(subj.name || ""), teacher: iservList(c.teachers).map(t => String(t.externalId || t.surname || t.displayname || "").trim()).filter(Boolean).sort().join(", "),
      room: iservText((x.room || {}).name), group: String((c.course || {}).name || ""), id: e.id || "", course: c.id || "", mark,
      was: iservText((((first.courseSubject || {}).subject) || {}).acronym || (((first.courseSubject || {}).subject) || {}).name), note: clip(strip(String(e.message || e.displayText || "")), 200) });
  }
  return out;
}
// DieSchulApp nennt die Art in substitutionType. Fehlt das Feld, achtet Gong auf alles, dessen Name danach klingt
const ISERV_OFF = /cancel|entf[aä]ll|ausfall|dropped/i, ISERV_NEW = /substitut|vertret/i;
function iservMark(e) {
  let mark = "";
  const type = e && typeof e.substitutionType === "string" ? e.substitutionType : "", parts = (e && e.changedParts) || {};
  if (type) return /cancel|school-event|class-absence/.test(type) ? "cancel" : type === "created" ? "add" : parts.room && !parts.subject && !parts.teachers ? "room" : "subst";
  for (const [k, v] of Object.entries(e || {})) {
    if (!v || (typeof v === "object" && !Object.keys(v).length)) continue;
    const says = typeof v === "string" && (ISERV_NEW.test(k) || /type|status|state|kind/i.test(k)) ? v : "";
    if (ISERV_OFF.test(k) || ISERV_OFF.test(says) || (ISERV_NEW.test(k) && typeof v === "object" && iservMark(v) === "cancel")) return "cancel";
    if (ISERV_NEW.test(k) || ISERV_NEW.test(says)) mark = "subst";
  }
  return mark;
}
// Feldnamen zwei Ebenen tief, für die Diagnose. Inhalte bleiben draußen
const iservFields = list => [...new Set(list.flatMap(e => Object.entries(e).flatMap(([k, v]) => [k, ...(v && typeof v === "object" && !Array.isArray(v) ? Object.keys(v).map(x => `${k}.${x}`) : [])])))].filter(k => /^[a-z_][\w.-]{0,60}$/i.test(k)).slice(0, 60).join(" ");
const iservDay = s => { const a = String(s || "").match(/^(\d{4})-(\d\d)-(\d\d)/), b = String(s || "").match(/^(\d\d?)\.(\d\d?)\.(\d{4})/); return a ? Number(a[1] + a[2] + a[3]) : b ? Number(b[3]) * 10000 + Number(b[2]) * 100 + Number(b[1]) : 0; };
// Untis schreibt für "leer" gern Striche oder Fragezeichen
const iservText = s => { const x = String(s === null || s === undefined ? "" : s).trim(); return /^[-+?–—\s]*$/.test(x) ? "" : x; };

async function iservAlt(session, mon) {
  const { child } = session.plan, day = d => iso(d).split("-").reverse().join(".");
  const filter = { startDate: day(mon), endDate: day(addDays(mon, 6)), classes: [], teachers: [], rooms: [], ...(child ? { child } : {}) };
  const r = await iservGet(session, `${ISERV_ALT}data?${iservQuery({ filter: JSON.stringify(filter), ...(child ? { childId: child } : {}) })}`), data = r.data && r.data.data;
  if (!data || !Array.isArray(data.timetable)) throw iservFail(session, mon, r);
  const read = l => iservList(l).map(x => ({ d: iservDay(x.date), n: x.period === null || x.period === undefined || x.period === "" ? -1 : Number(x.period), s: 0, e: 0, subj: iservText(x.subject), teacher: iservText(x.teacher), room: iservText(x.room), group: String(x.class || ""), id: x.id || "", course: "", mark: "" }))
    .filter(l => l.d >= mon && l.d <= addDays(mon, 6) && l.n >= 0);
  const changes = iservList(r.data["plain-changes"]).concat(iservList(data["orphan-changes"]));
  return { cur: read(data.timetable), plain: read(r.data["plain-timetable"]), changes, free: [], log: { felder: iservFields(data.timetable.slice(0, 50)), änderungen: iservFields(changes), arten: [...new Set(changes.flatMap(c => [].concat(c.change_types || c.type || [])).map(String))].filter(x => /^[\w-]{1,20}$/.test(x)).join(" ") } };
}

// ----- Änderungen erkennen -----
const iservTeachers = s => s.split(/,\s*/).filter(Boolean).sort().join();
function iservKind(now, old) {
  if (!old) return "add";
  return now.subj !== old.subj || iservTeachers(now.teacher) !== iservTeachers(old.teacher) ? "subst" : now.room !== old.room ? "room" : "std";
}
// Vergleicht den Plan mit Vertretungen mit dem regulären: gleiche Stunde suchen, erst genau, dann immer lockerer
function iservRows({ cur, plain, changes }, app) {
  const same = cur.map(now => ({ now, old: now, kind: "std", text: "" }));
  let rows = same;
  if (plain.length && cur.length) {
    const left = [...plain], rules = [(a, b) => a.id && a.id === b.id, (a, b) => a.course && a.course === b.course, (a, b) => a.subj === b.subj && a.teacher === b.teacher && a.room === b.room, (a, b) => a.subj === b.subj && a.teacher === b.teacher,
      (a, b) => a.subj === b.subj && a.room === b.room, (a, b) => a.subj === b.subj, () => true];
    rows = cur.map(now => ({ now, old: null, text: "" }));
    for (const rule of rules) for (const r of rows) {
      const i = r.old ? -1 : left.findIndex(o => o.d === r.now.d && o.n === r.now.n && rule(r.now, o));
      if (i >= 0) r.old = left.splice(i, 1)[0];
    }
    for (const r of rows) { if (r.old && !r.now.subj) r.now = { ...r.now, subj: r.old.subj, long: r.old.long }; r.kind = iservKind(r.now, r.old); }
    rows.push(...left.map(old => ({ now: old, old, kind: "cancel", text: "" })));
    // Weicht mehr als die Hälfte ab, passen die beiden Pläne nicht zusammen, etwa nach einem Stundenplanwechsel
    if (app && rows.filter(r => r.kind !== "std").length * 2 > Math.max(cur.length, plain.length)) rows = same;
  }
  const marked = rows.filter(r => r.now.mark);
  if (marked.length * 2 <= rows.length) for (const r of marked) { if (r.now.mark === "cancel") r.kind = "cancel"; else if (r.kind === "std") r.kind = r.now.mark; }
  return cur.length || app ? iservApply(rows, changes) : rows;
}
// Das alte Modul nennt jede Änderung noch mal einzeln, mit Hinweistext und manchmal, bevor sie im Plan steht
function iservApply(rows, changes) {
  const groups = v => [].concat(v || []).flatMap(x => String(x).split(/[,;]/)).map(x => x.trim()).filter(Boolean), meet = (a, b) => !a.length || !b.length || a.some(x => b.includes(x)), shown = [...new Set(rows.flatMap(r => groups(r.now.group)))];
  for (const c of [...changes].sort((a, b) => String(a.updated || "").localeCompare(String(b.updated || "")))) {
    const d = iservDay(c.date), a = Number(c.periodStart || c.period), b = Math.min(a + 15, Math.max(a, Number(c.periodEnd) || a)), long = "origSubject" in c || "substitutionSubject" in c;
    const old = iservText(long ? c.origSubject : c.subject), by = iservText(long ? c.origTeacher : c.teacher), at = iservText(long ? c.origRoom : c.room), text = clip(strip(c.text), 200);
    const next = { subj: iservText(c.substitutionSubject), teacher: iservText(c.substitutionTeacher), room: iservText(c.substitutionRoom) };
    const off = [].concat(c.change_types || [], c.type || []).some(x => ISERV_OFF.test(x)) || (long && !next.subj && !next.teacher && !next.room);
    if (!d || !(a >= 0)) continue;
    for (let n = a; n <= b; n++) {
      const slot = rows.filter(r => r.now.d === d && r.now.n === n);
      if (!old) {
        if (next.subj && !off && meet(groups(c.substitutionClass), shown) && !slot.some(r => r.now.subj === next.subj)) rows.push({ now: { d, n, s: 0, e: 0, group: "", ...next }, old: null, kind: "add", text });
        else for (const r of slot.filter(r => r.now.subj === next.subj)) r.text = r.text || text;
        continue;
      }
      let hit = slot.filter(r => [r.old, r.now].some(l => l && l.subj === old && (!by || !l.teacher || l.teacher === by)) && meet(groups(c.origClass || c.class), groups((r.old || r.now).group)));
      if (hit.length > 1) hit = hit.filter(r => at && (r.old || r.now).room === at);
      if (hit.length !== 1) continue;
      const r = hit[0], was = r.old || r.now;
      r.text = [...new Set([...r.text.split("\n"), text])].filter(Boolean).join("\n");
      if (off) { r.kind = "cancel"; continue; }
      if (!long) { if (r.kind === "std") r.kind = "subst"; continue; }
      // Nennt die Schule nicht, wer vertritt, steht dort lieber niemand als die falsche Lehrkraft
      const hidden = "substitutionTeacher" in c && !next.teacher && ((next.subj && next.subj !== old) || !next.room || next.room === at);
      r.now = { ...r.now, long: "", ...Object.fromEntries(Object.entries(next).filter(([, v]) => v)), ...(hidden ? { teacher: "" } : {}) };
      const kind = iservKind(r.now, was);
      r.kind = kind === "std" || hidden ? "subst" : kind;
    }
  }
  return rows;
}

// ----- Kurse und Uhrzeiten -----
const iservKey = l => `${l.subj}|${l.teacher}`;
// Zwei Lehrkräfte zusammen in einer Stunde stehen in IServ als zwei Einträge
const iservTeam = (a, b) => a.subj === b.subj && !!a.room && a.room === b.room;
// Kurse zur gleichen Zeit, Woche für Woche verglichen: Was sich nur abwechselt, ist nicht gleichzeitig
function iservParallel(weeks) {
  const found = {};
  for (const w of weeks) {
    const list = w.plain.length ? w.plain : w.cur;
    for (const l of list) {
      if (!l.subj || !list.some(o => o.d === l.d && o.n === l.n && o.subj && iservKey(o) !== iservKey(l) && !iservTeam(o, l))) continue;
      const f = found[iservKey(l)] = found[iservKey(l)] || { id: iservKey(l), name: l.subj, teacher: l.teacher, at: new Set() };
      f.at.add(`${(weekday(l.d) + 6) % 7}${String(l.n).padStart(2, "0")}`);
    }
  }
  return Object.values(found).map(f => ({ id: f.id, name: f.name, sub: [f.teacher, [...f.at].sort().slice(0, 6).map(x => `${DAYS[(Number(x[0]) + 1) % 7]} ${Number(x.slice(1))}.`).join(", ")].filter(Boolean).join(" · ") })).sort((a, b) => a.name.localeCompare(b.name));
}
// Wer zwei Fächer zur selben Zeit gewählt hat, hat sie meist im Wechsel. IServ sagt nicht, welches wann dran ist, deshalb fragt Gong
// nach dem nächsten Schultag, an dem beide im Plan stehen: { wd, s, e, d, when, subs }
function iservPairs(weeks, slots) {
  const today = toInt(new Date()), weg = new Set(S.school.weg || []), times = iservTimes(slots), free = weeks.flatMap(w => w.free), found = {};
  const lessons = weeks.flatMap(w => (w.plain.length ? w.plain : w.cur)).filter(l => l.subj && l.d >= today && !weg.has(iservKey(l)) && !free.some(h => h.a <= l.d && l.d <= h.b));
  for (const l of lessons.sort((a, b) => a.d - b.d || a.n - b.n)) {
    const subs = [...new Set(lessons.filter(o => o.d === l.d && o.n === l.n).map(o => o.subj))].sort(), t = l.e > l.s ? [l.s, l.e] : times(l.n), key = `${weekday(l.d)}|${subs.join("|")}`, f = found[key];
    if (subs.length !== 2 || !t) continue;
    if (!f) found[key] = { wd: weekday(l.d), s: t[0], e: t[1], d: l.d, when: dayName(l.d), subs };
    else if (f.d === l.d) f.e = Math.max(f.e, t[1]);
  }
  return Object.values(found);
}
// Uhrzeiten aus der Schul-App, sonst die eingetragenen. Für Stunden darüber hinaus rechnet Gong mit 45 Minuten und 5 Minuten Pause
function iservTimes(slots) {
  const known = { ...Object.fromEntries((Array.isArray(S.school.zeiten) ? S.school.zeiten : []).map((t, i) => [i + 1, t])), ...slots }, ns = Object.keys(known).map(Number).sort((a, b) => a - b), clock = m => Math.floor(m / 60) * 100 + m % 60;
  return n => {
    if (known[n]) return known[n];
    if (!ns.length) return null;
    const below = ns.filter(x => x < n).pop(), start = below === undefined ? mins(known[ns[0]][0]) - (ns[0] - n) * 50 : mins(known[below][1]) + 5 + (n - below - 1) * 50;
    return start >= 0 && start + 45 < 1440 ? [clock(start), clock(start + 45)] : null;
  };
}

// Eine Woche im selben Format wie parseWeek bei WebUntis
async function iservWeek(session, mon) {
  const { plan } = session, raw = await iservRaw(session, mon), rows = iservRows(raw, plan.kind === "app"), times = iservTimes(plan.slots), weg = new Set(S.school.weg || []), free = [...raw.free, ...(session.free || []), ...store.holidays];
  // Eine zusätzliche Stunde gehört zu einem abgewählten Kurs, wenn es das Fach sonst nur dort gibt
  const mine = new Set(rows.filter(r => r.old && !weg.has(iservKey(r.old))).map(r => r.old.subj)), other = new Set([...weg].map(k => k.split("|")[0]));
  const out = [], count = {};
  for (const { now, old, kind, text } of rows) {
    const t = now.e > now.s ? [now.s, now.e] : times(now.n);
    // Was sich mit einem anderen Fach abwechselt, bleibt, auch wenn der Kurs beim Einrichten abgewählt wurde
    if ((old ? weg.has(iservKey(old)) : other.has(now.subj) && !mine.has(now.subj)) && !(t && swapsAt(now.d, t[0], t[1]).some(w => w.subs.includes(now.subj)))) continue;
    count[kind] = (count[kind] || 0) + 1;
    // Der Plan selbst weiß nichts von Ferien
    if (!t || free.some(h => h.a <= now.d && now.d <= h.b)) continue;
    if (now.subj && !store.names[now.subj]) store.names[now.subj] = (now.long && iservText(now.long)) || now.subj;
    const team = out.find(o => o.d === now.d && o.s === t[0] && o.e === t[1] && o.kind === kind && now.subj && iservTeam(o, now));
    if (team) { team.teacher = [...new Set([...team.teacher.split(", "), ...now.teacher.split(", ")])].filter(Boolean).join(", "); team.text = team.text || text; continue; }
    out.push({ d: now.d, s: t[0], e: t[1], subj: now.subj, teacher: now.teacher, room: now.room, kind, text: text || (now.subj ? "" : tr("Vertretung")), fd: 0, fs: 0, ...(old && old.subj !== now.subj ? { was: old.subj } : {}) });
  }
  const log = store.iservLog = { ...store.iservLog, ...session.log, modul: plan.kind };
  // Seltene Felder stehen nur in Wochen mit Vertretungen, deshalb über alle Wochen sammeln
  for (const [k, v] of Object.entries(raw.log)) log[k] = [...new Set(`${log[k] || ""} ${v}`.split(" "))].filter(Boolean).slice(0, 80).join(" ");
  log.wochen = { ...log.wochen, [mon]: `${raw.cur.length}/${raw.plain.length}/${raw.changes.length} ${JSON.stringify(count)} übernommen ${out.length}` };
  for (const k of Object.keys(log.wochen)) if (Number(k) < addDays(toInt(new Date()), -14)) delete log.wochen[k];
  return out.sort((a, b) => a.d - b.d || a.s - b.s);
}

// ---------- EduPage ----------
// Inoffiziell: Gong fragt dasselbe ab wie die Webseite der Schule auf edupage.org. Eine Schule mit type "edupage" läuft hierüber.
// Selbst geschrieben. Die freien EduPage-Projekte stehen unter der GPL, aus ihnen darf hier kein Code stehen.
// Bisher mit einem echten Konto bestätigt. Ein Verzeichnis der Schulen gibt es nicht, deshalb geht es nur über die Adresse.
const isEdu = () => !!S.school && S.school.type === "edupage";
const EDU_HOST = /^[a-z0-9][a-z0-9-]*\.edupage\.org$/;
// Hier kann man sich anmelden, ohne die Adresse der Schule zu kennen. EduPage leitet dann zur Schule weiter
const EDU_ALL = "login1.edupage.org";
const EDU_LOGIN = "/login/?cmd=MainLogin";
const eduOdd = (step, status) => new Error(tr("EduPage hat anders geantwortet als erwartet ({w}).", { w: `${step}, ${status}` }));

// ----- Anfragen -----
// Folgt Weiterleitungen selbst, damit Passwort und Cookies nur an edupage.org gehen. Jede Schule hat ihre eigenen Cookies
async function eduGo(url, jar, { form = null, json = null } = {}) {
  for (let i = 0; i < 8; i++) {
    const host = iservHostOf(url);
    if (!EDU_HOST.test(host)) throw new Error(tr("EduPage leitet zu einer fremden Seite weiter ({w}). Das kann Gong noch nicht.", { w: clip(host || "?", 60) }));
    const r = new Request(url), mine = jar[host] = jar[host] || {}, cookies = Object.entries(mine).map(([k, v]) => `${k}=${v}`).join("; ");
    let to = "";
    r.method = form || json ? "POST" : "GET";
    r.timeoutInterval = 20;
    r.onRedirect = next => { to = next.url; return null; };
    r.headers = { Accept: "*/*", ...(form ? { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" } : json ? { "Content-Type": "application/json" } : {}), ...(cookies ? { Cookie: cookies } : {}) };
    if (form) r.body = iservQuery(form);
    if (json) r.body = JSON.stringify(json);
    const text = await r.loadString(), status = (r.response && r.response.statusCode) || 200;
    for (const c of (r.response && r.response.cookies) || []) if (c && c.name) { if (c.value && c.value !== "deleted") mine[c.name] = c.value; else delete mine[c.name]; }
    if (!to) return { status, text, url, host };
    url = iservLink(to, url).replace(/#.*$/, "");
    form = json = null;
  }
  throw eduOdd("Umleitung", 0);
}
// Das erste vollständige { … } ab einer Stelle. EduPage bettet seine Daten mitten in Seiten und Skripte ein
function eduJSON(text, from) {
  const a = from < 0 ? -1 : text.indexOf("{", from);
  if (a < 0) return null;
  for (let i = a, depth = 0, quoted = false; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === "\\") i++; else if (c === '"') quoted = false; }
    else if (c === '"') quoted = true;
    else if (c === "{") depth++;
    else if (c === "}" && !--depth) { try { return JSON.parse(text.slice(a, i + 1).replace(/[\t\r\n]/g, " ")); } catch (e) { return null; } }
  }
  return null;
}
// Manche Antworten kommen als Base64 mit einem Kürzel davor
const eduPlain = text => /^eq(z|wd):/.test(text) ? Data.fromBase64String(text.replace(/^eq(z|wd):/, "")).toRawString() : text;

// "schule.edupage.org" oder einfach "edupage" für die gemeinsame Anmeldung
async function eduFromURL(text) {
  const host = String(text).trim().toLowerCase().replace(/^https?:\/\//, "").replace(/[/?#].*$/, "");
  if (/^(www\.)?edupage(\.org)?$/.test(host) || host === EDU_ALL) return { type: "edupage", server: EDU_ALL, login: "", name: "EduPage", address: "" };
  if (!EDU_HOST.test(host)) return null;
  const page = await eduGo(`https://${host}${EDU_LOGIN}`, {}).catch(() => null);
  if (!page || page.status !== 200 || !page.text.includes("csrftoken")) return { error: tr("Diese EduPage-Adresse gibt es nicht. Prüf sie noch mal oder gib nur „edupage“ ein.") };
  return { type: "edupage", server: host, login: host.split(".")[0], name: host, address: "" };
}

// ----- Anmelden -----
async function eduRpc(jar, action, params) {
  // eqav = maxEqav heißt für EduPage: einfaches Formular, nicht zusätzlich verpackt
  const r = await eduGo(`https://${S.school.server}${EDU_LOGIN}&akcia=${action}&eqav=7&maxEqav=7`, jar, { form: { rpcparams: JSON.stringify(params) } });
  const j = eduJSON(eduPlain(r.text), 0);
  if (!j) throw eduOdd(action, r.status);
  return j;
}
const eduNo = j => Object.assign(new Error("LOGIN"), { why: clip(strip(j.err && j.err.error_text), 120) });
async function eduSession(user, pass) {
  const jar = {}, start = await eduGo(`https://${S.school.server}${EDU_LOGIN}`, jar);
  if (start.status !== 200) throw eduOdd("Anmeldung", start.status);
  const first = await eduRpc(jar, "getToken", { username: user, edupage: "" });
  if (!first.token) throw eduNo(first);
  const r = await eduRpc(jar, "login", { username: user, password: pass, userToken: first.token, edupage: "", ctxt: "", tu: null, gu: null, au: null });
  if (String(r.needCaptcha || "") === "1") throw new Error("CAPTCHA");
  if (!r.redirectUrl) throw eduNo(r);
  let page = await eduGo(iservLink(r.redirectUrl, start.url), jar);
  if (/twofactor/i.test(page.url)) throw new Error(tr("Dein EduPage-Konto verlangt einen zweiten Faktor. Das kann Gong noch nicht."));
  if (!page.text.includes("userhome(")) page = await eduGo(`https://${page.host}/user/`, jar);
  const data = eduJSON(page.text, page.text.indexOf("userhome(")), uid = String((data && data.userid) || "");
  if (!uid) throw eduOdd("Startseite", page.status);
  const child = (page.text.match(/"loggedChild"\s*:\s*"?(-?\d+)/) || [])[1], parent = /^Rodic/i.test(uid), dbi = data.dbi || {};
  const pick = (table, name) => Object.fromEntries(Object.entries(dbi[table] || {}).filter(([, v]) => v && typeof v === "object").map(([k, v]) => [k, name(v)]));
  return {
    edupage: true, host: page.host, jar: { [page.host]: jar[page.host] }, uid, type: 5, id: Number((parent ? child : (uid.match(/-?\d+$/) || [])[0]) || 0) || 1,
    table: /^Ucitel/i.test(uid) ? "teachers" : "students", parent, gsh: (page.text.match(/gsechash\s*[=:]\s*["']([^"']+)/) || [])[1] || "",
    names: {
      subjects: pick("subjects", v => [String(v.short || v.name || ""), String(v.name || v.short || "")]),
      teachers: pick("teachers", v => String(v.short || v.lastname || v.name || "")),
      classrooms: pick("classrooms", v => String(v.short || v.name || "")),
      events: pick("events", v => [String(v.typ || ""), String(v.name || "")]),
    },
  };
}
function eduSave(session) {
  const { edupage, host, jar, uid, type, id, table, parent, gsh, way } = session;
  Keychain.set(KEY_TOKEN, JSON.stringify({ edupage, host, jar, uid, type, id, table, parent, gsh, way }));
  return session;
}
async function eduLogin(user, pass, known = null) {
  const session = await eduSession(user, pass);
  if (known && known.way && known.uid === session.uid && known.id === session.id) return eduSave({ ...session, way: known.way });
  // Es gibt zwei Wege zum Plan: den eigenen Tagesplan und die Wochenansicht. Welchen ein Konto darf, zeigt nur Ausprobieren
  const cur = monday(toInt(new Date())), log = [], ways = session.parent ? ["woche"] : ["eigen", "woche"];
  let best = null;
  for (const way of ways) {
    const r = await EDU_WAYS[way](session, addDays(cur, -14), addDays(cur, 13)).catch(e => ({ why: clip(String(e.message || e), 80) }));
    log.push(`${way}: ${r.items ? `${r.items.length} an ${new Set(r.items.map(x => x.date)).size} Tagen` : r.why}`);
    if (r.items && (!best || r.items.length)) best = way;
    if (r.items && r.items.length) break;
  }
  session.log = { konto: session.parent ? "Eltern" : session.table, versuche: log };
  if (!best) throw new Error(`${tr("EduPage hat keinen Stundenplan geschickt")} (${log.join("; ")})`);
  return eduSave({ ...session, way: best });
}
// Die letzte Sitzung weiterverwenden, damit sich nicht jedes Widget neu anmeldet. Zu viele Anmeldungen lösen bei EduPage ein Captcha aus
const eduFresh = () => eduLogin(Keychain.get(KEY_USER), Keychain.get(KEY_PASS), readKey(KEY_TOKEN));
async function eduOpen() {
  // Bis 1.9.8 blieben spätere Wochen leer. Die einmal neu laden, statt drei Tage zu warten
  if (store.eduStand !== 2) {
    for (const k of Object.keys(store.weeks)) if (Number(k) > addDays(toInt(new Date()), 7)) store.weeks[k].t = 0;
    store.eduStand = 2;
  }
  const s = readKey(KEY_TOKEN);
  return s && s.edupage && s.way && store.eduNames ? s : await eduFresh();
}

// ----- Stundenplan -----
const eduLost = why => Object.assign(new Error(why), { lost: true });
const eduYear = d => Math.floor(d / 10000) - (Math.floor(d / 100) % 100 < 8 ? 1 : 0);
const EDU_WAYS = {
  // Der persönliche Plan, wie ihn die Startseite zeigt
  async eigen(session, from, to) {
    const root = `https://${session.host}`;
    session.board = session.board || eduGo(`${root}/dashboard/eb.php?mode=ttday`, session.jar).then(p => ({ gpid: Number((p.text.match(/gpid=(\d+)/) || [])[1]) || 0, gsh: (p.text.match(/gsh=([\w-]+)/) || [])[1] || "", status: p.status }));
    const b = await session.board;
    if (!b.gpid || !b.gsh) throw eduLost(`Tagesplan, ${b.status}`);
    const r = await eduGo(`${root}/gcall`, session.jar, { form: { gpid: ++b.gpid, gsh: b.gsh, action: "loadData", user: session.uid, changes: "{}", date: iso(from), dateto: iso(to), _LJSL: "4096" } });
    const text = eduPlain(r.text), at = text.indexOf(`${session.uid}",`), data = eduJSON(text, at < 0 ? -1 : at + session.uid.length);
    if (!data || !data.dates) throw eduLost(`Tagesplan leer, ${r.status}`);
    const items = Object.entries(data.dates).flatMap(([date, d]) => ((d && Array.isArray(d.plan) && d.plan) || []).map(x => ({ ...x, date })));
    return { items, days: Object.keys(data.dates).length };
  },
  // Dieselbe Ansicht wie „Stundenplan“ auf der Seite der Schule
  async woche(session, from, to) {
    const r = await eduGo(`https://${session.host}/timetable/server/currenttt.js?__func=curentttGetData`, session.jar, { json: {
      __args: [null, { year: eduYear(to), datefrom: iso(from), dateto: iso(to), table: session.table, id: String(session.id), showColors: true, showIgroupsInClasses: true, showOrig: true, log_module: "CurrentTTView" }], __gsh: session.gsh } });
    const j = eduJSON(eduPlain(r.text), 0);
    if (!j || !j.r || j.reload) throw eduLost(`Wochenansicht, ${r.status}`);
    if (j.r.error) throw eduLost(`Wochenansicht: ${clip(strip(j.r.error), 60)}`);
    return { items: Array.isArray(j.r.ttitems) ? j.r.ttitems : [], days: 0 };
  },
};
// Ist die Sitzung abgelaufen, einmal neu anmelden, auch wenn mehrere Abfragen gleichzeitig laufen
async function eduLoad(session, from, to) {
  const round = session.round || 0, get = () => EDU_WAYS[session.way](session, from, to);
  try { return await get(); } catch (e) {
    if (!e.lost) throw e;
    if ((session.round || 0) === round) {
      session.renew = session.renew || eduFresh().then(s => { Object.assign(session, s, { board: null, round: round + 1 }); }).finally(() => { session.renew = null; });
      await session.renew;
    }
    return await get().catch(x => { throw new Error(`${tr("EduPage hat keinen Stundenplan geschickt")} (${x.message})`); });
  }
}
// Eine echte Stunde, kein Termin und keine leere Zeile
const eduReal = x => !!x && !["event", "out"].includes(x.type) && !x.main && !!x.subjectid && smTime(x.starttime) >= 0;
const eduDaysOf = items => new Set(items.filter(eduReal).map(x => smDay(x.date)));
// Höchstens vier Abfragen gleichzeitig, sonst hält EduPage uns für einen Angriff
function eduQueue(session, job) {
  const lanes = session.lanes = session.lanes || [0, 0, 0, 0].map(() => Promise.resolve()), n = session.lane = ((session.lane || 0) + 1) % 4;
  const run = lanes[n].then(job);
  lanes[n] = run.catch(() => {});
  return run;
}
// Der Tagesplan nennt für einen längeren Zeitraum oft nur den ersten Tag und lässt die anderen leer.
// Solche Lücken füllt die Wochenansicht. Darf das Konto die nicht sehen, fragt Gong die Tage einzeln ab
async function eduFill(session, mon, from, items, log) {
  const today = toInt(new Date()), cur = monday(today), has = eduDaysOf(items), free = [...store.holidays, ...eduParse(items, store.eduNames || {}).free];
  const gaps = [0, 1, 2, 3, 4].map(n => addDays(mon, n)).filter(d => !has.has(d) && !free.some(h => h.a <= d && d <= h.b));
  // Vergangene Wochen zeigt Gong nicht an
  if (!gaps.length || mon < cur) return items;
  const views = session.views = session.views || {}, look = a => views[a] = views[a] || EDU_WAYS.woche(session, a, addDays(a, 27)).then(r => r.items).catch(e => { if (!e.lost) throw e; return []; });
  // Zeigt die Wochenansicht irgendwo Stunden, stimmt sie auch dort, wo sie leer ist
  const [view, first] = await Promise.all([look(from), look(cur)]);
  if (eduDaysOf(view).size || eduDaysOf(first).size) {
    log.push("luecken-woche");
    return [...items, ...view.filter(x => gaps.includes(smDay(x && x.date)) && (eduReal(x) || !items.some(y => y.date === x.date)))];
  }
  // Heute und morgen immer frisch. Was weiter weg ist, nimmt ein Widget bis zu zwei Stunden aus dem Speicher
  const at = store.eduAt = store.eduAt || {}, old = d => !session.all && d > addDays(today, 1) && store.weeks[mon] && Date.now() - (at[d] || 0) < 2 * 36e5;
  const ask = gaps.filter(d => !old(d));
  const found = await Promise.all(ask.map(d => eduQueue(session, () => EDU_WAYS.eigen(session, d, d)).then(r => { at[d] = Date.now(); return r.items; }, e => { if (!e.lost) throw e; return []; })));
  for (const d of Object.keys(at)) if (Number(d) < cur) delete at[d];
  log.push(`luecken-einzeln-${found.some(l => l.some(eduReal)) ? "voll" : "leer"}`);
  // Ein einzeln geholter Tag ersetzt, was vorher für ihn da war
  const got = new Set(ask.filter((d, i) => found[i].length));
  return Object.assign([...items.filter(x => !got.has(smDay(x.date))), ...found.flat()], { keep: gaps.filter(old) });
}
// Vier Wochen teilen sich eine Abfrage
async function eduWeek(session, mon) {
  store.eduStand = 2;
  const cur = monday(toInt(new Date())), from = addDays(cur, Math.floor(dayDiff(cur, mon) / 28) * 28), blocks = session.blocks = session.blocks || {}, how = [];
  const block = await (blocks[from] = blocks[from] || eduLoad(session, from, addDays(from, 27)));
  const inWeek = x => { const d = smDay(x && x.date); return d >= mon && d <= addDays(mon, 6); };
  let items = block.items.filter(inWeek);
  if (session.way === "eigen") items = await eduFill(session, mon, from, items, how);
  // Nach dem Laden, denn eine neue Anmeldung bringt neue Namen mit
  if (session.names) store.eduNames = session.names;
  if (session.log) store.eduLog = { ...store.eduLog, ...session.log };
  const { list, free, log } = eduParse(items.filter(inWeek), store.eduNames || {});
  if (items.keep) list.push(...((store.weeks[mon] || {}).p || []).filter(p => items.keep.includes(p.d) && !list.some(q => q.d === p.d && q.s === p.s && q.subj === p.subj)));
  how.forEach(x => log.zusatz.add(x));
  session.free = [...(session.free || []), ...free];
  // Für die Diagnose: Namen der Felder und Arten, nie ihr Inhalt
  const all = store.eduLog = { ...store.eduLog, weg: session.way };
  for (const [k, v] of Object.entries(log)) all[k] = [...new Set([...String(all[k] || "").split(" "), ...v])].filter(Boolean).slice(0, 80).join(" ");
  all.wochen = { ...all.wochen, [mon]: `${items.length ? list.length : "leer"} ${JSON.stringify(list.reduce((o, p) => ({ ...o, [p.kind]: (o[p.kind] || 0) + 1 }), {}))}` };
  for (const k of Object.keys(all.wochen)) if (Number(k) < addDays(toInt(new Date()), -14)) delete all.wochen[k];
  return list;
}

// Bringt die Einträge in dasselbe Format wie parseWeek bei WebUntis
function eduParse(items, names) {
  const live = [], gone = [], away = [], free = [], log = { felder: new Set(), arten: new Set(), zusatz: new Set() };
  const all = (table, ids) => [].concat(ids || []).map(id => (names[table] || {})[id]).filter(Boolean).join(", "), word = x => /^[\w-]{1,24}$/.test(String(x)) ? String(x) : "?";
  for (const x of items) {
    if (!x) continue;
    const flags = x.flags && typeof x.flags === "object" ? x.flags : {}, head = Array.isArray(x.header) ? x.header : null, type = typeof x.type === "string" ? x.type : null;
    Object.keys(x).forEach(k => log.felder.add(word(k)));
    log.arten.add(`${type === null ? "ohne" : type === "" ? "leer" : word(type)}${x.removed ? "+removed" : ""}`);
    for (const k of Object.keys(flags)) log.zusatz.add(word(k));
    for (const h of head || []) if (h && h.cmd) log.zusatz.add(`cmd:${word(h.cmd)}`);
    // Leere Zeilen, in die Lehrkräfte etwas eintragen könnten
    if (head && (!head.length || (head[0] && head[0].cmd === "addlesson_t"))) continue;
    const d = smDay(x.date), s = smTime(x.starttime), e = Math.min(smTime(x.endtime), 2359), event = (names.events || {})[x.eventid] || ["", ""];
    if (!d) continue;
    if (["event", "out"].includes(type) || x.main) {
      const name = clip(strip(x.name || (flags.event && flags.event.name) || event[1]), 200) || tr("Termin");
      if (/holiday/.test(event[0]) || /ferien|feiertag|unterrichtsfrei|schulfrei/i.test(name)) free.push({ a: d, b: d, name });
      // Ganztägige Termine würden Schulbeginn und Schluss verschieben
      else if (s >= 0 && e > s && mins(e) - mins(s) <= 480 && !x.removed) live.push({ d, s, e, subj: "", teacher: "", room: "", kind: "event", text: name, fd: 0, fs: 0 });
      continue;
    }
    if (s < 0 || e <= s) continue;
    const [subj, long] = (names.subjects || {})[x.subjectid] || ["", ""], changed = Object.keys(x).some(k => /^chang/i.test(k) && x[k] && (typeof x[k] !== "object" || Object.keys(x[k]).length));
    if (subj) store.names[subj] = long || subj;
    const p = { d, s, e, subj, teacher: all("teachers", x.teacherids), room: all("classrooms", x.classroomids), kind: changed ? "subst" : "std", text: "", fd: 0, fs: 0 };
    if (x.removed) gone.push({ ...p, kind: "cancel" });
    // Eine Abwesenheit, etwa der Lehrkraft, steht zusätzlich neben der Stunde. Die findet trotzdem statt
    else if (type === "absent" || type === "") away.push({ ...p, kind: "cancel" });
    else if (subj || p.teacher || p.room) live.push(p);
  }
  // Steht in derselben Zeit etwas anderes, fällt die Stunde nicht aus, sondern wird vertreten. EduPage nennt dann beide
  const rest = [], beside = away.filter(a => [...live, ...gone].some(p => p.d === a.d && p.kind !== "event" && overlaps(a, p)));
  if (beside.length) log.zusatz.add("abwesend-neben-stunde");
  rest.push(...away.filter(a => a.subj && !beside.includes(a)));
  for (const g of gone) {
    let { s, e } = g;
    for (const p of live.filter(p => p.d === g.d && p.kind !== "event" && p.s < g.e && g.s < p.e).sort((a, b) => a.s - b.s)) {
      p.kind = "subst";
      p.text = p.text || (g.subj && p.subj !== g.subj ? tr("statt {f}", { f: store.names[g.subj] || g.subj }) : tr("Vertretung"));
      if (p.s <= s) s = Math.max(s, p.e); else e = Math.min(e, p.s);
    }
    // Pausen in einer Doppelstunde bleiben keine eigene Stunde
    if (mins(e) - mins(s) >= 25) rest.push({ ...g, s, e });
  }
  const off = new Set(free.map(h => h.a));
  return { list: [...live, ...rest].filter(p => !off.has(p.d)).sort((a, b) => a.d - b.d || a.s - b.s), free, log };
}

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

// ---------- DieSchulApp ----------
// Inoffiziell: Gong fragt dasselbe ab wie die Webseite dieschulapp.de/app. Eine Schule mit type "schulapp" läuft hierüber.
// Das neue Stundenplan-Modul von IServ ist dieselbe App, deshalb liest iservLessons in 28-iserv.js die Stunden von beiden.
// Bisher mit einem echten Konto bestätigt, Ausfälle und Vertretungen noch nicht.
const isApp = () => !!S.school && S.school.type === "schulapp";
const APP_HOST = "www.dieschulapp.de", APP_API = `https://${APP_HOST}/api/1.0/`;
const appOdd = (step, status) => new Error(tr("DieSchulApp hat anders geantwortet als erwartet ({w}).", { w: `${step}, ${status}` }));

// Alle Schulen haben dieselbe Adresse und ein Verzeichnis gibt es nicht. Deshalb reicht der Name der App
const appFromText = text => /(^|[^a-z])(die)?\s*schul-?app([^a-z]|$)/i.test(String(text)) && !/iserv/i.test(String(text)) ? { type: "schulapp", server: APP_HOST, login: "schulapp", name: "DieSchulApp", address: "dieschulapp.de" } : null;

// Weiterleitungen folgt Gong nicht, damit Passwort und Cookies nur an dieschulapp.de gehen
async function appCall(jar, path, body = null) {
  const r = new Request(APP_API + path), cookies = Object.entries(jar).map(([k, v]) => `${k}=${v}`).join("; ");
  r.method = body ? "PUT" : "GET";
  r.timeoutInterval = 15;
  r.onRedirect = () => null;
  r.headers = { Accept: "application/json, text/plain, */*", "Content-Type": "application/json", ...(cookies ? { Cookie: cookies } : {}) };
  if (body) r.body = JSON.stringify(body);
  const text = await r.loadString(), status = (r.response && r.response.statusCode) || 200;
  for (const c of (r.response && r.response.cookies) || []) if (c && c.name) { if (c.value && c.value !== "deleted") jar[c.name] = c.value; else delete jar[c.name]; }
  if (status === 429) throw new Error(tr("DieSchulApp bekommt gerade zu viele Anfragen. Versuch es in ein paar Minuten noch mal."));
  let data = null;
  try { data = JSON.parse(text); } catch (e) {}
  return { status, data };
}
async function appSession(user, pass) {
  const jar = {}, r = await appCall(jar, "admin/login/", { user, password: pass });
  if (r.status === 401 || r.status === 403) throw new Error("LOGIN");
  if (r.status === 202) throw new Error(tr("Dein Konto bei DieSchulApp verlangt einen zweiten Faktor. Das kann Gong noch nicht."));
  if (r.status !== 200) throw appOdd("Anmeldung", r.status);
  return { schulapp: true, jar, type: 5, id: 1 };
}
const appSave = ({ schulapp, jar, type, id, plan }) => Keychain.set(KEY_TOKEN, JSON.stringify({ schulapp, jar, type, id, plan }));
// Eine abgelaufene Sitzung meldet DieSchulApp mit 403. Dann einmal neu anmelden, auch wenn mehrere Abfragen gleichzeitig laufen
async function appGet(session, path) {
  const lost = r => r.status === 401 || r.status === 403, round = session.round || 0, r = await appCall(session.jar, path);
  // Direkt nach der Anmeldung heißt 403, dass die Schule das nicht freigegeben hat
  if (!lost(r) || session.fresh) return r;
  if ((session.round || 0) === round) {
    session.renew = session.renew || appSession(Keychain.get(KEY_USER), Keychain.get(KEY_PASS)).then(s => { session.jar = s.jar; session.round = round + 1; appSave(session); }).finally(() => { session.renew = null; });
    await session.renew;
  }
  return await appCall(session.jar, path);
}

// Wessen Plan: der eigene oder der eines Kindes, und welche Kurse dazugehören
async function appFind(session) {
  const [me, set] = await Promise.all([appGet(session, `users/me?${iservQuery({ fields: ISERV_ME })}`), appGet(session, "school-settings/").catch(() => ({ status: 0 }))]);
  if (me.status !== 200 || !me.data || typeof me.data !== "object") throw appOdd("Konto", me.status);
  const rights = (Array.isArray(set.data) ? set.data[0] : set.data) || {}, kids = iservList(me.data.children), { child } = S.school;
  const people = kids.map(k => ({ id: String(k.id), name: [k.forename, k.surname].filter(Boolean).join(" ") || String(k.displayname || k.id) }));
  if (people.length > 1) askChild(people);
  const who = kids.length ? kids.find(k => String(k.id) === child) || kids[0] : me.data;
  const list = iservList(who.courses).length ? who.courses : [who.mainCourse], courses = [...new Set(iservList(list).map(c => Number(c.id)).filter(n => n > 0))].sort((a, b) => a - b);
  // Für die Diagnose: nur Aufbau und Anzahl, keine Namen, Fächer oder Räume
  store.appLog = { konto: `${me.status}, Rechte ${set.status} ${rights.timetable_availableForGuardiansAndStudents}/${rights.substitutions_availableForGuardiansAndStudents}, Kurse ${courses.length}, Kinder ${kids.length}` };
  if (rights.timetable_availableForGuardiansAndStudents === false) throw new Error(tr("Deine Schule hat den Stundenplan in DieSchulApp nicht freigegeben."));
  if (!courses.length) throw new Error(tr("In DieSchulApp ist dir noch kein Kurs zugeordnet."));
  session.plan = { courses, subs: rights.substitutions_availableForGuardiansAndStudents !== false, child: kids.length ? Number(who.id) : 0, at: Date.now() };
}
async function appLogin(user, pass) {
  const session = Object.assign(await appSession(user, pass), { fresh: true });
  await appFind(session);
  appSave(session);
  return session;
}
async function appOpen() {
  const s = readKey(KEY_TOKEN), session = s && s.schulapp && s.jar ? s : await appSession(Keychain.get(KEY_USER), Keychain.get(KEY_PASS));
  // Kurse ändern sich selten, spätestens im neuen Schuljahr
  if (!session.plan || Date.now() - session.plan.at > 3 * 864e5) { await appFind(session); appSave(session); }
  return session;
}

// Eine Woche im selben Format wie parseWeek bei WebUntis
async function appWeek(session, mon) {
  const { courses, subs, child } = session.plan;
  const r = await appGet(session, `current-timetable/?${iservQuery({ date: iso(mon), week: "true", substitutions: String(subs), filterBy: `courseSubject.course:in(${courses.join("|")})` })}`);
  if (r.status !== 200 || !r.data || typeof r.data !== "object") throw new Error(`${tr("DieSchulApp hat keinen Stundenplan geschickt")} (${r.status})`);
  const free = iservList(r.data.vacations).map(v => ({ a: iservDay(v.startDate), b: iservDay(v.endDate), name: String(v.name || tr("Ferien")) })).filter(v => v.a && v.b >= v.a);
  session.free = [...(session.free || []), ...free];
  // Eltern bekommen die Stunden nach Kindern sortiert
  const mine = child && Array.isArray(r.data.students) ? r.data.students.filter(s => s && s.student && Number(s.student.id) === child) : [];
  const data = mine.length ? { students: mine } : r.data, raw = iservEntries(data), list = iservLessons(data, mon), out = [], count = {};
  for (const l of list) {
    const kind = l.mark || "std", was = l.was && l.was !== l.subj ? tr("statt {f}", { f: l.was }) : "";
    count[kind] = (count[kind] || 0) + 1;
    if (!(l.e > l.s) || free.some(h => h.a <= l.d && l.d <= h.b)) continue;
    if (l.subj && !store.names[l.subj]) store.names[l.subj] = iservText(l.long) || l.subj;
    out.push({ d: l.d, s: l.s, e: l.e, subj: l.subj, teacher: l.teacher, room: l.room, kind, text: [was, l.note].filter(Boolean).join("\n") || (l.subj || kind === "cancel" ? "" : tr("Vertretung")), fd: 0, fs: 0 });
  }
  const log = store.appLog = store.appLog || {}, add = (k, v) => { log[k] = [...new Set(`${log[k] || ""} ${v}`.split(" "))].filter(Boolean).slice(0, 80).join(" "); };
  add("felder", iservFields(raw));
  add("arten", raw.map(e => String(e.substitutionType || "")).filter(x => /^[\w-]{1,30}$/.test(x)).join(" "));
  log.wochen = { ...log.wochen, [mon]: `${raw.length}/${list.length} ${JSON.stringify(count)} übernommen ${out.length}` };
  for (const k of Object.keys(log.wochen)) if (Number(k) < addDays(toInt(new Date()), -14)) delete log.wochen[k];
  return out.sort((a, b) => a.d - b.d || a.s - b.s);
}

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

// ---------- Prüfungen und Kalender ----------
// Alle anstehenden Prüfungen nach Datum und Kalender, die eine Schule an WebUntis angeschlossen hat, zum Beispiel der Schuljahreskalender.
// Mit einem echten WebUntis-Konto bestätigt
const canDates = () => S.demo || (!!S.school && !isOwnPlan());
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
// Termine eines Tages für Plan und Widgets. Heißt einer wie die Ferien, die dort schon stehen, reicht das einmal
function calendarOn(d) {
  if (!canCalendar()) return [];
  const free = String((holidayOn(d) || {}).name || "").toLowerCase();
  return calendarList(d).filter(x => x.a <= d && !free.includes(x.title.toLowerCase())).map(x => details(x.e > x.s && x.a === x.b ? hm(x.s) : "", x.title));
}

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

// ---------- Zeichnen ----------
// Alle Ansichten laufen über diese Helfer. Sie erzeugen echte Widgets oder HTML für die Vorschau in der App.
let HTML = null;   // null = echtes Widget, sonst { dark }
let T = null;

const css = (hex, a = 1) => { const n = parseInt(hex.slice(1), 16); return { css: `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})` }; };
const paint = (hex, a = 1) => HTML ? css(hex, a) : new Color(hex, a);
const WHITE = (a = 1) => paint("#FFFFFF", a), DARK = (a = 1) => paint("#2B1D00", a);

// Liquid Glass: ab iOS 27.2 kann das Widget durchsichtig sein, iOS legt sein Glas darüber
const glassReady = () => !HTML && parseFloat(Device.systemVersion ? Device.systemVersion() : "0") >= GLASS_FROM;
function themeColors(name) {
  if (name === "eigen") return ["Eigenes", ...S.look.colors];
  return THEMES[name] || THEMES.auto;
}
function setTheme(name) {
  const theme = themeColors(name), auto = name === "auto" || !THEMES[name], colorful = !["auto", "hell", "dunkel", "schwarz"].includes(name) && !!THEMES[name];
  // Bei transparentem oder getöntem Home-Bildschirm macht iOS jede Farbe weiß, nur die Deckkraft bleibt.
  // Flächen hinter Schrift sind deshalb im Dunkeln und bei Glas durchscheinend (da = Deckkraft im Dunkeln)
  const pick = (l, d, da = 1) => auto ? (HTML ? (HTML.dark ? css(d, da) : css(l)) : Color.dynamic(new Color(l), new Color(d, da))) : name === "hell" ? paint(l) : paint(d, da);
  const on = (a, l, d, da) => colorful ? WHITE(a) : pick(l, d, da), black = name === "schwarz", glass = name === "glas";
  T = {
    name, glass, today: glass ? WHITE(0.3) : pick("#12151C", "#FFFFFF"),
    ground: auto ? pick(theme[1], theme[2]) : null, top: paint(theme[1]), bottom: paint(theme[2]), badge: glass ? WHITE() : colorful ? paint(theme[2]) : pick("#FFFFFF", "#12151C"),
    text: pick("#12151C", "#FFFFFF"), dim: on(0.68, "#667085", "#98A1B3"), faint: on(0.1, "#E3E7EF", "#FFFFFF", black ? 0.11 : 0.09),
    card: on(0.14, "#FFFFFF", "#FFFFFF", black ? 0.085 : 0.075),
    red: colorful ? paint("#FFC2C0") : pick("#D0203A", "#FF6B74"), redSoft: colorful ? (name === "abendrot" ? paint("#2A0010", 0.4) : paint("#FF5A68", 0.3)) : pick("#FFE3E5", "#FF5A68", 0.2),
    green: colorful ? paint("#B9F7D3") : pick("#0B7F48", "#4ADE91"), greenSoft: on(0.14, "#DAF5E6", "#4ADE91", 0.17),
    gold: colorful ? paint("#FFE08A") : pick("#8A5A00", "#FFD15C"), goldSoft: on(0.14, "#FFEFC7", "#FFD15C", 0.2),
    violet: colorful ? paint("#E3D4FF") : pick("#6A35DB", "#C0A0FF"), violetSoft: on(0.14, "#EBE1FF", "#C0A0FF", 0.2),
  };
}

const font = (native, weight) => s => HTML ? { s, weight } : Font[native](s);
const F = {
  heavy: font("heavyRoundedSystemFont", 800), bold: font("boldRoundedSystemFont", 700),
  semi: font("semiboldRoundedSystemFont", 600), med: font("mediumRoundedSystemFont", 500),
};

function gradient(a, b) {
  if (HTML) return { css: `linear-gradient(135deg,${a.css},${b.css})` };
  const g = new LinearGradient();
  g.colors = [a, b];
  g.locations = [0, 1];
  g.startPoint = new Point(0, 0);
  g.endPoint = new Point(1, 1);
  return g;
}
const colorsOf = p => PALETTE[subject(p).color] || PALETTE[0];
const fill = p => gradient(paint(colorsOf(p)[0], T.glass ? 0.34 : 1), paint(colorsOf(p)[1], T.glass ? 0.34 : 1));
const inkOf = p => colorsOf(p)[2] && !T.glass ? DARK : WHITE;
// Was die Widgets zeigen, stellt man in der App unter Widgets ein
const roomOf = p => S.look.room ? p.room : "";
const teacherOf = p => S.look.teacher ? teacher(p) : "";
function ground(w) {
  if (T.glass && HTML) w.backgroundGradient = { css: "linear-gradient(135deg,rgba(255,255,255,.22),rgba(255,255,255,.06)),linear-gradient(160deg,#6C8CF5,#B46BD8 60%,#F08A6A)" };
  else if (T.ground) w.backgroundColor = T.ground;
  else w.backgroundGradient = gradient(T.top, T.bottom);
  // Ohne iOS 27.2 bleibt der Verlauf oben als Ersatz sichtbar
  if (T.glass && glassReady()) w.backgroundStyle = "transparent";
}

// Gegenstück zu ListWidget und WidgetStack für die Vorschau
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
class Box {
  constructor(v) { this.v = v; this.kids = []; }
  addStack() { const b = new Box(false); this.kids.push(b); return b; }
  addSpacer(n) { this.kids.push({ html: () => `<s style="flex:${n === undefined || n === null ? "1 1 0" : `0 0 ${n}px`}"></s>` }); }
  addText(str) {
    const t = { html: () => `<b class="t" data-m="${t.minimumScaleFactor || 1}" style="font-size:${t.font.s}px;font-weight:${t.font.weight};color:${t.textColor.css}">${esc(str)}</b>` };
    this.kids.push(t);
    return t;
  }
  addDate(date) { return this.addText(timeLeft(date - Date.now())); }
  addIcon(name, size, color) { this.kids.push({ html: () => `<i class="sf" style="width:${size}px;height:${size}px;background:${color.css};-webkit-mask-image:var(--${iconVar(name)});mask-image:var(--${iconVar(name)})"></i>` }); }
  layoutVertically() { this.v = true; }
  centerAlignContent() { this.center = true; }
  setPadding(...p) { this.pad = p; }
  html(extra = "", cls = "") {
    const z = this.size, st = [`flex-direction:${this.v ? "column" : "row"}`, `align-items:${this.v ? "stretch" : this.center ? "center" : "flex-start"}`, extra];
    if (z && z.width) st.push(`width:${z.width}px;flex-shrink:0`);
    if (z && z.height) st.push(`height:${z.height}px;flex-shrink:0`);
    if (this.backgroundColor) st.push(`background:${this.backgroundColor.css}`);
    if (this.backgroundGradient) st.push(`background:${this.backgroundGradient.css}`);
    if (this.backgroundImage) st.push(`background:${this.backgroundImage.css} center/contain no-repeat`);
    if (this.cornerRadius) st.push(`border-radius:${this.cornerRadius}px`);
    if (this.borderWidth) st.push(`box-shadow:inset 0 0 0 ${this.borderWidth}px ${this.borderColor.css}`);
    if (this.pad) st.push(`padding:${this.pad.map(x => x + "px").join(" ")}`);
    return `<u class="${cls}${z && z.width ? " fix" : ""}" style="${st.filter(Boolean).join(";")}">${this.kids.map(k => k.html()).join("")}</u>`;
  }
}
const iconVar = name => "sf-" + name.replace(/\./g, "-");

function txt(parent, str, f, color, scale = 0.75) {
  const x = parent.addText(String(str));
  x.font = f;
  x.textColor = color;
  x.lineLimit = 1;
  x.minimumScaleFactor = scale;
  return x;
}
// Restzeit wie der Timer von iOS: 25:13 oder 1:25:13
function timeLeft(ms) {
  const s = Math.max(0, Math.round(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, two = x => String(x).padStart(2, "0");
  return h ? `${h}:${two(m)}:${two(s % 60)}` : `${m}:${two(s % 60)}`;
}
// Zählt im Widget sekundengenau herunter, ohne dass Gong neu laden muss. In der Vorschau steht der Stand von jetzt
function timer(parent, date, f, color, scale = 0.55) {
  const x = parent.addDate(date);
  if (x.applyTimerStyle) x.applyTimerStyle();
  if (x.centerAlignText) x.centerAlignText();
  x.font = f;
  x.textColor = color;
  x.lineLimit = 1;
  x.minimumScaleFactor = scale;
  return x;
}
function icon(parent, name, size, color) {
  if (HTML) return parent.addIcon(name, size, color);
  const s = SFSymbol.named(name) || SFSymbol.named("book.fill");
  s.applyFont(Font.semiboldSystemFont(size));
  const x = parent.addImage(s.image);
  x.imageSize = new Size(size, size);
  x.tintColor = color;
}
function stack(parent, { w = 0, h = 0, v = false, radius = 0, bg = null, grad = null, pad = null, center = true, image = null } = {}) {
  const s = parent.addStack();
  if (v) s.layoutVertically();
  if (center) s.centerAlignContent();
  if (w || h) s.size = HTML ? { width: w, height: h } : new Size(w, h);
  if (radius) s.cornerRadius = radius;
  if (bg) s.backgroundColor = bg;
  if (grad) s.backgroundGradient = grad;
  if (image) s.backgroundImage = image;
  if (pad) s.setPadding(...pad);
  return s;
}
function centered(parent, w, draw) {
  const s = stack(parent, { w });
  s.addSpacer();
  draw(s);
  s.addSpacer();
}
function border(s, width, color) { s.borderWidth = width; s.borderColor = color; }
function bar(parent, width, share, on, off, height = 6) {
  const s = stack(parent, { w: width, h: height, radius: height / 2, bg: off });
  stack(s, { w: Math.max(height, Math.round(width * Math.min(1, share))), h: height, radius: height / 2, bg: on }).addSpacer();
  s.addSpacer();
}
// Ring mit runden Enden. Scriptable kennt keine Bögen, deshalb aus vielen Punkten
function ring(size, width, share, from, to, track) {
  const r = (size - width) / 2, c = size / 2, n = 240, upto = share > 0 ? Math.round(n * Math.min(1, share)) : -1;
  if (HTML) {
    const L = 2 * Math.PI * r, circle = (color, dash) => `<circle cx='${c}' cy='${c}' r='${r}' fill='none' stroke='${color}' stroke-width='${width}' stroke-linecap='round' ${dash}/>`;
    const arc = share > 0 ? `<g transform='rotate(-90 ${c} ${c})'>${circle("url(#g)", `stroke-dasharray='${L * share} ${L}'`)}</g>` : "";
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${size} ${size}'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop stop-color='${from}'/><stop offset='1' stop-color='${to}'/></linearGradient></defs>${circle(track.css, "")}${arc}</svg>`;
    return { css: `url(&quot;data:image/svg+xml,${encodeURIComponent(svg)}&quot;)` };
  }
  const g = new DrawContext();
  g.size = new Size(size, size);
  g.opaque = false;
  g.respectScreenScale = true;
  g.setStrokeColor(track);
  g.setLineWidth(width);
  g.strokeEllipse(new Rect(width / 2, width / 2, size - width, size - width));
  const mix = (x, y, k) => Math.round(parseInt(x, 16) + (parseInt(y, 16) - parseInt(x, 16)) * k).toString(16).padStart(2, "0");
  for (let i = 0; i <= upto; i++) {
    const a = i / n * 2 * Math.PI - Math.PI / 2, k = i / n;
    g.setFillColor(new Color("#" + [1, 3, 5].map(j => mix(from.slice(j, j + 2), to.slice(j, j + 2), k)).join("")));
    g.fillEllipse(new Rect(c + r * Math.cos(a) - width / 2, c + r * Math.sin(a) - width / 2, width, width));
  }
  return g.getImage();
}
function tile(parent, p, size, soft = null) {
  const off = p.kind === "cancel", s = stack(parent, { w: size, h: size, radius: size * 0.3, ...(soft ? { bg: soft } : off ? { bg: T.redSoft } : { grad: fill(p) }) });
  s.addSpacer();
  icon(s, off ? "xmark" : subject(p).icon, Math.round(size * 0.52), off ? T.red : inkOf(p)());
  s.addSpacer();
}
function pill(parent, str, fg, bg, size = 11) {
  txt(stack(parent, { radius: size * 0.85, bg, pad: [3, 7, 3, 7] }), str, F.semi(size), fg, 0.8);
}
const tone = kind => kind === "cancel" ? [T.red, T.redSoft] : kind === "exam" ? [T.gold, T.goldSoft] : kind === "event" ? [T.violet, T.violetSoft] : [T.green, T.greenSoft];

// Widget-Maße je iPhone, eher knapp gerechnet
// Zeigt ein Widget ein bestimmtes Kind, steht der Name oben. Die Ansicht darunter bekommt entsprechend weniger Höhe
let NAME = "";
const NAME_H = 17;
function sizes(family) {
  const [w, h] = fullSize(family);
  return [w, h - (NAME ? NAME_H : 0)];
}
function fullSize(family) {
  const s = Device.screenSize(), w = Math.min(s.width, s.height);
  const [a, b, c] = w >= 428 ? [168, 360, 378] : w >= 414 ? [165, 352, 370] : w >= 390 ? [158, 338, 354] : w >= 375 ? [152, 324, 338] : [141, 292, 311];
  return family === "small" ? [a, a] : family === "medium" ? [b, a] : [b, c];
}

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

const APP_HTML = "<!doctype html>\n<html lang=\"de\"><head><meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover\">\n<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none';style-src 'unsafe-inline';script-src 'unsafe-inline' 'unsafe-eval';img-src data:\">\n<title>Gong</title>\n<style>/*ICONS*/</style>\n<style>\n:root{color-scheme:light dark;--bg:#F3F4F0;--card:#FFFFFF;--text:#14161B;--dim:#666C78;--line:#E2E4DE;--soft:#E9EBE5;--accent:#FFC93C;--on:#2B1D00;--red:#C81E3A;--redsoft:#FFE3E6;--green:#0B7F48;--greensoft:#DDF4E6;--gold:#805300;--goldsoft:#FFEFC4;--violet:#6A35DB;--violetsoft:#EBE1FF;--sheet:#FFFFFF;--rim:rgba(255,255,255,.7);--shade:rgba(20,24,35,.10);--spring:cubic-bezier(.2,.9,.25,1.15)}\n@media(prefers-color-scheme:dark){:root{--bg:#0E1014;--card:#1A1D24;--text:#FFFFFF;--dim:#9BA2B0;--line:#2A2E38;--soft:#242832;--red:#FF7A82;--redsoft:#41212A;--green:#4ADE91;--greensoft:#17382A;--gold:#FFD15C;--goldsoft:#41341A;--violet:#C3A6FF;--violetsoft:#33275A;--sheet:#1D2028;--rim:rgba(255,255,255,.14);--shade:rgba(0,0,0,.4)}}\n*{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent}\nhtml,body{height:100%;overflow:hidden}\nhtml{background:var(--bg)}\nbody{background:radial-gradient(130% 55% at 0% 0%,color-mix(in srgb,var(--accent) 22%,transparent),transparent 62%),radial-gradient(90% 45% at 100% 100%,color-mix(in srgb,var(--accent) 12%,transparent),transparent 70%),var(--bg);font:500 16px/1.35 ui-rounded,\"SF Pro Rounded\",-apple-system,system-ui,\"Nunito Variable\",sans-serif;color:var(--text);-webkit-user-select:none;user-select:none}\nbutton,input{font:inherit;color:inherit;border:0;background:none;outline-offset:3px}\nbutton{cursor:pointer}input{-webkit-user-select:text;user-select:text}\n:focus-visible{outline:3px solid var(--accent)}\n.sf{display:inline-block;flex-shrink:0;-webkit-mask:center/contain no-repeat;mask:center/contain no-repeat;background:currentColor;width:20px;height:20px}\n#app{height:100%;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top)}\nmain{flex:1;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;padding:22px 20px 32px}\n.home main{padding-bottom:calc(112px + env(safe-area-inset-bottom))}\nh1{font-size:34px;line-height:1.1;font-weight:800;letter-spacing:-.4px;text-wrap:balance}\nh2{font-size:19px;font-weight:700;margin:28px 0 10px}\np{color:var(--dim);text-wrap:pretty}h1+p{margin-top:8px}\n.in{animation:in .42s var(--spring) both}@keyframes in{from{opacity:0;transform:translateY(14px)}}\n/* Glas: durchscheinend mit Unschärfe, wie Liquid Glass in iOS */\n.glass{background:color-mix(in srgb,var(--card) 64%,transparent);-webkit-backdrop-filter:blur(24px) saturate(180%);backdrop-filter:blur(24px) saturate(180%);box-shadow:inset 0 0 0 1px var(--rim),0 10px 30px var(--shade)}\n.cta{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:54px;border-radius:27px;background:var(--accent);color:var(--on);font-weight:700;font-size:17px;transition:transform .18s var(--spring);box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 6px 18px color-mix(in srgb,var(--accent) 35%,transparent)}\n.cta:active,.tap:active{transform:scale(.97)}.cta[disabled]{opacity:.45}\n.ghost{background:none;color:var(--text);min-height:48px;box-shadow:none}\n.foot{padding:10px 20px calc(14px + env(safe-area-inset-bottom))}\n.card{background:var(--card);border-radius:22px;padding:16px}.card+.card{margin-top:10px}\n.row{display:flex;align-items:center;gap:12px}.grow{flex:1;min-width:0}.cut{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.small{font-size:13.5px;color:var(--dim)}.b{font-weight:700}\n.tile{width:42px;height:42px;border-radius:13px;display:grid;place-items:center;color:#fff;flex-shrink:0}.tile .sf{width:22px;height:22px}\n.tag{font-size:12.5px;font-weight:700;padding:4px 9px;border-radius:10px;white-space:nowrap}\n.k-cancel,.k-late,.k-open{background:var(--redsoft);color:var(--red)}.k-exam{background:var(--goldsoft);color:var(--gold)}.k-event{background:var(--violetsoft);color:var(--violet)}.k-room,.k-subst,.k-shift,.k-add,.k-ok{background:var(--greensoft);color:var(--green)}.k-soon{background:var(--soft);color:var(--text)}\n.err{background:var(--redsoft);color:var(--red);border-radius:16px;padding:12px 14px;font-weight:600;font-size:15px;margin-top:12px}\n.hint{display:flex;gap:10px;align-items:flex-start;background:var(--soft);border-radius:16px;padding:12px 14px;margin-top:10px;font-size:14px;color:var(--dim)}.hint .sf{width:18px;height:18px;margin-top:1px}\n/* Willkommen */\n.hero{position:relative;height:min(46vh,380px);margin:-22px -20px 24px;overflow:hidden;-webkit-mask:linear-gradient(#000 72%,transparent);mask:linear-gradient(#000 72%,transparent)}\n.hero div{position:absolute;inset:-30px -40px auto;display:grid;grid-template-columns:repeat(5,1fr);gap:9px;transform:rotate(-9deg) scale(1.08)}\n.hero i{display:block;border-radius:15px;animation:drop .7s var(--spring) both}@keyframes drop{from{opacity:0;transform:translateY(-70px) scale(.8)}}\n.logo{width:68px;height:68px;border-radius:21px;background:var(--accent);color:var(--on);display:grid;place-items:center;margin-bottom:16px;box-shadow:inset 0 1px 0 rgba(255,255,255,.5)}.logo .sf{width:36px;height:36px;transform-origin:50% 12%}\n.ringing .sf{animation:ring 1.1s ease-in-out infinite}@keyframes ring{0%,100%{transform:rotate(0)}20%{transform:rotate(16deg)}45%{transform:rotate(-13deg)}70%{transform:rotate(7deg)}}\n/* Assistent */\n.steps{display:flex;align-items:center;gap:6px;padding:14px 20px 0}.steps button{width:40px;height:40px;margin-left:-10px;display:grid;place-items:center}\n.steps span{flex:1;height:6px;border-radius:3px;background:var(--soft);overflow:hidden}.steps span:after{content:\"\";display:block;height:100%;width:0;background:var(--accent);border-radius:3px;transition:width .5s var(--spring)}.steps span.on:after{width:100%}\n.field{display:flex;align-items:center;gap:10px;background:var(--card);border-radius:18px;padding:0 16px;margin-top:10px;border:2px solid transparent}.field:focus-within{border-color:var(--accent)}\n.field input{flex:1;min-width:0;height:54px;outline:none;font-size:17px;font-weight:600}.field input::placeholder{color:var(--dim);font-weight:500}.field .sf{color:var(--dim)}\n.list{display:flex;flex-direction:column;gap:8px;margin-top:14px}.item{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:var(--card);border-radius:18px;padding:12px 14px;transition:transform .18s var(--spring)}\n.load{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30px}\n/* Schalter */\n.sw{width:54px;height:32px;border-radius:16px;background:var(--line);position:relative;flex-shrink:0;transition:background .25s}.sw:after{content:\"\";position:absolute;width:26px;height:26px;border-radius:13px;background:#fff;top:3px;left:3px;transition:transform .28s var(--spring);box-shadow:0 2px 6px rgba(0,0,0,.18)}.sw[aria-checked=true]{background:#2FBF71}.sw[aria-checked=true]:after{transform:translateX(22px)}\n.step{width:40px;height:40px;border-radius:13px;background:var(--soft);display:grid;place-items:center}.step .sf{width:16px;height:16px}\n.val{min-width:64px;text-align:center;font-weight:700;font-variant-numeric:tabular-nums}\n.group{background:var(--card);border-radius:22px;overflow:hidden}.group>.row{padding:14px 16px;min-height:62px}.group>.row+.row{border-top:1px solid var(--line)}\n/* Segmente und Auswahl */\n.seg{display:flex;background:var(--soft);border-radius:15px;padding:4px;margin:16px 0}.seg button{flex:1;min-height:38px;border-radius:11px;font-weight:700;font-size:15px;color:var(--dim)}.seg button[aria-pressed=true]{background:var(--card);color:var(--text);box-shadow:0 2px 8px var(--shade)}\n.seg.four{padding:3px}.seg.four button{flex:1 1 auto;font-size:12.5px;padding:0 2px}\n.seg.many{overflow-x:auto;scrollbar-width:none}.seg.many button{flex:0 0 auto;padding:0 13px;font-size:14px}\n.chips{display:flex;flex-wrap:wrap;gap:8px}.chips button{padding:9px 14px;border-radius:14px;background:var(--soft);font-weight:700;font-size:14.5px}.chips button[aria-pressed=true]{background:var(--text);color:var(--bg)}\n.dots{display:flex;flex-wrap:wrap;gap:10px}.dots button{width:38px;height:38px;border-radius:19px}.dots button[aria-pressed=true]{outline:3px solid var(--text);outline-offset:2px}\n/* Plan */\n.days{display:flex;gap:6px;overflow-x:auto;margin:18px -20px 18px;padding:2px 20px;scrollbar-width:none;scroll-snap-type:x proximity}.days::-webkit-scrollbar,.car::-webkit-scrollbar,.sws::-webkit-scrollbar{display:none}\n.day{flex:0 0 52px;height:66px;border-radius:17px;background:var(--card);display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;scroll-snap-align:center;transition:transform .18s var(--spring)}.day small{font-size:12px;font-weight:600;color:var(--dim)}.day strong{font-size:19px;font-weight:800;line-height:1.2}\n.day[aria-pressed=true]{background:var(--text);color:var(--bg)}.day[aria-pressed=true] small{color:inherit;opacity:.7}.day:after{content:\"\";width:6px;height:6px;border-radius:3px;position:absolute;bottom:6px}.day.c:after{background:var(--red)}.day.x:after{background:#E8A400}.day.m:after{background:#2FBF71}\n.day.gap{margin-left:14px}.day.k:before{content:\"\";width:7px;height:7px;border-radius:4px;position:absolute;top:7px;right:7px;background:var(--violet)}\n.clock{width:auto;min-width:0;flex:none;border:0;border-radius:10px;padding:8px;background:var(--bg);color:var(--text);font:inherit;font-size:16px}.tick{font-size:24px;color:var(--accent)}.item[aria-checked=true]{box-shadow:inset 0 0 0 2px var(--accent)}\n.les{display:flex;gap:12px;margin-bottom:8px}.les time{width:44px;flex-shrink:0;padding-top:13px;font-weight:700;font-size:14.5px;font-variant-numeric:tabular-nums;text-align:right}.les time small{display:block;font-weight:500;font-size:12.5px;color:var(--dim)}\n.les .card{flex:1;min-width:0;padding:12px 14px;border-radius:19px}.les.past{opacity:.5}.les.run .card{color:#fff;background:linear-gradient(135deg,var(--a),var(--b))}.les.run.dk .card{color:#2B1D00}.les.run .small,.les.run .tag{color:inherit;opacity:.92}.les.run .tag{background:rgba(255,255,255,.24)}.les.run .tile{background:rgba(255,255,255,.22)!important;color:inherit}\n.les.off .name{text-decoration:line-through;text-decoration-thickness:2px;color:var(--dim)}.les.off .card{background:none;border:2px dashed var(--line);padding:10px 12px}\n.pbar{height:6px;border-radius:3px;background:rgba(255,255,255,.28);margin-top:12px;overflow:hidden}.pbar i{display:block;height:100%;border-radius:3px;background:currentColor}.gaprow{margin:0 0 8px 56px;font-size:13px;color:var(--dim);font-weight:600}\n.empty{text-align:center;padding:54px 20px}.empty .sf{width:46px;height:46px;color:var(--green);margin-bottom:12px}\n.ban{display:flex;gap:10px;align-items:center;width:100%;text-align:left;background:var(--goldsoft);color:var(--gold);border-radius:17px;padding:12px 14px;font-weight:700;margin-bottom:14px}\n.ban.new{background:var(--greensoft);color:var(--green)}.ban.info{background:var(--violetsoft);color:var(--violet)}.notes{margin-top:14px;padding-left:20px;color:var(--dim)}.notes li{padding:3px 0}\n/* Hausaufgaben und Nachrichten */\n.hw{display:flex;gap:12px;align-items:flex-start;background:var(--card);border-radius:19px;padding:12px 14px}.hw+.hw{margin-top:8px}.hw .tile{width:36px;height:36px;border-radius:11px}.hw .tile .sf{width:18px;height:18px}\n.hw.done{opacity:.55}.hw.done .b{text-decoration:line-through}.check{width:30px;height:30px;border-radius:15px;display:grid;place-items:center;color:var(--dim);flex-shrink:0;margin-top:3px}.check[aria-checked=true]{color:#2FBF71}.check .sf{width:26px;height:26px}\n.msg{background:var(--card);border-radius:19px;padding:14px 16px}.msg+.msg{margin-top:8px}.msg p{margin-top:6px;white-space:pre-line;font-size:14.5px}.unread{width:9px;height:9px;border-radius:5px;background:var(--accent);flex-shrink:0}\n.gr{margin-top:12px;padding-top:12px;border-top:1px solid var(--line)}.gr strong{font-size:22px;font-weight:800;font-variant-numeric:tabular-nums}\n.stat{flex:1;background:var(--card);border-radius:19px;padding:14px}.stat strong{display:block;font-size:28px;font-weight:800}.stat small{color:var(--dim);font-size:13px;font-weight:600}\n/* Widget-Vorschau */\n.car{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -20px;padding:6px 20px 10px;scrollbar-width:none}.car figure{scroll-snap-align:center;flex-shrink:0}.car figcaption{text-align:center;font-weight:700;margin-top:10px;color:var(--dim)}.car figure[aria-current=true] figcaption{color:var(--text)}\n.shot{overflow:hidden;border-radius:26px;box-shadow:0 8px 22px rgba(10,14,25,.16)}\n.widget,.widget u{display:flex;min-width:0;text-decoration:none;box-sizing:border-box}.widget{transform-origin:0 0;overflow:hidden;border-radius:24px}.widget s{display:block;text-decoration:none;min-width:0;min-height:0}.widget .t{white-space:nowrap;flex-shrink:0;line-height:1.2;font-family:ui-rounded,\"SF Pro Rounded\",-apple-system,\"Nunito Variable\",sans-serif}.widget .fix{overflow:hidden}\n.sws{display:flex;gap:10px;overflow-x:auto;margin:0 -20px;padding:4px 20px;scrollbar-width:none}.swatch{flex:0 0 66px;text-align:center;font-size:12px;font-weight:600;color:var(--dim)}.swatch i{display:block;height:50px;border-radius:16px;margin-bottom:5px;border:3px solid var(--bg);outline:2px solid var(--line)}.swatch[aria-pressed=true]{color:var(--text)}.swatch[aria-pressed=true] i{outline:3px solid var(--accent)}\ncode{font:600 14px ui-monospace,Menlo,monospace;background:var(--soft);padding:3px 8px;border-radius:8px;-webkit-user-select:all;user-select:all}\nol{padding:0;list-style:none;counter-reset:n}ol li{counter-increment:n;display:flex;gap:12px;padding:9px 0}ol li:before{content:counter(n);flex:0 0 28px;height:28px;border-radius:10px;background:var(--accent);color:var(--on);display:grid;place-items:center;font-weight:800;font-size:14px}\n/* Mitteilung als Vorschau */\n.note{border-radius:22px;padding:12px 14px;display:flex;gap:11px;align-items:flex-start}.note .app{width:38px;height:38px;border-radius:10px;background:linear-gradient(160deg,#2D3A4A,#121820);display:grid;place-items:center;color:#fff;font:800 17px ui-monospace,monospace;flex-shrink:0}.note small{color:var(--dim);font-size:12.5px}\n/* Tabs und Blatt */\nnav{position:fixed;left:12px;right:12px;bottom:calc(10px + env(safe-area-inset-bottom));display:flex;padding:6px;border-radius:30px;z-index:5}nav button{flex:1;min-height:52px;border-radius:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:11px;font-weight:700;color:var(--dim);transition:background .25s}nav button .sf{width:22px;height:22px}nav button[aria-current=page]{color:var(--text);background:color-mix(in srgb,var(--text) 9%,transparent)}\n.back{display:flex;align-items:center;gap:4px;font-weight:700;color:var(--dim);margin:-6px 0 12px -6px;padding:6px}\n.veil{position:fixed;inset:0;background:rgba(5,8,14,.38);display:flex;align-items:flex-end;animation:fade .2s both;z-index:9}@keyframes fade{from{opacity:0}}\n.sheet{width:100%;max-height:88%;overflow-y:auto;background:color-mix(in srgb,var(--sheet) 82%,transparent);-webkit-backdrop-filter:blur(30px) saturate(180%);backdrop-filter:blur(30px) saturate(180%);box-shadow:inset 0 1px 0 var(--rim);border-radius:32px 32px 0 0;padding:22px 20px calc(22px + env(safe-area-inset-bottom));animation:up .4s var(--spring) both}@keyframes up{from{transform:translateY(60%)}}\n.sheet .field{background:var(--soft)}.cols{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:9px;margin-top:10px}.cols button{aspect-ratio:1;border-radius:14px;display:grid;place-items:center;background:var(--soft)}.cols button[aria-pressed=true]{outline:3px solid var(--text);outline-offset:2px}\n.toast{position:fixed;left:20px;right:20px;bottom:calc(96px + env(safe-area-inset-bottom));background:var(--text);color:var(--bg);border-radius:17px;padding:14px 16px;font-weight:700;text-align:center;animation:in .35s var(--spring) both;z-index:12}\n.danger{color:var(--red);font-weight:700}\n@supports not (backdrop-filter:blur(1px)){.glass,.sheet{background:var(--card)}}\n@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}\n@media(prefers-reduced-transparency:reduce){.glass,.sheet{background:var(--card);backdrop-filter:none;-webkit-backdrop-filter:none}}\n/* Eigener Plan */\n.pal{max-height:27vh;overflow-y:auto;margin:0 -20px 10px;padding:4px 20px;-webkit-overflow-scrolling:touch}.pal button{padding:10px 14px;min-height:42px}.pal .sf{width:13px;height:13px;vertical-align:-1px}\n.hour{display:flex;align-items:center}.hour+.hour{border-top:1px solid var(--line)}.hour button{flex:1;min-width:0;display:flex;align-items:center;gap:10px;text-align:left;min-height:44px;padding:4px 16px}.hour .n{width:18px;font-weight:800}.hour .tm{width:42px;font-variant-numeric:tabular-nums}\n.hour[aria-current]{background:color-mix(in srgb,var(--accent) 24%,var(--card))}.hour input{width:96px;height:36px;margin-right:12px;padding:0 10px;border-radius:10px;background:var(--bg);font-size:16px;font-weight:600}\n</style></head><body><div id=\"app\"></div>\n<script>\n// Brücke zum Script: call() schickt eine Aktion. data bleibt getrennt, denn viele Aktionen haben selbst eine id. Die Antwort kommt über Gong.reply\nconst queue=[],pending={};let waiter=null,ids=0;\nwindow.Gong={next(cb){queue.length?cb(queue.shift()):waiter=cb},reply(id,data){const f=pending[id];delete pending[id];f&&f(data)}};\nconst call=(t,data={})=>new Promise(r=>{const id=++ids;pending[id]=r;const m=JSON.stringify({id,t,data});if(waiter){const w=waiter;waiter=null;w(m)}else queue.push(m)});\nconst $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],app=$(\"#app\");\nconst esc=s=>String(s??\"\").replace(/[&<>\"']/g,c=>\"&#\"+c.charCodeAt(0)+\";\");\n// Texte stehen auf Deutsch im Code, A.t enthält die Übersetzung der gewählten Sprache\nconst t=(s,v)=>{let o=(A&&A.t&&A.t[s])||s;if(v)o=o.replace(/\\{(\\w+)\\}/g,(m,k)=>k in v?v[k]:m);return o};\nconst ico=n=>{const v=\"--sf-\"+n.replace(/\\./g,\"-\");return `<i class=\"sf\" aria-hidden=\"true\" style=\"-webkit-mask-image:var(${v});mask-image:var(${v})\"></i>`};\nconst grad=(a,b)=>`background:linear-gradient(135deg,${a},${b})`;\nconst isDark=()=>matchMedia(\"(prefers-color-scheme:dark)\").matches;\nlet A=null,tab=\"plan\",day=0,step=\"\",seg=\"homework\",pick={school:null,user:\"\",family:\"medium\",view:\"tag\",theme:\"auto\"},timer=0;\nconst on=(sel,fn,ev=\"click\")=>$$(sel).forEach(e=>e.addEventListener(ev,x=>fn(e,x)));\nconst toast=s=>{$(\".toast\")?.remove();const e=document.createElement(\"div\");e.className=\"toast\";e.setAttribute(\"role\",\"status\");e.textContent=s;document.body.append(e);setTimeout(()=>e.remove(),2600)};\n// Akzentfarbe der App, die Schrift darauf wird hell oder dunkel\nfunction paint(){const c=A.look.accent,n=parseInt(c.slice(1),16),l=.299*(n>>16)+.587*(n>>8&255)+.114*(n&255),r=document.documentElement.style;r.setProperty(\"--accent\",c);r.setProperty(\"--on\",l>150?\"#2B1D00\":\"#FFFFFF\");document.documentElement.lang=A.t?\"en\":\"de\"}\n// Beispieldaten zeigen immer alles\nconst SM=()=>!A.demo&&(A.portal!==\"WebUntis\"||A.guest);\nconst PORTAL={sm:\"Schulmanager\",sdui:\"Sdui\",lanis:\"Schulportal Hessen\",iserv:\"IServ\",edupage:\"EduPage\",schulapp:\"DieSchulApp\"};\nconst upVer=u=>esc(u.version)+(u.from===\"beta\"?\" Beta\":\"\");\nconst USERNAME=[\"lanis\",\"iserv\",\"edupage\",\"schulapp\"];\nconst clock=x=>`${String(x/100|0).padStart(2,\"0\")}:${String(x%100).padStart(2,\"0\")}`;\nconst addMin=(x,d)=>{const m=((x/100|0)*60+x%100+d+1440)%1440;return (m/60|0)*100+m%60};\n/* ---------- Assistent ---------- */\n// Dieselbe Schule bei einem anderen Portal, aus den Treffern der letzten Suche. Der Ort muss passen, wenn beide einen nennen\nfunction twins(s,list){\nconst words=x=>String(x||\"\").toLowerCase().replace(/ß/g,\"ss\").replace(/ä/g,\"ae\").replace(/ö/g,\"oe\").replace(/ü/g,\"ue\").split(/[^a-z0-9]+/).filter(w=>w.length>2&&!/strasse$|^(str|der|die|das|und|fuer|von|schule|grundschule|mittelschule|realschule|gesamtschule|gymnasium|oberschule|berufskolleg|berufsschule|germany|deutschland)$/.test(w));\nconst name=x=>words(x.name),town=x=>words(x.address).filter(w=>!/^\\d+$/.test(w)),a=name(s);\nreturn (list||[]).filter(x=>{const b=name(x),[k,g]=a.length<=b.length?[a,[...b,...town(x)]]:[b,[...a,...town(s)]],p=town(s),q=town(x);\nreturn (x.type||\"\")!==(s.type||\"\")&&k.length&&k.every(w=>g.includes(w))&&(!p.length||!q.length||q.some(w=>p.includes(w)||a.includes(w))||p.some(w=>b.includes(w)))}).slice(0,2)}\nconst STEPS=[\"school\",\"login\",\"subjects\",\"push\",\"siri\",\"widget\",\"done\"];\nconst bar=()=>`<div class=\"steps\"><button id=\"back\" aria-label=\"${t(\"Zurück\")}\">${ico(\"chevron.left\")}</button>${STEPS.map(s=>`<span class=\"${STEPS.indexOf(s)<=STEPS.indexOf(/^own/.test(step)?\"login\":step)?\"on\":\"\"}\"></span>`).join(\"\")}</div>`;\nfunction go(s){step=s;paint();({welcome,school,login,subjects:wizSubjects,push:wizPush,siri:wizSiri,widget:wizWidget,done,ownIntro,ownTimes,ownWeek})[s]();const m=$(\"main\");if(m)m.scrollTop=0}\nfunction wizard(body,foot,back){app.className=\"\";app.innerHTML=bar()+`<main class=\"in\">${body}</main><div class=\"foot\">${foot}</div>`;on(\"#back\",()=>back===\"welcome\"&&pick.acc?cancelAccount():go(back))}\n// Eine weitere Anmeldung abbrechen: zurück zum Plan, den Gong vorher gezeigt hat\nasync function cancelAccount(){pick.acc=\"\";A=await call(\"state\");tab=\"more\";home()}\nfunction welcome(){\nconst c=A.palette,order=[5,6,2,0,4,0,9,5,3,6,2,4,8,10,1,6,3,0,5,12,1,7,4,2,9];\napp.className=\"\";\napp.innerHTML=`<main><div class=\"hero\" aria-hidden=\"true\"><div>${order.map((n,i)=>`<i style=\"height:${[92,60,92,74,60][(i*3+(i/5|0))%5]}px;${grad(...c[n])};animation-delay:${i*32}ms\"></i>`).join(\"\")}</div></div>\n<div class=\"in\" style=\"animation-delay:.35s\"><div class=\"logo\">${ico(\"bell.fill\")}</div><h1>Gong${A.beta?\" Beta\":\"\"}</h1><p style=\"font-size:18px\">${t(\"Dein Stundenplan aus WebUntis, Schulmanager, IServ und anderen Schulportalen auf dem Home-Bildschirm. Mit Ausfällen, Klausuren und Countdown bis Schluss.\")}</p></div></main>\n<div class=\"foot\"><button class=\"cta\" id=\"start\">${t(\"Einrichten\")}</button><button class=\"cta ghost\" id=\"demo\">${t(\"Erst mal mit Beispieldaten ansehen\")}</button></div>`;\non(\"#start\",()=>go(\"school\"));\non(\"#demo\",async()=>{loading(t(\"Einen Moment\"));A=await call(\"demo\");A=await call(\"finish\");tab=\"plan\";day=0;home()});\n}\nfunction loading(text,sub=\"\"){app.className=\"\";app.innerHTML=`<div class=\"load\"><div class=\"logo ringing\">${ico(\"bell.fill\")}</div><h1 style=\"font-size:26px\">${text}</h1><p>${sub}</p></div>`}\nfunction school(){\nwizard(`<h1>${pick.acc===\"neu\"?t(\"Auf welche Schule geht {n}?\",{n:esc(pick.name)}):t(\"Auf welche Schule gehst du?\")}</h1><p>${t(\"Such nach Name oder Ort.\")}</p>\n<label class=\"field\">${ico(\"magnifyingglass\")}<input id=\"q\" type=\"search\" placeholder=\"${t(\"z. B. Goethe-Gymnasium\")}\" autocomplete=\"off\" autocorrect=\"off\" aria-label=\"${t(\"Schule suchen\")}\"></label>\n<div id=\"res\" class=\"list\" aria-live=\"polite\"></div><button class=\"cta ghost\" id=\"url\" style=\"margin-top:8px\">${ico(\"link\")} ${t(\"IServ, EduPage oder Adresse eingeben\")}</button><button class=\"cta ghost\" id=\"self\">${ico(\"pencil.and.list.clipboard\")} ${t(\"Kein Online-Plan? Selbst eintragen\")}</button>`,\"\",\"welcome\");\n$(\".foot\").remove();\non(\"#self\",()=>ownOpen(((A.accounts.find(x=>x.id===(pick.acc||\"\"))||(pick.acc?{}:A)).school||{}).eigen));\nconst show=list=>{$(\"#res\").innerHTML=list.map((s,i)=>`<button class=\"item tap in\" data-i=\"${i}\" style=\"animation-delay:${i*25}ms\"><span class=\"tile\" style=\"${grad(...A.palette[6])}\">${ico(\"building.2.fill\")}</span><span class=\"grow\"><span class=\"b\" style=\"display:block\">${esc(s.name)}</span><span class=\"small\">${[PORTAL[s.type]||\"WebUntis\",esc(s.address)].filter(Boolean).join(\" · \")}</span></span>${ico(\"chevron.right\")}</button>`).join(\"\");on(\"#res .item\",e=>{pick.school=list[e.dataset.i];pick.found=list;go(\"login\")})};\nconst note=s=>$(\"#res\").innerHTML=`<p style=\"padding:8px 4px\">${s}</p>`;\n// Immer nur eine Suche auf einmal, danach gleich die neueste Eingabe. Sonst warten alle Zwischenstände hintereinander\nlet want=\"\",busy=false;\nconst hint=s=>$(\"#res\").insertAdjacentHTML(\"afterbegin\",`<p style=\"padding:0 4px 10px\">${s}</p>`);\nconst find=async()=>{if(busy)return;busy=true;let q,r;do{q=want;r=await call(\"search\",{q})}while(want&&want!==q&&step===\"school\");busy=false;if(!want||step!==\"school\"||!$(\"#q\"))return;\nconst slow=(r.missing||[]).length?t(\"Gerade keine Antwort von {p}. Fehlt deine Schule, such gleich noch mal.\",{p:r.missing.join(\", \")}):\"\";\nif(r.error)return note(esc(r.error)+\" \"+t(\"Du kannst auch die Adresse eingeben.\"));\nif(r.many)return note(t(\"Zu viele Treffer. Gib noch den Ort dazu ein.\"));\nif(!r.list.length)return note(slow||t(\"Nichts gefunden. Versuch es nur mit dem Ort oder gib die Adresse ein.\"));\nshow(r.list);if(r.more)hint(t(\"Bei WebUntis gibt es zu viele Treffer. Fehlt deine Schule, gib noch den Ort dazu ein.\"));if(slow)hint(slow);if(r.word)hint(t(\"Nichts Genaues gefunden. Das gibt es zu „{w}“:\",{w:esc(r.word)}))};\non(\"#q\",e=>{clearTimeout(timer);const q=e.value.trim();want=\"\";if(q.length<3)return note(q?t(\"Noch etwas genauer, mindestens 3 Buchstaben.\"):\"\");\ntimer=setTimeout(()=>{want=q;note(t(\"Suche …\"));find()},450)},\"input\");\non(\"#url\",()=>sheet(`<h1 style=\"font-size:26px\">${t(\"Adresse eingeben\")}</h1><p>${t(\"Öffne WebUntis, IServ oder EduPage im Browser und kopier die Adresse hierher. Bei IServ geht auch deine IServ-Mailadresse, bei EduPage und DieSchulApp einfach der Name des Portals.\")}</p><label class=\"field\">${ico(\"link\")}<input id=\"u\" placeholder=\"schule.de\" autocapitalize=\"off\" autocorrect=\"off\" inputmode=\"url\" aria-label=\"${t(\"Adresse\")}\"></label><div id=\"ue\"></div><button class=\"cta\" id=\"ok\" style=\"margin-top:16px\">${t(\"Weiter\")}</button>`,()=>{\non(\"#ok\",async e=>{if(e.disabled)return;e.disabled=true;$(\"#ue\").innerHTML=`<p>${t(\"Suche …\")}</p>`;const r=await call(\"url\",{q:$(\"#u\").value});if(!$(\"#ue\"))return;e.disabled=false;if(r.error)return $(\"#ue\").innerHTML=`<div class=\"err\">${esc(r.error)}</div>`;pick.school=r;pick.found=[];closeSheet();go(\"login\")})}));\n}\nfunction login(error,wrong){\nif(pick.school.type===\"eigen\")return go(\"ownWeek\");\nif(pick.school.web)pick.school={...pick.school,web:undefined,sso:undefined};\nif(pick.school.auth===\"guest\")pick.school={...pick.school,auth:\"\",klasse:undefined};\nif(pick.school.nopass)pick.school={...pick.school,nopass:undefined,klasse:undefined};\nconst s=pick.school,sm=!!PORTAL[s.type],key=s.auth===\"key\",also=wrong===true?twins(s,pick.found):[];\nwizard(`<h1>${t(\"Melde dich an\")}</h1>${key?`<p>${t(\"Mit dem Schlüssel für die Untis-App. Das klappt auch, wenn du dich sonst über Microsoft, IServ oder mit Zwei-Faktor anmeldest.\")}</p><div class=\"card\" style=\"margin-top:14px\"><ol><li><span>${t(\"Öffne WebUntis im Browser und melde dich wie gewohnt an.\")}</span></li><li><span>${t(\"Tippe auf deinen Namen, dann auf „Freigaben“ und bei „Zugriff über Untis Mobile“ auf „Anzeigen“.\")}</span></li><li><span>${t(\"Übertrag Benutzername und Schlüssel hierher.\")}</span></li></ol></div>`:`<p>${t(\"Mit den gleichen Daten wie bei {p}.\",{p:PORTAL[s.type]||\"WebUntis\"})}</p>`}\n<div class=\"item\" style=\"margin-top:16px\"><span class=\"tile\" style=\"${grad(...A.palette[6])}\">${ico(\"building.2.fill\")}</span><span class=\"grow\"><span class=\"b\">${esc(s.name)}</span><br><span class=\"small\">${esc(s.server)}</span></span></div>\n<form id=\"f\"><label class=\"field\">${ico(\"person.crop.circle.fill\")}<input id=\"user\" placeholder=\"${sm&&!USERNAME.includes(s.type)?t(\"E-Mail oder Benutzername\"):t(\"Benutzername\")}\" autocapitalize=\"off\" autocorrect=\"off\" autocomplete=\"username\" value=\"${esc(pick.user)}\" aria-label=\"${sm&&!USERNAME.includes(s.type)?t(\"E-Mail oder Benutzername\"):t(\"Benutzername\")}\"></label>\n<label class=\"field\">${ico(\"lock.fill\")}<input id=\"pass\" type=\"${key?\"text\":\"password\"}\" placeholder=\"${key?t(\"Schlüssel\"):t(\"Passwort\")}\" autocapitalize=\"off\" autocorrect=\"off\" autocomplete=\"${key?\"off\":\"current-password\"}\" aria-label=\"${key?t(\"Schlüssel\"):t(\"Passwort\")}\">${key?\"\":`<button type=\"button\" id=\"eye\" aria-label=\"${t(\"Passwort anzeigen\")}\">${ico(\"eye.fill\")}</button>`}</label><button hidden></button></form>\n${typeof error===\"string\"?`<div class=\"err\" role=\"alert\">${esc(error)}</div>`:\"\"}\n${wrong===\"leer\"?`<div class=\"card\" style=\"margin-top:12px\"><p>${t(\"Das Passwort ist leer. Meldet ihr euch an deiner Schule alle mit demselben Benutzernamen und ohne Passwort an?\")}</p><button class=\"cta ghost\" id=\"bare\" style=\"margin-top:10px\">${t(\"Ohne Passwort anmelden\")}</button></div>`:\"\"}\n${also.map((x,i)=>`<div class=\"card\" style=\"margin-top:12px\"><p>${t(\"Deine Schule gibt es auch bei {p}. Meldest du dich sonst dort an?\",{p:PORTAL[x.type]||\"WebUntis\"})}</p><p class=\"small\" style=\"margin-top:4px\">${[x.name,x.address].filter(Boolean).map(esc).join(\" · \")}</p><button class=\"cta ghost\" data-also=\"${i}\" style=\"margin-top:10px\">${t(\"Mit {p} anmelden\",{p:PORTAL[x.type]||\"WebUntis\"})}</button></div>`).join(\"\")}\n${s.type===\"iserv\"?\"\":s.type===\"edupage\"?`<p class=\"small\" style=\"margin-top:16px\">${t(\"Anmelden mit Google, Microsoft oder zweitem Faktor geht bei EduPage noch nicht.\")}</p>`:sm?`<p class=\"small\" id=\"web\" style=\"margin-top:16px\">${t(\"Anmelden über Microsoft oder IServ geht bei {p} noch nicht.\",{p:PORTAL[s.type]})}</p>`:`<button class=\"cta ghost\" id=\"how\" style=\"margin-top:12px\">${key?t(\"Mit Passwort anmelden\"):t(\"Microsoft, IServ oder Zwei-Faktor?\")}</button>${key?\"\":`<button class=\"cta ghost\" id=\"guest\">${t(\"Ohne Konto\")}</button>`}`}\n<p class=\"small\" style=\"margin-top:16px\">${key?t(\"Der Schlüssel ist so geheim wie ein Passwort. Er bleibt im Schlüsselbund dieses iPhones, Gong schickt nur Einmalcodes daraus an {s}.\",{s:esc(s.server)}):t(\"Dein Passwort bleibt im Schlüsselbund dieses iPhones. Gong schickt es nur an {s}.\",{s:esc(s.server)})}</p>`,`<button class=\"cta\" id=\"ok\">${t(\"Anmelden\")}</button>`,\"school\");\non(\"[data-also]\",e=>{pick.user=$(\"#user\").value.trim();pick.school=also[e.dataset.also];login()});\nif(s.type===\"sm\")call(\"providers\",{school:s}).then(r=>{const w=$(\"#web\");if(!w||pick.school!==s||!r.list)return;\nif(r.beta)w.textContent=t(\"Anmelden über IServ oder ein Schul-Login geht bei Schulmanager bisher nur in der Beta: gong-widget.github.io/beta\");if(!r.list.length)return;\nconst html=r.list.map((x,i)=>`<button class=\"cta ghost\" data-web=\"${i}\" style=\"margin-top:12px\">${t(\"Mit {p} anmelden\",{p:esc(x.name)})}</button>`).join(\"\");if(r.beta)w.insertAdjacentHTML(\"beforebegin\",html);else w.outerHTML=html;\non(\"[data-web]\",e=>{pick.user=\"\";pick.school={...s,web:r.list[e.dataset.web].web,sso:r.list[e.dataset.web].sso};signIn(\"\",\"\")})});\non(\"#eye\",e=>{const p=$(\"#pass\"),h=p.type===\"password\";p.type=h?\"text\":\"password\";e.innerHTML=ico(h?\"eye.slash.fill\":\"eye.fill\")});\non(\"#guest\",()=>{pick.school={...s,auth:\"guest\"};signIn(\"#anonymous#\",\"\")});\non(\"#how\",()=>{pick.user=$(\"#user\").value.trim();pick.school={...s,auth:key?\"\":\"key\"};login()});\nconst run=()=>{const user=$(\"#user\").value.trim(),pass=key?$(\"#pass\").value.trim():$(\"#pass\").value;if(user&&!pass&&A.beta&&!sm&&!key){pick.user=user;return login(undefined,\"leer\")}if(!pass||!user&&!/^untis:/i.test(pass))return login(key?t(\"Gib Benutzername und Schlüssel ein.\"):t(\"Gib Benutzername und Passwort ein.\"));pick.user=user;signIn(user,pass)};\non(\"#bare\",()=>{const user=$(\"#user\").value.trim(),pass=$(\"#pass\").value;if(!user||pass)return run();pick.user=user;signIn(user,\"\")});\non(\"#ok\",run);on(\"#f\",(e,x)=>{x.preventDefault();run()},\"submit\");\n}\nasync function signIn(user,pass,code=\"\"){\nloading(t(\"Hole deinen Stundenplan\"),t(\"Das dauert beim ersten Mal ein paar Sekunden.\"));\nconst r=await call(\"login\",{school:pick.school,user,pass,code,account:pick.acc||\"\",name:pick.name,nick:pick.nick});\nif(r.choose)return chooseAccount(r,x=>{pick.school={...pick.school,[r.choose]:x};signIn(user,pass,code)});\nif(r.code)return askCode(r.error,c=>signIn(user,pass,c));\nif(r.error){delete pick.school.klasse;return login(r.error,r.wrong)}\nsignedIn(r,t(\"Angemeldet\"));\n}\nfunction signedIn(r,text){A=r;if(pick.acc===\"neu\"){tab=\"plan\";day=0;pick.kid=null}pick.acc=\"\";if(A.ready){home();toast(text)}else go(\"subjects\")}\nfunction chooseAccount(r,next){\nif(r.choose===\"zeiten\")return askTimes(r.list,next);if(r.choose===\"weg\")return askCourses(r.list,next);if(r.choose===\"wechsel\")return askSwaps(r.list,next);\nwizard(`<h1>${r.choose===\"child\"?t(\"Wessen Stundenplan?\"):r.choose===\"klasse\"?t(\"Welche Klasse?\"):r.choose===\"plan\"?t(\"Welcher Plan?\"):t(\"Welche Schule?\")}</h1><p>${r.choose===\"plan\"?t(\"Stimmt dein persönlicher Plan nicht ganz, nimm den der Klasse. Danach wählst du deine Kurse.\"):r.choose===\"child\"?pick.acc?t(\"Zu diesem Login gehören mehrere Kinder. Wähl {n} aus.\",{n:esc(pick.name)}):r.list.some(x=>x.id===\"selbst\")?pick.school.type===\"sm\"?(A.beta?t(\"Dein Konto gehört zu einer Lehrkraft und zu mindestens einem Kind. Du kannst später im Plan wechseln.\"):t(\"Dein Konto gehört zu einer Lehrkraft und zu mindestens einem Kind.\")):t(\"Sdui nennt zu deinem Konto mehrere Personen. Bist du selbst Schülerin oder Schüler, nimm deinen eigenen Plan.\"):(A.beta?t(\"Zu deinem Konto gehören mehrere Kinder. Nimm erst mal eins, zwischen den anderen wechselst du später im Plan.\"):t(\"Zu deinem Konto gehören mehrere Kinder.\")):r.choose===\"klasse\"?pick.school.auth===\"guest\"?t(\"Gong zeigt den Plan der ganzen Klasse, auch mit Kursen, die du nicht hast.\"):t(\"Dein Konto hat keinen eigenen Stundenplan. Gong zeigt dann den Plan deiner Klasse.\"):t(\"Mit dieser E-Mail gibt es mehrere Konten.\")}</p><div class=\"list\" style=\"margin-top:16px\">${r.list.map((x,i)=>`<button class=\"item tap\" data-i=\"${i}\"><span class=\"tile\" style=\"${grad(...A.palette[6])}\">${ico(r.choose===\"child\"?\"person.crop.circle.fill\":\"building.2.fill\")}</span><span class=\"grow b\">${esc(x.name)}</span>${ico(\"chevron.right\")}</button>`).join(\"\")}</div>`,\"\",\"login\");\n$(\".foot\").remove();on(\"[data-i]\",e=>next(r.list[e.dataset.i].id));\n}\n// Das Schulportal nennt keine Uhrzeiten. Ändert man eine, rücken die Stunden danach mit\n// own: Beim eigenen Plan ist auch die Zahl der Stunden frei\nfunction askTimes(list,next,own){\nconst old=own||(pick.zeiten||[]).length===list.length?pick.zeiten:[],T=[];let m=480;\nlist.forEach((x,i)=>{T.push(old[i]?old[i].map(c=>(c/100|0)*60+c%100):[m,m+45]);m=T[i][1]+(i%2?15:0)});\nconst hm=x=>`${String(x/60|0).padStart(2,\"0\")}:${String(x%60).padStart(2,\"0\")}`,num=x=>(x/60|0)*100+x%60;\nwizard(`<h1>${t(\"Wann sind die Stunden?\")}</h1><p>${own?t(\"Fang oben an: Änderst du eine Zeit, rücken die danach mit. Stunden ohne Unterricht dürfen drinbleiben.\"):pick.school.type===\"iserv\"?t(\"In diesem IServ-Plan stehen keine Uhrzeiten. Fang oben an: Änderst du eine Zeit, rücken die danach mit.\"):t(\"Im Schulportal stehen keine Uhrzeiten. Fang oben an: Änderst du eine Zeit, rücken die danach mit.\")}</p><div class=\"card\" style=\"margin-top:16px\">${list.map((x,i)=>`<div class=\"row\" style=\"padding:5px 0\"><span class=\"grow b\">${esc(x.name)}.</span>${[0,1].map(k=>`<input type=\"time\" class=\"clock\" data-t=\"${i*2+k}\" value=\"${hm(T[i][k])}\" aria-label=\"${t(\"{n}. Stunde\",{n:esc(x.name)})} ${k?t(\"Ende\"):t(\"Beginn\")}\">`).join(\"<span>–</span>\")}</div>`).join(\"\")}</div>${own?`<div class=\"row\" style=\"margin-top:10px\"><button class=\"cta ghost\" id=\"less\" ${list.length<2?\"disabled\":\"\"}>${ico(\"minus\")} ${t(\"Stunde weg\")}</button><button class=\"cta ghost\" id=\"plus\" ${list.length>=A.own.hours?\"disabled\":\"\"}>${ico(\"plus\")} ${t(\"Stunde dazu\")}</button></div>`:\"\"}<div id=\"te\"></div>`,`<button class=\"cta\" id=\"ok\">${t(\"Weiter\")}</button>`,own?own.back:\"login\");\nconst resize=n=>{pick.zeiten=T.map(x=>x.map(num));const y=$(\"main\").scrollTop;own.resize(n);$(\"main\").classList.remove(\"in\");$(\"main\").scrollTop=y};on(\"#less\",()=>resize(list.length-1));on(\"#plus\",()=>resize(list.length+1));\non(\"[data-t]\",e=>{if(!/^\\d\\d:\\d\\d/.test(e.value))return;const n=+e.dataset.t,v=+e.value.slice(0,2)*60+ +e.value.slice(3,5),d=v-T[n>>1][n%2];\nfor(let j=n;j<T.length*2;j++)T[j>>1][j%2]=Math.min(1439,Math.max(0,T[j>>1][j%2]+d));$$(\"[data-t]\").forEach(x=>{if(x!==e)x.value=hm(T[x.dataset.t>>1][x.dataset.t%2])})},\"change\");\non(\"#ok\",()=>{if(T.some((x,i)=>x[1]<=x[0]||i&&x[0]<T[i-1][1]))return $(\"#te\").innerHTML=`<div class=\"err\" role=\"alert\">${t(\"Eine Stunde endet zu spät oder fängt zu früh an. Schau die Zeiten noch mal durch.\")}</div>`,$(\"#te\").scrollIntoView({block:\"center\",behavior:\"smooth\"});pick.zeiten=T.map(x=>x.map(num));next(pick.zeiten)});\n}\n// Kurse zur gleichen Zeit: Nur die eigenen bleiben im Plan\nfunction askCourses(list,next){\nconst mine=new Set();\nwizard(`<h1>${t(\"Welche Kurse hast du?\")}</h1><p>${t(\"Diese Kurse finden gleichzeitig mit anderen statt. Tippe alle an, in die du gehst. Die anderen blendet Gong aus.\")}${pick.school.type===\"iserv\"?\" \"+t(\"Wechseln sich zwei Fächer jede Woche ab, tippe beide an.\"):\"\"}</p><div class=\"list\" style=\"margin-top:16px\">${list.map((x,i)=>`<button class=\"item tap\" role=\"checkbox\" aria-checked=\"false\" data-i=\"${i}\"><span class=\"grow\"><span class=\"b\" style=\"display:block\">${esc(x.name)}</span><span class=\"small\">${esc(x.sub)}</span></span><span class=\"tick\">${ico(\"circle\")}</span></button>`).join(\"\")}</div>`,`<button class=\"cta\" id=\"ok\">${t(\"Alle zeigen\")}</button>`,\"login\");\non(\"[data-i]\",e=>{const i=+e.dataset.i;mine.has(i)?mine.delete(i):mine.add(i);e.setAttribute(\"aria-checked\",mine.has(i));$(\".tick\",e).innerHTML=ico(mine.has(i)?\"checkmark.circle.fill\":\"circle\");$(\"#ok\").textContent=mine.size?`${t(\"Weiter\")} (${mine.size})`:t(\"Alle zeigen\")});\non(\"#ok\",()=>next(mine.size?list.filter((x,i)=>!mine.has(i)).map(x=>x.id):[]));\n}\n// Zwei gewählte Fächer zur selben Zeit: immer beide oder jede Woche im Wechsel?\nfunction askSwaps(list,next,got=[]){\nconst x=list[0];if(!x)return next(got);\nconst monday=d=>{const y=new Date(d/1e4|0,(d/100|0)%100-1,d%100,12);y.setDate(y.getDate()-(y.getDay()+6)%7);return y.getFullYear()*1e4+(y.getMonth()+1)*100+y.getDate()};\nwizard(`<h1>${t(\"Was hast du wann?\")}</h1><p>${t(\"{a} und {b} stehen gleichzeitig in deinem Plan. Wechseln sie sich jede Woche ab, tippe an, was am {d} dran ist.\",{a:esc(x.subs[0]),b:esc(x.subs[1]),d:esc(x.when)})}</p><div class=\"list\" style=\"margin-top:16px\">${x.subs.map((n,i)=>`<button class=\"item tap\" data-i=\"${i}\"><span class=\"grow\"><span class=\"b\" style=\"display:block\">${esc(n)}</span><span class=\"small\">${esc(x.when)}, ${t(\"{a} bis {b}\",{a:clock(x.s),b:clock(x.e)})}</span></span>${ico(\"chevron.right\")}</button>`).join(\"\")}<button class=\"item tap\" data-i=\"2\"><span class=\"grow b\">${t(\"Kein Wechsel, immer beide zeigen\")}</span>${ico(\"chevron.right\")}</button></div><p class=\"small\" style=\"margin-top:14px\">${t(\"Du kannst das später ändern: Tippe im Plan auf die Stunde.\")}</p>`,\"\",\"login\");\n$(\".foot\").remove();on(\"[data-i]\",e=>{const i=+e.dataset.i;askSwaps(list.slice(1),next,i<2?[...got,{wd:x.wd,s:x.s,e:x.e,a:monday(x.d),subs:[x.subs[i],x.subs[1-i]]}]:got)});\n}\nfunction askCode(error,next){\nwizard(`<h1>${t(\"Code eingeben\")}</h1><p>${t(\"Dein Konto ist mit Zwei-Faktor geschützt. Der Code kommt per E-Mail oder aus deiner Authenticator-App.\")}</p><form id=\"f\"><label class=\"field\">${ico(\"lock.fill\")}<input id=\"code\" inputmode=\"numeric\" autocomplete=\"one-time-code\" placeholder=\"${t(\"Code\")}\" aria-label=\"${t(\"Code\")}\"></label><button hidden></button></form>${error?`<div class=\"err\" role=\"alert\">${esc(error)}</div>`:\"\"}`,`<button class=\"cta\" id=\"ok\">${t(\"Weiter\")}</button>`,\"login\");\nconst run=()=>{const c=$(\"#code\").value.replace(/\\s/g,\"\");if(c)next(c)};on(\"#ok\",run);on(\"#f\",(e,x)=>{x.preventDefault();run()},\"submit\");\n}\n/* ---------- Eigener Plan ---------- */\n// O ist der Plan, der gerade eingetippt wird: p wie S.school.eigen, w und wd die offene Woche und der Tag, cur die gewählte Stunde\nlet O=null,saver=0;\nconst ownOnly=()=>A.own.on&&!A.accounts.length;\nconst dateText=(d,y)=>new Date(d/1e4|0,(d/100|0)%100-1,d%100,12).toLocaleDateString(A.t?\"en\":\"de\",{day:\"numeric\",month:\"short\",...(y?{year:\"numeric\"}:{})});\nconst dateISO=d=>`${d/1e4|0}-${String((d/100|0)%100).padStart(2,\"0\")}-${String(d%100).padStart(2,\"0\")}`;\nfunction ownOpen(eigen){\nconst acc=pick.acc||\"\",old=eigen||(A.own.draft&&A.own.draft.acc===acc?A.own.draft.eigen:null),times=[];let m=480;\nfor(let i=0;i<8;i++){times.push([m,m+45].map(x=>(x/60|0)*100+x%60));m+=45+(i%2?15:0)}\nO={p:old?JSON.parse(JSON.stringify(old)):{times,ab:false,a:A.own.weeks[0].d,days:[0,1].map(()=>[0,1,2,3,4,5].map(()=>times.map(()=>0))),free:[],off:[]},edit:!!eigen&&A.ready,dirty:false,w:0,wd:0,cur:-1,extra:[]};\ngo(O.edit?\"ownWeek\":\"ownIntro\");\n}\n// Ein Entwurf überlebt es, wenn iOS Scriptable beim Eintippen beendet\nfunction ownTouch(){O.dirty=true;clearTimeout(saver);if(!O.edit)saver=setTimeout(()=>call(\"ownDraft\",{acc:pick.acc||\"\",eigen:O.p}),500)}\n// Welche der nächsten Wochen A ist, folgt aus dem gemerkten Montag\nconst ownSide=d=>{const wk=x=>Math.round(new Date(x/1e4|0,(x/100|0)%100-1,x%100,12)/6048e5);return O.p.ab?Math.abs(wk(d)-wk(O.p.a))%2:0};\nfunction ownIntro(){\nconst p=O.p,redraw=()=>{ownTouch();const y=$(\"main\").scrollTop;ownIntro();$(\"main\").classList.remove(\"in\");$(\"main\").scrollTop=y};\nwizard(`<h1>${t(\"Trag deinen Plan selbst ein\")}</h1><p>${t(\"Für alle, deren Schule keinen Online-Stundenplan hat. Du tippst deine Fächer einmal an, danach laufen Widgets, Countdown und Siri von allein.\")}</p>\n<div class=\"ban\" style=\"margin:16px 0 0;align-items:flex-start\">${ico(\"bell.fill\")}<span class=\"grow\">${t(\"Gong kann dir hier keine Ausfälle, Vertretungen oder Raumwechsel melden, denn davon erfährt es nichts. Fällt etwas aus, markierst du es selbst.\")}</span></div>\n<h2>${t(\"Ist jede Woche gleich?\")}</h2><div class=\"seg\" style=\"margin-top:0\" role=\"group\" aria-label=\"${t(\"Ist jede Woche gleich?\")}\">${[[0,t(\"Jede gleich\")],[1,t(\"A- und B-Woche\")]].map(([k,n])=>`<button data-ab=\"${k}\" aria-pressed=\"${!!k===p.ab}\">${n}</button>`).join(\"\")}</div>\n${p.ab?`<p class=\"small\">${t(\"Stimmt das so? Sonst tausch A und B. Das geht auch später noch.\")}</p><div class=\"group\" style=\"margin-top:10px\">${A.own.weeks.map(x=>`<div class=\"row\" style=\"min-height:0;padding:11px 16px\"><span class=\"grow\">${t(\"Woche ab {d}\",{d:esc(x.label)})}</span><span class=\"tag ${ownSide(x.d)?\"k-event\":\"k-ok\"}\">${ownSide(x.d)?\"B\":\"A\"}</span></div>`).join(\"\")}</div><button class=\"cta ghost\" id=\"swap\">${t(\"A und B tauschen\")}</button>`:\"\"}\n<p class=\"small\" style=\"margin-top:14px\">${t(\"Dein Plan bleibt auf diesem iPhone.\")}</p>`,`<button class=\"cta\" id=\"ok\">${t(\"Weiter\")}</button>`,O.edit?\"ownWeek\":\"school\");\non(\"[data-ab]\",e=>{p.ab=e.dataset.ab===\"1\";if(!p.ab)O.w=0;redraw()});\non(\"#swap\",()=>{p.a=A.own.weeks[ownSide(A.own.weeks[0].d)?0:1].d;redraw()});\non(\"#ok\",()=>go(O.edit?\"ownWeek\":\"ownTimes\"));\n}\nfunction ownTimes(){\nconst list=n=>Array.from({length:n},(_,i)=>({name:String(i+1)}));\nconst ask=n=>askTimes(list(n),z=>{O.p.times=z;O.p.days=O.p.days.map(w=>w.map(d=>z.map((_,i)=>d[i]||0)));ownTouch();go(\"ownWeek\")},{resize:ask,back:O.edit?\"ownWeek\":\"ownIntro\"});\npick.zeiten=O.p.times;ask(O.p.times.length);\n}\nconst ownSubject=code=>A.own.subjects.find(s=>s.code===code)||A.subjects.filter(s=>s.code===code).map(s=>{const c=A.palette[s.color]||A.palette[0];return {...s,c1:c[0],c2:c[1],dark:c[2]}})[0]||{code,name:code,c1:\"var(--soft)\",c2:\"var(--soft)\",icon:\"book.fill\",plain:true};\nconst ownDayFull=()=>O.p.days[O.w][O.wd];\n// Den Raum übernehmen, bevor sich irgendetwas anderes ändert. Stunden im selben Fach ohne Raum bekommen ihn auch\nfunction ownRoom(){\nconst r=$(\"#room\"),c=ownDayFull()[O.cur];if(!r||!c)return;const v=r.value.trim();if(v===c[1])return;c[1]=v;\nif(v)for(const d of O.p.days.flat())for(const x of d)if(x&&x[0]===c[0]&&!x[1])x[1]=v;\nownTouch();\n}\nfunction ownWeek(){\nconst p=O.p,day=ownDayFull(),used=[...new Set(p.days.flat(2).filter(c=>c).map(c=>c[0]))],own=[...new Set([...O.extra,...used.filter(c=>!A.own.subjects.some(s=>s.code===c))])];\nif(!day.some(Boolean)&&O.cur<0)O.cur=0;\n// Die eigenen Fächer zuerst. Die Reihenfolge ändert sich nur beim Tageswechsel, sonst tippt man daneben\nconst codes=[...own,...A.own.subjects.map(s=>s.code).filter(c=>used.includes(c)),...A.own.subjects.map(s=>s.code).filter(c=>!used.includes(c))];\nconst last=O.wd>=4,toB=last&&p.ab&&!O.w;\nwizard(`<h1 style=\"font-size:28px\">${esc(A.own.days[O.wd])}${p.ab?` <span class=\"tag ${O.w?\"k-event\":\"k-ok\"}\" style=\"vertical-align:middle\">${O.w?t(\"B-Woche\"):t(\"A-Woche\")}</span>`:\"\"}</h1>${O.wd||O.w?\"\":`<p class=\"small\" style=\"margin-top:4px\">${t(\"Tippe unten deine Fächer der Reihe nach an. Den Raum trägst du ein, wenn du eine Stunde antippst.\")}</p>`}\n${p.ab?`<div class=\"seg\" style=\"margin:12px 0 0\" role=\"group\" aria-label=\"${t(\"Woche\")}\">${[t(\"A-Woche\"),t(\"B-Woche\")].map((n,i)=>`<button data-w=\"${i}\" aria-pressed=\"${i===O.w}\">${n}</button>`).join(\"\")}</div>`:\"\"}\n<div class=\"seg\" style=\"margin:10px 0\" role=\"group\" aria-label=\"${t(\"Tag\")}\">${A.own.short.map((n,i)=>`<button data-wd=\"${i}\" aria-pressed=\"${i===O.wd}\" aria-label=\"${esc(A.own.days[i])}\">${esc(n)}</button>`).join(\"\")}</div>\n<div id=\"hrs\"></div>\n${O.edit?`<div class=\"chips\" style=\"margin-top:16px\"><button id=\"tm\">${t(\"Uhrzeiten\")}</button><button id=\"ab\">${t(\"A- und B-Woche\")}</button><button id=\"portal\">${t(\"Bei einem Portal anmelden\")}</button></div>`:\"\"}`,\n`<div class=\"chips pal\" role=\"group\" aria-label=\"${t(\"Fächer\")}\"><button data-f=\"\">${t(\"Frei\")}</button><button id=\"new\">${ico(\"plus\")} ${t(\"Anderes Fach\")}</button>${codes.map(c=>{const s=ownSubject(c);return `<button data-f=\"${esc(c)}\" style=\"${s.plain?\"\":grad(s.c1,s.c2)+`;color:${s.dark?\"#2B1D00\":\"#fff\"}`}\">${esc(s.name)}</button>`}).join(\"\")}</div>\n<button class=\"cta\" id=\"ok\">${O.edit?t(\"Speichern\"):toB?t(\"Weiter zur B-Woche\"):last?t(\"Fertig\"):t(\"Weiter: {d}\",{d:esc(A.own.days[O.wd+1])})}</button>`,O.edit?\"home\":\"ownTimes\");\n$(\"main\").style.padding=\"8px 20px 16px\";\nconst jump=(w,wd)=>{ownRoom();O.w=w;O.wd=wd;O.cur=-1;ownWeek()};\non(\"[data-w]\",e=>jump(+e.dataset.w,O.wd));on(\"[data-wd]\",e=>jump(O.w,+e.dataset.wd));\non(\"[data-f]\",e=>ownSet(e.dataset.f));\non(\"#new\",()=>{ownRoom();sheet(`<h1 style=\"font-size:26px\">${t(\"Anderes Fach\")}</h1><form id=\"f\"><label class=\"field\"><input id=\"n\" maxlength=\"24\" placeholder=\"${t(\"Name\")}\" autocorrect=\"off\" aria-label=\"${t(\"Name\")}\"></label><button hidden></button></form><button class=\"cta\" id=\"add\" style=\"margin-top:16px\">${t(\"Eintragen\")}</button>`,()=>{\nconst add=()=>{const v=$(\"#n\").value.replace(/[|\\n]/g,\" \").trim();if(!v)return;const l=v.toLowerCase(),hit=A.own.subjects.find(s=>[s.code,s.name].some(x=>x.toLowerCase()===l)),code=hit?hit.code:own.find(c=>c.toLowerCase()===l)||v;\ncloseSheet();if(!hit&&!O.extra.includes(code))O.extra.unshift(code);const set=ownSet(code);if(!hit){const c=O.cur;ownWeek();O.cur=set?c:-1;ownHours()}};\non(\"#add\",add);on(\"#f\",(e,x)=>{x.preventDefault();add()},\"submit\");$(\"#n\").focus()})});\non(\"#tm\",()=>{ownRoom();go(\"ownTimes\")});on(\"#ab\",()=>{ownRoom();go(\"ownIntro\")});\non(\"#portal\",()=>{ownRoom();if(O.dirty)return ownLeave(()=>go(\"school\"));go(\"school\")});\non(\"#ok\",()=>{ownRoom();if(O.edit||last&&!toB)return ownSave();toB?jump(1,0):jump(O.w,O.wd+1)});\nif(O.edit){const b=$(\"#back\"),c=b.cloneNode(true);b.replaceWith(c);c.onclick=()=>{ownRoom();O.dirty?ownLeave(ownHome):ownHome()}}\nownHours();\n}\nconst ownHome=()=>{pick.acc=\"\";home()};\nfunction ownLeave(next){sheet(`<h1 style=\"font-size:26px\">${t(\"Änderungen verwerfen?\")}</h1><p>${t(\"Du hast deinen Plan geändert, aber noch nicht gespeichert.\")}</p><button class=\"cta\" id=\"keep\" style=\"margin-top:18px\">${t(\"Speichern\")}</button><button class=\"cta ghost danger\" id=\"drop\">${t(\"Verwerfen\")}</button>`,()=>{on(\"#keep\",()=>{closeSheet();ownSave()});on(\"#drop\",()=>{closeSheet();next()})})}\nfunction ownHours(){\nconst p=O.p,day=ownDayFull(),box=$(\"#hrs\"),copy=O.w===1&&!p.days[1].flat().some(Boolean)&&p.days[0].flat().some(Boolean);\nbox.innerHTML=`${copy?`<button class=\"ban new tap\" id=\"copy\">${ico(\"calendar\")}<span class=\"grow\">${t(\"Erst mal alles aus der A-Woche übernehmen\")}</span></button>`:\"\"}<div class=\"group\">${p.times.map(([a,b],i)=>{const c=day[i],s=c?ownSubject(c[0]):null,sel=i===O.cur;\nreturn `<div class=\"hour\" ${sel?'aria-current=\"true\"':\"\"}><button data-h=\"${i}\"><span class=\"n\">${i+1}</span><span class=\"small tm\">${clock(a)}</span><span class=\"grow cut ${c?\"b\":\"small\"}\">${c?esc(s.name):sel?t(\"Fach antippen\"):t(\"frei\")}</span>${c&&!sel&&c[1]?`<span class=\"small\">${esc(c[1])}</span>`:\"\"}</button>${c&&sel?`<input id=\"room\" value=\"${esc(c[1])}\" maxlength=\"12\" placeholder=\"${t(\"Raum\")}\" autocorrect=\"off\" autocomplete=\"off\" enterkeyhint=\"done\" aria-label=\"${t(\"Raum\")}\">`:\"\"}</div>`}).join(\"\")}</div>`;\non(\"[data-h]\",e=>{ownRoom();const h=+e.dataset.h;O.cur=O.cur===h&&day[h]?-1:h;ownHours()});\non(\"#room\",(e,x)=>{if(x.key===\"Enter\"){ownRoom();O.cur=-1;ownHours()}},\"keydown\");\non(\"#room\",ownRoom,\"change\");\non(\"#copy\",()=>{p.days[1]=JSON.parse(JSON.stringify(p.days[0]));O.cur=-1;ownTouch();ownHours()});\n}\n// Trägt das Fach ein und springt weiter, solange die nächste Stunde noch leer ist. So ist ein ganzer Tag mit wenigen Tipps fertig\nfunction ownSet(code){\nownRoom();const day=ownDayFull(),n=O.cur;\nif(n<0){toast(t(\"Tippe zuerst auf eine Stunde.\"));return false}\nconst same=O.p.days.flat(2).find(c=>c&&c[0]===code&&c[1]);\nday[n]=code?day[n]&&day[n][0]===code?day[n]:[code,same?same[1]:\"\"]:0;\nO.cur=n+1<day.length&&!day[n+1]?n+1:-1;ownTouch();ownHours();\n$(\"#hrs [aria-current]\")?.scrollIntoView({block:\"nearest\",behavior:\"smooth\"});return true;\n}\nasync function ownSave(){\nconst p=O.p;if(!(p.ab?p.days:[p.days[0]]).flat(2).some(Boolean))return toast(t(\"Trag mindestens eine Stunde ein.\"));\nclearTimeout(saver);loading(t(\"Speichere deinen Plan\"));\npick.school={type:\"eigen\",name:t(\"Eigener Plan\"),eigen:p};\nconst r=await call(\"login\",{school:pick.school,user:\"-\",pass:\"-\",account:pick.acc||\"\",name:pick.name,nick:pick.nick});\nif(r.error){go(\"ownWeek\");return toast(r.error)}\nO.dirty=false;tab=\"plan\";signedIn(r,t(\"Gespeichert\"));\n}\n// Eine Stunde im Plan antippen: Ausfall markieren oder zurücknehmen. Bei Doppelstunden auch nur einen Teil\nfunction ownLesson(d,p){\nconst num=s=>+s.replace(\":\",\"\"),s=num(p.s),e=num(p.e),off=p.kind===\"cancel\",parts=A.school.eigen.times.filter(([a,b])=>a>=s&&b<=e);\nconst btn=(a,b,txt,cls)=>`<button class=\"cta ${cls}\" data-off=\"${a}|${b}\" style=\"margin-top:10px\">${txt}</button>`;\nsheet(`<h1 style=\"font-size:26px\">${esc(p.name)}</h1><p>${esc(d.title)}, ${t(\"{a} bis {b}\",{a:p.s,b:p.e})}</p><div style=\"height:8px\"></div>${btn(s,e,off?t(\"Findet doch statt\"):t(\"Fällt aus\"),\"\")}${parts.length>1?parts.map(([a,b])=>btn(a,b,off?t(\"Nur {a} bis {b} findet statt\",{a:clock(a),b:clock(b)}):t(\"Nur {a} bis {b} fällt aus\",{a:clock(a),b:clock(b)}),\"ghost\")).join(\"\"):\"\"}<p class=\"small\" style=\"margin-top:10px\">${t(\"Gilt nur für diesen einen Tag.\")}</p>`,()=>\non(\"[data-off]\",async x=>{const [a,b]=x.dataset.off.split(\"|\");$$(\"[data-off]\").forEach(q=>q.disabled=true);A=await call(\"ownDay\",{d:d.d,s:+a,e:+b,off:!off});closeSheet();const y=$(\"main\").scrollTop;plan();$(\"main\").scrollTop=y}));\n}\nfunction ownFree(d){\nconst list=A.school.eigen.free.filter(f=>f.b>=A.today),field=(id,label)=>`<div class=\"row\" style=\"padding:6px 0\"><span class=\"grow b\">${label}</span><input type=\"date\" class=\"clock\" id=\"${id}\" value=\"${dateISO(d)}\" aria-label=\"${label}\"></div>`;\nconst save=async free=>{A=await call(\"ownFree\",{free});closeSheet();plan()};\nsheet(`<h1 style=\"font-size:26px\">${t(\"Ferien oder freier Tag\")}</h1><p>${t(\"In dieser Zeit zeigt Gong keinen Unterricht.\")}</p><label class=\"field\"><input id=\"n\" maxlength=\"24\" placeholder=\"${t(\"Name, zum Beispiel Ferien\")}\" aria-label=\"${t(\"Name\")}\"></label><div style=\"margin-top:10px\">${field(\"fa\",t(\"Erster Tag\"))}${field(\"fb\",t(\"Letzter Tag\"))}</div><div id=\"fe\"></div><button class=\"cta\" id=\"ok\" style=\"margin-top:12px\">${t(\"Eintragen\")}</button>\n${list.length?`<h2>${t(\"Eingetragen\")}</h2>${list.map((f,i)=>`<div class=\"row\" style=\"padding:6px 0\"><span class=\"grow\"><span class=\"b\">${esc(f.name||(f.a===f.b?t(\"Freier Tag\"):t(\"Ferien\")))}</span><br><span class=\"small\">${dateText(f.a)}${f.a===f.b?\"\":\" – \"+dateText(f.b,true)}</span></span><button class=\"step\" data-del=\"${i}\" aria-label=\"${t(\"Entfernen\")}\">${ico(\"trash.fill\")}</button></div>`).join(\"\")}`:\"\"}`,()=>{\non(\"#fa\",e=>{if(e.value>$(\"#fb\").value)$(\"#fb\").value=e.value},\"change\");\non(\"#ok\",()=>{const [a,b]=[\"#fa\",\"#fb\"].map(x=>+$(x).value.replace(/-/g,\"\"));if(!a||!b||b<a)return $(\"#fe\").innerHTML=`<div class=\"err\" role=\"alert\">${t(\"Der letzte Tag liegt vor dem ersten.\")}</div>`;save([...A.school.eigen.free,{a,b,name:$(\"#n\").value.trim()}])});\non(\"[data-del]\",e=>save(A.school.eigen.free.filter(f=>f!==list[e.dataset.del])))});\n}\nconst subjectRow=s=>{const c=A.palette[s.color]||A.palette[0];return `<button class=\"item tap\" data-code=\"${esc(s.code)}\"><span class=\"tile\" style=\"${grad(c[0],c[1])};${c[2]?\"color:#2B1D00\":\"\"}\">${ico(s.icon)}</span><span class=\"grow\"><span class=\"b cut\" style=\"display:block\">${esc(s.name)}</span><span class=\"small\">${esc(s.code)}</span></span>${ico(\"chevron.right\")}</button>`};\nconst bindSubjects=after=>on(\"[data-code]\",e=>editSubject(A.subjects.find(s=>s.code===e.dataset.code),after));\nfunction wizSubjects(){\nwizard(`<h1>${A.subjects.length?t(\"Deine Fächer\"):t(\"Noch keine Fächer\")}</h1><p>${A.subjects.length?t(\"Gong hat Namen, Farben und Symbole vorgeschlagen. Tippe auf ein Fach, um es zu ändern.\"):t(\"In deinem Plan steht gerade nichts. Sobald Stunden eingetragen sind, tauchen sie hier auf.\")}</p><div class=\"list\">${A.subjects.map(subjectRow).join(\"\")}</div>`,`<button class=\"cta\" id=\"ok\">${t(\"Passt so\")}</button>`,\"login\");\nbindSubjects(()=>{const y=$(\"main\").scrollTop;wizSubjects();$(\"main\").scrollTop=y});on(\"#ok\",()=>go(\"push\"));\n}\nfunction editSubject(s,after){\nconst d={...s};\nconst draw=()=>{const c=A.palette[d.color];sheet(`<div class=\"row\"><span class=\"tile\" style=\"width:60px;height:60px;border-radius:19px;${grad(c[0],c[1])};${c[2]?\"color:#2B1D00\":\"\"}\">${ico(d.icon)}</span><div class=\"grow\"><h1 class=\"cut\" style=\"font-size:26px\">${esc(d.name)||t(\"Fach\")}</h1><p class=\"cut\">${esc(s.code)}${s.long!==s.code?\", \"+esc(s.long):\"\"}</p></div></div>\n<label class=\"field\"><input id=\"n\" value=\"${esc(d.name)}\" maxlength=\"24\" placeholder=\"${t(\"Name\")}\" aria-label=\"${t(\"Name\")}\"></label><label class=\"field\"><input id=\"k\" value=\"${esc(d.short)}\" maxlength=\"9\" placeholder=\"${t(\"Kurz, für kleine Widgets\")}\" aria-label=\"${t(\"Kurzname\")}\"></label>\n<div class=\"cols\">${A.palette.map((p,i)=>`<button data-c=\"${i}\" aria-label=\"${t(\"Farbe {n}\",{n:i+1})}\" aria-pressed=\"${i===d.color}\" style=\"${grad(p[0],p[1])}\"></button>`).join(\"\")}</div>\n<div class=\"cols\" style=\"margin-top:18px\">${A.icons.map(n=>`<button data-i=\"${n}\" aria-label=\"${t(\"Symbol {n}\",{n})}\" aria-pressed=\"${n===d.icon}\">${ico(n)}</button>`).join(\"\")}</div>\n<button class=\"cta\" id=\"save\" style=\"margin-top:20px\">${t(\"Speichern\")}</button>${s.own?`<button class=\"cta ghost\" id=\"reset\">${t(\"Vorschlag wiederherstellen\")}</button>`:\"\"}`,()=>{\nconst keep=()=>{d.name=$(\"#n\").value;d.short=$(\"#k\").value};\non(\"[data-c]\",e=>{keep();d.color=+e.dataset.c;const y=$(\".sheet\").scrollTop;draw();$(\".sheet\").scrollTop=y});on(\"[data-i]\",e=>{keep();d.icon=e.dataset.i;const y=$(\".sheet\").scrollTop;draw();$(\".sheet\").scrollTop=y});\nconst save=async name=>{A=await call(\"saveSubject\",{code:s.code,name,short:d.short.trim(),color:d.color,icon:d.icon});closeSheet();after()};\non(\"#save\",()=>{keep();save(d.name.trim()||s.name)});on(\"#reset\",()=>save(\"\"))},!!$(\".sheet\"))};\ndraw();\n}\n/* ---------- Mitteilungen ---------- */\nconst toggle=(id,title,sub,val,attr=\"data-k\")=>`<div class=\"row\"><div class=\"grow\"><div class=\"b\">${title}</div>${sub?`<div class=\"small\">${sub}</div>`:\"\"}</div><button class=\"sw\" role=\"switch\" aria-checked=\"${!!val}\" aria-label=\"${esc(title)}\" ${attr}=\"${id}\"></button></div>`;\nconst stepper=(key,title,value)=>`<div class=\"row\"><div class=\"grow b\">${title}</div><button class=\"step\" data-s=\"${key}\" data-d=\"-1\" aria-label=\"${t(\"Früher\")}\">${ico(\"minus\")}</button><div class=\"val\">${value}</div><button class=\"step\" data-s=\"${key}\" data-d=\"1\" aria-label=\"${t(\"Später\")}\">${ico(\"plus\")}</button></div>`;\nconst EXAMS=[0,1,2,3,7];\nconst examLabel=n=>n?(n===1?t(\"1 Tag vorher\"):t(\"{n} Tage vorher\",{n})):t(\"Aus\");\nfunction pushHTML(full){\nconst p=A.push,own=ownOnly();\nreturn `<div class=\"group\">${own?\"\":toggle(\"changes\",t(\"Ausfälle und Änderungen\"),t(\"Sobald Gong etwas Neues entdeckt\"),p.changes)}\n${toggle(\"evening\",t(\"Erinnerung am Vorabend\"),own?t(\"Nur wenn du für den nächsten Schultag einen Ausfall markiert hast\"):t(\"Nur wenn am nächsten Schultag etwas anders ist oder Hausaufgaben anstehen\"),p.evening)}${p.evening?stepper(\"hour\",t(\"Uhrzeit\"),`${p.hour}:00`):\"\"}\n${toggle(\"morning\",t(\"Übersicht am Morgen\"),t(\"Jeden Schultag: wann es losgeht, was ausfällt, was ansteht\"),p.morning)}${p.morning?stepper(\"morningAt\",t(\"Uhrzeit\"),clock(p.morningAt)):\"\"}\n${own?\"\":stepper(\"exams\",t(\"Klausur-Erinnerung\"),examLabel(p.exams))}</div>\n${full?`${own?\"\":`<h2>${t(\"Aus {p}\",{p:SM()&&!A.guest?A.portal:\"Untis\"})}</h2><div class=\"group\">${toggle(\"homework\",t(\"Neue Hausaufgaben\"),\"\",p.homework)}${SM()?\"\":toggle(\"news\",t(\"Nachrichten der Schule\"),t(\"Die Nachrichten des Tages aus WebUntis\"),p.news)+toggle(\"inbox\",t(\"Posteingang\"),t(\"Neue Nachrichten an dich\"),p.inbox)}${A.info.grades?toggle(\"grades\",t(\"Neue Noten\"),t(\"Nur das Fach, die Note steht nicht dabei\"),p.grades):\"\"}</div>`}\n<h2>${t(\"Ruhezeit\")}</h2><div class=\"group\">${toggle(\"quiet\",t(\"Nachts nicht stören\"),t(\"Mitteilungen kommen dann erst am Ende der Ruhezeit\"),p.quiet)}${p.quiet?stepper(\"quietFrom\",t(\"Von\"),clock(p.quietFrom))+stepper(\"quietTo\",t(\"Bis\"),clock(p.quietTo)):\"\"}</div>\n<h2>${t(\"Ton\")}</h2><div class=\"chips\" role=\"group\" aria-label=\"${t(\"Ton\")}\">${Object.entries(A.names.sounds).map(([k,n])=>`<button data-snd=\"${k}\" aria-pressed=\"${k===p.sound}\">${esc(n)}</button>`).join(\"\")}</div>\n<h2>${t(\"Aussehen\")}</h2><div class=\"group\">${toggle(\"rich\",t(\"Gong-Ansicht beim Gedrückthalten\"),t(\"Zeigt Logo und Tagesplan direkt in der Mitteilung\"),p.rich)}</div>\n<h2>Gong</h2><div class=\"group\">${toggle(\"updates\",t(\"Neue Version von Gong\"),t(\"Eine Mitteilung pro Update, mit allem, was neu ist\"),p.updates)}</div>`:\"\"}`;\n}\nfunction bindPush(after){\nconst save=async x=>{A=await call(\"savePush\",{...A.push,...x});after()};\non(\"[data-k]\",e=>save({[e.dataset.k]:e.getAttribute(\"aria-checked\")!==\"true\"}));\non(\"[data-snd]\",e=>save({sound:e.dataset.snd}));\non(\"[data-s]\",e=>{const k=e.dataset.s,d=+e.dataset.d,p=A.push;\nif(k===\"hour\")return save({hour:Math.min(22,Math.max(15,p.hour+d))});\nif(k===\"exams\")return save({exams:EXAMS[Math.min(EXAMS.length-1,Math.max(0,EXAMS.indexOf(p.exams)+d))]});\nsave({[k]:addMin(p[k],d*(k===\"morningAt\"?15:30))})});\n}\nconst notePreview=()=>`<div class=\"note glass\"><span class=\"app\">{ }</span><div class=\"grow\"><div class=\"row\"><span class=\"b grow\" style=\"font-size:15px\">${t(\"Morgen: 1 Änderung\")}</span><small>${t(\"jetzt\")}</small></div><div style=\"font-size:15px\">${t(\"08:00 Mathe entfällt\")}</div></div></div>`;\nfunction wizPush(){\nwizard(`${ownOnly()?`<h1>${t(\"Soll Gong dich erinnern?\")}</h1><p style=\"margin-bottom:18px\">${t(\"Zum Beispiel morgens, wann es losgeht und was du zuerst hast.\")}</p>`:`<h1>${t(\"Weißt du Bescheid, bevor du losfährst?\")}</h1><p>${t(\"Gong meldet sich nur, wenn sich wirklich etwas ändert.\")}</p><div style=\"margin:18px 0\">${notePreview()}</div>`}${pushHTML(false)}\n<p class=\"small\" style=\"margin-top:12px\">${t(\"Mehr Arten, Ruhezeit und Töne findest du später im Tab Mitteilungen.\")}</p>`,`<button class=\"cta\" id=\"ok\">${A.push.changes||A.push.evening||A.push.morning?t(\"Mitteilungen erlauben\"):t(\"Weiter ohne Mitteilungen\")}</button>`,\"subjects\");\nbindPush(wizPush);on(\"#ok\",async()=>{if(A.push.changes||A.push.evening||A.push.morning){const r=await call(\"testPush\");if(r.error)toast(r.error)}go(\"siri\")});\n}\nfunction notifications(){\n$(\"main\").innerHTML=`<h1>${t(\"Mitteilungen\")}</h1><p>${ownOnly()?t(\"Gong erinnert dich an deinen Schultag. Ausfälle kann es bei einem eigenen Plan nicht melden.\"):t(\"Gong meldet sich, wenn sich in deinem Plan etwas ändert, und erinnert dich an das, was ansteht.\")}</p>\n${ownOnly()?\"\":`<div style=\"margin:18px 0 6px\">${notePreview()}</div>`}\n<div class=\"hint\">${ico(\"hand.tap.fill\")}<span>${t(\"Links steht immer das Symbol von Scriptable, das legt iOS fest. Halte eine Mitteilung gedrückt, dann zeigt Gong sie mit Logo und Plan. Tippen öffnet den passenden Tag.\")}</span></div>\n<h2>${t(\"Stundenplan\")}</h2>${pushHTML(true)}\n<button class=\"cta\" id=\"test\" style=\"margin-top:22px\">${ico(\"bell.fill\")} ${t(\"Test-Mitteilung schicken\")}</button>`;\nconst again=()=>{const y=$(\"main\").scrollTop;notifications();$(\"main\").scrollTop=y};bindPush(again);\non(\"#test\",async()=>{const r=await call(\"testPush\");toast(r.error||t(\"Mitteilung ist unterwegs\"))});\n}\n/* ---------- Siri ---------- */\nfunction siriHTML(){\nconst step=(n,txt)=>`<li><span>${txt}</span></li>`,ready=A.ask||A.questions.some(q=>q.link),bubble=ico(\"text.bubble.fill\").replace('class=\"sf\"','class=\"sf\" style=\"width:14px;height:14px;vertical-align:-2px\"');\nconst btn=(q)=>q.link?`<button class=\"cta\" data-sc=\"${q.code}\" style=\"margin-top:12px;min-height:44px;font-size:15px\">${ico(\"plus\")} ${t(\"Kurzbefehl laden\")}</button>`:ready?\"\":`<button class=\"cta\" data-siri=\"${q.code}\" style=\"margin-top:12px;min-height:44px;font-size:15px\">${ico(\"mic.fill\")} ${t(\"Zu Siri hinzufügen\")}</button>`;\nreturn `${A.ask?`<div class=\"card\" style=\"margin-top:16px;background:linear-gradient(135deg,var(--accent),color-mix(in srgb,var(--accent) 60%,#FF7A59));color:var(--on)\"><div class=\"row\"><span class=\"tile\" style=\"background:rgba(255,255,255,.3);color:inherit\">${ico(\"mic.fill\")}</span><div class=\"grow\"><div class=\"b\" style=\"font-size:19px\">„${t(\"Frag Gong\")}“</div><div style=\"font-size:14px;opacity:.85\">${t(\"Ein Kurzbefehl für alle Fragen\")}</div></div></div><p style=\"color:inherit;opacity:.9;margin-top:10px;font-size:14.5px\">${t(\"Sag „Hey Siri, Frag Gong“ und dann deine Frage, zum Beispiel „Wann ist heute Schule aus?“\")}</p><button class=\"cta\" data-sc=\"frag\" style=\"margin-top:12px;background:var(--on);color:var(--accent)\">${ico(\"plus\")} ${t(\"Kurzbefehl laden\")}</button></div>`:\"\"}\n${ready?`<div class=\"hint\">${ico(\"hand.tap.fill\")}<span>${t(\"Tippe auf „Kurzbefehl laden“ und dann in der Kurzbefehle-App auf „Kurzbefehl hinzufügen“. Mehr ist nicht zu tun.\")}</span></div>`:`<div class=\"card\" style=\"margin-top:16px\"><div class=\"b\" style=\"margin-bottom:4px\">${t(\"Direkt aus Scriptable\")}</div><ol>\n${step(1,t(\"Tippe bei einer Frage auf „Zu Siri hinzufügen“. Gong kopiert das Wort und öffnet seine Einstellungen in Scriptable.\"))}\n${step(2,t(\"Tippe dort auf „Add to Siri“.\"))}\n${step(3,t(\"Füge ein Argument hinzu: Name {k}, als Wert fügst du das kopierte Wort ein.\",{k:\"<code>frage</code>\"}))}\n${step(4,t(\"Sprich die Frage ein, zum Beispiel „Was ist meine nächste Stunde?“\"))}</ol></div>`}\n${ready?`<h2>${t(\"Mehrere auf einmal\")}</h2><div class=\"chips\" role=\"group\" aria-label=\"${t(\"Mehrere auf einmal\")}\">${packList().map(x=>`<button data-pick=\"${x.code}\" aria-pressed=\"${!skip.has(x.code)}\">${esc(x.q)}</button>`).join(\"\")}</div><button class=\"cta\" id=\"many\" style=\"margin-top:12px\">${ico(\"plus\")} ${t(\"Ausgewählte hinzufügen ({n})\",{n:packList().filter(x=>!skip.has(x.code)).length})}</button><h2>${t(\"Einzelne Fragen\")}</h2>`:\"\"}<div class=\"list\">${A.questions.map(q=>`<div class=\"card\"><div class=\"row\"><span class=\"tile\" style=\"background:var(--accent);color:var(--on);width:36px;height:36px;border-radius:11px\">${ico(\"mic.fill\")}</span><div class=\"grow\"><div class=\"b\">„${esc(q.name)}?“</div><div class=\"small\">${esc(q.q)}</div></div><code>${q.code}</code></div><p class=\"small\" style=\"margin-top:10px\">${bubble} ${esc(q.a)}</p>${btn(q)}</div>`).join(\"\")}</div>\n<h2>${t(\"Oder selbst bauen\")}</h2><div class=\"card\"><p>${t(\"So kannst du die Antwort auch in eigenen Kurzbefehlen weiterverwenden.\")}</p><ol style=\"margin-top:8px\">${step(1,t(\"Öffne die App Kurzbefehle und tippe auf +.\"))}${step(2,t(\"Füge „Run Script“ von Scriptable hinzu und wähle Gong.\"))}${step(3,t(\"Trag bei Parameter das Wort aus der Liste ein, zum Beispiel {c}.\",{c:\"<code>naechste</code>\"}))}${step(4,t(\"Füge „Ergebnis anzeigen“ hinzu, dann liest Siri die Antwort vor.\"))}${step(5,t(\"Nenn den Kurzbefehl genau wie die Frage, zum Beispiel „Was ist meine nächste Stunde“. Dann fragst du: „Hey Siri, was ist meine nächste Stunde?“\"))}</ol></div>\n<button class=\"cta ghost\" id=\"sc\" style=\"margin-top:8px\">${ico(\"arrow.up.right\")} ${t(\"Kurzbefehle öffnen\")}</button>`;\n}\n// Mehrere Kurzbefehle nacheinander: iOS will jeden einzeln bestätigen. Gong öffnet den nächsten, sobald man zurückkommt\nconst skip=new Set(),packList=()=>[...(A.ask?[{code:\"frag\",name:t(\"Frag Gong\"),q:t(\"Frag Gong\")}]:[]),...A.questions.filter(q=>q.link)];\nlet pack=null;\nfunction packStep(){\nif(!pack)return;\nif(!pack.left.length){pack=null;return sheet(`<div class=\"logo\">${ico(\"checkmark\")}</div><h1 style=\"font-size:26px\">${t(\"Fertig\")}</h1><p>${t(\"Frag jetzt Siri, zum Beispiel „Hey Siri, was ist meine nächste Stunde?“\")}</p><button class=\"cta\" id=\"ok\" style=\"margin-top:18px\">OK</button>`,()=>on(\"#ok\",closeSheet),true)}\nconst x=pack.left.shift(),n=pack.total-pack.left.length;pack.away=false;\ncall(\"open\",{what:\"shortcut\",code:x.code});\nsheet(`<p class=\"b\">${t(\"{i} von {n}\",{i:n,n:pack.total})}</p><h1 style=\"font-size:26px;margin-top:4px\">„${esc(x.name)}“</h1><ol style=\"margin-top:12px\"><li><span>${t(\"Tippe in Kurzbefehle unten auf „Kurzbefehl hinzufügen“.\")}</span></li><li><span>${t(\"Komm zurück zu Scriptable. Gong öffnet dann den nächsten.\")}</span></li></ol><button class=\"cta\" id=\"nx\" style=\"margin-top:16px\">${pack.left.length?t(\"Nächster\"):t(\"Fertig\")}</button><button class=\"cta ghost\" id=\"st\">${t(\"Abbrechen\")}</button>`,()=>{on(\"#nx\",packStep);on(\"#st\",()=>{pack=null;closeSheet()})},true);\n}\ndocument.addEventListener(\"visibilitychange\",()=>{if(!pack)return;if(document.hidden)pack.away=true;else if(pack.away)setTimeout(packStep,400)});\nconst bindSiri=()=>{on(\"[data-pick]\",e=>{const c=e.dataset.pick;skip.has(c)?skip.delete(c):skip.add(c);const y=$(\"main\").scrollTop;(step?wizSiri:siriPage)();$(\"main\").scrollTop=y});\non(\"#many\",()=>{const l=packList().filter(x=>!skip.has(x.code));if(!l.length)return;pack={left:l,total:l.length,away:false};packStep()});on(\"#sc\",()=>call(\"open\",{what:\"shortcuts\"}));on(\"[data-sc]\",e=>call(\"open\",{what:\"shortcut\",code:e.dataset.sc}));on(\"[data-siri]\",async e=>{await call(\"open\",{what:\"siri\",code:e.dataset.siri});toast(t(\"„{c}“ kopiert\",{c:e.dataset.siri}))})};\nfunction wizSiri(){\nwizard(`<h1>${t(\"Frag Siri nach deinem Plan\")}</h1><p>${t(\"Mit Kurzbefehlen beantwortet Gong Fragen, auch auf der Apple Watch und im Auto. Das geht jederzeit später unter Mehr.\")}</p>${siriHTML()}`,`<button class=\"cta\" id=\"ok\">${t(\"Weiter\")}</button>`,\"push\");\nbindSiri();on(\"#ok\",()=>go(\"widget\"));\n}\nfunction siriPage(){\n$(\"main\").innerHTML=`<button class=\"back\" id=\"bk\">${ico(\"chevron.left\")} ${t(\"Mehr\")}</button><h1>Siri</h1><p>${t(\"Mit Kurzbefehlen beantwortet Gong Fragen, auch auf der Apple Watch und im Auto.\")}</p>${siriHTML()}`;\non(\"#bk\",()=>{tab=\"more\";home()});bindSiri();\n}\n/* ---------- Widget-Galerie ---------- */\nconst SIZES={small:\"Klein\",medium:\"Mittel\",large:\"Groß\"},ALL={small:\"alle kleinen Widgets\",medium:\"alle mittleren Widgets\",large:\"alle großen Widgets\"};\nconst swatch=(k,[n,a,b])=>`<button class=\"swatch\" data-t=\"${k}\" aria-pressed=\"${k===pick.theme}\"><i style=\"${k===\"auto\"?`background:linear-gradient(115deg,${a} 50%,${b} 50%)`:k===\"glas\"?\"background:linear-gradient(135deg,rgba(255,255,255,.55),rgba(255,255,255,.12)),linear-gradient(160deg,#6C8CF5,#B46BD8 60%,#F08A6A)\":grad(a,b)}\"></i>${esc(n)}</button>`;\nconst galleryHTML=use=>`<div class=\"seg\" role=\"group\" aria-label=\"${t(\"Größe\")}\">${Object.entries(SIZES).map(([k,v])=>`<button data-f=\"${k}\" aria-pressed=\"${k===pick.family}\">${t(v)}</button>`).join(\"\")}</div><div class=\"car\" id=\"car\"></div>${use?`<button class=\"cta\" id=\"use\" style=\"margin-top:10px\"></button><p class=\"small\" style=\"margin-top:8px;text-align:center\">${t(\"Gilt für jedes Widget dieser Größe, bei dem das Feld Parameter leer ist.\")}</p>`:\"\"}\n<h2 style=\"margin-top:${use?24:14}px\">${t(\"Design\")}</h2><div class=\"sws\">${Object.entries(A.names.themes).map(([k,v])=>swatch(k,v)).join(\"\")}</div><div id=\"themeinfo\"></div>`;\nfunction themeInfo(){\nconst box=$(\"#themeinfo\");if(!box)return;\nif(pick.theme===\"glas\")box.innerHTML=`<div class=\"hint\">${ico(\"sparkles\")}<span>${t(\"Ab iOS {v} wird das Widget durchsichtig und iOS legt seinen Glas-Effekt darüber. Vorher siehst du einen dunklen Verlauf.\",{v:A.glass})} ${t(\"Steht dein Home-Bildschirm auf Transparent oder Getönt, nimm immer Glas. iOS färbt dort alles weiß, und nur Glas bleibt lesbar.\")}</span></div>`;\nelse if(pick.theme===\"eigen\"){const c=A.look.colors,dots=(i)=>`<div class=\"dots\" style=\"margin-top:8px\">${A.palette.map(p=>p[i?1:0]).map(x=>`<button data-cc=\"${i}\" data-x=\"${x}\" aria-label=\"${x}\" aria-pressed=\"${x.toUpperCase()===c[i].toUpperCase()}\" style=\"background:${x}\"></button>`).join(\"\")}</div>`;\nbox.innerHTML=`<div class=\"card\" style=\"margin-top:12px\"><div class=\"b\">${t(\"Oben\")}</div>${dots(0)}<div class=\"b\" style=\"margin-top:14px\">${t(\"Unten\")}</div>${dots(1)}</div>`;\non(\"[data-cc]\",async e=>{const c2=[...A.look.colors];c2[+e.dataset.cc]=e.dataset.x;A=await call(\"saveLook\",{...A.look,colors:c2});A.names.themes.eigen=[A.names.themes.eigen[0],...c2];$(`[data-t=eigen] i`).style.background=`linear-gradient(135deg,${c2[0]},${c2[1]})`;themeInfo();drawCar(true)})}\nelse box.innerHTML=\"\";\n}\nfunction fit(root){$$(\".t\",root).forEach(t=>{const f=t.closest(\".fix,.widget\"),lim=()=>{const r=f.getBoundingClientRect(),z=r.width/f.offsetWidth||1;return t.getBoundingClientRect().right>r.right-parseFloat(getComputedStyle(f).paddingRight)*z+.5||f.scrollWidth>f.clientWidth+.5};const s0=parseFloat(t.style.fontSize),min=s0*t.dataset.m;let s=s0;while(s>min&&lim())t.style.fontSize=(s=Math.max(min,s*.96))+\"px\"})}\nasync function drawCar(keep){\nconst list=await call(\"gallery\",{family:pick.family,theme:pick.theme,dark:isDark()}),car=$(\"#car\");if(!car)return;\nconst room=Math.min(innerWidth-56,420),z=pick.family===\"small\"?1.12:Math.min(1.08,room/list[0].w),x=car.scrollLeft;\ncar.innerHTML=list.map(p=>`<figure data-v=\"${p.view}\" aria-current=\"${p.view===pick.view}\"><div class=\"shot\" style=\"width:${p.w*z}px;height:${p.h*z}px;border-radius:${24*z}px\"><div style=\"transform:scale(${z});transform-origin:0 0;width:${p.w}px\">${p.html}</div></div><figcaption>${esc(A.names.views[p.view])}</figcaption></figure>`).join(\"\");\nfit(car);\nconst cur=$(`[data-v=${pick.view}]`,car);if(keep)car.scrollLeft=x;else if(cur)car.scrollLeft=cur.offsetLeft-(car.clientWidth-cur.offsetWidth)/2;\nlet w=0;car.onscroll=()=>{cancelAnimationFrame(w);w=requestAnimationFrame(()=>{const m=car.scrollLeft+car.clientWidth/2;let b=null,d=1e9;$$(\"figure\",car).forEach(f=>{const k=Math.abs(f.offsetLeft+f.offsetWidth/2-m);if(k<d){d=k;b=f}});\nconst end=car.scrollLeft+car.clientWidth>=car.scrollWidth-4,start=car.scrollLeft<=4,all=$$(\"figure\",car);if(end)b=all[all.length-1];else if(start)b=all[0];select(b)})};\n$$(\"figure\",car).forEach(f=>f.onclick=()=>{f.scrollIntoView({behavior:\"smooth\",inline:\"center\",block:\"nearest\"});select(f)});\nfunction select(f){if(!f||f.dataset.v===pick.view)return;pick.view=f.dataset.v;$$(\"figure\",car).forEach(g=>g.setAttribute(\"aria-current\",g===f));refreshPick()}\nrefreshPick();\n}\nfunction refreshPick(){const s=A.views[pick.family],same=s.view===pick.view&&s.theme===pick.theme,b=$(\"#use\"),size=t(SIZES[pick.family]);if(b){b.textContent=same?t(\"Gilt für {s}\",{s:t(ALL[pick.family])}):t(\"Für {s} übernehmen\",{s:t(ALL[pick.family])});b.disabled=same}else if(!same){clearTimeout(timer);const{family,view,theme}=pick;s.view=view;s.theme=theme;timer=setTimeout(async()=>{A=await call(\"saveView\",{family,view,theme})},250)}const c=$(\"#param\");if(c)c.textContent=pick.view+(pick.theme===\"auto\"?\"\":\" \"+pick.theme)+(A.kids.length?\" \"+kidPick().param:\"\")}\nconst kidPick=()=>A.kids.find(k=>k.id===pick.kid)||A.kids.find(k=>k.on)||A.kids[0];\nfunction bindGallery(){\non(\"[data-f]\",async e=>{if(!$(\"#use\")&&timer){clearTimeout(timer);A=await call(\"saveView\",{family:pick.family,view:pick.view,theme:pick.theme})}pick.family=e.dataset.f;Object.assign(pick,A.views[pick.family]);$$(\"[data-f]\").forEach(b=>b.setAttribute(\"aria-pressed\",b===e));$$(\"[data-t]\").forEach(b=>b.setAttribute(\"aria-pressed\",b.dataset.t===pick.theme));themeInfo();drawCar()});\non(\"[data-t]\",e=>{pick.theme=e.dataset.t;$$(\"[data-t]\").forEach(b=>b.setAttribute(\"aria-pressed\",b===e));themeInfo();drawCar(true)});\non(\"#use\",async()=>{A=await call(\"saveView\",{family:pick.family,view:pick.view,theme:pick.theme});refreshPick();toast(t(\"Gespeichert für {s}\",{s:t(ALL[pick.family])}))});\nthemeInfo();drawCar();\n}\nconst HOWTO=()=>`<ol><li><span>${t(\"Halte deinen Home-Bildschirm gedrückt, tippe oben auf „Bearbeiten“ und dann auf „Widget hinzufügen“.\")}</span></li><li><span>${t(\"Such nach Scriptable und wähle eine Größe.\")}</span></li><li><span>${t(\"Halte das neue Widget gedrückt, tippe auf „Widget bearbeiten“ und wähle bei Script „Gong“.\")}</span></li></ol>`;\nfunction wizWidget(){\nObject.assign(pick,A.views[pick.family]);\nwizard(`<h1>${t(\"Such dir deinen Look aus\")}</h1><p>${t(\"Wisch durch die Ansichten. Jede Größe kann anders aussehen.\")}</p>${galleryHTML()}`,`<button class=\"cta\" id=\"ok\">${t(\"Weiter\")}</button>`,\"siri\");\nbindGallery();on(\"#ok\",async()=>{A=await call(\"saveView\",{family:pick.family,view:pick.view,theme:pick.theme});go(\"done\")});\n}\nfunction done(){wizard(`<div class=\"logo ringing\" style=\"margin-top:12px\">${ico(\"bell.fill\")}</div><h1>${t(\"Fast geschafft\")}</h1><p>${t(\"Jetzt noch das Widget auf den Home-Bildschirm legen:\")}</p><div class=\"card\" style=\"margin-top:16px\">${HOWTO()}</div>`,`<button class=\"cta\" id=\"ok\">${t(\"Zu meinem Stundenplan\")}</button>`,\"widget\");on(\"#ok\",async()=>{A=await call(\"finish\");tab=\"plan\";home()})}\n/* ---------- App ---------- */\nconst TABS={plan:[\"Plan\",\"calendar\"],school:[\"Schule\",\"graduationcap.fill\"],widgets:[\"Widgets\",\"square.grid.2x2.fill\"],push:[\"Mitteilungen\",\"bell.fill\"],more:[\"Mehr\",\"gearshape.fill\"]};\nconst SUB={subjects:\"more\",siri:\"more\"};\nfunction home(){\nstep=\"\";clearTimeout(timer);paint();\napp.className=\"home\";\napp.innerHTML=`<main></main><nav class=\"glass\" aria-label=\"${t(\"Bereiche\")}\">${Object.entries(TABS).map(([k,[n,i]])=>`<button data-tab=\"${k}\" ${k===(SUB[tab]||tab)?'aria-current=\"page\"':\"\"}>${ico(i)}${t(n)}</button>`).join(\"\")}</nav>`;\non(\"[data-tab]\",e=>{tab=e.dataset.tab;$(\".toast\")?.remove();home()});\n({plan,school:schoolTab,widgets,push:notifications,more,subjects,siri:siriPage})[tab]();\n}\n// Zwei Fächer, die sich jede Woche abwechseln. Das angetippte gilt in der Woche dieses Tages\nfunction swapLesson(d,p){\nconst num=s=>+s.replace(\":\",\"\"),at=A.days.filter(x=>x.label===d.label).flatMap(x=>x.list).filter(x=>x.s<p.e&&p.s<x.e).map(x=>x.subj),list=A.subjects.filter(s=>s.code!==p.subj).sort((a,b)=>at.includes(b.code)-at.includes(a.code));\nconst save=async other=>{$$(\".sheet button\").forEach(b=>b.disabled=true);A=await call(\"swap\",{d:d.d,s:num(p.s),e:num(p.e),subj:p.subj,other});closeSheet();const y=$(\"main\").scrollTop;plan();$(\"main\").scrollTop=y;toast(t(\"Gespeichert\"))};\nconst head=`<h1 style=\"font-size:26px\">${esc(p.name)}</h1><p>${esc(d.full.split(\" · \")[0])}, ${t(\"{a} bis {b}\",{a:p.s,b:p.e})}</p>`;\nif(p.swap){const other=A.subjects.find(s=>s.name===p.swap&&s.code!==p.subj);\nreturn sheet(`${head}<p style=\"margin-top:12px\">${t(\"In dieser Woche {a}, in der nächsten {b}, dann wieder von vorn.\",{a:esc(p.name),b:esc(p.swap)})}</p><button class=\"cta\" id=\"turn\" style=\"margin-top:16px\">${t(\"Wochen tauschen\")}</button><button class=\"cta ghost danger\" id=\"end\">${t(\"Wechsel entfernen\")}</button>`,()=>{\non(\"#turn\",async()=>{const o=other?other.code:p.swap;$$(\".sheet button\").forEach(b=>b.disabled=true);A=await call(\"swap\",{d:d.d,s:num(p.s),e:num(p.e),subj:o,other:p.subj});closeSheet();plan();toast(t(\"Gespeichert\"))});on(\"#end\",()=>save(\"\"))})}\nsheet(`${head}<h2>${t(\"Jede zweite Woche ein anderes Fach?\")}</h2><p>${t(\"Dann tippe das andere Fach an. In dieser Woche bleibt {a}, in der nächsten kommt das andere, dann wieder von vorn.\",{a:esc(p.name)})}</p><div class=\"chips\" style=\"margin-top:12px\">${list.map((s,i)=>`<button data-o=\"${i}\">${esc(s.name)}</button>`).join(\"\")}</div><form id=\"f\"><label class=\"field\"><input id=\"n\" maxlength=\"24\" placeholder=\"${t(\"Anderes Fach\")}\" autocorrect=\"off\" aria-label=\"${t(\"Anderes Fach\")}\"></label><button hidden></button></form><button class=\"cta\" id=\"add\" style=\"margin-top:14px\">${t(\"Eintragen\")}</button>`,()=>{\nconst add=()=>{const v=$(\"#n\").value.trim(),l=v.toLowerCase(),hit=A.subjects.find(s=>[s.code,s.name].some(x=>x.toLowerCase()===l));if(v&&(!hit||hit.code!==p.subj))save(hit?hit.code:v)};\non(\"[data-o]\",e=>save(list[e.dataset.o].code));on(\"#add\",add);on(\"#f\",(e,x)=>{x.preventDefault();add()},\"submit\")});\n}\nconst kindOf=d=>d.list.some(p=>p.kind===\"cancel\")?\"c\":d.list.some(p=>p.kind===\"exam\")?\"x\":d.list.some(p=>p.tag)?\"m\":\"\";\nconst hwRow=h=>`<div class=\"hw ${h.done?\"done\":\"\"}\"><span class=\"tile\" style=\"${grad(h.c1,h.c2)};${h.dark?\"color:#2B1D00\":\"\"}\">${ico(h.icon)}</span><div class=\"grow\"><div class=\"row\" style=\"gap:8px\"><span class=\"b grow cut\">${esc(h.subj)}</span><span class=\"tag ${h.done?\"k-ok\":h.late?\"k-late\":\"k-soon\"}\">${esc(h.when)}</span></div><div style=\"font-size:15px;margin-top:3px\">${esc(h.text)}</div>${h.remark?`<div class=\"small\" style=\"margin-top:3px\">${esc(h.remark)}</div>`:\"\"}</div><button class=\"check\" role=\"checkbox\" aria-checked=\"${h.done}\" aria-label=\"${t(\"Erledigt\")}\" data-hw=\"${h.id}\">${ico(h.done?\"checkmark.circle.fill\":\"circle\")}</button></div>`;\nconst bindHomework=after=>on(\"[data-hw]\",async e=>{A=await call(\"doneHomework\",{id:+e.dataset.hw,done:e.getAttribute(\"aria-checked\")!==\"true\"});after()});\nfunction plan(){\nif(!A.days.some(d=>d.d===day))day=A.day;\nconst d=A.days.find(x=>x.d===day)||A.days[0],m=$(\"main\"),min=s=>+s.slice(0,2)*60+ +s.slice(3);\nif(!d){m.innerHTML=`<div class=\"empty\">${ico(\"calendar\")}<h1 style=\"font-size:26px\">${t(\"Noch kein Plan\")}</h1><p>${t(\"Sobald deine Schule Stunden einträgt, stehen sie hier.\")}</p></div>`;return}\nconst swaps=A.portal===\"IServ\"&&!A.demo;\nlet prev=0;const held=d.list.filter(p=>p.kind!==\"cancel\"),span=held.length?t(\"{a} bis {b}\",{a:held[0].s,b:held.map(p=>p.e).sort().pop()}):\"\";const rows=d.list.map((p,i)=>{const off=p.kind===\"cancel\",gap=prev&&!off?min(p.s)-prev:0;if(!off)prev=Math.max(prev,min(p.e));\nreturn (gap>=40?`<div class=\"gaprow\">${gap>=60?t(\"{h} Std.\",{h:Math.floor(gap/60)})+\" \":\"\"}${gap%60?t(\"{m} Min.\",{m:gap%60})+\" \":\"\"}${t(\"frei\")}</div>`:\"\")+`<div class=\"les in ${p.past?\"past\":\"\"} ${off?\"off\":\"\"} ${p.run>=0?\"run\":\"\"} ${p.dark?\"dk\":\"\"}\" style=\"--a:${p.c1};--b:${p.c2};animation-delay:${i*35}ms\"><time>${p.s}<small>${p.e}</small></time><div class=\"card\" ${A.own.on||swaps&&p.subj?`role=\"button\" tabindex=\"0\" data-les=\"${i}\"`:\"\"}><div class=\"row\"><span class=\"tile\" style=\"${off?\"background:var(--redsoft);color:var(--red)\":grad(p.c1,p.c2)+(p.dark?\";color:#2B1D00\":\"\")}\">${ico(off?\"xmark\":p.icon)}</span><div class=\"grow\"><div class=\"b cut name\" style=\"font-size:17px\">${esc(p.name)}</div><div class=\"small cut\">${esc([p.room,p.teacher].filter(Boolean).join(\" · \"))}</div></div>${p.tag?`<span class=\"tag k-${p.kind}\">${esc(p.tag)}</span>`:\"\"}</div>${p.text?`<div class=\"small\" style=\"margin-top:8px\">${esc(p.text)}</div>`:\"\"}${p.run>=0?`<div class=\"pbar\"><i style=\"width:${p.run*100}%\"></i></div><div class=\"small\" style=\"margin-top:6px\">${t(\"noch {m} Min.\",{m:p.left})}</div>`:\"\"}</div></div>`}).join(\"\");\nconst news=d.d===A.today&&A.info.news.length?`<button class=\"ban info tap\" id=\"news\">${ico(\"megaphone.fill\")}<span class=\"grow cut\">${esc(A.info.news[0].subject||A.info.news[0].text)}</span>${ico(\"chevron.right\")}</button>`:\"\";\nm.innerHTML=`<div class=\"row\"><div class=\"grow\"><h1>${esc(d.title)}</h1><p>${esc(d.d===A.today&&A.facts?A.facts:[span,d.full.split(\" · \")[d.title===d.full.split(\" · \")[0]?1:0]].filter(Boolean).join(\" · \"))}</p></div><button class=\"step glass\" id=\"${A.own.on?\"pen\":\"re\"}\" aria-label=\"${A.own.on?t(\"Plan bearbeiten\"):t(\"Aktualisieren\")}\" style=\"width:46px;height:46px;border-radius:23px\">${ico(A.own.on?\"pencil.and.list.clipboard\":\"arrow.clockwise\")}</button></div>\n${A.kids.length?`<div class=\"seg\" style=\"overflow-x:auto\" role=\"group\" aria-label=\"${t(\"Kind\")}\">${A.kids.map((k,i)=>`<button data-kid=\"${i}\" aria-pressed=\"${k.on}\">${esc(k.label)}</button>`).join(\"\")}</div>`:\"\"}\n<div class=\"days\">${A.days.map((x,i)=>`<button class=\"day tap ${kindOf(x)} ${x.cal.length?\"k\":\"\"} ${i&&x.label===A.days[0].label?\"gap\":\"\"}\" data-d=\"${x.d}\" aria-pressed=\"${x.d===d.d}\" aria-label=\"${esc(x.full)}\"><small>${esc(x.label)}</small><strong>${x.n}</strong></button>`).join(\"\")}</div>\n${A.update?`<button class=\"ban new tap\" id=\"upd\">${ico(\"sparkles\")}<span class=\"grow\">${t(\"Gong {v} ist da\",{v:upVer(A.update)})}</span><span class=\"b\" style=\"text-decoration:underline\">${t(\"Ansehen\")}</span></button>`:\"\"}\n${A.blocked&&A.account?`<div class=\"ban\">${ico(\"lock.fill\")}<span class=\"grow\">${t(\"Die Anmeldung wurde abgelehnt. Melde dich unter Mehr → Ändern neu an.\")}</span></div>`:\"\"}\n${A.demo?`<div class=\"ban\">${ico(\"sparkles\")}<span class=\"grow\">${t(\"Das sind Beispieldaten.\")}</span><button class=\"b\" id=\"real\" style=\"text-decoration:underline\">${t(\"Anmelden\")}</button></div>`:\"\"}${news}${d.cal.length?`<button class=\"ban info tap\" id=\"cal\">${ico(\"calendar\")}<span class=\"grow\">${d.cal.map(esc).join(\"<br>\")}</span>${ico(\"chevron.right\")}</button>`:\"\"}${A.exam?A.info.exams?`<button class=\"ban tap\" id=\"exam\">${ico(\"pencil.and.list.clipboard\")}<span class=\"grow\">${esc(A.exam)}</span>${ico(\"chevron.right\")}</button>`:`<div class=\"ban\">${ico(\"pencil.and.list.clipboard\")}<span>${esc(A.exam)}</span></div>`:\"\"}\n${rows||`<div class=\"empty in\">${ico(d.holiday?\"airplane\":\"checkmark.circle.fill\")}<h1 style=\"font-size:26px\">${esc(d.holiday||t(\"Kein Unterricht\"))}</h1><p>${d.holiday?t(\"Genieß die freie Zeit.\"):t(\"Für diesen Tag steht nichts im Plan.\")}</p></div>`}\n${d.homework.length?`<h2>${t(\"Hausaufgaben für diesen Tag\")}</h2>${d.homework.map(hwRow).join(\"\")}`:\"\"}\n${A.own.on?`<button class=\"cta ghost\" id=\"free\" style=\"margin-top:8px\">${ico(\"airplane\")} ${t(\"Ferien oder freier Tag\")}</button>`:\"\"}<p class=\"small\" style=\"text-align:center;margin-top:${A.own.on?4:18}px\">${A.own.on?t(\"Fällt etwas aus? Tippe auf die Stunde. Von selbst erfährt Gong das hier nicht.\"):A.stand?t(\"Stand {t}\",{t:esc(A.stand)}):t(\"Noch nicht geladen\")}${swaps&&d.list.length?`<br>${t(\"Wechselt eine Stunde jede Woche das Fach? Tippe sie an.\")}`:\"\"}</p>`;\nconst cur=$(\".day[aria-pressed=true]\"),strip=$(\".days\");if(cur)strip.scrollLeft=cur.offsetLeft-strip.clientWidth/2+26;\non(\"[data-d]\",e=>{const x=strip.scrollLeft;day=+e.dataset.d;plan();const s2=$(\".days\"),c=$(\".day[aria-pressed=true]\");s2.scrollLeft=Math.max(Math.min(x,c.offsetLeft-20),c.offsetLeft+72-s2.clientWidth)});\non(\"[data-kid]\",async e=>{$$(\"[data-kid]\").forEach(b=>{b.disabled=true;b.setAttribute(\"aria-pressed\",b===e)});const r=await call(\"kid\",{id:A.kids[e.dataset.kid].id});A=r;pick.kid=null;if(tab===\"plan\"&&!step)plan();if(r.error)toast(r.error)});\non(\"#pen\",()=>{const x=A.accounts.find(x=>x.id===A.account);pick.acc=A.account;pick.name=x?.name;ownOpen(A.school.eigen)});\non(\"[data-les]\",e=>(A.own.on?ownLesson:swapLesson)(d,d.list[e.dataset.les]));on(\"#free\",()=>ownFree(d.d));\non(\"#real\",()=>go(\"school\"));on(\"#upd\",updateSheet);for(const [id,to] of [[\"#news\",\"news\"],[\"#cal\",\"calendar\"],[\"#exam\",\"exams\"]])on(id,()=>{tab=\"school\";seg=to;home()});\nbindHomework(()=>{const y=$(\"main\").scrollTop;plan();$(\"main\").scrollTop=y});\non(\"#re\",async e=>{e.firstChild.style.animation=\"spin 1s linear infinite\";const r=await call(\"refresh\");A=r;if(tab===\"plan\"&&!step)plan();toast(r.error||t(\"Aktualisiert\"))});\n}\n/* ---------- Schule: Hausaufgaben, Nachrichten, Abwesenheiten ---------- */\nfunction schoolTab(){\nconst I=A.info,segs={homework:\"Hausaufgaben\",...(I.exams?{exams:\"Prüfungen\"}:{}),...(I.calendar?{calendar:\"Kalender\"}:{}),...(SM()?{}:{news:\"Nachrichten\",...(I.student?{absences:\"Abwesenheiten\"}:{})}),...(I.grades?{grades:\"Noten\"}:{})};if(!segs[seg])seg=\"homework\";\nconst empty=(icon,title,sub)=>`<div class=\"empty in\">${ico(icon)}<h1 style=\"font-size:24px\">${title}</h1><p>${sub}</p></div>`;\nlet body=\"\";\nif(A.own.on)body=empty(\"pencil.and.list.clipboard\",t(\"Selbst eingetragen\"),t(\"Hausaufgaben kennt Gong bei einem eigenen Plan nicht.\"));\nelse if(!I.loaded)body=empty(\"arrow.clockwise\",t(\"Noch nichts geladen\"),t(\"Zieh im Plan einmal Aktualisieren. Manche Schulen schalten das nicht frei.\"));\nelse if(seg===\"homework\"){const open=I.homework.filter(h=>!h.done&&!h.late),rest=I.homework.filter(h=>h.done||h.late);\nbody=open.length||rest.length?`${open.length?open.map(hwRow).join(\"\"):`<div class=\"hint\">${ico(\"party.popper.fill\")}<span>${t(\"Alles erledigt.\")}</span></div>`}${rest.length?`<h2>${t(\"Erledigt und vorbei\")}</h2>${rest.map(hwRow).join(\"\")}`:\"\"}`:empty(\"checkmark.circle.fill\",t(\"Keine Hausaufgaben\"),A.guest&&!A.demo?t(\"Ohne Konto zeigt WebUntis keine Hausaufgaben.\"):[\"Sdui\",PORTAL.lanis,\"IServ\",\"EduPage\",\"DieSchulApp\"].includes(A.portal)&&!A.demo?t(\"Hausaufgaben kann Gong aus {p} noch nicht laden.\",{p:A.portal}):SM()?t(\"Entweder ist nichts eingetragen, oder deine Schule zeigt Hausaufgaben in Schulmanager nicht an.\"):t(\"In WebUntis ist gerade nichts eingetragen.\"));}\nelse if(seg===\"news\"){const n=I.news.map(m=>`<div class=\"msg\"><div class=\"row\" style=\"gap:10px\"><span style=\"color:var(--violet)\">${ico(\"megaphone.fill\")}</span><span class=\"b grow\">${esc(m.subject||t(\"Nachricht der Schule\"))}</span></div>${m.text?`<p>${esc(m.text)}</p>`:\"\"}</div>`).join(\"\");\nconst i=I.inbox.map(m=>`<div class=\"msg\"><div class=\"row\" style=\"gap:10px\">${m.read?\"\":`<span class=\"unread\" aria-label=\"${t(\"Ungelesen\")}\"></span>`}<span class=\"b grow cut\">${esc(m.subject)}</span><span class=\"small\">${esc(m.when)}</span></div><div class=\"small\" style=\"margin-top:2px\">${esc(m.from)}</div>${m.preview?`<p>${esc(m.preview)}</p>`:\"\"}</div>`).join(\"\");\nbody=n||i?`${n?`<h2 style=\"margin-top:6px\">${t(\"Nachrichten des Tages\")}</h2>${n}`:\"\"}${i?`<h2>${t(\"Posteingang\")}</h2>${i}<p class=\"small\" style=\"margin-top:10px\">${t(\"Ganze Nachrichten und Antworten gibt es in der Untis-App.\")}</p>`:\"\"}`:empty(\"envelope.fill\",t(\"Keine Nachrichten\"),t(\"Heute gibt es nichts Neues von der Schule.\"));}\nelse if(seg===\"exams\")body=`${I.exams.length?`<div class=\"list\">${I.exams.map(x=>`<div class=\"item\"><span class=\"tile\" style=\"${grad(x.c1,x.c2)};${x.dark?\"color:#2B1D00\":\"\"}\">${ico(x.icon)}</span><span class=\"grow\"><span class=\"b\" style=\"display:block\">${esc([x.name,x.type].filter(Boolean).join(\" · \"))}</span><span class=\"small\" style=\"display:block\">${esc(x.date)}</span>${x.room||x.text?`<span class=\"small\" style=\"display:block\">${esc([x.room,x.text].filter(Boolean).join(\" · \"))}</span>`:\"\"}</span><span class=\"tag ${x.soon?\"k-exam\":\"k-soon\"}\">${esc(x.when)}</span></div>`).join(\"\")}</div>`:empty(\"party.popper.fill\",t(\"Keine Prüfungen\"),t(\"In {p} ist gerade keine eingetragen.\",{p:A.portal}))}\n<p class=\"small\" style=\"margin-top:16px\">${t(\"Gong kennt nur Prüfungen, die deine Schule in {p} einträgt.\",{p:A.portal})}</p>`;\nelse if(seg===\"calendar\"){const C=I.calendar;body=C.list.length?`<div class=\"list\">${C.list.map(x=>`<div class=\"item\"><span class=\"tile\" style=\"background:var(--violetsoft);color:var(--violet)\">${ico(\"calendar\")}</span><span class=\"grow\"><span class=\"b\" style=\"display:block\">${esc(x.title)}</span><span class=\"small\" style=\"display:block\">${esc(x.date)}</span>${x.place?`<span class=\"small\" style=\"display:block\">${esc(x.place)}</span>`:\"\"}</span><span class=\"tag ${x.now?\"k-event\":\"k-soon\"}\">${esc(x.when)}</span></div>`).join(\"\")}</div>`:\n!C.asked?empty(\"arrow.clockwise\",t(\"Noch nichts geladen\"),t(\"Zieh im Plan einmal Aktualisieren. Manche Schulen schalten das nicht frei.\")):C.error?empty(\"calendar\",t(\"Kalender nicht geladen\"),t(\"WebUntis hat die Termine nicht geschickt ({w}).\",{w:esc(C.error)})):C.off?empty(\"calendar\",t(\"Kalender ausgeblendet\"),t(\"Blende ihn in WebUntis im Stundenplan ein und tippe hier im Plan auf Aktualisieren.\")):C.names.length?empty(\"calendar\",t(\"Keine Termine\"),t(\"In den nächsten 8 Wochen ist nichts eingetragen.\")):empty(\"calendar\",t(\"Kein Kalender\"),t(\"WebUntis nennt für dein Konto keinen Kalender der Schule.\"));\nbody+=`<p class=\"small\" style=\"margin-top:16px\">${C.names.length?t(\"Aus WebUntis: {n}.\",{n:esc(C.names.join(\", \"))})+\" \":\"\"}${t(\"Gong zeigt die nächsten 8 Wochen.\")}</p>`}\nelse if(seg===\"grades\")body=`${I.grades.length?I.grades.map(g=>`<div class=\"card\"><div class=\"row\"><span class=\"tile\" style=\"${grad(g.c1,g.c2)};${g.dark?\"color:#2B1D00\":\"\"}\">${ico(g.icon)}</span><span class=\"grow b cut\">${esc(g.name)}</span></div>${g.list.map(n=>`<div class=\"row gr\"><span class=\"grow\"><span class=\"${n.final?\"b\":\"\"}\" style=\"display:block\">${esc(n.name)}</span>${n.text?`<span class=\"small\">${esc(n.text)}</span>`:\"\"}</span><strong>${esc(n.value)}</strong></div>`).join(\"\")}</div>`).join(\"\"):empty(\"graduationcap.fill\",t(\"Keine Noten\"),t(\"Entweder ist nichts eingetragen, oder deine Schule zeigt Noten in {p} nicht an.\",{p:A.portal}))}\n<p class=\"small\" style=\"margin-top:16px\">${t(\"Gong zeigt nur, was deine Schule freigibt. Verlass dich im Zweifel auf {p}.\",{p:A.portal})}</p>`;\nelse{const s=I.stats;body=`<div class=\"row\" style=\"gap:8px;align-items:stretch\"><div class=\"stat\"><strong>${s.count}</strong><small>${t(\"Abwesenheiten\")}</small></div><div class=\"stat\"><strong style=\"color:${s.open?\"var(--red)\":\"inherit\"}\">${s.open}</strong><small>${t(\"nicht entschuldigt\")}</small></div><div class=\"stat\"><strong>${s.hours}</strong><small>${t(\"Stunden, ungefähr\")}</small></div></div>\n${I.absences.length?`<div class=\"list\">${I.absences.map(a=>`<div class=\"item\"><span class=\"grow\"><span class=\"b\" style=\"display:block\">${esc(a.reason||t(\"Abwesend\"))}</span><span class=\"small\">${esc(a.when)}${a.text?\" · \"+esc(a.text):\"\"}</span></span><span class=\"tag ${a.ok?\"k-ok\":\"k-open\"}\">${esc(a.status||(a.ok?t(\"entschuldigt\"):t(\"offen\")))}</span></div>`).join(\"\")}</div>`:empty(\"checkmark.circle.fill\",t(\"Keine Abwesenheiten\"),t(\"In diesem Schuljahr ist nichts eingetragen.\"))}`}\n$(\"main\").innerHTML=`<h1>${t(\"Schule\")}</h1><div class=\"seg${Object.keys(segs).length>4?\" many\":Object.keys(segs).length>3?\" four\":\"\"}\"${Object.keys(segs).length<2?' style=\"display:none\"':\"\"} role=\"group\" aria-label=\"${t(\"Bereich\")}\">${Object.entries(segs).map(([k,v])=>`<button data-seg=\"${k}\" aria-pressed=\"${k===seg}\">${t(v)}</button>`).join(\"\")}</div>${body}`;\nconst bar=$(\".seg\"),now=$(\"[data-seg][aria-pressed=true]\");if(now)bar.scrollLeft=now.offsetLeft-(bar.clientWidth-now.offsetWidth)/2;\non(\"[data-seg]\",e=>{seg=e.dataset.seg;schoolTab()});\nbindHomework(()=>{const y=$(\"main\").scrollTop;schoolTab();$(\"main\").scrollTop=y});\n}\nfunction widgets(){\nObject.assign(pick,A.views[pick.family]);\nconst L=A.look;\n$(\"main\").innerHTML=`<h1>Widgets</h1>${galleryHTML(true)}\n<h2>${t(\"Was die Widgets zeigen\")}</h2><div class=\"group\">${toggle(\"room\",t(\"Raum\"),\"\",L.room,\"data-l\")}${toggle(\"teacher\",t(\"Lehrkraft\"),\"\",L.teacher,\"data-l\")}${toggle(\"past\",t(\"Vergangene Stunden\"),t(\"In der Tagesansicht\"),L.past,\"data-l\")}\n<div class=\"row\"><div class=\"grow b\">${t(\"Samstag in der Woche\")}</div></div></div><div class=\"seg\" style=\"margin-top:8px\" role=\"group\" aria-label=\"${t(\"Samstag in der Woche\")}\">${[[\"auto\",\"Automatisch\"],[\"on\",\"Immer\"],[\"off\",\"Nie\"]].map(([k,v])=>`<button data-sat=\"${k}\" aria-pressed=\"${k===L.saturday}\">${t(v)}</button>`).join(\"\")}</div>\n<h2>${t(\"Hinzufügen\")}</h2><div class=\"card\">${HOWTO()}</div><h2>${A.kids.length?t(\"Ein Widget für jedes Kind\"):t(\"Ein Widget soll etwas anderes zeigen?\")}</h2><div class=\"card\">${A.kids.length?`<p>${t(\"Für welches Kind ist das Widget? Der Name kommt mit in den Parameter und steht dann oben im Widget.\")}</p><div class=\"seg\" style=\"overflow-x:auto\" role=\"group\" aria-label=\"${t(\"Kind\")}\">${A.kids.map((k,i)=>`<button data-wk=\"${i}\" aria-pressed=\"${k===kidPick()}\">${esc(k.label)}</button>`).join(\"\")}</div>`:\"\"}<p>${A.kids.length?t(\"So bekommt ein Widget seinen Parameter:\"):t(\"Zum Beispiel ein großes Widget mit der Woche und ein zweites großes mit den Klausuren. Dafür gibt es das Feld Parameter:\")}</p>\n<ol style=\"margin-top:8px\"><li><span>${t(\"Wähl oben Ansicht und Design aus. Übernehmen musst du dafür nichts.\")}</span></li><li><span>${t(\"Halte das Widget auf dem Home-Bildschirm gedrückt und tippe auf „Widget bearbeiten“.\")}</span></li><li><span>${t(\"Tippe ins Feld „Parameter“ und füge diesen Text ein:\")}</span></li></ol>\n<div class=\"row\" style=\"margin-top:10px\"><code id=\"param\" class=\"grow\"></code><button class=\"b\" id=\"cp\" style=\"padding:10px\">${t(\"Kopieren\")}</button></div>\n<p class=\"small\" style=\"margin-top:10px\">${t(\"Ein Widget mit Parameter ignoriert die Auswahl oben. Löschst du den Text wieder, folgt es ihr.\")}</p><p class=\"small\" style=\"margin-top:10px\">${t(\"Auf dem Sperrbildschirm gehen dieselben Ansichten: Halte ihn gedrückt, tippe auf „Anpassen“ und dann auf das Widget. Designs gibt es dort nicht, die Farbe bestimmt iOS.\")}</p></div>`;\nconst saveLook=async x=>{A=await call(\"saveLook\",{...A.look,...x});const y=$(\"main\").scrollTop;widgets();$(\"main\").scrollTop=y};\non(\"[data-l]\",e=>saveLook({[e.dataset.l]:e.getAttribute(\"aria-checked\")!==\"true\"}));\non(\"[data-sat]\",e=>saveLook({saturday:e.dataset.sat}));\non(\"[data-wk]\",e=>{pick.kid=A.kids[e.dataset.wk].id;$$(\"[data-wk]\").forEach(b=>b.setAttribute(\"aria-pressed\",b===e));refreshPick()});\non(\"#cp\",async()=>{const c=$(\"#param\").textContent;await call(\"copy\",{text:c});toast(t(\"„{c}“ kopiert\",{c}))});\nbindGallery();\n}\nfunction subjects(){\n$(\"main\").innerHTML=`<button class=\"back\" id=\"bk\">${ico(\"chevron.left\")} ${t(\"Mehr\")}</button><h1>${t(\"Fächer\")}</h1><p>${t(\"Tippe auf ein Fach für Name, Farbe und Symbol.\")}</p><div class=\"list\">${A.subjects.map(subjectRow).join(\"\")}</div>${A.teachers.length?`<h2>${t(\"Lehrkräfte\")}</h2><p>${t(\"Gib den Kürzeln Namen, dann stehen sie auch in den Widgets.\")}</p><div class=\"list\">${A.teachers.map(x=>`<label class=\"field\" style=\"margin:0\"><span class=\"b\" style=\"width:52px\">${esc(x.code)}</span><input data-p=\"${esc(x.code)}\" value=\"${esc(x.name)}\" placeholder=\"${t(\"Name\")}\" maxlength=\"24\" aria-label=\"${t(\"Name für {c}\",{c:esc(x.code)})}\"></label>`).join(\"\")}</div>`:\"\"}`;\nconst again=()=>{const y=$(\"main\").scrollTop;subjects();$(\"main\").scrollTop=y};bindSubjects(again);on(\"#bk\",()=>{tab=\"more\";home()});\non(\"[data-p]\",async e=>{A=await call(\"saveTeacher\",{code:e.dataset.p,name:e.value.trim()})},\"change\");\n}\nfunction more(){\nconst item=(id,icon,title,sub=\"\")=>`<button class=\"item tap\" id=\"${id}\"><span class=\"tile\" style=\"background:var(--soft);color:var(--text);width:36px;height:36px;border-radius:11px\">${ico(icon)}</span><span class=\"grow\"><span class=\"b\" style=\"display:block\">${title}</span>${sub?`<span class=\"small\">${sub}</span>`:\"\"}</span>${ico(\"chevron.right\")}</button>`;\n$(\"main\").innerHTML=`<h1>${t(\"Mehr\")}</h1><h2>${t(\"Konto\")}</h2>${A.accounts.length?A.accounts.map((x,i)=>`<div class=\"card row\" style=\"margin-top:${i?8:0}px\"><span class=\"tile\" style=\"${grad(...A.palette[6])}\">${ico(\"person.crop.circle.fill\")}</span><div class=\"grow\"><div class=\"b cut\">${esc(x.name)}</div><div class=\"small cut\">${esc([x.school?.name,x.user].filter(Boolean).join(\" · \"))}</div></div>${x.id?`<button class=\"step\" data-rm=\"${i}\" aria-label=\"${t(\"{n} entfernen\",{n:esc(x.name)})}\">${ico(\"trash.fill\")}</button>`:\"\"}<button class=\"b\" data-re=\"${i}\" style=\"padding:10px\">${t(\"Ändern\")}</button></div>`).join(\"\"):`<div class=\"card row\"><span class=\"tile\" style=\"${grad(...A.palette[6])}\">${ico(\"building.2.fill\")}</span><div class=\"grow\"><div class=\"b cut\">${A.demo?t(\"Beispieldaten\"):esc(A.school?.name)}</div><div class=\"small cut\">${A.demo?t(\"Kein Konto verbunden\"):esc(A.user)}</div></div><button class=\"b\" id=\"re\" style=\"padding:10px\">${A.demo?t(\"Anmelden\"):t(\"Ändern\")}</button></div>`}\n${!A.demo&&A.school?`<div class=\"list\">${item(\"addkid\",\"plus\",t(\"Weiteres Kind hinzufügen\"),t(\"Mit eigenem Login, auch an einer anderen Schule\"))}</div>`:\"\"}\n<h2>${t(\"Anpassen\")}</h2><div class=\"list\" style=\"margin-top:0\">${item(\"subj\",\"book.fill\",t(\"Fächer und Lehrkräfte\"),t(\"Namen, Farben und Symbole\"))}${item(\"siri\",\"mic.fill\",\"Siri\",t(\"Frag nach deiner nächsten Stunde\"))}</div>\n<h2>${t(\"Sprache\")}</h2><div class=\"chips\" role=\"group\" aria-label=\"${t(\"Sprache\")}\">${Object.entries({auto:t(\"Automatisch\"),...A.names.langs}).map(([k,n])=>`<button data-lang=\"${k}\" aria-pressed=\"${k===A.lang}\">${esc(n)}</button>`).join(\"\")}</div>\n<h2>${t(\"Farbe der App\")}</h2><div class=\"dots\">${A.accents.map(c=>`<button data-acc=\"${c}\" aria-label=\"${c}\" aria-pressed=\"${c.toUpperCase()===A.look.accent.toUpperCase()}\" style=\"background:${c}\"></button>`).join(\"\")}</div>\n<h2>${t(\"Pünktlich am Morgen\")}</h2><div class=\"card\"><p>${t(\"iOS entscheidet selbst, wann Widgets neu laden. Mit einer Automation prüft Gong den Plan zu einer festen Zeit:\")}</p><ol style=\"margin-top:8px\"><li><span>${t(\"Öffne die App Kurzbefehle und tippe auf „Automation“.\")}</span></li><li><span>${t(\"Wähle „Tageszeit“, zum Beispiel 6:30, und „Sofort ausführen“.\")}</span></li><li><span>${t(\"Füge „Run Script“ von Scriptable hinzu, wähle Gong und trage als Parameter {c} ein.\",{c:\"<code>check</code>\"})}</span></li></ol></div>\n<h2>${t(\"Updates\")}</h2><div class=\"group\"><div class=\"row\"><span class=\"tile\" style=\"background:var(--accent);color:var(--on)\">${ico(\"bell.fill\")}</span><div class=\"grow\"><div class=\"b\">Gong ${esc(A.label)}</div><div class=\"small\">${A.update?t(\"Version {v} ist verfügbar\",{v:upVer(A.update)}):t(\"Du hast die neueste Version\")}</div></div>${A.update?`<button class=\"b\" id=\"upd\" style=\"padding:10px\">${t(\"Ansehen\")}</button>`:`<button class=\"step\" id=\"look\" aria-label=\"${t(\"Nach Updates suchen\")}\">${ico(\"arrow.clockwise\")}</button>`}</div>\n${toggle(\"updates\",t(\"Automatisch nachsehen\"),t(\"Fragt höchstens zweimal am Tag bei GitHub nach\"),A.updates,\"data-u\")}</div>\n<h2>${t(\"Datenschutz\")}</h2><div class=\"card\"><p>${t(\"Gong hat keinen Server. Dein Login liegt im Schlüsselbund, dein Plan nur auf diesem iPhone. Dein Plan und dein Login gehen ausschließlich an das Portal deiner Schule, WebUntis, Schulmanager, Sdui, IServ, EduPage, DieSchulApp oder das Schulportal Hessen. Nur die Schulsuche fragt WebUntis, Schulmanager und Sdui. Die Schulliste vom Schulportal lädt Gong ganz, dein Suchwort geht nicht dorthin. Für Updates fragt Gong bei GitHub nach der neuesten Versionsnummer, ohne Daten von dir mitzuschicken.\")}</p></div>\n<div class=\"list\">${item(\"bug\",\"questionmark.circle.fill\",t(\"Problem melden\"))}${item(\"gh\",\"star.fill\",t(\"Gong auf GitHub\"))}</div>\n${[\"Sdui\",PORTAL.lanis,\"IServ\",\"EduPage\",\"DieSchulApp\"].includes(A.portal)&&!A.demo?`<button class=\"cta ghost\" id=\"diag\" style=\"margin-top:18px\">${t(\"{p}-Diagnose kopieren\",{p:A.portal===PORTAL.lanis?\"Schulportal\":A.portal})}</button><p class=\"small\" style=\"margin-top:8px\">${t(\"Enthält nur, wo Gong nach dem Plan gesucht hat, wie viele Stunden angekommen sind und wie die Datenfelder heißen. Keine Namen, keine Fächer, kein Login.\")}</p>`:\"\"}<button class=\"cta ghost danger\" id=\"out\" style=\"margin-top:18px\">${ico(\"trash.fill\")} ${A.demo?t(\"Beispieldaten löschen\"):t(\"Abmelden und alles löschen\")}</button><p class=\"small\" style=\"text-align:center;margin-top:10px\">${t(\"Gong {v}. Inoffiziell, nicht mit Untis, Schulmanager, Sdui, IServ, EduPage, DieSchulApp oder dem Schulportal Hessen verbunden.\",{v:esc(A.label)})}</p>`;\nconst again=()=>{const y=$(\"main\").scrollTop;more();$(\"main\").scrollTop=y};\non(\"#subj\",()=>{tab=\"subjects\";home()});on(\"#siri\",()=>{tab=\"siri\";home()});\non(\"[data-lang]\",async e=>{A=await call(\"saveLang\",{lang:e.dataset.lang});home()});\non(\"[data-acc]\",async e=>{A=await call(\"saveLook\",{...A.look,accent:e.dataset.acc});paint();again()});\non(\"#upd\",updateSheet);on(\"#bug\",()=>call(\"open\",{what:\"issue\"}));on(\"#gh\",()=>call(\"open\",{what:\"home\"}));\non(\"[data-u]\",async e=>{A=await call(\"saveUpdates\",{on:e.getAttribute(\"aria-checked\")!==\"true\"});again()});\non(\"#look\",async e=>{e.firstChild.style.animation=\"spin 1s linear infinite\";const r=await call(\"checkUpdate\",{force:true});A=r;if(tab===\"more\"&&!step)again();toast(r.error||(A.update?t(\"Version {v} ist verfügbar\",{v:A.update.version}):t(\"Du hast die neueste Version\")))});\non(\"#diag\",async()=>{await call(\"diagnose\");toast(t(\"Kopiert\"))});\nconst change=(x,acc)=>{pick.acc=acc;pick.name=x.name;pick.found=[];if(x.school.type===\"eigen\")return ownOpen(x.school.eigen);loginAs(x);go(\"login\")};\non(\"#re\",()=>A.demo||!A.school?go(\"school\"):change(A,\"\"));\non(\"[data-re]\",e=>{const x=A.accounts[e.dataset.re];change(x,x.id)});\non(\"[data-rm]\",e=>{const x=A.accounts[e.dataset.rm];sheet(`<h1 style=\"font-size:26px\">${t(\"{n} entfernen?\",{n:esc(x.name)})}</h1><p>${t(\"Login und Plan von {n} werden von diesem iPhone gelöscht. Alles andere bleibt.\",{n:esc(x.name)})}</p><button class=\"cta\" id=\"yes\" style=\"margin-top:18px;background:var(--red);color:var(--bg)\">${t(\"Entfernen\")}</button><button class=\"cta ghost\" id=\"no\">${t(\"Abbrechen\")}</button>`,()=>{on(\"#no\",closeSheet);on(\"#yes\",async()=>{A=await call(\"removeAccount\",{id:x.id});pick.kid=null;closeSheet();again()})})});\non(\"#addkid\",addKid);\non(\"#out\",()=>sheet(`<h1 style=\"font-size:26px\">${t(\"Wirklich alles löschen?\")}</h1><p>${t(\"Login, Fächer, Designs und der gespeicherte Plan werden von diesem iPhone entfernt.\")}</p><button class=\"cta\" id=\"yes\" style=\"margin-top:18px;background:var(--red);color:var(--bg)\">${t(\"Alles löschen\")}</button><button class=\"cta ghost\" id=\"no\">${t(\"Abbrechen\")}</button>`,()=>{on(\"#no\",closeSheet);on(\"#yes\",async()=>{A=await call(\"logout\");closeSheet();go(\"welcome\")})}));\n}\n// Den Namen kennt Gong bei einem einzelnen Login nicht. Er steht oben im Plan, im Widget und in Mitteilungen\nfunction addKid(){\nconst field=(id,label,value)=>`<label class=\"field\">${ico(\"person.crop.circle.fill\")}<input id=\"${id}\" value=\"${esc(value)}\" maxlength=\"24\" placeholder=\"${label}\" autocorrect=\"off\" aria-label=\"${label}\"></label>`;\nsheet(`<h1 style=\"font-size:26px\">${t(\"Weiteres Kind hinzufügen\")}</h1><p>${t(\"Danach suchst du die Schule und meldest dich mit dem Login für dieses Kind an. Oben im Plan wechselst du dann zwischen den Kindern.\")}</p><p class=\"small\" style=\"margin-top:10px\">${t(\"Die Vornamen bleiben auf diesem iPhone.\")}</p>${A.oneKid?field(\"nick\",t(\"Vorname vom Kind, das schon in Gong ist\"),A.nick):\"\"}${field(\"name\",t(\"Vorname vom neuen Kind\"),\"\")}<div id=\"ne\"></div><button class=\"cta\" id=\"ok\" style=\"margin-top:16px\">${t(\"Weiter\")}</button>`,()=>on(\"#ok\",()=>{\nconst name=$(\"#name\").value.trim(),nick=A.oneKid?$(\"#nick\").value.trim():\"\";\nif(!name||A.oneKid&&!nick)return $(\"#ne\").innerHTML=`<div class=\"err\" role=\"alert\">${t(\"Trag bitte den Vornamen ein.\")}</div>`;\nObject.assign(pick,{acc:\"neu\",name,nick,school:null,user:\"\",found:[],zeiten:null});closeSheet();go(\"school\")}));\n}\nfunction updateSheet(){\nconst u=A.update;if(!u)return;\nsheet(`<div class=\"logo\">${ico(\"sparkles\")}</div><h1 style=\"font-size:26px\">Gong ${upVer(u)}</h1><p>${t(\"Du hast {v}. Deine Einstellungen und dein Login bleiben erhalten.\",{v:esc(A.label)})}</p>\n${u.notes.length?`<ul class=\"notes\">${u.notes.map(n=>`<li>${esc(n)}</li>`).join(\"\")}</ul>`:\"\"}<div id=\"ue\"></div>\n<button class=\"cta\" id=\"go\" style=\"margin-top:18px\">${t(\"Jetzt installieren\")}</button><button class=\"cta ghost\" id=\"log\">${t(\"Alle Änderungen ansehen\")}</button>`,()=>{\non(\"#log\",()=>call(\"open\",{what:\"changes\"}));\non(\"#go\",async e=>{e.disabled=true;e.textContent=t(\"Lädt …\");const r=await call(\"install\");\nif(r.error){e.disabled=false;e.textContent=t(\"Noch mal versuchen\");return $(\"#ue\").innerHTML=`<div class=\"err\">${esc(r.error)}</div>`}\nsheet(`<div class=\"logo ringing\">${ico(\"checkmark\")}</div><h1 style=\"font-size:26px\">${t(\"Installiert\")}</h1><p>${t(\"Schließ Gong und öffne es neu, dann läuft Version {v}. Deine Widgets nehmen sie beim nächsten Laden von selbst.\",{v:esc(r.installed)})}</p><button class=\"cta\" id=\"ok\" style=\"margin-top:18px\">OK</button>`,()=>on(\"#ok\",closeSheet),true)})});\n}\n// Dasselbe Konto noch mal: Schule und Benutzername stehen schon da\nconst loginAs=x=>{pick.zeiten=x.school.zeiten;pick.school={...x.school,plan:undefined,zeiten:undefined,weg:undefined};pick.user=x.guest||x.school.web?\"\":x.user};\nfunction sheet(html,bind,still){$(\".veil\")?.remove();const v=document.createElement(\"div\");v.className=\"veil\";v.innerHTML=`<div class=\"sheet\" role=\"dialog\" aria-modal=\"true\" ${still?'style=\"animation:none\"':\"\"}>${html}</div>`;if(still)v.style.animation=\"none\";v.onclick=e=>e.target===v&&closeSheet();document.body.append(v);bind()}\nconst closeSheet=()=>$(\".veil\")?.remove();\ndocument.head.insertAdjacentHTML(\"beforeend\",\"<style>@keyframes spin{to{transform:rotate(360deg)}}</style>\");\nmatchMedia(\"(prefers-color-scheme:dark)\").addEventListener(\"change\",()=>$(\"#car\")&&drawCar(true));\n// Der Anfangszustand wird vom Script eingesetzt, damit die Seite beim Einblenden nicht warten muss\nconst START=/*START*/null;\naddEventListener(\"pointerdown\",()=>{const m=JSON.stringify({t:\"touched\"});if(waiter){const w=waiter;waiter=null;w(m)}else queue.push(m)},{once:true});\n(async()=>{A=START||await call(\"state\");paint();\n// Beendet iOS Scriptable mitten im Einrichten, geht es nach der Anmeldung weiter statt ganz von vorn\nif(!A.ready&&A.loggedIn&&A.school&&!A.demo&&!A.blocked&&!A.own.on&&A.stand){loginAs(A);return go(\"subjects\")}\nif(!A.ready)return go(\"welcome\");\n// Aus einer Mitteilung geöffnet: gleich zum passenden Tag oder Bereich\nconst o=A.open;if(o&&o.tab&&o.tab!==\"update\"){tab=\"school\";seg=[\"homework\",\"grades\"].includes(o.tab)?o.tab:\"news\"}else if(o&&o.day){tab=\"plan\";day=o.day}\nhome();if(A.notice)toast(A.notice);\nif(o&&o.tab===\"update\")updateSheet();\nif(A.blocked){pick.acc=A.account;pick.name=(A.accounts.find(x=>x.id===A.account)||{}).name;pick.school=A.school;pick.user=A.school.web?\"\":A.user;step=\"login\";return login(t(\"{p} hat die Anmeldung abgelehnt. Hast du dein Passwort geändert? Dann melde dich neu an.\",{p:A.portal}))}\nawait new Promise(r=>setTimeout(r,1500));\nconst r=await call(\"refresh\");if(!r.error){A=r;if(!step&&!$(\".veil\")&&[\"plan\",\"school\"].includes(tab))home()}else toast(r.error);\nconst u=await call(\"checkUpdate\",{force:false});if(u.update&&!A.update){A=u;if(!step&&!$(\".veil\"))home()}})();\n<\/script></body></html>\n";

// ---------- App ----------
// Die Oberfläche ist eine lokale HTML-Seite (src/app.html). Sie lädt nichts aus dem Netz nach.
const UI_SYMBOLS = ["xmark", "checkmark", "checkmark.circle.fill", "party.popper.fill", "pencil.and.list.clipboard", "bell.fill", "sun.max.fill", "airplane",
  "calendar", "square.grid.2x2.fill", "gearshape.fill", "arrow.clockwise", "chevron.right", "chevron.left", "magnifyingglass", "lock.fill", "eye.fill", "eye.slash.fill",
  "building.2.fill", "link", "sparkles", "person.crop.circle.fill", "trash.fill", "plus", "minus", "questionmark.circle.fill", "house.fill",
  "graduationcap.fill", "envelope.fill", "megaphone.fill", "person.badge.clock.fill", "mic.fill", "moon.fill", "speaker.wave.2.fill", "paintbrush.fill", "globe", "circle", "checkmark.circle", "sunrise.fill", "hand.tap.fill", "text.bubble.fill", "arrow.up.right"];
function iconCSS() {
  const out = [];
  for (const name of [...new Set([...ICONS, ...UI_SYMBOLS])]) {
    const s = SFSymbol.named(name) || SFSymbol.named("book.fill");
    s.applyFont(Font.semiboldSystemFont(60));
    out.push(`--${iconVar(name)}:url(data:image/png;base64,${Data.fromPNG(s.image).toBase64String()})`);
  }
  return `:root{${out.join(";")}}`;
}

const loginName = (school, key) => !school ? "" : school.type === "eigen" ? tr("Selbst eingetragen") : school.auth === "guest" ? tr("Ohne Konto") : school.type === "sm" && school.web ? tr("Schul-Login") : Keychain.contains(key) ? Keychain.get(key) : "";
function appState(open = null) {
  const view = buildView(new Date()), { today, t } = view;
  const lesson = (d, p) => {
    const s = subject(p), c = PALETTE[s.color] || PALETTE[0];
    const swap = swapsAt(d, p.s, p.e).find(w => w.subs.includes(p.subj));
    return { s: hm(p.s), e: hm(p.e), subj: p.subj, swap: swap ? subject({ subj: swap.subs.find(x => x !== p.subj) }).name : "", name: s.name, icon: s.icon, c1: c[0], c2: c[1], dark: !!c[2], room: p.room, teacher: teacher(p), text: p.kind === "event" ? "" : p.text,
      kind: p.kind, tag: TAGS[p.kind] ? tr(TAGS[p.kind]) : "", past: d < today || (d === today && p.e <= t), run: runs(view, d, p) ? (mins(t) - mins(p.s)) / (mins(p.e) - mins(p.s)) : -1, left: mins(p.e) - mins(t) };
  };
  // Diese Woche und die nächsten zwei mit Unterricht. Ferienwochen dazwischen fallen weg, sonst käme man nie bis zum Schulbeginn
  const cur = weekOf(today), later = [1, 2, 3, 4, 5, 6, 7, 8].map(n => addDays(cur, n * 7)).filter(m => [0, 1, 2, 3, 4, 5, 6].some(i => planDay(addDays(m, i)).length)).slice(0, 2);
  // Ferienwochen mit Terminen aus dem Kalender der Schule bleiben trotzdem dabei
  if (later.length) later.push(...[1, 2, 3, 4, 5, 6, 7, 8].map(n => addDays(cur, n * 7)).filter(m => m < later[later.length - 1] && !later.includes(m) && [0, 1, 2, 3, 4, 5, 6].some(i => calendarOn(addDays(m, i)).length)));
  later.sort((a, b) => a - b);
  const days = [];
  for (const d of [cur, ...(later.length ? later : [addDays(cur, 7)])].flatMap(m => [0, 1, 2, 3, 4, 5, 6].map(i => addDays(m, i)))) {
    if (isWeekend(d) && !planDay(d).length && !calendarOn(d).length) continue;
    const h = holidayOn(d);
    days.push({ d, label: DAYS[weekday(d)], n: d % 100, title: dayLabel(d, today), full: `${dayName(d)} · ${tr("KW {n}", { n: isoWeek(sundayWeek() ? addDays(d, 1) : d) })}${ownSideName(d) ? `, ${ownSideName(d)}` : ""}`, holiday: h ? h.name : "", cal: calendarOn(d), list: planDay(d).map(p => lesson(d, p)),
      homework: extra.homework.filter(h => h.due === d).map(h => homeworkItem(h, today)) });
  }
  const codes = [...new Set(Object.values(store.weeks).flatMap(w => w.p.map(p => p.subj)).concat((isIserv() && S.school.wechsel || []).flatMap(w => w.subs)))].filter(Boolean).sort();
  const people = smTeaches() ? [] : [...new Set(Object.values(store.weeks).flatMap(w => w.p.flatMap(p => p.teacher.split(", "))))].filter(x => x && !/^-+$/.test(x)).sort();
  const facts = store.ok && view.next ? countdownLine(view) : "";
  const names = map => Object.fromEntries(Object.entries(map).map(([k, v]) => [k, Array.isArray(v) ? [tr(v[0]), ...v.slice(1)] : tr(v)]));
  return {
    version: VERSION, label: VERSION + (BETA ? " Beta" : ""), beta: BETA, ready: S.ready, demo: S.demo, blocked: S.blocked, loggedIn: hasLogin(), school: S.school, portal: portal(), guest: !!S.school && S.school.auth === "guest", user: S.demo ? "Demo" : loginName(S.school, KEY_USER), account: KID && ACC ? KID : "",
    accounts: S.demo || !S.accounts.length ? [] : family().filter((k, i) => !i || S.accounts.includes(k)).map((k, i) => { const school = i ? k === ACC ? S.school : k.school : ACC ? MAIN.school : S.school; return { id: i ? k.id : "", name: !i && siblings().length ? S.kids.map(kidLabel).join(", ") : kidLabel(k), school, guest: !!school && school.auth === "guest", user: loginName(school, i ? accountKeys(k.id).user : MAIN_KEYS.user) }; }),
    own: ownState(today), nick: S.nick, oneKid: !siblings().length,
    today, day: view.day || today, facts, stand: store.ok ? stand(view) : "", days, exam: view.exam ? tr("Klausur {n} {w}", { n: subject(view.exam).name, w: inDays(dayDiff(today, view.exam.d)) }) : "",
    subjects: codes.map(code => ({ code, long: store.names[code] || code, own: !!S.subjects[code], ...subject({ subj: code }) })),
    teachers: people.map(code => ({ code, name: S.teachers[code] || "" })), push: S.push, look: S.look,
    views: Object.fromEntries(["small", "medium", "large"].map(f => [f, chosen(f, "")])),
    names: { views: names(VIEWS), themes: { ...names(THEMES), eigen: [tr("Eigenes"), ...S.look.colors] }, sounds: names(SOUNDS), langs: Object.fromEntries(Object.entries(LANGS).map(([k, v]) => [k, v[0]])) },
    palette: PALETTE, icons: ICONS, accents: ACCENTS,
    update: pendingUpdate(), updates: S.updates !== false,
    lang: S.lang || "auto", t: DICT, glass: GLASS_FROM, ios: Device.systemVersion ? Device.systemVersion() : "",
    questions: QUESTIONS.map(([code, q, name]) => ({ code, q: tr(q), name: tr(name), a: siriAnswer(code, view), link: !!shortcutLink(code) })), ask: !!shortcutLink("frag"),
    info: schoolInfo(view), open, notice: "", kids: S.demo || family().length < 2 ? [] : family().map(k => ({ id: k.id, label: kidLabel(k), param: kidParam(k), on: k.id === (shownKid() || {}).id })),
  };
}
const ACCENTS = ["#FFC93C", "#FF9550", "#FF6A63", "#FF7AB2", "#A77BFF", "#4F86FF", "#22BFA9", "#7CCB4B"];
const homeworkItem = (h, today) => ({ id: h.id, subj: subject({ subj: h.subj }).name, ...(() => { const s = subject({ subj: h.subj }), c = PALETTE[s.color] || PALETTE[0]; return { icon: s.icon, c1: c[0], c2: c[1], dark: !!c[2] }; })(),
  text: h.text, remark: h.remark, due: h.due, when: dayLabel(h.due, today), late: h.due < today, done: h.done || (S.done || []).includes(h.id) });
// Hausaufgaben, Nachrichten, Posteingang und Abwesenheiten für den Tab Schule
function schoolInfo(view) {
  const { today } = view;
  const abs = extra.absences, open = abs.filter(a => !a.ok);
  const hours = abs.reduce((n, a) => n + (a.a === a.b ? Math.max(0, mins(a.e) - mins(a.s)) / 45 : 0), 0);
  return {
    homework: extra.homework.filter(h => h.due >= addDays(today, -7)).map(h => homeworkItem(h, today)),
    grades: gradeGroups(), exams: examRows(view), calendar: calendarRows(today), news: extra.news, inbox: extra.inbox.map(m => ({ ...m, when: m.at ? dayLabel(toInt(new Date(m.at)), today) : "" })),
    absences: abs.map(a => ({ ...a, when: a.a === a.b ? `${dayName(a.a)}, ${hm(a.s)} ${tr("bis")} ${hm(a.e)}` : `${dayName(a.a)} ${tr("bis")} ${dayName(a.b)}` })),
    stats: { count: abs.length, open: open.length, hours: Math.round(hours) }, student: !S.person || S.person.type === 5 || S.demo,
    loaded: Object.keys(extra.at).length > 0 || S.demo,
  };
}
// ---------- Updates ----------
// Fragt höchstens zweimal am Tag bei GitHub, ob es eine neue Version gibt. Installiert wird nur auf Knopfdruck
// Was es nur in der Beta gibt. Wer davon nichts benutzt, kommt mit dem nächsten Update zurück zur normalen Version.
// Ist etwas für alle fertig, hier streichen: Dann wechseln auch diese Tester. Die neue Version in main muss höher sein als die Beta
const BETA_ONLY = [s => s.type === "sm" && s.web && s.sso !== SM_OPEN, s => s.nopass];
// Zählt für alle Anmeldungen, egal welches Kind Gong gerade zeigt
const allSchools = () => [(MAIN || S).school, ...S.accounts.map(a => a === ACC ? S.school : a.school)].filter(Boolean);
const channel = () => BETA && (!S.ready || S.demo || !S.school || S.kids.length > 1 || allSchools().some(s => BETA_ONLY.some(uses => uses(s)))) ? "beta" : "main";
const rawURL = (file, branch) => `https://raw.githubusercontent.com/${REPO}/${branch}/${file}`;
function newer(a, b) {
  const x = String(a).split(".").map(Number), y = String(b).split(".").map(Number);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
}
const pendingUpdate = () => store.latest && store.latestFrom === channel() && newer(store.latest.version, VERSION) ? store.latest : null;
const updateName = u => u.version + (u.from === "beta" ? " Beta" : "");
async function checkUpdate(force) {
  // Bis 1.12.6 merkte sich Gong bei Schulmanager nicht, ob es Microsoft war. Ohne das käme niemand davon zur normalen Version zurück.
  // Steht vor der Pause, sonst gilt nach dem Update noch zwölf Stunden der alte Kanal
  if (BETA) for (const s of allSchools()) if (s.type === "sm" && s.web === "oidc" && !s.sso) {
    const list = await smProviders(s.id).catch(() => null);
    if (list) { s.sso = (list.find(x => x.web === "oidc") || {}).sso || "?"; saveSettings(); }
  }
  if (!force && (S.updates === false || store.latestFrom === channel() && Date.now() - (store.latestAt || 0) < 12 * 36e5)) return;
  // Klappt es gerade nicht, fragt nicht jedes Widget sofort wieder
  if (!force && Date.now() - (store.latestTry || 0) < 36e5 && store.latestTry > (store.latestAt || 0)) return;
  store.latestTry = Date.now();
  const from = channel();
  const load = async branch => {
    const r = new Request(rawURL("version.json", branch));
    r.timeoutInterval = 10;
    const j = await r.loadJSON();
    return j && /^\d+\.\d+\.\d+$/.test(j.version) ? { version: j.version, from: branch, notes: (Array.isArray(j.notes) ? j.notes : []).slice(0, 6).map(n => String(n).slice(0, 120)) } : null;
  };
  let found = await load(from);
  // Eine Beta, die weiter ist als die normale Version, bekommt so lange neue Betas, bis die normale sie überholt
  if (BETA && from === "main" && found && !newer(found.version, VERSION)) found = await load("beta").catch(() => null) || found;
  if (found) store.latest = found;
  else if (store.latestFrom !== from) store.latest = null;
  store.latestFrom = from;
  store.latestAt = Date.now();
  saveCache();
}
async function installUpdate() {
  const u = pendingUpdate();
  // Mit der Version in der Adresse kommt nie eine ältere Datei aus dem Speicher des iPhones
  const r = new Request(rawURL("Gong.js", u && u.from || channel()) + (u ? `?v=${u.version}` : ""));
  r.timeoutInterval = 30;
  const code = await r.loadString(), m = code.match(/^const VERSION = "(\d+\.\d+\.\d+)";$/m);
  if (!code.startsWith("// Variables used by Scriptable.") || !m || !code.includes("Script.complete()")) throw new Error(tr("Das Update kam nicht vollständig an. Versuch es später noch mal."));
  // GitHub verteilt die Datei manchmal ein paar Minuten später als die Versionsnummer
  if (u && newer(u.version, m[1])) throw new Error(tr("Version {v} wird gerade noch verteilt. Versuch es in fünf Minuten noch mal.", { v: updateName(u) }));
  if (!newer(m[1], VERSION)) throw new Error(tr("Du hast schon die neueste Version."));
  const path = module.filename, files = path.includes("/Mobile Documents/") ? FileManager.iCloud() : FileManager.local();
  files.writeString(path, code);
  return m[1];
}

function countdownLine(view) {
  const { today, t } = view, list = active(planDay(today));
  if (!list.length || t >= Math.max(...list.map(p => p.e))) return tr("Weiter geht es {d} um {t}", { d: view.day === addDays(today, 1) ? tr("morgen") : dayName(view.day), t: hm(view.next.s) });
  return t < list[0].s ? tr("Beginn in {d}", { d: duration(mins(list[0].s) - mins(t)) }) : tr("Schluss in {d}", { d: duration(mins(Math.max(...list.map(p => p.e))) - mins(t)) });
}
const explain = e => {
  const m = String((e && e.message) || e);
  return m === "LOGIN" && isSdui() ? tr("Sdui hat die Anmeldung abgelehnt ({w}). Prüfe Login und Schule. Steht bei euch „Einloggen mit Sdui“, geht es noch nicht.", { w: e.why || "?" })
    : m === "LOGIN" && isLanis() ? tr("Benutzername oder Passwort stimmt nicht, oder es ist die falsche Schule. Der Benutzername ist meistens vorname.nachname.")
    : m === "LOGIN" && isIserv() ? tr("Benutzername oder Passwort stimmt nicht. Der Benutzername ist meistens vorname.nachname, wie auf der IServ-Seite deiner Schule.")
    : m === "LOGIN" && isEdu() ? tr("EduPage hat die Anmeldung abgelehnt ({w}). Prüfe Benutzername, Passwort und Schule.", { w: e.why || "?" })
    : m === "CAPTCHA" ? tr("EduPage will gerade prüfen, ob du ein Mensch bist. Melde dich einmal im Browser bei EduPage an, warte ein paar Minuten und versuch es dann noch mal.")
    : m === "LOGIN" ? isSM() ? tr("E-Mail oder Passwort stimmt nicht, oder es ist die falsche Schule.") : S.school && S.school.auth === "key" ? tr("Benutzername oder Schlüssel stimmt nicht.") : S.school && S.school.nopass ? tr("WebUntis hat die Anmeldung ohne Passwort abgelehnt. Prüfe Benutzername und Schule.") : tr("Benutzername oder Passwort stimmt nicht.")
    : m === "GAST" ? tr("Deine Schule hat den Zugang ohne Konto nicht freigegeben. Melde dich mit deinem Login an.")
    : m === "CODE" ? tr("Der Code stimmt nicht oder ist abgelaufen.") : m === "UHR" ? tr("Die Uhr deines iPhones geht falsch. Stell sie auf automatisch und versuch es noch mal.")
     : m === "SCHULE" ? tr("Diese Schule kennt der Untis-Server nicht. Prüfe die Adresse.")
    : /offline|internet|timed|connection|netzwerk|zeit/i.test(m) ? tr("Keine Verbindung zu {p}. Prüfe dein Internet und versuch es noch mal.", { p: portal() }) : m;
};

const ACTIONS = {
  async state() { return appState(); },
  async search({ q }) { const app = appFromText(q); return app ? { list: [app] } : await searchSchools(q); },
  async url({ q }) { return schoolFromURL(q) || appFromText(q) || await eduFromURL(q) || await iservFromURL(q) || { error: tr("Unter dieser Adresse findet Gong weder WebUntis noch IServ oder EduPage. Sie sieht etwa so aus: schule.webuntis.com, schule.de oder schule.edupage.org") }; },
  // Antwortet mit { code } oder { choose, list }, wenn Schulmanager noch einen Code oder eine Auswahl braucht
  // Meldet sich die Schule bei Schulmanager über Microsoft oder IServ an? beta: Es gibt noch einen Weg, aber nur in der Beta
  async providers({ school }) {
    const all = school && school.type === "sm" ? await smProviders(school.id).catch(() => []) : [], list = all.filter(smAllowed);
    return { list, beta: list.length < all.length };
  },
  // account: "" für die erste Anmeldung, sonst die Nummer einer weiteren oder "neu"
  async login({ school, user, pass, code, account = "", name = "", nick = "" }) {
    useMain();
    const adding = account === "neu", acc = adding ? newAccount(String(name).trim().slice(0, 24)) : S.accounts.find(a => a.id === account);
    if (account && !acc) return { error: tr("Unbekannte Aktion") };
    const link = school.auth === "key" ? keyFromLink(pass) : null;
    if (link) { school = { ...school, server: link.server, login: link.login }; user = link.user; pass = link.key; }
    if (school.type === "eigen") {
      const eigen = cleanOwn(school.eigen);
      if (!eigen) return { error: tr("Trag mindestens eine Stunde ein.") };
      school = { type: "eigen", server: "", login: "", name: tr("Eigener Plan"), eigen };
      user = pass = "-";
    } else if (school.type === "sm" ? school.server !== SM_HOST : school.type === "sdui" ? school.server !== SDUI_HOST : school.type === "lanis" ? school.server !== LANIS_HOST || !/^\d+$/.test(school.login) : school.type === "iserv" ? !ISERV_HOST.test(school.server) : school.type === "edupage" ? !EDU_HOST.test(school.server) : school.type === "schulapp" ? school.server !== APP_HOST : !/^[a-z0-9-]+\.webuntis\.com$/i.test(school.server)) return { error: tr("Unbekannter Server.") };
    if (school.web) { user = SM_WEB; pass = ""; }
    // Manche Schulen haben bei WebUntis einen gemeinsamen Benutzernamen ohne Passwort
    const nopass = BETA && !school.type && !school.auth && !pass;
    if (nopass || school.nopass) school = { ...school, nopass };
    // Eine weitere Anmeldung hat eigene Schlüssel und Dateien. An der ersten ändert sich dabei nichts
    if (acc) useAccount(acc);
    const old = { school: S.school, person: S.person, demo: S.demo, kids: S.kids }, before = S.school;
    const other = !before || !!school.web || ["server", "login", "id", "userId", "child", "klasse"].some(k => (before[k] || "") !== (school[k] || "")) || ["plan", "zeiten", "weg"].some(k => JSON.stringify(before[k] || "") !== JSON.stringify(school[k] || "")) || (Keychain.contains(KEY_USER) && Keychain.get(KEY_USER) !== user);
    let saved = false;
    S.school = school;
    S.demo = false;
    if (!acc) S.kids = [];
    KIDS = null;
    // Beim Anmelden neu herausfinden, wessen Plan das Konto sehen darf. Das kann sich geändert haben
    S.person = school.klasse ? { id: school.klasse, type: 1 } : null;
    try {
      const session = await (isSM() ? school.web ? smWebLogin() : smLogin(user, pass, String(code || "").trim()) : isSdui() ? sduiLogin(user, pass) : isLanis() ? lanisLogin(user, pass) : isIserv() ? iservLogin(user, pass, String(code || "").replace(/\s/g, "")) : isEdu() ? eduLogin(user, pass) : isApp() ? appLogin(user, pass) : isOwnPlan() ? null : login(user, pass));
      if (!isSM()) for (const k of isSdui() || isLanis() || isIserv() || isEdu() || isApp() ? [KEY_DEVICE] : [KEY_TOKEN, KEY_DEVICE]) if (Keychain.contains(k)) Keychain.remove(k);
      Keychain.set(KEY_USER, user);
      Keychain.set(KEY_PASS, pass);
      saved = true;
      if (!acc) await forgetKids(old.kids);
      S.blocked = false;
      S.refused = null;
      // Ein eigener Plan ist mühsam eingetippt. Wer zu einem Portal wechselt, findet ihn später als Entwurf wieder
      if (isOwnPlan()) S.draft = null;
      else if (before && before.type === "eigen") S.draft = { acc: account, eigen: before.eigen };
      if (other || old.demo) { store = emptyCache(); extra = emptyExtra(); }
      await update(toInt(new Date()), true, session);
      if (adding) { S.accounts.push(acc); if (nick) S.nick = String(nick).trim().slice(0, 24); }
      await notify(buildView(new Date()));
    } catch (e) {
      const error = e.message === "WAHL" ? { choose: e.what, list: e.list } : (e.classes || []).length && !school.klasse ? { choose: "klasse", list: e.classes } : e.message === "CODE" && !code ? { code: true } : { error: explain(e), code: e.message === "CODE", wrong: e.message === "LOGIN" };
      const sso = e.message === "LOGIN" && portal() === "WebUntis" && school.auth !== "key" ? await ssoName() : "";
      if (sso) error.error += " " + tr("Deine Schule bietet auch die Anmeldung mit {n} an. Nutzt du die, tippe unten auf „Microsoft, IServ oder Zwei-Faktor?“.", { n: sso });
      // Nicht angemeldet: alte Schule behalten, damit ihr Login nie an ein anderes Portal geht
      if (!saved) Object.assign(S, old);
      // Eine neue Anmeldung zählt erst, wenn ihr Plan da ist
      if (adding && !S.accounts.includes(acc)) { useMain(); await forgetKids([acc]); }
      return error;
    } finally { saveSettings(); saveCache(); }
    return appState();
  },
  async demo() {
    useMain();
    Object.assign(S, { demo: true, blocked: false });
    store = emptyCache();
    extra = emptyExtra();
    await update(toInt(new Date()), true);
    store.seen = {};
    extra.seen = { homework: [], news: [], inbox: [] };
    saveSettings();
    saveCache();
    return appState();
  },
  async refresh() {
    const error = await refresh(true);
    return { ...appState(), error: error ? explain(error) : "" };
  },
  // Zwischen Kindern wechseln, nur bis die App geschlossen wird. Welches sie beim Öffnen zeigt, legt die Anmeldung fest
  async kid({ id }) {
    useKid(id);
    const error = Date.now() - store.ok > FRESH ? await refresh(false) : "";
    return { ...appState(), error: error ? explain(error) : "" };
  },
  // Eigener Plan: Entwurf beim Eintippen, Ausfälle und freie Tage. Gespeichert wird der Plan über login
  async ownDraft({ acc, eigen }) { eigen = cleanOwn(eigen, true); S.draft = eigen ? { acc: String(acc || ""), eigen } : null; saveSettings(); return {}; },
  async ownDay({ d, s, e, off }) {
    if (isOwnPlan()) { ownCancel(Number(d), Number(s), Number(e), !!off); await refresh(false); }
    return appState();
  },
  async ownFree({ free }) {
    if (isOwnPlan()) { S.school.eigen = cleanOwn({ ...S.school.eigen, free }) || S.school.eigen; await refresh(false); }
    return appState();
  },
  // Zwei Fächer im Wechsel: subj gilt in der Woche von d, other in der anderen. Ohne other endet der Wechsel
  async swap({ d, s, e, subj, other }) {
    d = Number(d); s = Number(s); e = Number(e);
    subj = String(subj || "").trim();
    other = String(other || "").trim().slice(0, 40);
    if (isIserv() && !S.demo && subj && subj !== other && e > s) {
      const rest = (S.school.wechsel || []).filter(w => !swapsAt(d, s, e).includes(w));
      S.school.wechsel = other ? [...rest, { wd: weekday(d), s, e, a: monday(d), subs: [subj, other] }] : rest;
      saveSettings();
      // Beim Einrichten abgewählte Kurse stehen nicht im gespeicherten Plan
      if ((S.school.weg || []).length) await refresh(true);
    }
    return appState();
  },
  async removeAccount({ id }) {
    useMain();
    const acc = S.accounts.find(a => a.id === id);
    if (acc) { await forgetKids([acc]); S.accounts = S.accounts.filter(a => a !== acc); saveSettings(); }
    return appState();
  },
  async gallery({ family, theme, dark }) {
    const view = buildView(new Date());
    return Object.keys(VIEWS).map(v => ({ view: v, ...previewHTML(view, family, { view: v, theme }, dark) }));
  },
  // Nur Parameter aus Ansicht und Design, die Seite kann nichts anderes in die Zwischenablage legen
  async copy({ text }) {
    const kid = family().length > 1 && family().find(k => String(text).endsWith(" " + kidParam(k)));
    const [v, th, more] = String(text || "").slice(0, kid ? -kidParam(kid).length - 1 : undefined).split(" ");
    if (VIEWS[v] && (!th || THEMES[th]) && !more) Pasteboard.copyString(text);
    return {};
  },
  async saveView({ family, view, theme }) { S.views[family] = { view, theme }; saveSettings(); return appState(); },
  async saveSubject({ code, name, short, color, icon }) {
    if (!name) delete S.subjects[code];
    else S.subjects[code] = { name: name.slice(0, 24), short: (short || name).slice(0, 9), color, icon };
    saveSettings();
    return appState();
  },
  async saveTeacher({ code, name }) { if (name) S.teachers[code] = name.slice(0, 24); else delete S.teachers[code]; saveSettings(); return appState(); },
  async savePush(p) {
    const clock = (x, d) => { x = Number(x); return x >= 0 && x < 2400 && x % 100 < 60 ? x : d; }, d = { ...defaults().push, ...S.push };
    S.push = {
      changes: !!p.changes, evening: !!p.evening, hour: Math.min(22, Math.max(15, Number(p.hour) || d.hour)),
      morning: !!p.morning, morningAt: clock(p.morningAt, d.morningAt), exams: [0, 1, 2, 3, 7].includes(Number(p.exams)) ? Number(p.exams) : d.exams,
      homework: !!p.homework, news: !!p.news, inbox: !!p.inbox, grades: !!p.grades, updates: !!p.updates, rich: !!p.rich,
      quiet: !!p.quiet, quietFrom: clock(p.quietFrom, d.quietFrom), quietTo: clock(p.quietTo, d.quietTo), sound: SOUNDS[p.sound] ? p.sound : d.sound,
    };
    saveSettings();
    if (store.ok) { await schedule(buildView(new Date())); saveCache(); }
    return appState();
  },
  async testPush() { const ok = await push(tr("Gong ist bereit"), tr("So sehen deine Mitteilungen aus. Halte sie gedrückt für die Gong-Ansicht."), { day: toInt(new Date()), action: tr("Plan ansehen") }); return ok ? {} : { error: tr("Mitteilungen sind aus. Erlaube sie in den iOS-Einstellungen unter Mitteilungen → Scriptable.") }; },
  async saveLook(l) {
    const hex = c => /^#[0-9a-f]{6}$/i.test(c) ? c.toUpperCase() : null, d = { ...defaults().look, ...S.look };
    S.look = {
      teacher: !!l.teacher, room: !!l.room, past: !!l.past, saturday: ["auto", "on", "off"].includes(l.saturday) ? l.saturday : d.saturday,
      colors: [0, 1].map(i => hex((l.colors || [])[i]) || d.colors[i]), accent: hex(l.accent) || d.accent,
    };
    saveSettings();
    return appState();
  },
  async saveLang({ lang }) { S.lang = LANGS[lang] || lang === "auto" ? lang : "auto"; setLang(S.lang); saveSettings(); return appState(); },
  // Hausaufgaben abhaken, nur auf diesem iPhone
  async doneHomework({ id, done }) {
    const list = new Set(S.done || []);
    if (done) list.add(id); else list.delete(id);
    S.done = [...list].slice(-200);
    saveSettings();
    return appState();
  },
  async checkUpdate({ force }) {
    try { await checkUpdate(!!force); if (pendingUpdate()) { store.told = pendingUpdate().version; saveCache(); } } catch (e) { if (force) return { ...appState(), error: explain(e) }; }
    return appState();
  },
  async install() { return { installed: await installUpdate() }; },
  async saveUpdates({ on }) { S.updates = !!on; saveSettings(); return appState(); },
  // Nur feste Adressen, die Seite kann keine eigene Adresse öffnen
  async open({ what, code }) {
    // Siri: Wort für das Argument kopieren und Gongs Einstellungen in Scriptable öffnen, dort gibt es "Add to Siri"
    if (what === "shortcut") { const link = shortcutLink(code); if (link) Safari.open(link); return {}; }
    if (what === "siri") {
      if (QUESTIONS.some(q => q[0] === code)) Pasteboard.copyString(code);
      Safari.open(`scriptable:///open/${encodeURIComponent(Script.name())}?openSettings=true`);
      return {};
    }
    Safari.open(what === "shortcuts" ? "shortcuts://create-shortcut" : what === "automation" ? "shortcuts://" : `https://github.com/${REPO}${what === "issue" ? "/issues/new/choose" : what === "changes" ? "/blob/main/CHANGELOG.md" : ""}`);
    return {};
  },
  // Für Tester: was Sdui geschickt hat, nur Anzahl und Art der Stunden je Tag, ohne Namen, Fächer oder Login
  async diagnose() { Pasteboard.copyString(`Gong ${VERSION}${BETA ? " Beta" : ""}, ${toInt(new Date())}\n${JSON.stringify(isLanis() ? store.lanisLog || {} : isIserv() ? store.iservLog || {} : isEdu() ? store.eduLog || {} : isApp() ? store.appLog || {} : { ...store.sduiLog, plan: store.sdui || {} })}`); return {}; },
  async finish() { S.ready = true; saveSettings(); return appState(); },
  async logout() {
    useMain();
    await forgetKids([...S.kids, ...S.accounts]);
    for (const k of [KEY_USER, KEY_PASS, KEY_TOKEN, KEY_DEVICE]) if (Keychain.contains(k)) Keychain.remove(k);
    for (const f of Object.values(FILES)) if (fm.fileExists(f)) fm.remove(f);
    await unplan(["gong-abend", "gong-morgen", ...(store.planned || [])]);
    S = { ...defaults(), start: { ok: true, tries: 0 } };
    setLang(S.lang);
    saveSettings();
    store = emptyCache();
    extra = emptyExtra();
    return appState();
  },
};

const pause = ms => new Promise(done => Timer.schedule(ms, false, done));
// Werte sicher in die Seite einsetzen
const inline = value => JSON.stringify(value).replace(/</g, "\\u003c").replace(/[\u2028\u2029]/g, "");

// Während Scriptable die Seite einblendet, darf kein JavaScript ausgewertet werden, sonst bleibt der Bildschirm weiß.
// Deshalb steckt der Anfangszustand schon im HTML, und Antworten warten, bis die Seite sicher steht.
const SETTLE = 1200;
async function runApp(query = {}) {
  if (query.kind) useKid(query.kind);
  const web = new WebView(), closed = { closed: true };
  const open = query.day || query.tab ? { day: Number(query.day) || 0, tab: String(query.tab || "") } : null;
  const html = APP_HTML.replace("/*ICONS*/", () => iconCSS()).replace("/*START*/null", () => inline({ ...appState(open), notice: query.kind && !MULTI && !shownKid() ? tr(KIDS_BETA) : "" }));
  const listen = () => web.evaluateJavaScript("Gong.next(completion)", true);
  // Hat beim letzten Start niemand die Seite berührt, war sie wohl leer: dann die andere Reihenfolge versuchen
  const start = S.start || { ok: false, tries: 0 }, presentFirst = !start.ok && start.tries % 2 === 1;
  S.start = { ok: start.ok, tries: start.ok ? 0 : start.tries + 1 };
  saveSettings();

  let done, waiting;
  if (presentFirst) {
    done = web.present(true).then(() => closed);
    await pause(SETTLE);
    await web.loadHTML(html);
    waiting = listen();
  } else {
    await web.loadHTML(html);
    waiting = listen();
    done = web.present(true).then(() => closed);
  }
  const steady = pause(SETTLE);

  try {
    for (;;) {
      const raw = await Promise.race([done, waiting]);
      if (raw === closed) return;
      const { id, t, data = {} } = JSON.parse(raw);
      await steady;
      if (t === "touched") {
        if (!S.start || !S.start.ok) { S.start = { ok: true, tries: 0 }; saveSettings(); }
      } else {
        let reply;
        try { reply = ACTIONS[t] ? await ACTIONS[t](data) : { error: tr("Unbekannte Aktion") }; } catch (e) { console.error(String(e)); reply = { error: explain(e) }; }
        if (await Promise.race([done, web.evaluateJavaScript(`Gong.reply(${id}, ${inline(reply)}); "ok"`)]) === closed) return;
      }
      waiting = listen();
    }
  } catch (e) {
    console.error(String(e));
    const a = new Alert();
    a.title = tr("Gong wurde unterbrochen");
    a.message = `${(e && e.message) || e}\n\n${tr("Starte das Script noch mal. Passiert es wieder, melde diesen Text bitte auf GitHub:")} github.com/${REPO}/issues`;
    a.addCancelAction("OK");
    await a.presentAlert();
  }
}

// ---------- Start ----------
async function refresh(all, quick = null) {
  if (!hasLogin() || S.blocked) return "";
  try {
    await update(toInt(new Date()), all, null, quick);
    await notify(buildView(new Date()));
    saveSettings();
    saveCache();
    return "";
  } catch (e) {
    console.warn(String(e));
    // Nach einem falschen Passwort nicht weiter probieren, sonst sperrt das Portal das Konto oder schickt immer neue Codes
    // Fehlt nur bei einem anderen Kind eine Auswahl, läuft Gong für das erste weiter
    if (["LOGIN", "CODE", "CAPTCHA"].includes(e.message) || (e.message === "WAHL" && (!KID || ACC))) { S.blocked = true; saveSettings(); }
    const hint = (e.classes || []).length ? " " + tr("Melde dich unter Mehr → Ändern noch mal an, dann kannst du deine Klasse auswählen.") : "";
    return (e.message || String(e)) + hint;
  }
}

// Mehrere Widgets laden oft kurz nacheinander. Nur das erste fragt WebUntis, die anderen nehmen den frischen Plan
const FRESH = 4 * 60e3, SIRI_FRESH = 60e3, SIRI_WAIT = 6000;
// Fragen kommen aus der Kurzbefehle-App (Parameter) oder aus einem in Scriptable angelegten Siri-Kurzbefehl (Argument "frage")
const siriArgs = args.siriShortcutArguments || {};
let question = String(args.shortcutParameter || siriArgs.frage || siriArgs.question || Object.values(siriArgs)[0] || "").trim().toLowerCase();
if (config.runsInWidget) {
  // Aus 1.12.0 übrig: geplante Mitteilungen und Pläne der anderen Kinder würden sonst veralten
  if (!MULTI) await forgetKids(kidsInUse(S.kids));
  const family = config.widgetFamily || "medium", hit = findKid(args.widgetParameter);
  const other = otherKid(args.widgetParameter);
  if (hit) { useKid(hit.kid.id); NAME = kidLabel(hit.kid); }
  if (Date.now() - store.ok > FRESH) await refresh(false);
  const widget = createWidget(buildView(new Date()), family, { ...chosen(family, args.widgetParameter), other });
  // Antippen öffnet Gong gleich bei diesem Kind
  if (KID) widget.url = openLink();
  if (other) widget.url = BETA_PAGE;
  Script.setWidget(widget);
  // Erst wenn das Widget fertig ist, damit es nie auf Noten oder GitHub wartet
  await gradesLater();
  await notifyUpdate();
} else if (config.runsInNotification) {
  await notificationView();
} else if (question || config.runsWithSiri) {
  // Kurzbefehle: "check" prüft nur und meldet Änderungen, alles andere ist eine Frage an Gong.
  // Siri gibt Scripts nur wenige Sekunden. Dauert es länger, holt iOS Scriptable nach vorn.
  // Deshalb lädt Gong für eine Frage nur das Nötigste und antwortet spätestens nach SIRI_WAIT mit dem letzten Stand.
  const other = otherKid(question), hit = findKid(question) || !other && findKid(question, S.kids);
  if (hit) { useKid(hit.kid.id); question = hit.rest || "naechste"; }
  if (question === "check") {
    await refresh(false);
    for (const k of kidsInUse()) { useKid(k.id); if (KID) await refresh(false); }
    await notifyUpdate();
  }
  else if (!other && Date.now() - store.ok > SIRI_FRESH) {
    const code = questionCode(question || "naechste");
    await Promise.race([refresh(false, { extras: code === "hausaufgaben" ? ["homework"] : [] }), new Promise(r => Timer.schedule(SIRI_WAIT, false, r))]);
  }
  if (question !== "check") {
    const text = other ? tr(KIDS_BETA) : siriAnswer(question || "naechste", buildView(new Date()));
    Script.setShortcutOutput(text);
    // Aus der Kurzbefehle-App liest Siri das Ergebnis selbst vor, sonst würde es doppelt gesprochen
    if (config.runsWithSiri && !args.shortcutParameter) Speech.speak(text);
  }
} else {
  if (!MULTI) await forgetKids(kidsInUse(S.kids));
  await runApp(args.queryParameters || {});
}
Script.complete();
