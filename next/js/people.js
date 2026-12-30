// Everyone on the road, seen from straight above, centred on their head at (0, 0). Soldiers and bosses face down the
// screen, Vega faces up it. `p` is the step of the walk, 0 to 1. A soldier's shoulders are 60 units across, and that
// circle is what a shot has to hit; for Vega it's only the head.
const SKIN = '#b98058', DARKSKIN = '#94603c', STEEL = '#a4b0c0', GOLD = '#c9963a', BRONZE = '#a5683a', LEATHER = '#5e3b26', WOOD = '#7d5230';
const HIT = { G: 29, S: 28, H: 37, C: 28, boss: 74, vega: 15 };

// Feet, swinging fore and aft under the body. f: which way is forward (1 down, -1 up)
function feet(g, p, x, len, f, draw) { for (const s of [-1, 1]) draw(s * x, Math.sin(p * TAU + (s > 0 ? Math.PI : 0)) * len + f * 5, s); }
const caliga = (g, f = 1) => (x, y) => { slab(g, `M${x - 6},${y - 11 * f} L${x + 6},${y - 11 * f} L${x + 7},${y + 8 * f} L${x + 3},${y + 14 * f} L${x - 3},${y + 14 * f} L${x - 7},${y + 8 * f} Z`, LEATHER); for (const k of [-4, 2, 7]) line(g, `M${x - 6},${y + k * f} L${x + 6},${y + k * f}`, '#d8a878', 1.4, 0.8); };
const hand = (g, x, y, col = SKIN) => { slab(g, `M${x - 5},${y - 4} L${x + 3},${y - 5} L${x + 6},${y} L${x + 4},${y + 5} L${x - 4},${y + 5} L${x - 6},${y + 1} Z`, col); for (const k of [-2, 1]) line(g, `M${x + k},${y + 1} L${x + k},${y + 5}`, '#3a1a10', 0.9, 0.7); };
const shaft = (g, x, y0, y1, w = 3.4, col = WOOD) => { slab(g, box(x - w / 2, y0, w, y1 - y0), col, { d: 1 }); for (let y = y0 + 6; y < y1 - 4; y += 11) line(g, `M${x - w / 2 + 0.6},${y} l${w * 0.5},3`, '#2c160c', 0.7, 0.6); };
// The brow, nose and jaw that show past the front of a helmet.
const chin = (g, y, skin = SKIN, beard) => { slab(g, `M-9,${y - 6} L9,${y - 6} L8,${y + 3} L4,${y + 8} L-4,${y + 8} L-8,${y + 3} Z`, beard ?? skin); if (beard) slab(g, `M-7,${y - 6} L7,${y - 6} L5,${y + 1} L-5,${y + 1} Z`, skin); slab(g, `M-2,${y - 4} L2,${y - 4} L2.6,${y + 3} L-2.6,${y + 3} Z`, tone2(skin, 0.08), { d: 0.8, line: 1 }); };
const tone2 = (c, k) => '#' + rgb(c).map(v => Math.round(clamp(v + 255 * k, 0, 255)).toString(16).padStart(2, '0')).join('');
// A horsehair crest: a comb of separate tufts between two points.
function crest(g, x0, y0, x1, y1, w, col, n = 9) {
  const l = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / l, uy = (y1 - y0) / l, R = seeded(n * 7);
  const P = []; for (let i = 0; i <= n; i++) { const k = i / n, b = w * (0.62 + 0.38 * Math.sin(k * Math.PI)); P.push([lerp(x0, x1, k), lerp(y0, y1, k), b]); }
  const edge = s => P.flatMap(([x, y, b], i) => { const o = [x - uy * b * s, y + ux * b * s]; if (i === n) return [o]; const q = P[i + 1], m = (b + q[2]) / 2 * 0.74; return [o, [lerp(x, q[0], 0.55) - uy * m * s, lerp(y, q[1], 0.55) + ux * m * s]]; });
  slab(g, 'M' + [...edge(1), ...edge(-1).reverse()].map(q => q.map(v => v.toFixed(1)).join()).join(' L') + ' Z', col, { d: w * 0.35 });
  for (let i = 0; i < n * 3; i++) { const k = R(), s = R() * 1.7 - 0.85, x = lerp(x0, x1, k), y = lerp(y0, y1, k), b = w * 0.8 * s; line(g, `M${x - uy * b * 0.2},${y + ux * b * 0.2} L${x - uy * b + ux * 2},${y + ux * b + uy * 2}`, tone(col, s < 0 === uy > 0.5 ? 0.35 : -0.5), 1, 0.8); }
  line(g, `M${x0},${y0} L${x1},${y1}`, tone(col, -0.7), 1.6, 0.8);
}
// A cloak trailing behind (up the screen) with folds that swing.
function cloak(g, p, w, y0, len, col, trim) {
  const s = Math.sin(p * TAU) * 3, b = [-1, -0.62, -0.25, 0.14, 0.52, 1].map((k, i) => [k * w * 1.06 + s, y0 - len + (i % 2 ? 7 : 0) + Math.abs(k) * 9]);
  slab(g, `M${-w},${y0} L${b.map(q => q.map(v => v.toFixed(1)).join()).join(' L')} L${w},${y0} Z`, col, { d: 4, on: g => { b.slice(1, -1).forEach(([x, y], i) => { g.fillStyle = tone(col, i % 2 ? 0.16 : -0.34); g.beginPath(); g.moveTo(x * 0.55, y0); g.lineTo(x - 5, y); g.lineTo(x + 6, y); g.fill(); }); } });
  if (trim) line(g, `M${b.map(q => q.map(v => v.toFixed(1)).join()).join(' L')}`, trim, 2.4);
}

