// Rewind Patrol: the pen everything is drawn with. Shapes are SVG path strings, shaded as if the light comes from the
// upper left: a dark outline, a three-tone fill, a lit edge and a shaded edge.
const TAU = Math.PI * 2;
const INK = '#1c1024';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

const rgb = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], t))).join()})`; };
const tone = (c, k) => (k >= 0 ? mix(c, '#fff2d0', k) : mix(c, '#22103a', -k)); // lit warm, shaded violet
const alpha = (c, a) => `rgba(${rgb(c).join()},${a})`;

const paths = new Map();
function shapeOf(d) {
  let s = paths.get(d);
  if (!s) {
    const n = d.match(/-?\d*\.?\d+/g).map(Number), xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2);
    s = { p: new Path2D(d), x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
    if (paths.size < 4000) paths.set(d, s); // moving limbs make new paths every frame: don't keep them all
  }
  return s;
}
const METAL = [0.1, 0.65, 0.05, -0.3, 0.25, -0.45];
const SOFT = [0.3, 0.06, -0.38];

// One solid part. o.metal: polished; o.line: outline width (0 = none); o.rim, o.shade: strength of the lit and shaded edges.
function part(g, d, col, o = {}) {
  const { p, x0, x1, y0, y1 } = shapeOf(d), line = o.line ?? 2.4, stops = o.metal ? METAL : SOFT;
  if (line) { g.lineJoin = g.lineCap = 'round'; g.strokeStyle = o.ink ?? INK; g.lineWidth = line; g.stroke(p); }
  const f = o.flat ? null : g.createLinearGradient(x0, y0, lerp(x0, x1, 0.75), y1);
  if (f) stops.forEach((k, i) => f.addColorStop(i / (stops.length - 1), tone(col, k)));
  g.fillStyle = f ?? col;
  g.fill(p);
  if (o.flat) return;
  const r = Math.min(3, (x1 - x0) * 0.12);
  g.save();
  g.clip(p);
  g.lineWidth = r * 2.4;
  g.strokeStyle = alpha('#1c0a30', o.shade ?? 0.3);
  g.translate(-r, -r); g.stroke(p); g.translate(r, r);
  g.lineWidth = r * 1.1;
  g.strokeStyle = alpha('#fff4d8', o.rim ?? (o.metal ? 0.75 : 0.4));
  g.translate(r * 0.45, r * 0.45); g.stroke(p); g.translate(-r * 0.45, -r * 0.45);
  if (o.inside) o.inside(g);
  g.restore();
}
const oval = (x, y, rx, ry = rx) => `M${x - rx},${y} C${x - rx},${y - ry * 0.552} ${x - rx * 0.552},${y - ry} ${x},${y - ry} C${x + rx * 0.552},${y - ry} ${x + rx},${y - ry * 0.552} ${x + rx},${y} C${x + rx},${y + ry * 0.552} ${x + rx * 0.552},${y + ry} ${x},${y + ry} C${x - rx * 0.552},${y + ry} ${x - rx},${y + ry * 0.552} ${x - rx},${y} Z`;
const box = (x, y, w, h) => `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`;

function line(g, d, col, w = 1.4, a = 1) {
  g.save(); g.globalAlpha *= a; g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(d)); g.restore();
}
function spot(g, x, y, rx, ry, col, a = 1) { g.save(); g.globalAlpha *= a; g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); g.restore(); }
function glow(g, x, y, r, col, a = 1) {
  const f = g.createRadialGradient(x, y, 0, x, y, r);
  f.addColorStop(0, alpha(col, a)); f.addColorStop(0.4, alpha(col, a * 0.35)); f.addColorStop(1, alpha(col, 0));
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
}
// A rounded limb through points [[x, y, width], ...], thick to thin, with its own light and shade.
function limb(g, pts, col, o = {}) {
  const run = (grow, dx, dy, k, style) => {
    g.strokeStyle = style; g.lineCap = g.lineJoin = 'round';
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0, w0] = pts[i - 1], [x1, y1, w1 = w0] = pts[i];
      g.lineWidth = (w0 + w1) / 2 * k + grow;
      g.beginPath(); g.moveTo(x0 + dx, y0 + dy); g.lineTo(x1 + dx, y1 + dy); g.stroke();
    }
  };
  const w = pts[0][2];
  run(o.line ?? 2.4, 0, 0, 1, INK);
  run(0, 0, 0, 1, tone(col, -0.32));
  run(0, -w * 0.09, -w * 0.05, 0.78, tone(col, 0.05));
  run(0, -w * 0.2, -w * 0.08, 0.3, tone(col, o.metal ? 0.6 : 0.28));
}
const seeded = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
