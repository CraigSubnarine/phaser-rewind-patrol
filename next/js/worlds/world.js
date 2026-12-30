// Every timeline is one entry in WORLDS: its road, scenery, army, bosses, shots, light and tune. Names, stages and boss
// attacks still come from ../../js/data.js. Rome's pieces live in people.js, bosses.js, rome.js and top.js.
//   road(g, tw, th, half)  the ground from above, tw x th units, repeating top to bottom, road `half` x 2 wide in the middle
//   side, big              what stands by the road in rows, and what stands farther back; tops: how to draw them (see top.js).
//                          Vary them by p.id, never by p.y: that changes as the road scrolls, so they'd flicker
//   army { G, S, H, C }    soldiers (g, step 0..1, act 0|1), facing down the screen, head at (0, 0), shoulders 60 across
//   bosses { key: fn }     (g, { t, wind, hurt, p }), body about 150 across
//   shots { name: fn }     pointing up, the part that hurts at (0, 0)
//   lob, aim, heavy        which shot grunts, sharpshooters and heavies use; hand: where the grunt's shot leaves from
const WORLDS = {
  rome: { road: (...a) => ROME.road(...a), army: SOLDIERS, bosses: BOSS_ART, shots: {}, tops: {}, lob: 'pilum', aim: 'arrow', heavy: 'pilum', hand: [-28, 50], market: 'Roman market', yell: ['RAAAH!', 'FOR ROME!'], mote: '#ffc070', banner: '#a82a38',
    side: ['column', 'cypress', 'brazier', 'column', 'banner', 'statue', 'column', 'cypress', 'pots', 'ruin'], big: ['temple', 'house', 'pine', 'house'], tree: 'pine',
    calm: 'rgba(240,208,176,.2)', light: ['rgba(255,190,110,.17)', 'rgba(255,150,110,.05)', 'rgba(70,40,120,.16)'],
    tune: { bpm: 112, bass: [38, 38, 50, 38, 38, 50, 38, 45, 34, 34, 46, 34, 36, 36, 48, 43], lead: [62, 0, 0, 65, 69, 0, 68, 0, 70, 0, 69, 65, 64, 0, 0, 0, 62, 0, 0, 65, 69, 0, 74, 0, 72, 0, 70, 0, 69, 0, 0, 0], fast: [74, 77, 81, 77, 80, 77, 74, 77, 70, 74, 77, 74, 72, 76, 79, 76], voice: 'sawtooth' } },
};
const SHOT_NAME = { spear: 'pilum' }; // data.js name -> picture

// ---- painting ground ----
const wrapped = (g, th, fn) => { for (const dy of [-th, 0, th]) { g.save(); g.translate(0, dy); fn(); g.restore(); } };
function blot(g, x, y, r, col, a) { const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, alpha(col, a)); f.addColorStop(1, alpha(col, 0)); g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2); }
// Fields either side: base colour, soft patches, tufts of grass, flowers, and a worn verge by the road.
function fields(g, tw, th, half, o) {
  const c = tw / 2, R = seeded(o.seed ?? 44); g.fillStyle = o.base; g.fillRect(0, 0, tw, th);
  for (let i = 0; i < 520; i++) { const x = R() * tw, y = R() * th, r = 26 + R() * 74, col = o.patch[R() * o.patch.length | 0]; wrapped(g, th, () => blot(g, x, y, r, col, 0.55)); }
  for (let i = 0; i < (o.tufts ?? 2600); i++) { const x = R() * tw, y = R() * th; if (Math.abs(x - c) < half + 20) continue; line(g, `M${x - 3},${y - 5} L${x},${y} L${x + 3},${y - 6}`, o.blade[i % o.blade.length], 1.6, 0.7); }
  for (let i = 0; i < (o.flowers?.length ? 420 : 0); i++) { const x = R() * tw, y = R() * th; if (Math.abs(x - c) < half + 30) continue; spot(g, x, y, 2.6, 2.6, o.flowers[i % o.flowers.length]); spot(g, x, y, 1, 1, '#4a2020'); }
  if (o.verge) for (const s of [-1, 1]) for (let i = 0; i < 90; i++) { const x = c + s * (half + 22 + R() * 40), y = R() * th, r = 22 + R() * 26; wrapped(g, th, () => blot(g, x, y, r, o.verge, 0.8)); }
  return R;
}
function ruts(g, c, th, xs, col, w = 26) { for (const x of xs) { const f = g.createLinearGradient(c + x - w, 0, c + x + w, 0); f.addColorStop(0, alpha(col, 0)); f.addColorStop(0.5, alpha(col, 0.3)); f.addColorStop(1, alpha(col, 0)); g.fillStyle = f; g.fillRect(c + x - w, 0, w * 2, th); } }
const lump = (R, x, y, r, n = 7, sy = 1) => 'M' + Array.from({ length: n }, (_, i) => { const a = i / n * TAU + R() * 0.4, q = r * (0.78 + R() * 0.4); return `${(x + Math.cos(a) * q).toFixed(1)},${(y + Math.sin(a) * q * sy).toFixed(1)}`; }).join(' L') + ' Z';