// ---- Rome's army ----
function legionary(g, p) {
  const s = Math.sin(p * TAU) * 2.5;
  cloak(g, p, 19, -4, 27, '#a82434');
  feet(g, p, 10, 13, 1, caliga(g));
  slab(g, 'M-20,-10 L20,-10 L22,12 L15,18 L7,15 L0,19 L-7,15 L-15,18 L-22,12 Z', '#8e2430'); for (const x of [-14, -7, 0, 7, 14]) slab(g, `M${x - 2.6},8 L${x + 2.6},8 L${x + 2.2},19 L${x},21 L${x - 2.2},19 Z`, LEATHER, { d: 0.8 });
  g.save(); g.rotate(s * 0.02);
  // back plates and laced spine
  slab(g, 'M-21,-13 L-12,-19 L12,-19 L21,-13 L20,10 L11,15 L-11,15 L-20,10 Z', STEEL, { metal: true, wear: 3 });
  for (const y of [-12, -5, 9]) line(g, `M-20,${y} L20,${y}`, '#2c3444', 1.4, 0.9);
  // spear arm
  const hy = 17 + s;
  arm(g, [[-25, 0, 13], [-31, 10, 10], [-30, hy, 8]], SKIN); shaft(g, -30.5, hy - 46, hy + 26); slab(g, box(-33, hy + 14, 5, 9), BRONZE, { d: 1 });
  line(g, `M-30.5,${hy + 26} L-30.5,${hy + 42}`, '#39424f', 2.8); slab(g, `M-34,${hy + 40} L-27,${hy + 40} L-30.5,${hy + 56} Z`, '#b8c4d2', { metal: true }); hand(g, -30, hy);
  // overlapping shoulder plates
  for (const k of [-1, 1]) for (const [i, w] of [[0, 30], [1, 25], [2, 19]]) slab(g, `M${k * 9},${-14 + i} L${k * (w - 3)},${-13 + i * 2} L${k * w},${-4 + i} L${k * w},${7 - i} L${k * (w - 4)},${13 - i * 2} L${k * 9},${11 - i} Z`, STEEL, { metal: true, wear: 5 + i });
  for (const k of [-1, 1]) for (const y of [-6, 5]) slab(g, ngon(k * 14, y, 1.7, 5), GOLD, { d: 0.5, line: 1 });
  arm(g, [[25, 3, 13], [30, 16, 10], [17, 33, 8]], SKIN);
  // the shield, a curved board held out in front
  slab(g, 'M-8,24 L2,29 L14,31 L26,29 L36,23 L37,31 L27,38 L14,41 L1,38 L-9,32 Z', '#a32a34', { d: 3, wear: 9 }); line(g, 'M-7.6,25.4 L2,30 L14,32 L26,30 L35.6,24.6', GOLD, 2); for (const x of [3, 25]) line(g, `M${x - 4},33 L${x},36 L${x + 4},33`, '#e8c060', 1.6);
  slab(g, 'M9,30 L19,30 L20,39 L17,44 L11,44 L8,39 Z', STEEL, { metal: true });
  g.restore();
  // head: neck guard behind, brow band and cheek plates in front
  slab(g, 'M-13,-8 L-10,-20 L10,-20 L13,-8 Z', STEEL, { metal: true }); line(g, 'M-10,-16 L10,-16', '#39424f', 1.2); chin(g, 14);
  for (const k of [-1, 1]) slab(g, `M${k * 13},4 L${k * 14},13 L${k * 8},20 L${k * 7},10 Z`, STEEL, { metal: true });
  slab(g, 'M-14,-6 L-8,-14 L8,-14 L14,-6 L15,6 L8,14 L-8,14 L-15,6 Z', '#9aa6b6', { metal: true, wear: 2 }); slab(g, 'M-16,7 L-9,13 L9,13 L16,7 L15,13 L8,18 L-8,18 L-15,13 Z', GOLD, { metal: true });
  crest(g, 0, -20, 0, 14, 6, '#a82434');
}

