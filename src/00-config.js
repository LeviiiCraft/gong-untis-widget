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
