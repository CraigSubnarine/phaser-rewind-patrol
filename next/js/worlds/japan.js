// Feudal Japan, 1600: raked gravel and stepping stones between cherry trees, tea houses and red gates.
(() => {
  const RED = '#b8303a', INKY = '#2c2c40', LACQ = '#7a2430', CREAM = '#ece0c8', INDIGO = '#34466e', CORD = '#e0a040';
  const tabi = (g, p, col, x, len) => boots(g, p, col, x, len);
  // laced plates: rows of little scales with coloured cord
  const scales = (g, d, col, cord, rows) => slab(g, d, col, { d: 3, on: g => { for (const y of rows) { line(g, `M-70,${y} L70,${y}`, '#180c16', 2); for (let x = -68; x < 70; x += 6) line(g, `M${x},${y + 1.5} l2,3.4 l2,-3.4`, cord, 1.2); } } });
  const katana = (g, x, y, len, act) => { slab(g, `M${x - 2.2},${y + 6} L${x + 2.2},${y + 6} L${x + 3.4},${y + len * 0.6} L${x + 0.6},${y + len} L${x - 1.6},${y + len * 0.6} Z`, act ? '#ff90a0' : '#dce4f0', { metal: true, d: 0.7 }); slab(g, ngon(x, y + 5, 5, 8), GOLD, { metal: true, d: 0.8 }); slab(g, box(x - 2, y - 9, 4, 14), INKY, { d: 0.7 }); };
  const kasa = (g, r, col, rim) => { slab(g, ngon(0, 0, r, 18, 0.1), col, { d: r * 0.16 }); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + 0.1; line(g, `M${Math.cos(a) * r * 0.2},${Math.sin(a) * r * 0.2} L${Math.cos(a) * r * 0.92},${Math.sin(a) * r * 0.92}`, tone(col, -0.35), 1, 0.7); } line(g, ngon(0, 0, r * 0.9, 18, 0.1), rim, 2); slab(g, ngon(0, 0, r * 0.2, 8), rim, { d: 1 }); };

  function ninja(g, p) {
    const s = Math.sin(p * TAU) * 3; tabi(g, p, INKY, 9, 15); slab(g, `M-5,-10 L5,-10 L${9 + s},-34 L${1 + s},-29 L${-7 + s},-35 Z`, RED, { d: 2 }); trunk(g, INKY, { w: 20 }); line(g, 'M-16,-14 L15,12 M16,-14 L-15,12', '#4a4a66', 3);
    g.save(); g.rotate(-0.7); slab(g, box(-2.6, -30, 5.2, 46), '#4a2430', { d: 1.4 }); slab(g, box(-6, -20, 12, 4), GOLD, { metal: true, d: 0.7 }); g.restore();
    arm(g, [[-22, 0, 12], [-31, 10, 10], [-25, 25 + s, 7]], INKY); arm(g, [[22, 0, 12], [31, 10, 10], [24, 24 - s, 7]], INKY); pads(g, tone2(INKY, 0.06), { w: 25 }); hand(g, -25, 26 + s); hand(g, 24, 25 - s);
    slab(g, starry(-25, 36 + s, 9, 3.4, 4), '#c8d2e0', { metal: true, d: 1 }); katana(g, 24, 30 - s, 28);
    slab(g, 'M-13,-7 L-7,-14 L7,-14 L13,-7 L14,5 L8,13 L-8,13 L-14,5 Z', INKY, { d: 4 }); slab(g, 'M-12,6 L-7,10 L7,10 L12,6 L10,12 L5,15 L-5,15 L-10,12 Z', SKIN, { d: 1 }); line(g, 'M-14,-1 L-8,5 L8,5 L14,-1', RED, 3.4); slab(g, box(-5, 1, 10, 6), '#b8c2d0', { metal: true, d: 0.8 });
  }
  function starry(x, y, a, b, n) { return 'M' + Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? b : a, q = i / n * Math.PI; return `${(x + Math.sin(q) * r).toFixed(1)},${(y - Math.cos(q) * r).toFixed(1)}`; }).join(' L') + ' Z'; }
  function yumi(g, p, act = 0) {
    const s = Math.sin(p * TAU) * 2, C = '#8a5a9a', pull = act ? 12 : 3; tabi(g, p, CREAM, 9, 12); slab(g, 'M14,-26 L23,-21 L10,12 L1,8 Z', LACQ, { d: 2.4 }); for (const [x, y] of [[13, -28], [18, -30], [22, -26]]) line(g, `M${x},${y + 8} L${x},${y - 3}`, '#fff4e0', 3);
    slab(g, `M-21,-12 L21,-12 L${25 + s},14 L${8 + s},22 L${-8 + s},22 L${-25 + s},14 Z`, INDIGO, { d: 4 }); trunk(g, C); line(g, 'M-7,-17 L0,12 L7,-17', CREAM, 2.6);
    arm(g, [[22, 0, 14], [30, 14, 12], [12, 33, 8]], C); arm(g, [[-22, 0, 14], [-31, 9, 12], [-8, 28 - pull, 8]], C);
    slab(g, 'M-42,18 L-32,31 L-14,38 L12,38 L26,31 L34,22 L31,33 L16,42 L-16,42 L-35,34 Z', '#3a2030', { d: 1.4 }); for (const x of [-24, -6, 14]) line(g, `M${x},${36 - Math.abs(x) * 0.12} l0,5`, CORD, 2.4); line(g, `M-41,19 L-7,${31 - pull} L33,23`, '#f6eed8', 1.2);
    line(g, `M-7,${28 - pull} L-2,52`, INK, 4); line(g, `M-7,${28 - pull} L-2,52`, '#f0dcb0', 2.2); slab(g, 'M-6,49 L2,49 L-2,60 Z', act ? '#ff5a78' : '#c8d2de', { metal: true, d: 0.8 }); hand(g, 10, 36); hand(g, -8, 29 - pull); chin(g, 15); kasa(g, 19, '#c8a468', '#6a3a4a');
  }
  function samurai(g, p) {
    const s = Math.sin(p * TAU) * 3; boots(g, p, INKY, 14, 14); scales(g, 'M-28,-14 L28,-14 L32,14 L22,25 L-22,25 L-32,14 Z', LACQ, CORD, [-6, 4, 14]); slab(g, `M-4,-22 L4,-22 L${9 + s},-44 L${3 + s},-52 L${-7 + s},-46 Z`, CREAM, { d: 2 }); slab(g, ngon(s, -40, 5, 10), RED, { d: 1 });
    // big square shoulder boards
    arm(g, [[-32, 2, 18], [-43, 15, 15], [-24, 31 + s, 12]], INDIGO); arm(g, [[32, 2, 18], [42, 15, 15], [-8, 36 + s, 12]], INDIGO);
    for (const k of [-1, 1]) { g.save(); g.translate(k * 31, -3); g.rotate(k * 0.12); scales(g, 'M-15,-17 L15,-17 L16,17 L-16,17 Z', RED, CORD, [-9, -1, 7]); g.restore(); }
    g.save(); g.translate(-18, 34 + s); g.rotate(-0.12); slab(g, 'M-3.6,8 L3.6,8 L5.4,42 L1,60 L-3,42 Z', '#dce4f0', { metal: true, d: 1.4 }); line(g, 'M1.5,12 L2.8,42', '#5a6474', 1.1); slab(g, ngon(0, 6, 8, 10), GOLD, { metal: true, d: 1.2 }); slab(g, box(-3.2, -15, 6.4, 20), INKY, { d: 1 }); g.restore(); hand(g, -21, 30 + s); hand(g, -15, 38 + s);
    // helmet: ribbed bowl, neck plates, golden horns
    scales(g, 'M-24,-4 L-16,-22 L16,-22 L24,-4 L17,6 L-17,6 Z', INKY, CORD, [-17, -11]); slab(g, 'M-11,10 L11,10 L8,21 L3,25 L-3,25 L-8,21 Z', '#8a2a34', { d: 2 }); line(g, 'M-6,19 L0,17 L6,19', CREAM, 2.4); slab(g, ngon(0, -1, 17, 12, 0.13), INKY, { metal: true, d: 4 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; line(g, `M0,-1 L${Math.cos(a) * 15},${Math.sin(a) * 15 - 1}`, '#54546e', 1.2); }
    for (const k of [-1, 1]) slab(g, `M${k * 3},12 L${k * 17},13 L${k * 27},24 L${k * 28},36 L${k * 20},24 L${k * 5},18 Z`, GOLD, { metal: true, d: 1.6 }); slab(g, ngon(0, 14, 5.4, 10), GOLD, { metal: true, d: 1.4 });
  }
  function ashigaru(g, p, act = 0) {
    const s = Math.sin(p * TAU) * 3, y = act ? 12 : -4; tabi(g, p, '#5a4030', 10, act ? 18 : 13); trunk(g, INDIGO); scales(g, 'M-15,-16 L15,-16 L16,13 L-16,13 Z', INKY, RED, [-8, 1]);
    arm(g, [[-24, 0, 13], [-29, 14, 10], [-11, 24, 8]], '#4a5e8c'); arm(g, [[24, -2, 13], [28, -14, 10], [-8, -8, 8]], '#4a5e8c'); shaft(g, -11, -46 + y, 42 + y, 4, '#7a2430'); slab(g, `M-15,${40 + y} L-7,${40 + y} L-6,${52 + y} L-11,${70 + y} L-16,${52 + y} Z`, act ? '#ff6a80' : '#dce4f0', { metal: true, d: 1.2 }); slab(g, `M-17,${35 + y} L-5,${35 + y} L-8,${43 + y} L-14,${43 + y} Z`, RED, { d: 1 }); hand(g, -11, 25); hand(g, -11, -8);
    pads(g, '#4a5e8c', { w: 27 }); chin(g, 16); slab(g, ngon(0, 0, 20, 16, 0.1), INKY, { d: 4 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(g, `M${Math.cos(a) * 4},${Math.sin(a) * 4} L${Math.cos(a) * 18},${Math.sin(a) * 18}`, '#4e4e6a', 1.2); } slab(g, ngon(0, 9, 4.4, 10), GOLD, { metal: true, d: 1 }); slab(g, ngon(0, 0, 4, 8), CORD, { metal: true, d: 1 });
  }

  function oni(g, o = {}) {
    const t = o.t ?? 0, w = o.wind ?? 0, p = o.p ?? 0, br = Math.sin(t * 2.4), C = '#b83a3a', D = '#7a2030', H = '#2a2030';
    // wild mane down the back
    const R = seeded(6); slab(g, 'M-34,-6 L-52,-44 L-38,-46 L-40,-76 L-20,-64 L-10,-92 L4,-68 L18,-90 L26,-62 L44,-72 L40,-44 L54,-40 L34,-6 Z', H, { d: 7, on: g => { for (let i = 0; i < 60; i++) { const x = R() * 90 - 45, y = -10 - R() * 70; line(g, `M${x},${y} l${x * 0.08},-11`, i % 2 ? '#5a4a64' : '#120c18', 1.6, 0.8); } } });
    feet(g, p, 27, p ? 26 : 0, 1, (x, y) => { slab(g, `M${x - 16},${y - 22} L${x + 16},${y - 22} L${x + 17},${y + 18} L${x + 9},${y + 34} L${x - 9},${y + 34} L${x - 17},${y + 18} Z`, C, { d: 6 }); for (const k of [-10, 0, 10]) slab(g, `M${x + k - 3.6},${y + 28} L${x + k + 3.6},${y + 28} L${x + k},${y + 42} Z`, '#f0e4c4', { d: 0.8 }); });
    // tiger skin round the waist
    slab(g, 'M-46,2 L46,2 L50,30 L34,48 L20,38 L6,52 L-8,40 L-24,50 L-36,38 L-50,30 Z', '#e0a03a', { d: 7, on: g => { for (let i = 0; i < 16; i++) { const x = -46 + i * 6.2; line(g, `M${x},${6 + i % 3 * 7} q3,8 -2,15`, '#3a1c18', 3.6); } } });
    // studded iron club
    g.save(); g.translate(-62, 40); g.rotate(-w * 0.9 + 0.1); slab(g, 'M-7,-12 L7,-12 L16,62 L13,92 L4,100 L-4,100 L-13,92 L-16,62 Z', '#4a4c5e', { metal: true, d: 5, wear: 7 }); for (let r = 0; r < 5; r++) for (const x of [-8, 0, 8]) slab(g, ngon(x * (0.8 + r * 0.08), 26 + r * 15, 3.8, 6, 0.4), '#c8d0de', { metal: true, d: 0.9 }); slab(g, box(-5, -30, 10, 26), LEATHER, { d: 1.6 }); if (w) glow(g, 0, 80, 54, '#ff5a3a', w); g.restore();
    arm(g, [[-58, 0, 38], [-78, 20, 31], [-62, 40, 22]], C); arm(g, [[58, 0, 38], [79, 22, 31], [64, 48 + br * 2, 23]], C); for (const k of [-1, 1]) slab(g, `M${k * 84},24 L${k * 60},24 L${k * 58},38 L${k * 80},42 Z`, GOLD, { metal: true, d: 3 }); hand(g, -62, 44, C);
    for (let i = 0; i < 4; i++) slab(g, `M${54 + i * 7},${54 + br * 2 - Math.abs(i - 1.5)} L${60 + i * 7},${54 + br * 2} L${58 + i * 8},${70 + br * 2} Z`, '#f0e4c4', { d: 1 }); slab(g, `M52,${42 + br * 2} L78,${42 + br * 2} L80,${57 + br * 2} L54,${59 + br * 2} Z`, C, { d: 3 });
    slab(g, 'M-58,-20 L-36,-38 L36,-38 L58,-20 L52,14 L28,28 L-28,28 L-52,14 Z', C, { d: 9, on: g => { for (const k of [-1, 1]) for (const [d, c] of [[`M${k * 4},-36 L${k * 40},-34 L${k * 32},-8 L${k * 10},2 Z`, 0.18], [`M${k * 36},-32 L${k * 57},-18 L${k * 49},2 L${k * 34},-8 Z`, 0.3], [`M${k * 5},4 L${k * 30},-4 L${k * 24},26 L${k * 4},26 Z`, -0.16]]) { g.fillStyle = tone(C, c); g.fill(new Path2D(d)); } } }); line(g, 'M0,-38 L0,28', '#4a1018', 2.6, 0.8);
    for (const k of [-1, 1]) { slab(g, `M${k * 32},-34 L${k * 62},-36 L${k * 82},-16 L${k * 80},10 L${k * 62},22 L${k * 38},16 Z`, C, { d: 8 }); line(g, `M${k * 48},-26 L${k * 68},-10 L${k * 60},8`, D, 2.4); }
    // necklace of drums, then the horned head
    for (let i = 0; i < 7; i++) { const a = 0.35 + i / 6 * 2.45; slab(g, ngon(Math.cos(a) * 36, Math.sin(a) * 30 + 4, 7, 10), i % 2 ? CREAM : '#8a2a34', { d: 1.8 }); }
    slab(g, 'M-20,10 L20,10 L17,30 L8,40 L-8,40 L-17,30 Z', tone2(C, 0.05), { d: 4 }); for (const k of [-1, 1]) { slab(g, `M${k * 7},34 L${k * 13},32 L${k * 11},22 Z`, '#f6ecd4', { d: 0.8 }); glow(g, k * 9, 22, 12 + w * 9, o.hurt ? '#ffffff' : '#ffd23b', 1); spot(g, k * 9, 22, 3.6, 2.4, '#fff4b0'); line(g, `M${k * 4},19 L${k * 16},14`, H, 4); }
    slab(g, ngon(0, 0, 25, 14, 0.1), H, { d: 6 }); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; line(g, `M${Math.cos(a) * 6},${Math.sin(a) * 6} L${Math.cos(a) * 23},${Math.sin(a) * 23}`, i % 2 ? '#54465e' : '#140e1a', 1.8, 0.8); } for (const k of [-1, 1]) { slab(g, `M${k * 10},-2 L${k * 23},2 L${k * 28},24 L${k * 24},46 L${k * 17},26 L${k * 8},12 Z`, '#ecd8a8', { d: 3 }); line(g, `M${k * 14},10 L${k * 25},10 M${k * 18},21 L${k * 27},22 M${k * 21},32 L${k * 26},33`, '#a07a48', 1.8); }
  }
  function shogun(g, o = {}) {
    const t = o.t ?? 0, w = o.wind ?? 0, p = o.p ?? 0, B = '#343a52', sw = Math.sin(t * 1.7) * 5;
    // two war banners on the back and a white surcoat
    for (const k of [-1, 1]) { line(g, `M${k * 22},-20 L${k * 34},-82`, INK, 7); line(g, `M${k * 22},-20 L${k * 34},-82`, '#8a3a3a', 4); slab(g, `M${k * 34},-86 L${k * 72 + sw},-80 L${k * 66 + sw},-46 L${k * 28},-50 Z`, RED, { d: 4 }); slab(g, ngon(k * 50 + sw * 0.6, -65, 8, 10), CREAM, { d: 1 }); }
    slab(g, `M-44,-14 L${-60 + sw},-66 L${-34 + sw},-78 L${-8 + sw},-66 L${10 + sw},-78 L${36 + sw},-68 L${60 + sw},-66 L44,-14 Z`, CREAM, { d: 8, on: g => { for (const x of [-34, -8, 20, 42]) { g.fillStyle = tone('#d8c8b0', -0.2); g.beginPath(); g.moveTo(x * 0.7, -14); g.lineTo(x + sw - 5, -80); g.lineTo(x + sw + 6, -80); g.fill(); } } });
    feet(g, p, 26, p ? 26 : 0, 1, (x, y) => { slab(g, `M${x - 15},${y - 20} L${x + 15},${y - 20} L${x + 16},${y + 20} L${x + 7},${y + 38} L${x - 7},${y + 38} L${x - 16},${y + 20} Z`, B, { metal: true, d: 5 }); line(g, `M${x - 14},${y} L${x + 14},${y} M${x - 14},${y + 12} L${x + 14},${y + 12}`, CORD, 2.4); });
    scales(g, 'M-50,-18 L50,-18 L56,26 L36,48 L-36,48 L-56,26 Z', LACQ, CORD, [-4, 8, 20, 32]);
    // two long blades
    for (const k of [-1, 1]) { g.save(); g.translate(k * 62, 42); g.rotate(-k * (w * 0.55 - 0.08) * (k < 0 ? -1 : -1)); slab(g, `M-5,10 L5,10 L${7 - k * 2},66 L${k * 2},98 L-5,66 Z`, w > 0.4 ? '#ff8a9a' : '#dce6f4', { metal: true, d: 2.4 }); line(g, 'M1.6,16 L2.4,66', '#5a6474', 1.6); slab(g, ngon(0, 8, 12, 10), GOLD, { metal: true, d: 2 }); slab(g, box(-4.4, -18, 8.8, 24), INKY, { d: 1.4 }); if (w) glow(g, 0, 72, 40, '#ff4a6a', w); g.restore(); arm(g, [[k * 58, 0, 34], [k * 77, 20, 28], [k * 62, 38, 20]], B, { metal: true }); slab(g, `M${k * 82},24 L${k * 56},24 L${k * 54},38 L${k * 78},42 Z`, RED, { d: 3 }); hand(g, k * 62, 44, '#4a4e64'); }
    for (const k of [-1, 1]) { g.save(); g.translate(k * 58, -6); g.rotate(k * 0.14); scales(g, 'M-26,-30 L26,-30 L29,28 L-29,28 Z', B, CORD, [-18, -5, 8, 20]); line(g, box(-25, -29, 50, 56), GOLD, 2.6); g.restore(); }
    // great helmet with a golden crescent
    scales(g, 'M-42,-6 L-28,-38 L28,-38 L42,-6 L28,10 L-28,10 Z', LACQ, CORD, [-30, -20, -9]); slab(g, 'M-20,14 L20,14 L16,36 L6,46 L-6,46 L-16,36 Z', '#2a2436', { metal: true, d: 4 }); for (const k of [-1, 1]) { glow(g, k * 9, 25, 14 + w * 8, o.hurt ? '#ffffff' : '#ff4a5a', 1); spot(g, k * 9, 25, 4.4, 2, '#ffe0d0'); line(g, `M${k * 3},36 L${k * 11},33`, CREAM, 3); }
    slab(g, ngon(0, -2, 29, 14, 0.1), B, { metal: true, d: 6 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(g, `M0,-2 L${Math.cos(a) * 26},${Math.sin(a) * 26 - 2}`, '#5e6684', 1.8); } slab(g, ngon(0, -2, 8, 10), GOLD, { metal: true, d: 2 });
    slab(g, 'M-6,20 L-30,18 L-50,34 L-54,58 L-42,42 L-26,31 L0,33 L26,31 L42,42 L54,58 L50,34 L30,18 L6,20 Z', GOLD, { metal: true, d: 3 }); slab(g, ngon(0, 24, 9, 12), RED, { d: 2 });
  }

  // ---- scenery ----
  const T = TOPS, PAPER = { n: h => Math.round(h / 26), cells: [[0, 0.1, 0, 1, '#5a3428'], [0.14, 0.96, 0.24, 0.8, '#fff0cc'], [0.52, 0.57, 0.24, 0.8, '#5a3428'], [0.14, 0.96, 0.5, 0.54, '#5a3428'], [0, 1, 0, 0.12, '#5a3428'], [0, 1, 0.88, 1, '#5a3428']] };
  const tops = {
    cherry: { h: 105, w: 46, tree: true, near: 70, draw(g, p, c, at) { T.drum(g, at, p.x, p.y, 0, 64, 9, 7, '#5a3a3a'); [[52, 45, '#d8749c', 13], [74, 38, '#ec94b4', 11], [93, 26, '#f8b8cc', 10], [105, 13, '#ffdce6', 8]].forEach(([z, r, col, n], i) => T.stamp(g, T.leaves('cherry' + i, r, col, n), c(z), 1, p.id * 1.3 + i)); } },
    bamboo: { h: 130, w: 26, tree: true, near: 52, draw(g, p, c, at) { const Q = seeded(p.id + 3); for (let i = 0; i < 9; i++) { const x = p.x + Q() * 52 - 26, y = p.y + Q() * 60 - 30, h = 95 + Q() * 40; T.drum(g, at, x, y, 0, h, 3.6, 3, i % 2 ? '#7aa04a' : '#93b45a'); T.stamp(g, T.pic('bleaf', 26, g => { for (let k = 0; k < 8; k++) { g.save(); g.rotate(k * 0.79); slab(g, `M0,0 L9,-3 L23,0 L9,3 Z`, k % 2 ? '#4f8a3c' : '#74ac48', { d: 1.4, line: 1.4 }); g.restore(); } }), at(x, y, h), 0.9, i); } } },
    stonelamp: { h: 56, w: 14, near: 38, draw(g, p, c, at) { T.stamp(g, T.slabPic('slb', 14, '#8e8e98'), c()); T.drum(g, at, p.x, p.y, 4, 34, 7, 6, '#9a9aa4'); T.stamp(g, T.pic('slamp', 34, g => { glow(g, 0, 0, 32, '#ffc060', 0.8); slab(g, box(-17, -17, 34, 34), '#a8a8b0', { d: 5 }); line(g, 'M-17,-17 L17,17 M17,-17 L-17,17', '#6a6a78', 2); slab(g, ngon(0, 0, 6, 8), '#c4c4ca', { d: 2 }); }), c(56)); } },
    paperlamp: { h: 62, w: 10, near: 36, draw(g, p, c, at, clock) { T.drum(g, at, p.x, p.y, 0, 60, 3.4, 3, '#5a3428'); const s = p.x < 300 ? 1 : -1; T.stamp(g, T.pic('plamp', 34, g => { glow(g, 0, 0, 32, '#ff9a5a', 1); slab(g, ngon(0, 0, 14, 14), '#e84a40', { d: 4 }); line(g, ngon(0, 0, 9, 14), '#ffb080', 1.6); slab(g, ngon(0, 0, 5, 10), INKY, { d: 1 }); }), at(p.x + s * (12 + Math.sin(clock / 600 + p.id) * 2), p.y, 58)); } },
    rockery: { h: 24, w: 24, near: 50, draw(g, p, c) { T.stamp(g, T.pic('rockery', 52, g => { for (let r = 46; r > 26; r -= 6) line(g, ngon(0, 0, r, 22, 0), '#b8a88c', 2, 0.8); }), c()); T.stamp(g, T.pic('rock3', 34, g => { slab(g, lump(seeded(4), -7, 0, 20, 8), '#80828e', { d: 7 }); slab(g, lump(seeded(8), 14, 10, 11, 7), '#9698a2', { d: 4 }); for (const [x, y] of [[-14, 8], [-4, -10], [16, 3]]) slab(g, ngon(x, y, 4.6, 7), '#7a9a4a', { d: 1.4, line: 1.2 }); }), c(16)); } },
    flag: { h: 128, w: 8, near: 42, draw(g, p, c, at, clock) { T.drum(g, at, p.x, p.y, 0, 128, 4, 3, '#4a2a34'); const s = p.x < 300 ? 1 : -1, w = Math.sin(clock / 380 + p.id) * 4, a = c(124); g.save(); g.translate(a.x, a.y); g.scale(a.s * s, a.s); slab(g, `M0,-8 L22,${-9 + w} L50,${-6 - w} L50,${9 - w} L22,${8 + w} L0,9 Z`, INDIGO, { d: 2.4 }); slab(g, ngon(27, w * 0.4, 6, 10), CREAM, { d: 1 }); slab(g, ngon(0, 0, 5, 8), GOLD, { metal: true }); g.restore(); } },
    pond: { h: 3, w: 40, flat: true, near: 74, draw(g, p, c, at, clock) { T.stamp(g, T.pic('pond', 60, g => { slab(g, lump(seeded(12), 0, 0, 50, 13), '#8a8a92', { d: 4 }); slab(g, lump(seeded(12), 0, 0, 43, 13), '#2f7a88', { d: 5 }); for (const [x, y, r] of [[-18, -14, 9], [16, 18, 7], [22, -8, 6]]) { slab(g, `M${x},${y} L${x + r},${y - 3} L${x + r * 0.8},${y + r * 0.8} L${x - r * 0.3},${y + r} L${x - r},${y} L${x - r * 0.4},${y - r} L${x + r * 0.6},${y - r * 0.8} Z`, '#5a9a4a', { d: 1.6, line: 1.2 }); } slab(g, ngon(-18, -14, 4, 6), '#ffb0cc', { d: 1, line: 1 }); }), c()); const q = clock / 1500 + p.id, a = c(); for (const [k, col] of [[0, '#f07a3a'], [2.4, '#f4ece0']]) { const x = a.x + Math.cos(q + k) * 22 * a.s, y = a.y + Math.sin(q + k) * 15 * a.s; g.save(); g.translate(x, y); g.rotate(q + k + Math.PI / 2 + Math.sin(clock / 160 + k) * 0.15); g.scale(a.s, a.s); slab(g, 'M9,0 L4,-3.6 L-5,-2 L-11,-5 L-9,0 L-11,5 L-5,2 L4,3.6 Z', col, { d: 1, line: 1.2 }); g.restore(); } } },
    teahouse: { h: 104, box: [78, 74], near: 132, draw(g, p, c, at) { T.block(g, at, p.x, p.y, 74, 70, 0, 8, '#8a6a50', PAPER); T.block(g, at, p.x, p.y, 58, 54, 8, 58, '#e8d8b8', PAPER); T.roof(g, at, p.x, p.y, 88, 84, 58, 30, '#46505e'); T.roof(g, at, p.x, p.y, 44, 50, 92, 20, '#525e6e'); } },
    gate: { h: 118, w: 20, near: 60, draw(g, p, c, at) { for (const y of [-54, 54]) { T.stamp(g, T.slabPic('gatef', 12, '#3a3a48'), at(p.x, p.y + y, 0)); T.drum(g, at, p.x, p.y + y, 6, 112, 8, 7, '#d0402e'); } const beam = (z, l, w, col) => { const a = at(p.x, p.y - l, z), b = at(p.x, p.y + l, z); g.lineCap = 'butt'; line(g, `M${a.x},${a.y} L${b.x},${b.y}`, '#3a1218', (w + 4) * a.s); line(g, `M${a.x},${a.y} L${b.x},${b.y}`, col, w * a.s); }; beam(88, 58, 8, '#b8342a'); beam(112, 78, 15, '#2c2c3a'); beam(118, 74, 10, '#e0503a'); } },
  };

  WORLDS.japan = {
    army: { G: ninja, S: yumi, H: samurai, C: ashigaru }, bosses: { oni, shogun }, tops,
    lob: 'shuriken', aim: 'arrow', heavy: 'shuriken', shard: 'shuriken', hand: [-25, 52], market: 'Night market', yell: ['GRAAAAH!', 'ZANGEKI!'], mote: '#ffc0d8', banner: RED, splash: '#4a4460',
    side: ['stonelamp', 'cherry', 'bamboo', 'paperlamp', 'cherry', 'rockery', 'flag', 'stonelamp', 'cherry', 'pond', 'bamboo'], big: ['teahouse', 'cherry', 'gate', 'teahouse'], tree: 'cherry',
    calm: 'rgba(230,214,206,.06)', light: ['rgba(255,190,200,.16)', 'rgba(255,190,170,.05)', 'rgba(60,40,120,.2)'],
    slam: (g, x, w, end) => { g.fillStyle = 'rgba(255,200,220,.8)'; g.fillRect(x - w / 2, -20, w, end); },
    tune: { bpm: 100, voice: 'triangle', under: 'triangle', bass: [38, 38, 45, 38, 38, 45, 39, 38, 34, 34, 41, 34, 33, 33, 38, 38], lead: [74, 0, 75, 74, 70, 0, 69, 0, 67, 0, 69, 70, 69, 0, 0, 0, 62, 0, 63, 67, 69, 0, 70, 69, 67, 63, 62, 0, 62, 0, 0, 0], fast: [74, 81, 79, 81, 75, 81, 79, 75, 74, 81, 79, 74, 70, 69, 67, 69] },
    shots: { shuriken: k => { part(k, starry(0, 0, 15, 5, 4), '#e4eaf6', { metal: true, line: 2.4 }); spot(k, 0, 0, 3.4, 3.4, '#2a1a30'); line(k, oval(0, 0, 12, 12), '#ff6a9a', 2); } },
    road(g, tw, th, half) {
      const c = tw / 2, R = fields(g, tw, th, half, { seed: 61, base: '#5a7a48', patch: ['#4c6c40', '#6a8a50', '#7a9456', '#456238'], blade: ['#3a5a34', '#92b066', '#54783c'], flowers: ['#ffc4d8', '#ffe4ee', '#ff9cbc'], verge: '#9a9474' });
      g.fillStyle = '#b8a890'; g.fillRect(c - half, 0, half * 2, th); g.save(); g.beginPath(); g.rect(c - half, 0, half * 2, th); g.clip();
      for (let i = 0; i < half * 0.5; i++) { const x = c - half + R() * half * 2, y = R() * th, r = 30 + R() * 70, col = ['#c4b49a', '#a89880', '#b4a48e'][i % 3]; wrapped(g, th, () => blot(g, x, y, r, col, 0.5)); }
      // gravel raked in long waves
      for (let x = c - half + 6; x < c + half; x += 9) { let d = ''; for (let k = 0; k <= 48; k++) { const y = k / 48 * th; d += `${k ? ' L' : 'M'}${(x + Math.sin(y / th * TAU * 2 + x * 0.004) * 9).toFixed(1)},${y.toFixed(1)}`; } line(g, d, '#8e7e6a', 1.5, 0.4); g.save(); g.translate(2, 0); line(g, d, '#e0d4bc', 1.5, 0.45); g.restore(); }
      for (let i = 0; i < half * 5; i++) spot(g, c + (R() * 2 - 1) * half, R() * th, 1.2, 1, i % 2 ? '#8a7a68' : '#ece0cc', 0.6);
      // big flat stepping stones in two wandering rows
      const n = Math.round(th / 92), h = th / n; for (const k of half > 380 ? [-0.62, 0, 0.62] : [-0.42, 0.42]) for (let j = 0; j < n; j++) { const x = c + half * k + (R() - 0.5) * 46, y = (j + 0.5) * h + (R() - 0.5) * 16, d = lump(R, x, y, 34 + R() * 9, 9, 0.8); wrapped(g, th, () => { g.save(); g.translate(3, 4); g.fillStyle = 'rgba(50,34,40,.35)'; g.fill(new Path2D(d)); g.restore(); part(g, d, ['#94909a', '#a29ca2', '#88868f'][j % 3], { line: 1.6, ink: '#5a4e52', rim: 0.3, shade: 0.2 }); line(g, `M${x - 14},${y - 4} l12,3 l5,8`, '#6a6470', 1.2, 0.5); }); }
      for (let i = 0; i < half * 0.35; i++) { const x = c + (R() * 2 - 1) * half, y = R() * th, a = R() * 3; g.save(); g.translate(x, y); g.rotate(a); slab(g, 'M0,-4 L3,0 L0,4 L-3,0 Z', i % 2 ? '#f6b0c6' : '#ffd4e0', { d: 0.6, line: 0.6 }); g.restore(); }
      g.restore();
      for (const s of [-1, 1]) for (let y = 0; y < th; y += th / 16) { const x = c + s * (half + 9); slab(g, box(x - 9, y + 1.5, 18, th / 16 - 3), y / (th / 16) % 2 ? '#8a8a96' : '#9c9ca6', { d: 4 }); if (R() < 0.4) slab(g, ngon(x + s * 4, y + 12, 5, 7), '#6f8f46', { d: 1.4, line: 1 }); }
    },
  };
})();