function sagittarius(g, p, act = 0) {
  const s = Math.sin(p * TAU) * 2.5, sk = DARKSKIN;
  feet(g, p, 9, 13, 1, (x, y) => { slab(g, `M${x - 6},${y - 11} L${x + 6},${y - 11} L${x + 6},${y + 9} L${x},${y + 15} L${x - 6},${y + 9} Z`, '#4a3a28'); line(g, `M${x - 5},${y} L${x + 5},${y + 1} M${x - 5},${y - 5} L${x + 5},${y - 4}`, '#a88a60', 1.2); });
  slab(g, 'M-19,-12 L19,-12 L23,12 L14,19 L5,16 L-6,19 L-15,16 L-22,12 Z', '#4c7d50', { d: 4 }); line(g, 'M-21,11 L-14,15 L-6,17 L5,14 L14,17 L21,11', GOLD, 1.8);
  // quiver across the back
  g.save(); g.translate(11, -13); g.rotate(0.75); slab(g, 'M-6,-14 L6,-14 L5,15 L-5,15 Z', LEATHER, { d: 2 }); for (const y of [-6, 6]) slab(g, box(-6, y, 12, 3), GOLD, { d: 0.8 }); for (const x of [-4, 0, 4]) { line(g, `M${x},-14 L${x},-22`, WOOD, 1.6); slab(g, `M${x - 2},-26 L${x + 2},-26 L${x + 1.6},-17 L${x - 1.6},-17 Z`, '#d8d0c0', { d: 0.8, line: 1 }); } g.restore();
  // scale armour
  slab(g, 'M-22,-10 L-13,-16 L13,-16 L22,-10 L21,9 L12,14 L-12,14 L-21,9 Z', BRONZE, { d: 3, on: g => { for (let r = -3; r < 4; r++) for (let c = -5; c < 6; c++) { const x = c * 4.8 + (r % 2 ? 2.4 : 0), y = r * 4.6; g.fillStyle = tone(BRONZE, (r + c) % 3 ? 0.12 : 0.34); g.beginPath(); g.moveTo(x - 2.2, y - 2); g.lineTo(x + 2.2, y - 2); g.lineTo(x + 2.2, y + 1); g.lineTo(x, y + 3.4); g.lineTo(x - 2.2, y + 1); g.fill(); } } });
  const by = 32, pull = act * 15; // the bow, level in front of the body
  arm(g, [[-23, 0, 12], [-25, 15, 9.5], [-8, by - 2, 7.5]], sk); arm(g, [[23, 0, 12], [28, 11, 9.5], [act ? 5 : 16, by - 9 - pull * 0.6, 7.5]], sk);
  for (const k of [-1, 1]) slab(g, `M${k * 10},-14 L${k * 24},-11 L${k * 29},-1 L${k * 26},9 L${k * 12},10 Z`, '#4c7d50', { d: 3 });
  const bow = 'M-34,19 L-29,26 L-17,33 L-4,36 L4,36 L17,33 L29,26 L34,19 L32,17 L26,23 L15,29 L4,32 L-4,32 L-15,29 L-26,23 L-32,17 Z';
  line(g, `M-33,18 L0,${20 - pull} L33,18`, '#efe6d0', 1.1); slab(g, bow, '#80461f', { d: 1.6 }); for (const k of [-1, 1]) slab(g, `M${k * 15},28 L${k * 20},26 L${k * 21},31 L${k * 16},34 Z`, GOLD, { d: 0.8 }); slab(g, box(-5, 31, 10, 6), LEATHER, { d: 1 });
  if (act) { line(g, `M0,${20 - pull} L0,48`, '#2a160c', 3.4); line(g, `M0,${20 - pull} L0,48`, '#e0cba0', 1.8); slab(g, 'M-4.4,46 L4.4,46 L0,58 Z', '#e8485c', { d: 1 }); hand(g, 1, 21 - pull, sk); }
  hand(g, -4, by, sk);
  // hood of mail, then a ridged pointed helmet
  slab(g, 'M-14,-9 L-8,-20 L8,-20 L14,-9 L14,8 L-14,8 Z', '#5b6470', { d: 3, on: g => { for (let i = 0; i < 40; i++) spot(g, -12 + i * 7 % 25, -18 + i * 5 % 26, 0.9, 0.9, '#aeb8c4', 0.7); } }); chin(g, 13, sk, '#2a1c16');
  slab(g, ngon(0, 0, 14.5, 8, TAU / 16), '#9c6336', { d: 0.1 }); for (let i = 0; i < 8; i++) { const a = TAU / 16 + i / 8 * TAU, b = a + TAU / 8, m = (a + b) / 2, lit = -Math.cos(m - 0.9); g.fillStyle = tone(BRONZE, clamp(lit * 0.5, -0.5, 0.5)); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 13.6, Math.sin(a) * 13.6); g.lineTo(Math.cos(b) * 13.6, Math.sin(b) * 13.6); g.fill(); }
  line(g, ngon(0, 0, 12.4, 8, TAU / 16), GOLD, 2); slab(g, ngon(0, 0, 3.4, 6), GOLD, { metal: true });
}

