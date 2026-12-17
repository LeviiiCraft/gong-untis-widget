// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: yellow; icon-glyph: bell;

// Gong: Stundenplan-Widgets für WebUntis. Inoffiziell, nicht mit der Untis GmbH verbunden.
// Diese Datei wird aus src/ gebaut (node build.mjs).

const VERSION = "1.1.0";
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
  [/deutsch|^(d|de|deu)\b/, "Deutsch", "Deutsch", 0, "text.book.closed.fill"],
  [/mathe|^(m|ma|mat)\b/, "Mathe", "Mathe", 6, "x.squareroot"],
  [/englis|^(e|en|eng)\b/, "Englisch", "Englisch", 2, "globe.europe.africa.fill"],
  [/franz|^(f|fr|frz)\b/, "Französisch", "Franz.", 7, "quote.bubble.fill"],
  [/latein|^(l|lat)\b/, "Latein", "Latein", 11, "character.book.closed.fill"],
  [/spanis|^(spa|span)\b/, "Spanisch", "Spanisch", 1, "quote.bubble.fill"],
  [/chemie|^(c|ch|che)\b/, "Chemie", "Chemie", 5, "flask.fill"],
  [/physik|^(ph|phy)\b/, "Physik", "Physik", 8, "atom"],
  [/biolog|^(b|bi|bio)\b/, "Biologie", "Bio", 3, "leaf.fill"],
  [/geschicht|^(g|ge|ges|gesch)\b/, "Geschichte", "Gesch.", 10, "building.columns.fill"],
  [/geogra|erdkunde|^(geo|ek|gwk)\b/, "Geographie", "Geo", 3, "map.fill"],
  [/politi|sozialk|^(pol|powi|sk|gk|wbs)\b/, "Politik", "Politik", 1, "person.3.fill"],
  [/wirtschaft|^(wi|wir|bwl|vwl|rw)\b/, "Wirtschaft", "Wirt.", 13, "eurosign.circle.fill"],
  [/informatik|^(inf|if|info|it)\b/, "Informatik", "Info", 14, "desktopcomputer"],
  [/ethik|philos|^(eth|et|pp)\b/, "Ethik", "Ethik", 11, "bubble.left.and.bubble.right.fill"],
  [/relig|^(rel|rk|rev|ev|kr|er)\b/, "Religion", "Reli", 11, "heart.fill"],
  [/musik|^(mu|mus)\b/, "Musik", "Musik", 9, "music.note"],
  [/kunst|^(bk|ku|kun|be)\b/, "Kunst", "Kunst", 9, "paintpalette.fill"],
  [/sport|^(s|sp|spo|bsp)\b/, "Sport", "Sport", 12, "figure.run"],
  [/technik|werken|^(te|nwt|aes)\b/, "Technik", "Technik", 14, "hammer.fill"],
  [/psycho|^(psy|pu)\b/, "Psychologie", "Psycho", 9, "heart.fill"],
  [/theater|^(dsp|th)\b/, "Theater", "Theater", 0, "theatermasks.fill"],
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
};

const DEFAULT_SETTINGS = {
  school: null, person: null, demo: false, blocked: false, ready: false,
  subjects: {}, teachers: {}, views: {}, push: { changes: true, evening: true, hour: 19 }, updates: true,
};
