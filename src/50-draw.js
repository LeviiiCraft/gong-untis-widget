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