function praetorian(g, p) {
  const s = Math.sin(p * TAU) * 2.5;
  cloak(g, p, 30, -4, 44, '#4b2f72', '#a07a34');
  feet(g, p, 13, 14, 1, (x, y) => { slab(g, `M${x - 8},${y - 12} L${x + 8},${y - 12} L${x + 8},${y + 8} L${x + 3},${y + 17} L${x - 3},${y + 17} L${x - 8},${y + 8} Z`, GOLD, { metal: true }); line(g, `M${x},${y - 6} L${x},${y + 15}`, '#5a3a10', 1.4); });
  slab(g, 'M-26,-12 L26,-12 L29,14 L18,21 L-18,21 L-29,14 Z', '#38224e'); for (let x = -20; x <= 20; x += 8) slab(g, `M${x - 3.2},10 L${x + 3.2},10 L${x + 2.6},24 L${x},27 L${x - 2.6},24 Z`, '#2c2230', { d: 1 }), slab(g, ngon(x, 20, 1.6, 5), GOLD, { d: 0.4, line: 0.8 });
  slab(g, 'M-28,-14 L-15,-21 L15,-21 L28,-14 L27,12 L14,18 L-14,18 L-27,12 Z', '#2c2836', { metal: true, d: 4, wear: 11 }); line(g, 'M-20,-6 L-8,-12 L0,-8 L8,-12 L20,-6', GOLD, 2);
  const hy = 22 + s; // drawn gladius
  slab(g, `M-41,${hy + 6} L-34,${hy + 6} L-34,${hy + 40} L-37.5,${hy + 50} L-41,${hy + 40} Z`, '#b9c4d4', { metal: true }); line(g, `M-37.5,${hy + 8} L-37.5,${hy + 40}`, '#4a5464', 1.3); slab(g, box(-46, hy + 3, 17, 5), GOLD, { metal: true });
  arm(g, [[-31, 0, 16], [-39, 12, 13], [-38, hy, 10]], SKIN); slab(g, `M-45,${hy - 12} L-32,${hy - 12} L-33,${hy - 2} L-43,${hy - 2} Z`, GOLD, { metal: true }); hand(g, -37, hy + 2);
  arm(g, [[31, 0, 16], [38, 17, 13], [20, 40, 10]], SKIN);
  slab(g, 'M-6,30 L4,36 L18,39 L32,37 L43,30 L45,38 L34,47 L18,50 L3,47 L-8,38 Z', '#4b2f72', { d: 3.4, wear: 13 }); line(g, 'M-5.6,31.6 L4,37.4 L18,40.4 L32,38.4 L42.4,31.6', GOLD, 2.4); for (const x of [3, 33]) line(g, `M${x - 5},41 L${x},44 L${x + 5},41`, '#e8c060', 1.8); slab(g, ngon(18, 44, 7, 8, 0.4), GOLD, { metal: true });
  for (const k of [-1, 1]) { slab(g, `M${k * 11},-19 L${k * 28},-18 L${k * 38},-6 L${k * 38},7 L${k * 29},15 L${k * 12},15 Z`, '#3a3246', { metal: true, d: 4 }); slab(g, `M${k * 13},-16 L${k * 26},-15 L${k * 33},-5 L${k * 33},5 L${k * 26},11 L${k * 13},11 Z`, GOLD, { metal: true, wear: 17 }); line(g, `M${k * 19},-13 L${k * 20},9 M${k * 26},-12 L${k * 27},8`, '#5a3a10', 1.4); }
  slab(g, 'M-16,-10 L-12,-24 L12,-24 L16,-10 Z', GOLD, { metal: true }); chin(g, 17); for (const k of [-1, 1]) slab(g, `M${k * 15},5 L${k * 16},16 L${k * 9},24 L${k * 8},12 Z`, GOLD, { metal: true });
  slab(g, 'M-17,-7 L-9,-17 L9,-17 L17,-7 L17,7 L9,16 L-9,16 L-17,7 Z', GOLD, { metal: true, wear: 19 }); slab(g, 'M-19,8 L-10,15 L10,15 L19,8 L18,14 L10,21 L-10,21 L-18,14 Z', '#4b2f72', { d: 2 }); line(g, 'M-17,12 L-10,18 L10,18 L17,12', GOLD, 1.8);
  crest(g, -31, -3, 31, -3, 8.5, '#262030', 13);
}

