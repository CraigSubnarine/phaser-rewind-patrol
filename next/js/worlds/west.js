// The Wild West, 1881: a dusty main street with saloons, water towers and cactus.
(() => {
  const DUST = '#c8965c', HIDE = '#8a5a34', BLACK = '#2a2430', RED = '#b03a34', TAN = '#c49a62', EYE = '#1a1014', BRASS = '#d0a040';
  // Wide-brimmed hats: the crease and band turn a disc into a cowboy.
  function stetson(g, r, col, band, o = {}) {
    slab(g, `M${-r * 0.4},${r * 0.95} L${r * 0.4},${r * 0.95} L${r * 0.92},${r * 0.55} L${r * 1.22},${-r * 0.05} L${r * 0.95},${-r * 0.6} L${r * 0.4},${-r * 0.88} L${-r * 0.4},${-r * 0.88} L${-r * 0.95},${-r * 0.6} L${-r * 1.22},${-r * 0.05} L${-r * 0.92},${r * 0.55} Z`, col, { d: r * 0.17 });
    for (const k of [-1, 1]) line(g, `M${k * r * 0.94},${r * 0.42} L${k * r * 1.1},${-r * 0.05} L${k * r * 0.9},${-r * 0.46}`, tone(col, 0.4), 1.6, 0.7);
    slab(g, ngon(0, 0, r * 0.6, 12, 0.13, 0.98), band, { d: 1.4 }); slab(g, `M${-r * 0.28},${r * 0.52} L${r * 0.28},${r * 0.52} L${r * 0.5},${r * 0.1} L${r * 0.44},${-r * 0.42} L${r * 0.16},${-r * 0.56} L${-r * 0.16},${-r * 0.56} L${-r * 0.44},${-r * 0.42} L${-r * 0.5},${r * 0.1} Z`, tone2(col, 0.05), { d: r * 0.17 });
    slab(g, `M${-r * 0.1},${r * 0.36} L${r * 0.1},${r * 0.36} L${r * 0.16},${-r * 0.4} L${-r * 0.16},${-r * 0.4} Z`, tone2(col, -0.09), { d: 0.8, line: 1 }); o.star && slab(g, starPath(0, r * 0.6, 5, 2.2), GOLD, { metal: true, d: 0.6, line: 1.2 });
  }
  const starPath = (x, y, a, b, n = 5) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? b : a, q = i / n * Math.PI; return `${(x + Math.sin(q) * r).toFixed(1)},${(y + Math.cos(q) * r).toFixed(1)}`; }).join(' L') + ' Z';
  const revolver = (g, x, y, act, k = 1) => { slab(g, box(x - 2.4 * k, y + 5 * k, 4.8 * k, 18 * k), '#8a94a4', { metal: true, d: 1 }); slab(g, box(x - 4.2 * k, y, 8.4 * k, 9 * k), '#6a727e', { metal: true, d: 1.4 }); slab(g, box(x - 3 * k, y - 6 * k, 6 * k, 8 * k), HIDE, { d: 1 }); if (act) glow(g, x, y + 24 * k, 16 * k, '#ff5a6a', 1); };

  function outlaw(g, p) {
    const s = Math.sin(p * TAU) * 2; boots(g, p, '#5a3622'); for (const k of [-1, 1]) slab(g, starPath(k * 10, -12 + Math.sin(p * TAU + (k > 0 ? Math.PI : 0)) * 13, 4, 1.8, 6), GOLD, { metal: true, d: 0.4, line: 1 });
    trunk(g, '#5c6c86'); slab(g, 'M-20,7 L20,7 L19,13 L-19,13 Z', HIDE, { d: 1.2 }); for (let x = -15; x < 17; x += 6) spot(g, x, 10, 1.3, 1.6, GOLD); slab(g, 'M-20,-15 L-6,-18 L-4,14 L-17,14 Z', HIDE, { d: 2.4 }); slab(g, 'M20,-15 L6,-18 L4,14 L17,14 Z', HIDE, { d: 2.4 });
    for (const k of [-1, 1]) { arm(g, [[k * 24, 0, 13], [k * 31, 12, 11], [k * 25, 26 + s * k, 8]], '#5c6c86'); revolver(g, k * 24, 32 + s * k); hand(g, k * 24, 28 + s * k); }
    pads(g, '#6a7a94', { w: 27 }); slab(g, 'M-13,8 L13,8 L8,18 L0,25 L-8,18 Z', RED, { d: 2 }); stetson(g, 19, '#6a4630', '#2a1c20');
  }
  function rifleman(g, p, act = 0) {
    const s = Math.sin(p * TAU) * 1.6, C = '#66705c'; slab(g, `M-19,-6 L${-24 + s},-29 L${-7 + s},-26 L${5 + s},-31 L${23 + s},-28 L19,-6 Z`, C, { d: 4 }); boots(g, p, '#4a3024', 9); trunk(g, C); line(g, 'M-15,-15 L16,12', HIDE, 5.4); for (let i = 0; i < 6; i++) spot(g, -11 + i * 4.8, -11 + i * 4.4, 1.6, 1.6, BRASS);
    longGun(g, -7, -6 + s, 60 + s, { tip: act ? '#ff4a6a' : '#c8d2de' }); slab(g, box(-10, 22 + s, 5, 18), BRASS, { metal: true, d: 1 }); if (act) glow(g, -7, 60 + s, 18, '#ff4a6a', 1);
    arm(g, [[-24, 1, 12], [-27, 13, 10], [-11, 20 + s, 8]], C); arm(g, [[24, 1, 12], [25, 21, 10], [-3, 38 + s, 8]], C); hand(g, -9, 21 + s, '#5a4030'); hand(g, -5, 39 + s, '#5a4030'); pads(g, tone2(C, 0.04), { w: 28 }); slab(g, 'M-26,-10 L26,-10 L20,6 L0,12 L-20,6 Z', tone2(C, -0.05), { d: 2.6 });
    chin(g, 17, SKIN, '#d8cbb4'); stetson(g, 20, '#a88454', '#5a3a28');
  }
  function bruiser(g, p) {
    const s = Math.sin(p * TAU) * 3; boots(g, p, '#4a3024', 15, 14); slab(g, 'M-29,-14 L-15,-24 L15,-24 L29,-14 L32,13 L20,25 L-20,25 L-32,13 Z', '#b8403a', { d: 6 }); for (const x of [-20, -10, 10, 20]) line(g, `M${x},-22 L${x * 1.1},24`, '#7a2024', 1.5, 0.7); for (const y of [-12, 0, 12]) line(g, `M-30,${y} L30,${y}`, '#7a2024', 1.5, 0.7);
    for (const k of [-1, 1]) slab(g, `M${k * 9},-24 L${k * 15},-24 L${k * 16},24 L${k * 10},25 Z`, HIDE, { d: 1.6 }), slab(g, ngon(k * 13, 14, 2.6, 7), GOLD, { metal: true, d: 0.6 });
    // a sledge hammer carried across, both hands
    shaft(g, 0, 0, 0, 0); g.save(); g.translate(0, 38 + s); g.rotate(-0.16); slab(g, box(-46, -3, 84, 6.4), WOOD, { d: 1.6 }); slab(g, box(34, -13, 19, 27), '#59616e', { metal: true, d: 4, wear: 3 }); slab(g, box(50, -10, 6, 21), '#aab4c4', { metal: true, d: 1.4 }); g.restore();
    for (const k of [-1, 1]) { arm(g, [[k * 34, 3, 20], [k * 45, 18, 17], [k * 27, 35 + s, 13]], SKIN); hand(g, k * 24, 37 + s); slab(g, `M${k * 14},-22 L${k * 34},-20 L${k * 45},-7 L${k * 43},9 L${k * 31},15 L${k * 15},12 Z`, '#c84a40', { d: 6 }); slab(g, `M${k * 33},12 L${k * 45},8 L${k * 47},15 L${k * 36},20 Z`, '#8a2a28', { d: 1.4 }); }
    beard(g, 'M-14,6 L14,6 L13,22 L6,32 L-6,32 L-13,22 Z', '#a85a2a'); for (const x of [-7, 0, 7]) line(g, `M${x},16 L${x * 0.8},29`, '#6a3014', 1.4); slab(g, ngon(0, 0, 18, 14, 0.1), BLACK, { d: 2.6 }); slab(g, ngon(0, -1, 13.5, 14, 0.1), tone2(BLACK, 0.06), { d: 5 }); line(g, ngon(0, -1, 13.8, 14, 0.1), RED, 2.2); // bowler hat
  }
  function bandito(g, p, act = 0) {
    const s = Math.sin(p * TAU) * 3; boots(g, p, '#4a3024', 10, act ? 18 : 13); const y = act ? 14 : 2;
    for (const k of [-1, 1]) { slab(g, `M${k * 25 - 3},${26 + y} L${k * 25 + 3},${26 + y} L${k * 25 + 3},${44 + y} L${k * 25},${54 + y} L${k * 25 - 3},${44 + y} Z`, act ? '#ff8a9a' : '#d0d8e4', { metal: true, d: 1 }); slab(g, box(k * 25 - 6, 24 + y, 12, 3.6), GOLD, { metal: true, d: 0.7 }); arm(g, [[k * 24, 2, 12], [k * 29, 12, 10], [k * 25, 20 + y, 8]], LINEN2); hand(g, k * 25, 21 + y); }
    // poncho in bright bands
    const D = `M-29,-9 L-12,-22 L12,-22 L29,-9 L31,8 L${16 + s},24 L${s},31 L${-16 + s},24 L-31,8 Z`; slab(g, D, '#b8443c', { d: 4, on: g => { [['#e8c050', 23, 4], ['#2f7a78', 17, 5], ['#e8dcc0', 11, 2.4]].forEach(([c, r, w]) => { line(g, `M${-r - 12},${r - 24} L0,${r + 4} L${r + 12},${r - 24}`, c, w); }); g.fillStyle = 'rgba(20,8,30,.2)'; g.fillRect(4, -40, 60, 90); } }); for (let i = -4; i <= 4; i++) line(g, `M${i * 6.4 + s},${29 - Math.abs(i) * 4} l0,5`, '#e8c050', 1.6);
    slab(g, ngon(0, 0, 23, 18, 0.1), '#d8b468', { d: 3.4 }); for (const [r, c, w] of [[19, '#b03a34', 2.6], [15, '#8a6430', 1]]) line(g, ngon(0, 0, r, 18, 0.1), c, w); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; line(g, `M${Math.cos(a) * 11},${Math.sin(a) * 11} L${Math.cos(a) * 16},${Math.sin(a) * 16}`, '#a8803c', 1, 0.7); } slab(g, ngon(0, 0, 10, 12, 0.1), '#e4c47c', { d: 3 }); line(g, ngon(0, 0, 10.4, 12, 0.1), '#b03a34', 2);
  }
  const LINEN2 = '#e2d6bc';
  function horse(g, x, y, p, col, o = 1) { // top view, facing down
    const s = Math.sin(p * TAU) * 6; g.save(); g.translate(x, y); g.scale(o, o); for (const [u, v, k] of [[-10, 18, 1], [10, 18, -1], [-11, -26, -1], [11, -26, 1]]) slab(g, box(u - 3.4, v - 6 + s * k, 6.8, 18), tone2(col, -0.12), { d: 1.2 });
    slab(g, `M-3,-38 L3,-38 L${6 + s * 0.4},-52 L${s * 0.6},-62 L${-5 + s * 0.4},-52 Z`, '#2a1a1c', { d: 2 }); slab(g, 'M-11,-38 L11,-38 L17,-24 L13,-4 L16,14 L9,24 L-9,24 L-16,14 L-13,-4 L-17,-24 Z', col, { d: 5 });
    slab(g, 'M-8,20 L8,20 L7,38 L6,54 L3,60 L-3,60 L-6,54 L-7,38 Z', tone2(col, 0.04), { d: 2.6 }); for (const k of [-1, 1]) slab(g, `M${k * 3},37 L${k * 9},33 L${k * 7},42 Z`, col, { d: 0.8 }); crest(g, 0, 6, 0, 38, 4, '#2a1a1c', 7); line(g, 'M-6,49 L6,49 M-7,42 L-14,20 M7,42 L14,20', '#4a2a1a', 2); g.restore();
  }

  function gatling(g, o = {}) {
    const t = o.t ?? 0, w = o.wind ?? 0, wood = '#8a5c38', run = o.p ?? t * 0.5 % 1;
    // wheels with spokes seen edge on
    for (const x of [-70, 70]) for (const [y, r] of [[-52, 28], [34, 24]]) { slab(g, box(x - 7, y - r, 14, r * 2), '#5a3a26', { d: 4 }); for (let i = 0; i < 5; i++) { const yy = y - r + ((i * r * 0.4 + run * 30) % (r * 2)); line(g, `M${x - 6},${yy} L${x + 6},${yy}`, '#a8b0bc', 2, 0.8); } slab(g, ngon(x + Math.sign(x) * 9, y, 6, 8), BRASS, { metal: true, d: 1.4 }); line(g, `M${x * 0.7},${y} L${x},${y}`, '#3a2418', 7); }
    // wagon bed, planks, canvas hood
    slab(g, box(-54, -74, 108, 128), wood, { d: 6, wear: 4 }); for (let x = -44; x < 50; x += 13) line(g, `M${x},-72 L${x},52`, '#5a3620', 1.8, 0.8); line(g, box(-50, -70, 100, 120), '#5a3620', 3);
    slab(g, 'M-58,-84 L58,-84 L62,-60 L58,-26 L-58,-26 L-62,-60 Z', '#e6d8b8', { d: 10 }); for (const y of [-72, -56, -40]) line(g, `M-60,${y} Q0,${y - 7} 60,${y}`, '#a8946c', 2.6, 0.9); slab(g, 'M-20,-68 L10,-68 L8,-48 L-18,-50 Z', '#cfa878', { d: 1.4 }); line(g, 'M-20,-68 L10,-68 L8,-48 L-18,-50 Z', '#7a5a38', 1.4);
    // ammo boxes and dynamite
    for (const [x, y] of [[-40, -8], [-40, 14]]) { slab(g, box(x - 10, y - 9, 22, 18), '#5c6a4a', { d: 3 }); for (let i = 0; i < 4; i++) slab(g, box(x - 7 + i * 5, y - 5, 3, 10), BRASS, { metal: true, d: 0.6, line: 1 }); } for (let i = 0; i < 4; i++) { slab(g, box(28 + i * 6, -10, 5, 22), '#c83840', { d: 1.2 }); line(g, `M${30.5 + i * 6},-10 q3,-4 0,-8`, '#e8d8b0', 1.4); } line(g, 'M27,1 L52,1', '#3a2030', 3.4);
    // the gunner at the crank
    const q = t * (5 + w * 16), cx = 30 + Math.cos(q) * 5, cy = 22 + Math.sin(q) * 8; arm(g, [[-17, 2, 15], [-24, 18, 12], [-11, 28, 9]], '#5c6c86'); arm(g, [[17, 2, 15], [28, 12, 12], [cx, cy, 9]], '#5c6c86'); slab(g, 'M-23,-8 L23,-8 L21,14 L-21,14 Z', '#5c6c86', { d: 4 }); slab(g, 'M-8,-9 L8,-9 L6,14 L-6,14 Z', HIDE, { d: 2 });
    // brass and steel gun with its ring of barrels
    slab(g, box(-13, 24, 26, 22), BRASS, { metal: true, d: 4 }); slab(g, box(-7, 14, 14, 15), '#59616e', { metal: true, d: 3 }); line(g, `M13,32 L${cx},${cy + 6}`, '#59616e', 5); slab(g, ngon(cx, cy + 6, 5, 8), RED, { d: 1.4 }); slab(g, box(-27, 40, 54, 7), wood, { d: 2 });
    for (let i = 0; i < 6; i++) { const a = q * 0.7 + i / 6 * TAU, x = Math.cos(a) * 10; if (Math.sin(a) > -0.3) slab(g, box(x - 2.6, 44, 5.2, 56), '#7a8494', { metal: true, d: 1.4 }); } for (const y of [48, 74, 94]) slab(g, box(-14, y, 28, 6), BRASS, { metal: true, d: 1.6 }); if (w) glow(g, 0, 102, 50, '#ff9a3a', w); if (o.hurt) glow(g, 0, 60, 70, '#ffffff', 0.4);
    stetson(g, 19, '#3a3040', '#b03a34');
    // shield plates
    for (const k of [-1, 1]) { slab(g, `M${k * 18},50 L${k * 50},44 L${k * 58},56 L${k * 20},66 Z`, '#6a7280', { metal: true, d: 4, wear: 9 + k }); for (const x of [28, 42]) slab(g, ngon(k * x, 55, 2.6, 6), BRASS, { d: 0.6 }); }
  }
  function rattler(g, o = {}) {
    const t = o.t ?? 0, w = o.wind ?? 0, p = o.p ?? 0, br = Math.sin(t * 2.2), C = '#c8b896', V = '#5a2430', SN = '#7a8a4a';
    // long duster coat
    const sw = Math.sin(t * 1.5) * 5; slab(g, `M-46,-10 L${-70 + sw},-84 L${-34 + sw},-92 L${-6 + sw},-66 L${6 + sw},-66 L${34 + sw},-92 L${70 + sw},-84 L46,-10 Z`, C, { d: 9, on: g => { for (const x of [-46, -26, 26, 46]) { g.fillStyle = tone(C, Math.abs(x) > 30 ? -0.3 : 0.2); g.beginPath(); g.moveTo(x * 0.6, -10); g.lineTo(x + sw - 7, -96); g.lineTo(x + sw + 5, -96); g.fill(); } } });
    feet(g, p, 25, p ? 26 : 0, 1, (x, y) => { slab(g, `M${x - 14},${y - 20} L${x + 14},${y - 20} L${x + 15},${y + 18} L${x + 5},${y + 42} L${x - 5},${y + 42} L${x - 15},${y + 18} Z`, '#6a4028', { d: 5 }); line(g, `M${x - 8},${y + 8} L${x},${y + 16} L${x + 8},${y + 8} M${x - 6},${y + 16} L${x},${y + 24} L${x + 6},${y + 16}`, '#e8c080', 2); slab(g, starPath(x, y - 22, 9, 4, 7), GOLD, { metal: true, d: 0.8 }); });
    slab(g, 'M-44,-20 L44,-20 L48,26 L30,44 L-30,44 L-48,26 Z', C, { d: 8 }); slab(g, 'M-19,-24 L19,-24 L22,40 L-22,40 Z', V, { d: 4 }); for (const y of [2, 16, 30]) slab(g, ngon(0, y, 3.4, 8), GOLD, { metal: true, d: 0.8 }); line(g, 'M-46,24 L46,30', INK, 14); line(g, 'M-46,24 L46,30', HIDE, 10); for (let i = 0; i < 11; i++) slab(g, box(-42 + i * 8, 20 + i * 0.6, 4, 10), BRASS, { metal: true, d: 0.7, line: 1 }); slab(g, starPath(0, 28, 15, 7), GOLD, { metal: true, d: 2 });
    // two long revolvers
    for (const k of [-1, 1]) { const r = w * (k < 0 ? -10 : -10) + br * 2 * k; arm(g, [[k * 58, 0, 34], [k * 77, 20, 28], [k * 62, 42 + r, 20]], C); slab(g, `M${k * 82},${24 + r} L${k * 55},${26 + r} L${k * 53},${38 + r} L${k * 78},${42 + r} Z`, tone2(C, -0.12), { d: 2.4 }); revolver(g, k * 61, 58 + r, w > 0.5, 1.9); hand(g, k * 61, 50 + r, '#5a3a28'); if (w) glow(g, k * 61, 104 + r, 34, '#ff5a4a', w); }
    // caped shoulders with gold cord, and the rattlesnake round his neck
    for (const k of [-1, 1]) { slab(g, `M${k * 14},-36 L${k * 58},-35 L${k * 80},-16 L${k * 78},12 L${k * 58},24 L${k * 18},22 Z`, tone2(C, 0.03), { d: 8 }); slab(g, `M${k * 36},-32 L${k * 62},-32 L${k * 79},-14 L${k * 74},4 L${k * 40},0 Z`, V, { d: 4 }); line(g, `M${k * 38},-29 L${k * 62},-29 L${k * 75},-13 L${k * 71},1 L${k * 42},-3 Z`, GOLD, 2.6); slab(g, starPath(k * 58, -15, 9, 4), GOLD, { metal: true, d: 1 }); }
    const S = []; for (let i = 0; i <= 26; i++) { const q = i / 26, a = -2.5 + q * 7.4; S.push([Math.cos(a) * (34 + q * 7), 2 + Math.sin(a) * (31 + q * 7) + Math.sin(t * 2 + q * 8) * 1.5, lerp(6, 15, Math.min(1, q * 1.6))]); } slab(g, ribbon(S), SN, { d: 4 }); for (let i = 3; i < 26; i += 2) slab(g, ngon(S[i][0], S[i][1], S[i][2] * 0.34, 4, 0.4), '#e0d09a', { d: 0.6, line: 1 });
    const h = S[26], h0 = S[24]; g.save(); g.translate(h[0], h[1]); g.rotate(Math.atan2(h[1] - h0[1], h[0] - h0[0])); slab(g, 'M-6,-9 L8,-11 L20,-6 L23,0 L20,6 L8,11 L-6,9 Z', tone2(SN, 0.05), { d: 3 }); for (const k of [-1, 1]) spot(g, 9, k * 6.4, 2.6, 2.4, o.hurt ? '#ffffff' : '#ffcf3b'); line(g, 'M23,0 L31,0 L36,-3 M31,0 L36,3', '#e0383c', 1.8); g.restore(); for (let i = 0; i < 4; i++) slab(g, ngon(S[0][0] - i * 5, S[0][1] - 5 - i * 5 + Math.sin(t * 40) * w * 2, 5.4 - i * 0.9, 7), '#e8d8a8', { d: 1.2 });
    // white moustache under a cavalry hat
    slab(g, 'M-15,22 L15,22 L11,38 L0,45 L-11,38 Z', SKIN, { d: 3 }); for (const k of [-1, 1]) slab(g, `M0,33 L${k * 12},31 L${k * 27},38 L${k * 31},32 L${k * 22},45 L${k * 9},42 Z`, '#f0e8dc', { d: 2 }); stetson(g, 37, '#4a4a58', GOLD, { star: 1 }); slab(g, starPath(0, 22, 9, 4), GOLD, { metal: true, d: 1 });
  }

  // ---- scenery ----
  const T = TOPS;
  const BOARDS = { n: h => Math.round(h / 16), cells: [[0, 0.1, 0, 1, '#4a2c1e']] }, FRONT = { n: h => Math.round(h / 36), cells: [[0.28, 0.72, 0.36, 0.76, '#3a2438'], [0.24, 0.76, 0.76, 0.82, '#f0e0c0'], [0.24, 0.76, 0.3, 0.36, '#f0e0c0'], [0, 1, 0.92, 1, '#e8d0a0'], [0, 0.04, 0, 1, '#e8d0a0']] };
  const spines = (g, r, n) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; line(g, `M${Math.cos(a) * r * 0.25},${Math.sin(a) * r * 0.25} L${Math.cos(a) * r * 0.9},${Math.sin(a) * r * 0.9}`, '#2c5030', 1.6); line(g, `M${Math.cos(a + 0.3) * r * 0.9},${Math.sin(a + 0.3) * r * 0.9} l${Math.cos(a + 0.3) * 4},${Math.sin(a + 0.3) * 4}`, '#f0f0c8', 1.2); } };
  const tops = {
    cactus: { h: 92, w: 14, near: 48, draw(g, p, c, at) { const s = p.x < 300 ? 1 : -1; for (const [d, z0, z1] of [[22 * s, 30, 66], [-20 * s, 42, 74]]) { const a = c(z0), b = at(p.x + d, p.y + 4, z0); line(g, `M${a.x},${a.y} L${b.x},${b.y}`, '#1c3424', 15 * a.s); line(g, `M${a.x},${a.y} L${b.x},${b.y}`, '#3f7a48', 11 * a.s); T.drum(g, at, p.x + d, p.y + 4, z0, z1, 7, 7, '#4a8850'); T.stamp(g, T.pic('carm', 14, g => { slab(g, ngon(0, 0, 8, 10), '#6aa85c', { d: 2.4 }); spines(g, 8, 6); }), at(p.x + d, p.y + 4, z1)); } T.drum(g, at, p.x, p.y, 0, 90, 13, 11, '#4a8850'); T.stamp(g, T.pic('ctop', 22, g => { slab(g, ngon(0, 0, 13, 12), '#6aa85c', { d: 4 }); spines(g, 13, 9); for (const a of [0.4, 2.2, 4.1]) slab(g, ngon(Math.cos(a) * 8, Math.sin(a) * 8, 4, 5), '#f05a8a', { d: 1, line: 1.2 }); }), c(91)); } },
    barrel: { h: 34, w: 20, near: 38, draw(g, p, c, at) { for (const [u, v] of [[-10, -12], [12, 10]]) { T.drum(g, at, p.x + u, p.y + v, 0, 34, 15, 15, '#96623a'); T.stamp(g, T.pic('wbarrel', 20, g => { slab(g, ngon(0, 0, 16, 14), '#8a5a38', { d: 4 }); slab(g, ngon(0, 0, 11.5, 12), v0(u), { d: 2 }); line(g, ngon(0, 0, 14, 14), '#4a4452', 2.2); }), at(p.x + u, p.y + v, 35)); } } },
    hitch: { h: 30, w: 8, near: 34, draw(g, p, c, at) { for (const y of [-34, 34]) T.drum(g, at, p.x, p.y + y, 0, 30, 5, 5, '#7a5030'); const a = at(p.x, p.y - 42, 28), b = at(p.x, p.y + 42, 28); line(g, `M${a.x},${a.y} L${b.x},${b.y}`, '#3a2214', 12 * a.s); line(g, `M${a.x},${a.y} L${b.x},${b.y}`, '#a8774a', 8 * a.s); } },
    pony: { h: 44, w: 16, near: 54, draw(g, p, c, at, clock) { T.stamp(g, T.pic('pony' + (p.y & 1), 74, g => { horse(g, 0, 0, 0.05, p.y & 1 ? '#8a5030' : '#c89a68', 1.05); slab(g, 'M-12,-20 L12,-20 L13,2 L0,8 L-13,2 Z', '#5a2c20', { d: 4 }); line(g, 'M-14,-24 L14,-24', '#b8443c', 5); }), c(20), 1, (p.x < 300 ? -1 : 1) * 1.35); } },
    skull: { h: 6, w: 12, near: 40, draw(g, p, c) { T.stamp(g, T.pic('skull', 34, g => { slab(g, 'M-7,-9 L7,-9 L9,2 L5,16 L-5,16 L-9,2 Z', '#f0e6d0', { d: 3 }); for (const k of [-1, 1]) { slab(g, `M${k * 7},-8 L${k * 18},-10 L${k * 28},-20 L${k * 21},-4 L${k * 8},-1 Z`, '#e0d0b0', { d: 2 }); spot(g, k * 4.4, -1, 2.4, 3, '#3a2018'); spot(g, k * 2, 11, 1, 1.8, '#3a2018'); } }), c(4), 1, p.x % 1 - 0.5); } },
    lamp: { h: 84, w: 8, near: 36, draw(g, p, c, at) { T.stamp(g, T.slabPic('wlb', 9, '#5a4a44'), c()); T.drum(g, at, p.x, p.y, 2, 80, 4, 3.4, '#4a3c3c'); T.stamp(g, T.pic('gas', 30, g => { glow(g, 0, 0, 28, '#ffb84a', 0.9); slab(g, ngon(0, 0, 11, 6), '#4a3c3c', { metal: true, d: 2 }); slab(g, ngon(0, 0, 7, 6), '#ffe49a', { d: 2 }); }), c(84)); } },
    wheel: { h: 40, w: 24, near: 52, draw(g, p, c, at) { T.block(g, at, p.x, p.y, 25, 38, 12, 38, '#96683c', BOARDS); T.stamp(g, T.pic('cart', 52, g => { slab(g, box(-25, -39, 50, 78), '#7a5030', { d: 5 }); const R = seeded(2); for (let i = 0; i < 110; i++) line(g, `M${R() * 42 - 21},${R() * 68 - 34} l${R() * 10 - 5},${R() * 10 - 5}`, i % 2 ? '#f0d07a' : '#b08430', 1.8); for (const k of [-1, 1]) for (const y of [-24, 24]) slab(g, box(k * 32 - 4, y - 14, 8, 28), '#5a3a26', { d: 2 }); line(g, 'M-12,39 L-12,50 M12,39 L12,50', '#5a3a26', 4); }), c(38)); } },
    saloon: { h: 104, box: [78, 82], near: 142, draw(g, p, c, at) { const col = ['#b85a44', '#c89a5c', '#6a8a7c', '#a87a94'][Math.abs(Math.round(p.y * 7)) % 4], s = p.x < 300 ? 1 : -1; T.block(g, at, p.x, p.y, 76, 78, 0, 76, col, FRONT); T.roof(g, at, p.x - s * 4, p.y, 74, 78, 76, 22, '#7a5a48'); T.block(g, at, p.x + s * 73, p.y, 5, 82, 60, 112, tone2(col, 0.06), BOARDS); for (let i = 0; i < 4; i++) { const y = p.y - 66 + i * 44; T.drum(g, at, p.x + s * 112, y, 0, 46, 3.4, 3.4, '#e8d8b8'); } const q = [[76, -80], [116, -80], [116, 80], [76, 80]].map(([u, v], i) => at(p.x + s * u, p.y + v, i % 3 ? 46 : 58)); g.beginPath(); q.forEach((a, i) => g[i ? 'lineTo' : 'moveTo'](a.x, a.y)); g.closePath(); g.strokeStyle = '#2c1a18'; g.lineWidth = 2.4; g.stroke(); g.fillStyle = '#8a6248'; g.fill(); for (let i = 1; i < 9; i++) line(g, `M${lerp(q[0].x, q[3].x, i / 9)},${lerp(q[0].y, q[3].y, i / 9)} L${lerp(q[1].x, q[2].x, i / 9)},${lerp(q[1].y, q[2].y, i / 9)}`, '#5a3a2c', 1.5); } },
    tower: { h: 170, w: 46, near: 90, draw(g, p, c, at) { for (const [u, v] of [[-30, -30], [30, -30], [30, 30], [-30, 30]]) T.drum(g, at, p.x + u * 1.2, p.y + v * 1.2, 0, 96, 5, 5, '#6a4830'); T.drum(g, at, p.x, p.y, 92, 150, 42, 42, '#a8744a'); const a = c(122); line(g, ngon(a.x, a.y, 43 * a.s, 20), '#4a4452', 3); T.stamp(g, T.pic('wtank', 52, g => { slab(g, ngon(0, 0, 46, 16), '#7a5238', { d: 8 }); for (let i = 0; i < 16; i++) { const q = i / 16 * TAU + 0.2; line(g, `M0,0 L${Math.cos(q) * 44},${Math.sin(q) * 44}`, '#4a2c1e', 1.8, 0.8); } slab(g, ngon(0, 0, 9, 10), '#a87a50', { d: 3 }); }), c(166)); } },
  };
  function v0(u) { return u < 0 ? '#5a90a0' : '#b88858'; }

  WORLDS.west = {
    army: { G: outlaw, S: rifleman, H: bruiser, C: bandito }, bosses: { gatling, rattler }, tops,
    lob: 'bullet', aim: 'bullet', heavy: 'bullet', shard: 'bullet', hand: [-24, 58], market: 'General store', yell: ['YEEHAW!', 'DRAW!'], mote: '#ffd890', banner: '#b03a34',
    side: ['hitch', 'cactus', 'lamp', 'barrel', 'pony', 'cactus', 'hitch', 'skull', 'wheel', 'lamp', 'cactus'], big: ['saloon', 'saloon', 'tower', 'saloon'], tree: 'tower',
    calm: 'rgba(244,214,164,.07)', light: ['rgba(255,190,90,.17)', 'rgba(255,170,90,.05)', 'rgba(110,40,70,.17)'],
    slam: (g, x, w, end) => { g.fillStyle = 'rgba(255,190,90,.8)'; g.fillRect(x - w / 2, -20, w, end); },
    tune: { bpm: 120, gallop: 1, voice: 'triangle', under: 'triangle', bass: [40, 40, 47, 40, 40, 40, 47, 40, 36, 36, 43, 36, 38, 38, 45, 47], lead: [64, 0, 71, 0, 69, 71, 67, 0, 0, 0, 64, 67, 69, 0, 0, 0, 64, 0, 71, 0, 74, 0, 71, 69, 67, 0, 66, 0, 64, 0, 0, 0], fast: [76, 71, 76, 79, 78, 76, 71, 76, 72, 67, 72, 76, 74, 69, 74, 78] },
    shots: {
      bullet: k => { line(k, 'M0,6 L0,32', '#ffb0a0', 5, 0.45); part(k, 'M-5,10 L-5,-3 Q-4,-11 0,-12 Q4,-11 5,-3 L5,10 Z', '#f0b848', { metal: true, line: 2.4 }); part(k, 'M-5,-3 Q-4,-11 0,-12 Q4,-11 5,-3 Z', '#ff5a7a', { line: 1.4 }); line(k, 'M-7,8 L-7,-4 Q-5,-14 0,-15 Q5,-14 7,-4 L7,8', '#ff7a9a', 1.8); },
      dynamite: k => { for (const x of [-11, 0, 11]) part(k, box(x - 5, -18, 10, 36), '#d83840', { line: 2.4 }); line(k, 'M-17,-5 L17,-5 M-17,6 L17,6', '#3a2030', 4); line(k, 'M0,-18 q8,-6 2,-14', '#ffe8b0', 3); glow(k, 2, -34, 16, '#ff9a3a', 1); line(k, oval(0, 0, 23, 24), '#ff7a9a', 1.6, 0.8); },
    },
    road(g, tw, th, half) {
      const c = tw / 2, R = fields(g, tw, th, half, { seed: 33, base: '#c08a50', patch: ['#cc9a5c', '#b07a44', '#d8ac70', '#a87040'], blade: ['#8a8448', '#a89a58', '#74703c', '#c8b46a'], tufts: 900, flowers: ['#f0d060', '#e87a60'] });
      g.fillStyle = DUST; g.fillRect(c - half, 0, half * 2, th); g.save(); g.beginPath(); g.rect(c - half, 0, half * 2, th); g.clip();
      for (let i = 0; i < half * 0.7; i++) { const x = c - half + R() * half * 2, y = R() * th, r = 24 + R() * 80, col = ['#d8a86c', '#b4824c', '#dcb47c', '#bc8a56'][i % 4]; wrapped(g, th, () => blot(g, x, y, r, col, 0.55)); }
      ruts(g, c, th, [-half * 0.55, -half * 0.33, half * 0.33, half * 0.55], '#5a3018', 12); ruts(g, c, th, [-half * 0.33 + 10, half * 0.55 + 10], '#f4d8a4', 7);
      // cracks in the baked ground, pebbles, hoofprints and boot marks
      for (let i = 0; i < half * 0.08; i++) { let x = c + (R() * 2 - 1) * half, y = R() * th; for (let b = 0; b < 3; b++) { let a = R() * TAU, u = x, v = y, d = `M${u},${v}`; for (let k = 0; k < 4; k++) { a += (R() - 0.5) * 1.2; u += Math.cos(a) * 16; v += Math.sin(a) * 16; d += ` L${u.toFixed(1)},${v.toFixed(1)}`; } wrapped(g, th, () => { g.save(); g.translate(1.2, 1.4); line(g, d, '#f0d0a0', 1.3, 0.6); g.restore(); line(g, d, '#7a4a28', 1.6, 0.6); }); } }
      for (let i = 0; i < half * 0.5; i++) { const x = c + (R() * 2 - 1) * half, y = R() * th, r = 1.5 + R() * 3; spot(g, x + 1.4, y + 1.6, r, r * 0.8, '#7a4a2c', 0.5); spot(g, x, y, r, r * 0.8, i % 2 ? '#c8a078' : '#a87e58'); }
      for (let i = 0; i < 100; i++) { const x = c + (R() * 2 - 1) * (half - 20), y = R() * th; line(g, `M${x - 4},${y + 4} Q${x - 5},${y - 5} ${x},${y - 5} Q${x + 5},${y - 5} ${x + 4},${y + 4}`, '#7a4a2a', 2.2, 0.45); }
      g.restore();
      // raised wooden sidewalks along both sides
      const n = Math.round(th / 21), h = th / n; for (const s of [-1, 1]) { const x0 = s < 0 ? c - half - 40 : c + half; g.fillStyle = 'rgba(60,24,20,.4)'; g.fillRect(x0 + (s > 0 ? 6 : 4), 0, 44, th); g.fillStyle = '#4a2c1e'; g.fillRect(x0, 0, 40, th); for (let j = 0; j < n; j++) { const y = j * h, col = ['#a87850', '#96683f', '#b4865a', '#8e6240'][R() * 4 | 0], f = g.createLinearGradient(0, y, 0, y + h); f.addColorStop(0, tone(col, 0.25)); f.addColorStop(0.3, col); f.addColorStop(1, tone(col, -0.22)); g.fillStyle = f; const o = R() * 4; g.fillRect(x0 + o * (s < 0 ? 1 : 0), y + 1, 40 - o, h - 2.4); line(g, `M${x0 + 6},${y + h * 0.5} l26,${R() * 3 - 1.5}`, '#5a3622', 1, 0.6); for (const nx of [6, 34]) spot(g, x0 + nx, y + h / 2, 1.5, 1.5, '#3a2420'); } line(g, `M${s < 0 ? c - half : c + half},0 L${s < 0 ? c - half : c + half},${th}`, '#4a2a1c', 4); }
    },
  };
})();