// ---- more pens for people ----
// A tapered band through points [[x, y, width], ...]: tentacles, tails, scarves.
function ribbon(pts) {
  const n = pts.length, L = [], Rr = [];
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * pts[i][2] / 2, ny = (b[0] - a[0]) / l * pts[i][2] / 2; L.push(`${(pts[i][0] + nx).toFixed(1)},${(pts[i][1] + ny).toFixed(1)}`); Rr.unshift(`${(pts[i][0] - nx).toFixed(1)},${(pts[i][1] - ny).toFixed(1)}`); }
  return `M${[...L, ...Rr].join(' L')} Z`;
}
const boots = (g, p, col, x = 10, len = 13) => feet(g, p, x, len, 1, (x, y) => { slab(g, `M${x - 6},${y - 11} L${x + 6},${y - 11} L${x + 7},${y + 7} L${x + 3},${y + 14} L${x - 3},${y + 14} L${x - 7},${y + 7} Z`, col); line(g, `M${x - 6},${y - 2} L${x + 6},${y - 2}`, tone(col, 0.4), 1.4, 0.8); });
const trunk = (g, col, o = {}) => { const w = o.w ?? 22; slab(g, `M${-w},-10 L${-w * 0.6},-18 L${w * 0.6},-18 L${w},-10 L${w - 1},9 L${w * 0.55},15 L${-w * 0.55},15 L${1 - w},9 Z`, col, { d: 3.4, ...o }); };
const pads = (g, col, o = {}) => { const w = o.w ?? 29; for (const k of [-1, 1]) slab(g, `M${k * 10},-15 L${k * (w - 6)},-13 L${k * w},-4 L${k * (w - 1)},6 L${k * (w - 7)},12 L${k * 11},11 Z`, o.cols?.[k > 0 ? 1 : 0] ?? col, { d: 3, ...o }); };
// A hat with a brim: brim shape, crown shape, band.
function hat(g, brim, crown, col, band, o = {}) { slab(g, brim, col, { d: 3, ...o }); if (band) slab(g, crown.map ? ngon(0, crown[1] ?? 0, crown[0] + 2, 12, 0.1) : crown, band, { d: 1 }); slab(g, crown.map ? ngon(0, crown[1] ?? 0, crown[0], 12, 0.1, 0.95) : crown, tone2(col, 0.05), { d: 3, ...o }); }
const sword = (g, x, y, len, w = 6, act) => { slab(g, `M${x - w / 2},${y + 5} L${x + w / 2},${y + 5} L${x + w / 2},${y + len - 8} L${x},${y + len} L${x - w / 2},${y + len - 8} Z`, act ? '#f0788a' : '#c0cad8', { metal: true, d: 1 }); line(g, `M${x},${y + 7} L${x},${y + len - 10}`, '#4a5464', 1.1); slab(g, box(x - w, y + 2, w * 2, 4), GOLD, { metal: true, d: 0.8 }); };
// A long gun held across the body, muzzle down the screen at (x, y1).
const longGun = (g, x, y0, y1, o = {}) => { slab(g, `M${x - 3.6},${y0} L${x + 3.6},${y0} L${x + 2.8},${y0 + 24} L${x - 2.8},${y0 + 24} Z`, o.wood ?? '#7a4424', { d: 1.2 }); slab(g, box(x - 2, y0 + 20, 4, y1 - y0 - 20), '#59616e', { metal: true, d: 0.8 }); slab(g, box(x - 2.8, y0 + 22, 5.6, (y1 - y0) * 0.3), o.wood ?? '#7a4424', { d: 1 }); slab(g, box(x - 3, y1 - 4, 6, 5), o.tip ?? GOLD, { metal: true, d: 0.6 }); };
const beard = (g, d, col) => { slab(g, d, col, { d: 1.6 }); };

// Vega doesn't wear a hat (or a uniform) in this version, so a few boss lines change. Only in memory: data.js is shared.
for (const [id, who, i, s] of [['rome', 'boss', 2, 'ROME DOES NOT FALL TO PASTEL SLEEVES!'], ['caribbean', 'boss', 0, 'NEVER SEEN SHADES LIKE THAT ON THE SEVEN SEAS!'], ['west', 'boss', 0, "YOU'RE A LONG WAY FROM HOME, STRANGER."], ['stone', 'boss', 0, 'ROOOAR! (IT HAS NEVER SEEN SHADES.)'], ['japan', 'mid', 0, 'GRAAAH! A TINY TEAL SNACK!'], ['chrome', 'boss', 0, 'HELLO, DETECTIVE. YOUR FILE SAYS 1986. HOW QUAINT.'], ['star', 'boss', 1, 'TROOPERS! BRING ME THAT JACKET!']]) ERA[id][who].taunts[i] = s;