function gladiator(g, p, act = 0) {
  const s = Math.sin(p * TAU) * 3.5, sk = DARKSKIN;
  feet(g, p, 10, 15, 1, (x, y) => { slab(g, `M${x - 6},${y - 12} L${x + 6},${y - 12} L${x + 6},${y + 6} L${x},${y + 12} L${x - 6},${y + 6} Z`, BRONZE, { metal: true }); slab(g, `M${x - 5},${y + 7} L${x + 5},${y + 7} L${x + 4},${y + 15} L${x - 4},${y + 15} Z`, sk); });
  slab(g, `M-17,-8 L17,-8 L${19 + s},12 L${8 + s},21 L${-3 + s},17 L${-14 + s},20 L-18,10 Z`, '#b9ab8c', { d: 4 }); line(g, `M-8,4 L${-9 + s},18 M4,4 L${3 + s},18`, '#5a4a34', 1.4, 0.7);
  // bare back and shoulders
  slab(g, 'M-24,-9 L-14,-17 L14,-17 L24,-9 L20,8 L9,14 L-9,14 L-20,8 Z', sk, { d: 4, on: g => { g.fillStyle = tone(sk, 0.2); for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 3, -15); g.lineTo(k * 15, -13); g.lineTo(k * 13, -3); g.lineTo(k * 4, 1); g.fill(); } } }); line(g, 'M0,-17 L0,14', '#3a1c10', 1.8, 0.8); line(g, 'M-20,-11 L15,11', '#3a2010', 7); line(g, 'M-20,-11 L15,11', LEATHER, 4.6); for (const k of [0.1, 0.35, 0.7]) slab(g, ngon(lerp(-20, 15, k), lerp(-11, 11, k), 1.8, 5), GOLD, { d: 0.4, line: 0.8 });
  const hy = 20 + s + act * 9;
  arm(g, [[-23, -1, 15], [-31, 10, 12], [-28, hy, 9]], sk); shaft(g, -28, hy - 44, hy + 24, 4); // trident
  slab(g, `M-29.6,${hy + 22} L-26.4,${hy + 22} L-26.4,${hy + 29} L-19,${hy + 32} L-18,${hy + 46} L-20.6,${hy + 50} L-22.6,${hy + 46} L-22.6,${hy + 36} L-26.4,${hy + 35} L-26.4,${hy + 48} L-28,${hy + 55} L-29.6,${hy + 48} L-29.6,${hy + 35} L-33.4,${hy + 36} L-33.4,${hy + 46} L-35.4,${hy + 50} L-38,${hy + 46} L-37,${hy + 32} L-29.6,${hy + 29} Z`, act ? '#e8707c' : '#b9c4d4', { d: 1 }); hand(g, -28, hy, sk);
  arm(g, [[23, -1, 15], [32, 12, 13], [21, 31, 10]], BRONZE, { metal: true }); for (const k of [0.15, 0.5, 0.85]) line(g, `M${lerp(18, 26, k)},${lerp(6, 12, k)} L${lerp(29, 37, k)},${lerp(-2, 5, k)}`, '#2c140a', 1.5);
  slab(g, 'M11,-15 L26,-13 L31,-3 L28,7 L13,9 Z', BRONZE, { metal: true, wear: 21 }); slab(g, 'M9,25 L20,30 L33,26 L35,33 L21,39 L8,33 Z', '#2f6f8e', { d: 2.4 }); line(g, 'M9,26.6 L20,31.4 L33,27.6', GOLD, 1.8); slab(g, ngon(21, 34, 4.6, 7), GOLD, { metal: true });
  chin(g, 13, BRONZE); slab(g, ngon(0, 0, 21, 14, 0.1, 0.94), BRONZE, { metal: true, d: 3, wear: 23 }); line(g, ngon(0, 0, 18, 14, 0.1, 0.94), GOLD, 1.8); slab(g, ngon(0, -1, 13, 10, 0.2), '#b57a44', { metal: true, d: 3 }); // wide-brimmed helmet
  crest(g, 0, -20, 0, 11, 4.6, '#2f7fa8', 7);
}
// A bull from above, galloping up the screen.
function bullTop(g, p) {
  const s = Math.sin(p * TAU) * 6, c = '#5c3826'; for (const [x, y, k] of [[-13, -14, 1], [13, -14, -1], [-13, 24, -1], [13, 24, 1]]) slab(g, box(x - 4, y - 8 + s * k, 8, 16), tone2(c, -0.1), { d: 1.4 });
  slab(g, 'M-15,-20 L15,-20 L20,-4 L16,14 L18,30 L9,40 L-9,40 L-18,30 L-16,14 L-20,-4 Z', c, { d: 5, on: g => { g.fillStyle = '#e8dcc8'; g.beginPath(); g.moveTo(-6, 0); g.lineTo(9, -6); g.lineTo(14, 10); g.lineTo(2, 20); g.fill(); } }); line(g, `M0,40 L${s},54`, c, 3.4);
  slab(g, 'M-9,-22 L9,-22 L8,-42 L4,-49 L-4,-49 L-8,-42 Z', tone2(c, 0.05), { d: 2.4 }); for (const k of [-1, 1]) slab(g, `M${k * 7},-34 L${k * 18},-33 L${k * 27},-41 L${k * 26},-52 L${k * 20},-42 L${k * 8},-41 Z`, '#eadfc4', { d: 1.6 });
}
const SOLDIERS = { G: legionary, S: sagittarius, H: praetorian, C: gladiator };

