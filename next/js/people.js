// Everyone on the road, seen from straight above, centred on their head at (0, 0). Soldiers and bosses face down the
// screen, Vega faces up it. `p` is the step of the walk, 0 to 1. A soldier's shoulders are 60 units across, and that
// circle is what a shot has to hit; for Vega it's only the cap.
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
const SOLDIERS = { G: legionary, S: sagittarius, H: praetorian, C: gladiator };

// ---- Officer Vega ---- o: p step, kick 0..1, gear, look (the partner's colours), t for the glow
function vega(g, o = {}) {
  const p = o.p ?? 0, kick = o.kick ?? 0, own = o.gear ?? {}, c = o.look ?? { suit: '#3567cc', dark: '#213c80', cap: '#2b56b0', trim: '#4ff0ff', hair: '#2e1c24', skin: '#96603e' }, s = Math.sin(p * TAU) * 2;
  feet(g, p, 10, 14, -1, (x, y) => { slab(g, `M${x - 6},${y + 12} L${x + 6},${y + 12} L${x + 7},${y - 8} L${x + 3},${y - 15} L${x - 3},${y - 15} L${x - 7},${y - 8} Z`, '#e4e0ea', { d: 2 }); line(g, `M${x - 6},${y + 11} L${x + 6},${y + 11}`, '#e84fc0', 2.6); line(g, `M${x - 4},${y - 4} L${x + 4},${y - 4} M${x - 4},${y + 1} L${x + 4},${y + 1}`, c.trim, 1.4); });
  slab(g, 'M-17,-6 L17,-6 L18,13 L9,18 L-9,18 L-18,13 Z', c.dark, { d: 3 });
  g.save(); g.rotate(s * 0.02);
  // both arms forward on the pistol
  const y = -31 + kick * 6;
  slab(g, `M4,${y + 4} L4,${y - 14} L12,${y - 14} L12,${y + 4} Z`, '#c6c2d6', { metal: true }); slab(g, `M3,${y - 13} L13,${y - 13} L12,${y - 19} L4,${y - 19} Z`, '#e84fc0', { d: 1 }); line(g, `M8,${y + 1} L8,${y - 10}`, '#4ff0ff', 2);
  arm(g, [[-23, -2, 14], [-22, -17, 11], [2, y + 2, 8]], c.suit); arm(g, [[23, -2, 14], [25, -17, 11], [11, y + 5, 8]], c.suit); slab(g, `M-3,${y + 6} L4,${y - 1} L6,${y + 5} L0,${y + 10} Z`, '#e84fc0', { d: 0.8 }); hand(g, 5, y + 3, c.skin); hand(g, 11, y + 5, c.skin);
  // jacket: yoke, seams, epaulettes
  slab(g, 'M-24,-9 L-14,-16 L14,-16 L24,-9 L22,10 L12,16 L-12,16 L-22,10 Z', c.suit, { d: 4, on: g => { g.fillStyle = tone(c.suit, -0.25); g.fillRect(-26, 5, 52, 14); } }); line(g, 'M-20,-7 L-9,-12 M20,-7 L9,-12 M-17,-8 L-15,13 M17,-8 L15,13', c.dark, 1.6);
  for (const k of [-1, 1]) { slab(g, `M${k * 12},-13 L${k * 25},-10 L${k * 28},0 L${k * 24},9 L${k * 13},8 Z`, c.suit, { d: 3 }); slab(g, `M${k * 15},-6 L${k * 25},-4 L${k * 25},3 L${k * 15},2 Z`, c.dark, { d: 1 }); line(g, `M${k * 18},-4.600 L${k * 18},1 M${k * 21.500},-4 L${k * 21.500},1.600`, '#f2c23a', 1.8); }
  packTop(g, own, o.t ?? 0);
  g.restore();
  // hair, ears, police cap: peak forward, badge, a crown of eight panels
  slab(g, 'M-12,2 L-13,11 L-7,16 L-2,14 L3,17 L8,14 L13,11 L12,2 Z', c.hair, { d: 2.4 }); for (const k of [-1, 1]) slab(g, `M${k * 13},-3 L${k * 17},-1 L${k * 16},5 L${k * 12},5 Z`, c.skin, { d: 1 });
  slab(g, 'M-12,-10 L-8,-21 L0,-23 L8,-21 L12,-10 Z', '#15152a', { d: 2, metal: true }); slab(g, ngon(0, 0, 16.4, 12, 0.13, 0.96), c.cap, { d: 4.6 });
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.39; line(g, `M${Math.cos(a) * 3},${Math.sin(a) * 3} L${Math.cos(a) * 14},${Math.sin(a) * 13.4}`, tone(c.cap, -0.5), 1.1, 0.8); } line(g, 'M-10.500,-9 L-4,-13 L4,-13', tone(c.cap, 0.55), 1.6, 0.9); slab(g, ngon(0, 0, 2.2, 6), c.dark, { d: 0.6 });
  slab(g, 'M-4,-16 L0,-18.500 L4,-16 L3,-11 L0,-9 L-3,-11 Z', '#f2c23a', { metal: true, d: 1 });
}
// The backpack, behind the shoulders: the time drive's clock, and the gear you own.
function packTop(g, own, t) {
  if (own.pilum) for (let i = 0; i < own.pilum; i++) { g.save(); g.translate(0, 25 + i * 4); g.rotate(-0.2 + i * 0.16); slab(g, box(-32, -1.6, 58, 3.2), WOOD, { d: 0.8 }); slab(g, 'M26,-3.600 L38,0 L26,3.600 Z', '#b9c4d4', { metal: true }); g.restore(); }
  slab(g, 'M-15,13 L15,13 L16,33 L11,38 L-11,38 L-16,33 Z', '#6d3a78', { d: 4 }); for (const x of [-9, 9]) slab(g, box(x - 2.5, 13, 5, 23), '#3b1d45', { d: 1 });
  if (own.vest) for (const k of [-1, 1]) slab(g, `M${k * 15},16 L${k * 21},18 L${k * 21},31 L${k * 15},33 Z`, '#4a5560', { d: 1.6 });
  if (own.scutum) { slab(g, 'M-17,14 L17,14 L18,36 L-18,36 Z', '#a32a34', { d: 3 }); line(g, 'M-14,17 L14,17 L15,33 L-15,33 Z', GOLD, 1.8); }
  if (own.aquila) { for (const k of [-1, 1]) slab(g, `M${k * 3},24 L${k * 12},15 L${k * 31},17 L${k * 27},22 L${k * 23},27 L${k * 15},29 L${k * 4},32 Z`, GOLD, { metal: true }); }
  slab(g, ngon(0, 26, 8.4, 10), '#aeb0c0', { metal: true }); spot(g, 0, 26, 5.6, 5.6, '#0c2236'); glow(g, 0, 26, 12, '#4ff0ff', 0.6 + 0.3 * Math.sin(t * 5)); const a = t * 3; line(g, `M0,26 L${Math.cos(a) * 4.4},${26 + Math.sin(a) * 4.4} M0,26 L0,22.500`, '#d8ffff', 1.4);
}
