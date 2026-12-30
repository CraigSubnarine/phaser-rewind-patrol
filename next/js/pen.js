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

// ---- the pen for people, seen from above: flat planes with hard shadows and thin lit edges, like cut metal and cloth ----
// o.d: how deep the shaded edge is; o.metal: polished streaks; o.wear: scratches; o.on(g): drawn inside the shape.
function slab(g, d, col, o = {}) {
  const { p, x0, x1, y0, y1 } = shapeOf(d), w = Math.min(x1 - x0, y1 - y0), k = o.d ?? clamp(w * 0.2, 1, 6);
  g.lineJoin = 'round'; g.strokeStyle = o.ink ?? tone(col, -0.82); g.lineWidth = o.line ?? 1.9; g.stroke(p);
  g.fillStyle = col; g.fill(p);
  g.save(); g.clip(p);
  if (o.metal) { const s = (x1 - x0) * 0.16, m = lerp(x0, x1, 0.3), h = y1 - y0; g.fillStyle = tone(col, 0.5); g.beginPath(); g.moveTo(m, y0); g.lineTo(m + s, y0); g.lineTo(m + s - h * 0.35, y1); g.lineTo(m - h * 0.35, y1); g.fill(); g.fillStyle = tone(col, -0.22); g.fillRect(lerp(x0, x1, 0.68), y0, x1 - x0, h); }
  o.on?.(g);
  g.strokeStyle = alpha('#160a24', 0.42); g.lineWidth = k * 2; g.translate(-k * 0.35, -k * 0.5); g.stroke(p); g.translate(k * 0.35, k * 0.5);
  g.strokeStyle = tone(col, o.metal ? 0.75 : 0.42); g.lineWidth = 1.5; g.translate(0.8, 0.9); g.stroke(p); g.translate(-0.8, -0.9);
  if (o.wear) { const R = seeded(o.wear * 131); for (let i = 0; i < 5; i++) { const x = lerp(x0, x1, R()), y = lerp(y0, y1, R()), a = R() * 0.8 - 0.4; g.strokeStyle = R() < 0.5 ? alpha('#160a24', 0.4) : alpha('#fff6e0', 0.45); g.lineWidth = 0.7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); g.stroke(); } }
  g.restore();
}
// An arm from above: straight tapered plates, not tubes. pts [[x, y, width], ...]
function arm(g, pts, col, o = {}) {
  for (const [x, y, w] of pts.slice(1, -1)) slab(g, ngon(x, y, w * 0.56, 7, 0.4), o.cols?.[0] ?? col, { metal: o.metal, d: 1.5 }); // elbows
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay, aw] = pts[i - 1], [bx, by, bw] = pts[i], l = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / l, ny = (bx - ax) / l;
    slab(g, `M${ax + nx * aw / 2},${ay + ny * aw / 2} L${bx + nx * bw / 2},${by + ny * bw / 2} L${bx - nx * bw / 2},${by - ny * bw / 2} L${ax - nx * aw / 2},${ay - ny * aw / 2} Z`, o.cols?.[i - 1] ?? col, { metal: o.metal });
  }
}
const ngon = (x, y, r, n, a0 = 0, sy = 1) => 'M' + Array.from({ length: n }, (_, i) => { const a = a0 + i / n * TAU; return `${(x + Math.cos(a) * r).toFixed(2)},${(y + Math.sin(a) * r * sy).toFixed(2)}`; }).join(' L') + ' Z';