// ---- Vega ---- a TV detective of about 1987: a loose pastel blazer with the sleeves shoved up, big feathered hair,
// mirror shades, white trousers. o: p step, kick 0..1, gear, look (the partner's colours), t for the glow
const LOOK = { coat: '#1fb8b4', fold: '#ff6fb0', shirt: '#fff4e4', legs: '#efe6dc', shoe: '#ffffff', hair: '#7a4620', streak: '#c98a40', skin: '#a8704a', trim: '#4ff0ff' };
const PARTNER_LOOK = { coat: '#9a5230', fold: '#f2c23a', shirt: '#f2c23a', legs: '#46689c', shoe: '#c8a070', hair: '#1e1418', streak: '#5a3c40', skin: '#6e4630', trim: '#ffd23b', curly: true };
function vega(g, o = {}) {
  const p = o.p ?? 0, kick = o.kick ?? 0, own = o.gear ?? {}, c = o.look ?? LOOK, s = Math.sin(p * TAU) * 2;
  feet(g, p, 10, 14, -1, (x, y) => { slab(g, `M${x - 7},${y + 16} L${x + 7},${y + 16} L${x + 6},${y - 2} L${x - 6},${y - 2} Z`, c.legs, { d: 2 }); slab(g, `M${x - 5},${y} L${x + 5},${y} L${x + 6},${y - 8} L${x + 3},${y - 16} L${x - 3},${y - 16} L${x - 6},${y - 8} Z`, c.shoe, { d: 2 }); line(g, `M${x - 4},${y - 6} L${x + 4},${y - 6}`, '#8a7888', 1.4); });
  // the tails of the blazer swing as they run
  slab(g, `M-19,-4 L19,-4 L${21 + s},15 L${9 + s},21 L${1 + s},16 L${-1 + s},16 L${-9 + s},21 L${-21 + s},15 Z`, tone2(c.coat, -0.12), { d: 3 });
  g.save(); g.rotate(s * 0.02);
  const y = -31 + kick * 6; // both hands forward on the pistol
  slab(g, `M4,${y + 4} L4,${y - 14} L12,${y - 14} L12,${y + 4} Z`, '#c6c2d6', { metal: true }); slab(g, `M3,${y - 13} L13,${y - 13} L12,${y - 19} L4,${y - 19} Z`, '#e84fc0', { d: 1 }); line(g, `M8,${y + 1} L8,${y - 10}`, '#4ff0ff', 2);
  for (const [sx, ex, hx, hy] of [[-22, -22, 3, y + 5], [22, 24, 12, y + 7]]) { // bare forearms out of pushed-up sleeves
    arm(g, [[ex, -15, 9], [hx, hy, 7]], c.skin); arm(g, [[sx, -1, 17], [ex, -14, 14]], c.coat);
    const k = Math.atan2(hy + 15, hx - ex); g.save(); g.translate(ex + Math.cos(k) * 4, -15 + Math.sin(k) * 4); g.rotate(k); slab(g, 'M-3,-8 L3,-7 L3,7 L-3,8 Z', c.fold, { d: 1.2 }); g.restore();
    if (sx < 0) { const wx = lerp(ex, hx, 0.72), wy = lerp(-15, hy, 0.72); g.save(); g.translate(wx, wy); g.rotate(k); slab(g, box(-2.2, -5, 4.4, 10), '#f2c23a', { metal: true, d: 0.8 }); g.restore(); }
  }
  hand(g, 5, y + 3, c.skin); hand(g, 11, y + 5, c.skin);
  // the blazer: big padded shoulders, a crease down the back, wide lapels round a T-shirt
  slab(g, 'M-29,-6 L-24,-14 L-12,-17 L12,-17 L24,-14 L29,-6 L28,5 L21,12 L11,16 L-11,16 L-21,12 L-28,5 Z', c.coat, { d: 5, on: g => { for (const k of [-1, 1]) { g.fillStyle = tone(c.coat, 0.26); g.beginPath(); g.moveTo(k * 13, -16); g.lineTo(k * 24, -13); g.lineTo(k * 27, -4); g.lineTo(k * 15, -3); g.fill(); g.fillStyle = tone(c.coat, -0.24); g.beginPath(); g.moveTo(k * 26, 2); g.lineTo(k * 15, 4); g.lineTo(k * 12, 15); g.lineTo(k * 22, 12); g.fill(); } } });
  line(g, 'M-16,-15 L-18,8 M16,-15 L18,8', tone(c.coat, -0.55), 1.5, 0.8);
  slab(g, 'M-9,-18 L9,-18 L7,-24 L-7,-24 Z', c.shirt, { d: 1.4 }); for (const k of [-1, 1]) slab(g, `M${k * 6},-25 L${k * 14},-20 L${k * 17},-11 L${k * 11},-8 Z`, tone2(c.coat, 0.07), { d: 1.4 });
  packTop(g, own, o.t ?? 0);
  g.restore();
  // just the nose and the front of the shades show past the hair
  slab(g, 'M-7,-12 L-6,-17 L-2,-18 L0,-21 L2,-18 L6,-17 L7,-12 Z', c.skin, { d: 1 });
  slab(g, 'M-14,-9 L-12,-16 L-3,-18.500 L3,-18.500 L12,-16 L14,-9 L11,-9 L10,-13 L-10,-13 L-11,-9 Z', '#15121f', { d: 0.5 }); line(g, 'M5,-17.300 L10,-15.900', '#e8ffff', 1.3);
  const ring = (n, r0, r1, x = 0, v = 0, sy = 1) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const a = i / n * Math.PI + 0.2, r = i % 2 ? r0 : r1; return `${(Math.cos(a) * r + x).toFixed(1)},${(Math.sin(a) * r * sy + v).toFixed(1)}`; }).join(' L') + ' Z';
  if (c.curly) { // a tight round crop: rings of curls
    slab(g, ring(15, 15, 17), c.hair, { d: 4 });
    for (const [r, n] of [[12.500, 13], [8, 9], [3.500, 5]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + r, x = Math.cos(a) * r, v = Math.sin(a) * r; g.strokeStyle = x + v < 2 ? c.streak : tone(c.hair, 0.16); g.lineWidth = 1.3; g.beginPath(); g.arc(x, v, 1.9, a, a + 4.2); g.stroke(); }
  } else { // big, blow-dried and swept back from a side parting, with a square tail at the neck
    slab(g, 'M-8,9 L-10,19 L-4,18 L-1,21 L3,18 L9,19 L8,9 Z', tone2(c.hair, -0.08), { d: 2 });
    slab(g, 'M-3,-16 L-10,-14 L-15,-8 L-17,-1 L-16,6 L-18,10 L-12,12 L-8,15 L0,14 L8,15 L12,12 L18,10 L16,5 L17,-1 L15,-8 L10,-14 L4,-16 Z', c.hair, { d: 4 });
    // each lock: from the parting, out and back
    for (const [d, col] of [['M-3,-13 Q-13,-11 -15,1 Q-12,4 -10,1 Q-9,-7 -2,-10 Z', 0.1], ['M-3,-9 Q-11,-4 -13,9 Q-9,11 -7,8 Q-7,0 -2,-5 Z', 0.02], ['M-2,-4 Q-6,3 -6,12 Q-2,13 0,11 Q-1,4 0,-1 Z', 0.12], ['M0,-13 Q11,-13 15,-3 Q14,1 11,0 Q8,-7 0,-9 Z', 0.04], ['M0,-8 Q9,-6 13,5 Q12,9 9,8 Q7,0 0,-4 Z', -0.03], ['M1,-2 Q6,3 7,12 Q4,13 2,11 Q2,5 0,2 Z', 0.06]]) { g.fillStyle = tone2(c.streak, col); g.fill(new Path2D(d)); line(g, d, tone(c.hair, -0.55), 1, 0.8); }
    line(g, 'M-12,-6 Q-9,-9 -5,-10 M5,-10.500 Q9,-9.500 11,-6', '#ffe6b0', 1.9, 0.85); line(g, 'M-1.500,-14 L-1,0', tone(c.hair, -0.6), 1.5, 0.9);
  }
}
// The backpack, behind the shoulders: the time drive's clock, and the gear you own.
function packTop(g, own, t) {
  if (own.longbow) { slab(g, 'M-34,30 L-26,22 L-12,17 L12,17 L26,22 L34,30 L31,32 L24,26 L11,21 L-11,21 L-24,26 L-31,32 Z', '#8a5228', { d: 1.2 }); line(g, 'M-32,31 L32,31', '#f4ead0', 1.1); }
  if (own.cannon) { slab(g, 'M14,12 L24,12 L25,36 L13,36 Z', '#3a3f4c', { metal: true, d: 2 }); slab(g, 'M12,8 L26,8 L25,13 L13,13 Z', GOLD, { metal: true, d: 1 }); }
  if (own.dynamite) for (const x of [-26, -21]) { slab(g, box(x, 16, 5, 16), '#c8303c', { d: 1 }); line(g, `M${x + 2.5},16 q-3,-4 1,-8`, '#e8d8b0', 1.3); }
  if (own.jetpack) for (const k of [-1, 1]) { glow(g, k * 21, 41, 12, '#6ab8ff', 0.8 + 0.2 * Math.sin(t * 20)); slab(g, box(k * 21 - 5, 12, 10, 24), '#e0e2ec', { metal: true, d: 2 }); slab(g, box(k * 21 - 5, 18, 10, 4), '#e08a34', { d: 0.8 }); }
  if (own.o2tank) for (const k of [-1, 1]) slab(g, `M${k * 11 - 4},14 L${k * 11 + 4},14 L${k * 11 + 4},40 L${k * 11},44 L${k * 11 - 4},40 Z`, k < 0 ? '#f0f0f4' : '#6ab8e0', { metal: true, d: 1.6 });
  if (own.torpedo) { slab(g, 'M-30,12 L-22,12 L-22,34 L-30,34 Z', '#d0d6ec', { metal: true, d: 1.6 }); slab(g, 'M-30,12 L-26,4 L-22,12 Z', '#c83a4e', { d: 1 }); }
  if (own.axes) for (const k of [-1, 1]) { line(g, `M${k * 4},40 L${k * 24},14`, INK, 4.4); line(g, `M${k * 4},40 L${k * 24},14`, '#a87848', 2.6); slab(g, `M${k * 19},15 L${k * 25},8 L${k * 33},14 L${k * 29},24 L${k * 23},20 Z`, '#c4d0de', { metal: true, d: 1.2 }); }
  if (own.pilum) for (let i = 0; i < own.pilum; i++) { g.save(); g.translate(0, 25 + i * 4); g.rotate(-0.2 + i * 0.16); slab(g, box(-32, -1.6, 58, 3.2), WOOD, { d: 0.8 }); slab(g, 'M26,-3.600 L38,0 L26,3.600 Z', '#b9c4d4', { metal: true }); g.restore(); }
  slab(g, 'M-15,13 L15,13 L16,33 L11,38 L-11,38 L-16,33 Z', '#6d3a78', { d: 4 }); for (const x of [-9, 9]) slab(g, box(x - 2.5, 13, 5, 23), '#3b1d45', { d: 1 });
  if (own.vest) for (const k of [-1, 1]) slab(g, `M${k * 15},16 L${k * 21},18 L${k * 21},31 L${k * 15},33 Z`, '#4a5560', { d: 1.6 });
  if (own.scutum) { slab(g, 'M-17,14 L17,14 L18,36 L-18,36 Z', '#a32a34', { d: 3 }); line(g, 'M-14,17 L14,17 L15,33 L-15,33 Z', GOLD, 1.8); }
  if (own.aquila) { for (const k of [-1, 1]) slab(g, `M${k * 3},24 L${k * 12},15 L${k * 31},17 L${k * 27},22 L${k * 23},27 L${k * 15},29 L${k * 4},32 Z`, GOLD, { metal: true }); }
  slab(g, ngon(0, 26, 8.4, 10), '#aeb0c0', { metal: true }); spot(g, 0, 26, 5.6, 5.6, '#0c2236'); glow(g, 0, 26, 12, '#4ff0ff', 0.6 + 0.3 * Math.sin(t * 5)); const a = t * 3; line(g, `M0,26 L${Math.cos(a) * 4.4},${26 + Math.sin(a) * 4.4} M0,26 L0,22.500`, '#d8ffff', 1.4);
}
