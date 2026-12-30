// England, 1250: a muddy lane between hedges, thatched cottages and a grey stone keep.
(() => {
  const IRON = '#8d98a8', RED = '#b03038', BLUE = '#3a5a9c', CREAM = '#e4dcc4', MAIL = '#6c7684';
  const mail = (g, d) => slab(g, d, MAIL, { d: 3, on: g => { g.strokeStyle = 'rgba(20,26,36,.55)'; g.lineWidth = 1; for (let y = -22; y < 24; y += 4) for (let x = -28 + (y & 4); x < 30; x += 5) { g.beginPath(); g.arc(x, y, 2.2, 0.3, 2.8); g.stroke(); } } });
  const gloved = (g, x, y) => hand(g, x, y, '#5a626e');
  // half one colour, half the other, like a herald's coat
  const party = (g, d, a, b) => slab(g, d, a, { d: 3, on: g => { g.fillStyle = b; g.fillRect(0, -80, 90, 160); g.fillStyle = 'rgba(20,8,30,.28)'; g.fillRect(-1.2, -80, 2.4, 160); } });

  function knight(g, p) {
    const s = Math.sin(p * TAU) * 2.5; boots(g, p, IRON); mail(g, 'M-20,-12 L20,-12 L22,12 L12,18 L-12,18 L-22,12 Z');
    party(g, 'M-17,-20 L17,-20 L15,4 L17,20 L7,24 L0,20 L-7,24 L-17,20 L-15,4 Z', RED, CREAM);
    sword(g, -29, 14 + s, 44, 6); arm(g, [[-25, 0, 14], [-31, 9, 11], [-29, 17 + s, 9]], MAIL); gloved(g, -29, 18 + s);
    pads(g, IRON, { metal: true, wear: 3 });
    arm(g, [[25, 2, 13], [29, 14, 10], [18, 30, 8]], MAIL);
    slab(g, 'M0,22 L10,27 L22,27 L34,21 L35,28 L24,37 L15,39 L6,36 L-1,30 Z', RED, { d: 3 }); line(g, 'M0.6,23.4 L11,28 L22,28 L33.6,22.6', CREAM, 2); slab(g, 'M12,28 L20,28 L20,38 L15,39 L12,38 Z', CREAM, { d: 1 });
    // flat-topped great helm with a cross of brass and a dark slit
    slab(g, 'M-14,-8 L-8,-14 L8,-14 L14,-8 L15,8 L9,18 L-9,18 L-15,8 Z', IRON, { metal: true, wear: 6 }); slab(g, 'M-12,12 L-8,16 L8,16 L12,12 L11,17 L7,20 L-7,20 L-11,17 Z', '#191420', { d: 0.4 });
    line(g, 'M0,-13 L0,19', GOLD, 3.4); line(g, 'M-14,2 L14,2', GOLD, 3); slab(g, ngon(0, 2, 4, 6), GOLD, { metal: true, d: 1 });
  }
  function longbowman(g, p, act = 0) {
    const s = Math.sin(p * TAU) * 2, G = '#4f7038', pull = act ? 13 : 4; boots(g, p, LEATHER, 9);
    slab(g, 'M14,-26 L24,-22 L10,12 L0,8 Z', '#6a4226', { d: 3 }); for (const [x, y] of [[13, -29], [18, -31], [22, -27]]) { line(g, `M${x},${y + 9} L${x},${y}`, '#e8d8b0', 1.8); slab(g, `M${x - 3},${y - 5} L${x},${y - 1} L${x + 3},${y - 5} L${x + 2},${y + 4} L${x - 2},${y + 4} Z`, '#f4f0e4', { d: 0.5, line: 1 }); }
    trunk(g, G); line(g, 'M-14,-16 L16,12', LEATHER, 5); slab(g, 'M-20,6 L20,6 L20,11 L-20,11 Z', LEATHER, { d: 1 }); slab(g, box(-4, 5, 7, 7), GOLD, { metal: true, d: 1 });
    // the great bow, drawn
    arm(g, [[22, 0, 12], [28, 15, 10], [14, 33, 8]], G); arm(g, [[-22, 0, 12], [-30, 10, 10], [-8, 28 - pull, 8]], G);
    slab(g, 'M-38,24 L-28,33 L-12,39 L12,39 L28,33 L38,24 L34,34 L18,43 L-18,43 L-34,34 Z', '#8a5228', { d: 1.6 }); line(g, `M-37,25 L-6,${31 - pull} L37,25`, '#f6eed8', 1.2);
    line(g, `M-6,${28 - pull} L0,52`, INK, 4); line(g, `M-6,${28 - pull} L0,52`, '#f0dcb0', 2.2); slab(g, 'M-4,49 L4,49 L0,60 Z', act ? '#ff5a78' : '#c8d2de', { metal: true, d: 0.8 }); hand(g, 12, 36); hand(g, -7, 29 - pull);
    slab(g, 'M-24,-13 L24,-13 L26,2 L14,12 L0,7 L-14,12 L-26,2 Z', '#3f5a2e', { d: 3 }); // hood's cape
    slab(g, 'M-12,-10 L-4,-20 L3,-30 L6,-19 L12,-10 L14,4 L8,13 L-8,13 L-14,4 Z', '#567a3e', { d: 4 }); line(g, 'M2,-26 L0,8', '#2c4220', 1.6); chin(g, 15); slab(g, 'M-12,8 L-7,13 L7,13 L12,8 L10,14 L6,17 L-6,17 L-10,14 Z', '#3f5a2e', { d: 1 });
  }
  function maceknight(g, p) {
    const s = Math.sin(p * TAU) * 3, B = '#5c6472'; boots(g, p, '#4c5462', 14, 14);
    slab(g, 'M-28,-14 L28,-14 L31,14 L20,24 L-20,24 L-31,14 Z', '#22283a', { d: 5 }); slab(g, 'M-14,-24 L14,-24 L12,4 L15,27 L0,32 L-15,27 L-12,4 Z', '#d8b040', { d: 3 }); slab(g, 'M-3,10 L3,10 L3,16 L8,16 L8,21 L3,21 L3,29 L-3,29 L-3,21 L-8,21 L-8,16 L-3,16 Z', '#22283a', { d: 0.6 });
    // the mace
    slab(g, box(-42, 10 + s, 5, 34), WOOD, { d: 1.4 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; slab(g, `M${-39.500 + Math.cos(a - 0.3) * 9},${51 + s + Math.sin(a - 0.3) * 9} L${-39.500 + Math.cos(a) * 19},${51 + s + Math.sin(a) * 19} L${-39.500 + Math.cos(a + 0.3) * 9},${51 + s + Math.sin(a + 0.3) * 9} Z`, '#c4ceda', { metal: true, d: 0.8 }); } slab(g, ngon(-39.5, 51 + s, 11, 10), B, { metal: true, d: 2.4 });
    arm(g, [[-32, 2, 19], [-43, 13, 15], [-39, 24 + s, 12]], MAIL); gloved(g, -39, 26 + s); arm(g, [[32, 2, 19], [42, 15, 15], [32, 32, 12]], MAIL); gloved(g, 31, 34);
    for (const k of [-1, 1]) { slab(g, `M${k * 14},-21 L${k * 36},-20 L${k * 45},-6 L${k * 43},9 L${k * 32},18 L${k * 15},15 Z`, B, { metal: true, d: 5, wear: 12 }); slab(g, `M${k * 18},-15 L${k * 33},-14 L${k * 38},-3 L${k * 35},7 L${k * 18},8 Z`, tone2(B, 0.08), { metal: true, d: 3 }); for (const y of [-10, 2]) slab(g, ngon(k * 22, y, 2.2, 6), GOLD, { d: 0.6 }); }
    slab(g, ngon(0, 1, 19, 12, 0.13), B, { metal: true, d: 4, wear: 8 }); slab(g, 'M-15,12 L-7,21 L7,21 L15,12 L12,21 L5,27 L-5,27 L-12,21 Z', '#424a58', { metal: true, d: 1.6 }); for (const x of [-6, -2, 2, 6]) line(g, `M${x},20 L${x},25`, '#12101a', 1.5); line(g, 'M-15,8 L15,8', GOLD, 2.6); slab(g, 'M-3,-20 L3,-20 L4,10 L0,14 L-4,10 Z', '#d8b040', { metal: true, d: 1.4 });
  }
  function pikeman(g, p, act = 0) {
    const s = Math.sin(p * TAU) * 3; boots(g, p, LEATHER, 10, act ? 18 : 13); trunk(g, '#c8b890'); for (const x of [-14, -7, 0, 7, 14]) line(g, `M${x},-15 L${x},14`, '#8a7a56', 1.6);
    const y = act ? 8 : -6; arm(g, [[-24, 0, 13], [-28, 14, 10], [-12, 24, 8]], BLUE); arm(g, [[24, -2, 13], [28, -14, 10], [-8, -8, 8]], BLUE);
    shaft(g, -11, -44 + y, 44 + y, 4); slab(g, `M-15,${42 + y} L-7,${42 + y} L-6,${52 + y} L-11,${70 + y} L-16,${52 + y} Z`, act ? '#ff6a80' : '#c8d2de', { metal: true, d: 1.2 }); slab(g, `M-11,${40 + y} L-1,${43 + y} L3,${51 + y} L-9,${48 + y} Z`, '#9aa6b6', { metal: true, d: 1 }); hand(g, -11, 25); hand(g, -11, -8);
    for (const k of [-1, 1]) slab(g, `M${k * 9},-13 L${k * 24},-11 L${k * 29},-2 L${k * 25},9 L${k * 10},9 Z`, k < 0 ? BLUE : '#46689f', { d: 3 });
    // kettle hat
    chin(g, 17, SKIN, '#7a4a24'); slab(g, ngon(0, 0, 20, 14, 0.1), IRON, { metal: true, d: 3, wear: 15 }); slab(g, ngon(0, -1, 12.5, 12, 0.1), tone2(IRON, 0.05), { metal: true, d: 3 }); line(g, 'M0,-13 L0,11', '#4a5464', 1.6);
  }

  function siege(g, o = {}) {
    const w = o.wind ?? 0, t = o.t ?? 0, wood = '#7a5232', dark = '#5a3a22', roll = (o.p ?? 0) * 20;
    // wheels
    for (const x of [-72, 72]) for (const y of [-46, 44]) { slab(g, box(x - 11, y - 26, 22, 52), '#4a3020', { d: 5 }); for (let i = 0; i < 6; i++) { const yy = y - 26 + ((i * 9 + roll + t * 3) % 52); line(g, `M${x - 10},${yy} L${x + 10},${yy}`, '#8a96a4', 2.2, 0.8); } slab(g, ngon(x + Math.sign(x) * 13, y, 6, 8), IRON, { metal: true, d: 1.4 }); }
    line(g, 'M-80,-46 L80,-46 M-80,44 L80,44', '#2c1a10', 11); line(g, 'M-80,-46 L80,-46 M-80,44 L80,44', '#6a4a30', 7);
    // frame of heavy beams, bolted
    for (const x of [-52, 34]) slab(g, box(x, -78, 18, 150), wood, { d: 4, wear: 3 }); for (const y of [-70, -20, 50]) slab(g, box(-54, y, 108, 14), tone2(wood, -0.03), { d: 3, wear: 5 });
    for (const x of [-43, 43]) for (const y of [-63, -13, 57]) slab(g, ngon(x, y, 4, 6), IRON, { metal: true, d: 1 });
    // twisted rope and winch
    slab(g, box(-34, -16, 68, 22), '#caa870', { d: 5 }); for (let x = -30; x < 34; x += 6) line(g, `M${x},-15 L${x + 5},5`, '#7a5c30', 2);
    slab(g, box(-46, -52, 92, 10), dark, { d: 3 }); for (let a = 0; a < 3; a++) { const q = a * 2.1 + t * (1 + w * 6); for (const x of [-56, 56]) line(g, `M${x},-47 L${x + Math.cos(q) * 16},${-47 + Math.sin(q) * 16}`, '#a07040', 4.4); }
    // the throwing arm, pulled back and let go
    const tip = lerp(74, 40, w); slab(g, `M-9,-8 L9,-8 L7,${tip} L-7,${tip} Z`, '#94663c', { d: 3 }); for (const y of [8, 24]) line(g, `M-8,${y} L8,${y}`, '#e0c890', 3.4);
    slab(g, ngon(0, tip + 12, 24, 12), dark, { d: 5 }); slab(g, lump(seeded(5), 0, tip + 11, 18, 8), '#8c8890', { d: 6, wear: 9 }); if (w) glow(g, 0, tip + 10, 46, '#ff8a3a', w * 0.8);
    // spiked hide shield at the front
    slab(g, 'M-66,64 L-30,72 L-26,86 L-62,80 Z', '#8a3430', { d: 3 }); slab(g, 'M66,64 L30,72 L26,86 L62,80 Z', '#8a3430', { d: 3 }); for (const k of [-1, 1]) for (const [x, y] of [[62, 78], [48, 82], [34, 85]]) slab(g, `M${k * x - 4},${y} L${k * x + 4},${y} L${k * x},${y + 15} Z`, '#c4ceda', { metal: true, d: 0.8 });
    // crew, two men at the winch
    for (const k of [-1, 1]) { const y = -76 + Math.sin(t * 5 + k) * 3; arm(g, [[k * 40, y, 10], [k * 50, y + 14, 8], [k * 52, y + 26, 7]], '#6a7a3c'); arm(g, [[k * 18, y, 10], [k * 24, y + 14, 8], [k * 38, y + 26, 7]], '#6a7a3c'); slab(g, `M${k * 29 - 15},${y - 8} L${k * 29 + 15},${y - 8} L${k * 29 + 13},${y + 9} L${k * 29 - 13},${y + 9} Z`, '#6a7a3c', { d: 3 }); slab(g, ngon(k * 29, y, 12, 12), IRON, { metal: true, d: 3 }); slab(g, ngon(k * 29, y - 1, 7, 10), tone2(IRON, 0.08), { metal: true, d: 1.4 }); }
    // pennant
    const f = Math.sin(t * 3) * 4; line(g, 'M44,-78 L44,-96', '#2c1a10', 5); slab(g, `M44,-98 L74,${-104 + f} L66,${-96 + f} L76,${-86 + f} L44,-84 Z`, RED, { d: 2 });
  }
  function grimhelm(g, o = {}) {
    const t = o.t ?? 0, w = o.wind ?? 0, p = o.p ?? 0, br = Math.sin(t * 2.2), B = '#444a5c', V = '#5a2f78';
    // torn cloak
    const sw = Math.sin(t * 1.7) * 5; slab(g, `M-50,-20 L${-66 + sw},-84 L${-48 + sw},-78 L${-34 + sw},-98 L${-16 + sw},-84 L${2 + sw},-102 L${20 + sw},-86 L${40 + sw},-96 L${52 + sw},-76 L${68 + sw},-82 L50,-20 Z`, V, { d: 9, on: g => { for (const x of [-40, -14, 12, 38]) { g.fillStyle = tone(V, -0.4); g.beginPath(); g.moveTo(x * 0.7, -20); g.lineTo(x + sw - 5, -90); g.lineTo(x + sw + 6, -88); g.fill(); g.fillStyle = tone(V, 0.2); g.beginPath(); g.moveTo(x * 0.7 + 8, -20); g.lineTo(x + sw + 8, -88); g.lineTo(x + sw + 15, -86); g.fill(); } } });
    feet(g, p, 26, p ? 26 : 0, 1, (x, y) => slab(g, `M${x - 15},${y - 20} L${x + 15},${y - 20} L${x + 16},${y + 20} L${x + 6},${y + 40} L${x - 6},${y + 40} L${x - 16},${y + 20} Z`, B, { metal: true, d: 5 }));
    slab(g, 'M-44,-18 L44,-18 L48,26 L30,44 L-30,44 L-48,26 Z', '#2c3040', { d: 8 }); slab(g, 'M-20,-30 L20,-30 L17,20 L22,50 L10,46 L0,56 L-10,46 L-22,50 L-17,20 Z', V, { d: 4 });
    // greatsword in both hands on the right, swung back when winding up
    g.save(); g.translate(-58, 34); g.rotate(-w * 0.7 + br * 0.03);
    slab(g, 'M-9,18 L9,18 L8,92 L0,112 L-8,92 Z', w > 0.4 ? '#f0808c' : '#aeb9c8', { metal: true, d: 3 }); line(g, 'M0,22 L0,92', '#3c4656', 3); slab(g, 'M-28,10 L-20,6 L20,6 L28,10 L24,18 L-24,18 Z', GOLD, { metal: true, d: 2 }); slab(g, box(-5, -22, 10, 30), LEATHER, { d: 2 }); slab(g, ngon(0, -26, 8, 8), '#c03a50', { metal: true, d: 2 }); if (w) glow(g, 0, 80, 50, '#ff4a5a', w); g.restore();
    arm(g, [[-58, 0, 34], [-74, 20, 28], [-59, 36, 20]], B, { metal: true }); slab(g, 'M-74,28 L-54,24 L-46,40 L-58,50 L-72,44 Z', '#2c3040', { metal: true, d: 3 });
    // tower shield
    arm(g, [[58, 0, 34], [74, 18, 27], [62, 36, 20]], B, { metal: true }); slab(g, `M26,${44 + br} L46,${52 + br} L68,${52 + br} L90,${42 + br} L92,${54 + br} L72,${68 + br} L58,${72 + br} L42,${68 + br} L25,${56 + br} Z`, V, { d: 5, wear: 7 }); line(g, `M27,${46 + br} L46,${54 + br} L68,${54 + br} L89,${44 + br}`, GOLD, 3.6); slab(g, `M50,${52 + br} L64,${52 + br} L64,${74 + br} L57,${82 + br} L50,${74 + br} Z`, '#c4ceda', { metal: true, d: 2 });
    // big layered shoulders with spikes
    for (const k of [-1, 1]) { for (const [i, r] of [[0, 0], [1, 11], [2, 21]]) slab(g, `M${k * 24},${-34 + i * 3} L${k * (68 - r)},${-31 + i * 4} L${k * (82 - r)},${-8} L${k * (78 - r)},${20 - i * 3} L${k * 26},${24 - i * 5} Z`, i === 1 ? '#5a6278' : B, { metal: true, d: 5, wear: 40 + i }); for (const [x, y] of [[60, -34], [78, -18], [82, 2]]) slab(g, `M${k * (x - 5)},${y + 6} L${k * (x + 12)},${y - 12} L${k * (x + 5)},${y + 7} Z`, '#c4ceda', { metal: true, d: 1 }); line(g, `M${k * 30},-24 L${k * 28},14`, GOLD, 3); }
    // horned helm with a slit that glows
    for (const k of [-1, 1]) slab(g, `M${k * 18},-10 L${k * 36},-20 L${k * 44},-38 L${k * 40},-56 L${k * 32},-36 L${k * 16},-22 Z`, '#d8ccb0', { d: 3 }), line(g, `M${k * 30},-18 L${k * 25},-24 M${k * 38},-28 L${k * 31},-32`, '#8a7450', 1.8);
    slab(g, 'M-24,-14 L-14,-26 L14,-26 L24,-14 L26,12 L14,32 L0,40 L-14,32 L-26,12 Z', '#565e74', { metal: true, d: 7, wear: 21 }); slab(g, 'M-20,14 L-4,22 L4,22 L20,14 L17,22 L4,29 L-4,29 L-17,22 Z', '#100a16', { d: 0.4 }); for (const k of [-1, 1]) { glow(g, k * 10, 21, 15 + w * 10, o.hurt ? '#ffffff' : '#ff3a4a', 1); spot(g, k * 10, 21, 4, 2, '#ffd8c0'); }
    slab(g, 'M-4,-28 L4,-28 L5,20 L0,34 L-5,20 Z', GOLD, { metal: true, d: 2 }); crest(g, 0, -40, 0, 6, 9, '#6a3a90', 10);
  }

  // ---- scenery ----
  const T = TOPS, ST = '#9a968e';
  const STONEWALL = { n: h => Math.round(h / 24), cells: [[0, 0.94, 0.02, 0.22, '#a8a298'], [0.45, 1, 0.26, 0.48, '#8e8a84'], [0, 0.4, 0.26, 0.48, '#b0aaa0'], [0, 0.94, 0.52, 0.74, '#98948c'], [0.3, 1, 0.78, 0.98, '#a6a096']] };
  const TIMBER = { n: h => Math.round(h / 30), cells: [[0, 0.12, 0, 1, '#5a3a24'], [0, 1, 0, 0.1, '#5a3a24'], [0, 1, 0.9, 1, '#5a3a24'], [0.34, 0.76, 0.34, 0.7, '#38243a'], [0.53, 0.57, 0.34, 0.7, '#e0c890']] };
  const flat = (key, r, fn) => ({ flat: true, draw: (g, p, c) => T.stamp(g, T.pic(key, r, fn), c(0)) });
  const tops = {
    oak: { h: 115, w: 46, tree: true, near: 70, draw(g, p, c, at) { T.stamp(g, T.leaves('roots', 22, '#6a5236', 9), c()); T.drum(g, at, p.x, p.y, 0, 70, 9, 7, '#6a4a30'); [[56, 44, '#3f6a30', 1], [80, 40, '#4f7c38', 1], [100, 28, '#6a9646', 1], [115, 14, '#8ab45a', 1]].forEach(([z, r, col], i) => T.stamp(g, T.leaves('oak' + i, r, col, 11 - i), c(z), 1, p.x % 3 + i)); } },
    hedge: { h: 24, w: 24, near: 48, draw(g, p, c) { for (const y of [-30, 0, 30]) for (const [z, r, col] of [[4, 25, '#2f5a2a'], [16, 20, '#437236'], [24, 12, '#5e9044']]) { const q = c(z); T.stamp(g, T.leaves('hedge' + z, r, col, 9), { ...q, y: q.y + y * q.s }, 1, y); } } },
    fence: { h: 30, w: 10, near: 40, draw(g, p, c, at) { for (const y of [-34, 34]) T.drum(g, at, p.x, p.y + y, 0, 32, 5, 4.6, '#8a6440'); for (const z of [14, 26]) { const a = at(p.x, p.y - 40, z), b = at(p.x, p.y + 40, z); line(g, `M${a.x},${a.y} L${b.x},${b.y}`, '#3a2214', 8 * a.s); line(g, `M${a.x},${a.y} L${b.x},${b.y}`, z > 20 ? '#b08a5a' : '#8a6440', 5 * a.s); } } },
    hay: { h: 40, w: 34, near: 56, draw(g, p, c, at) { T.drum(g, at, p.x, p.y, 0, 38, 32, 30, '#c89a3c'); T.stamp(g, T.pic('hay', 34, g => { slab(g, ngon(0, 0, 31, 14), '#dcb04c', { d: 7 }); const R = seeded(3); for (let i = 0; i < 150; i++) { const a = R() * TAU, r = R() * 28, x = Math.cos(a) * r, y = Math.sin(a) * r; line(g, `M${x},${y} l${Math.cos(a) * 8},${Math.sin(a) * 8}`, i % 2 ? '#f4d888' : '#946a20', 1.3, 0.8); } }), c(38)); } },
    lantern: { h: 70, w: 8, near: 40, draw(g, p, c, at) { T.stamp(g, T.slabPic('lbase', 11, ST), c()); T.drum(g, at, p.x, p.y, 4, 66, 4, 3.6, '#4a4452'); T.stamp(g, T.pic('lantern', 26, g => { glow(g, 0, 0, 24, '#ffb84a', 0.9); slab(g, box(-9, -9, 18, 18), '#3a3648', { metal: true, d: 2 }); slab(g, box(-5, -5, 10, 10), '#ffd070', { d: 2 }); line(g, 'M-9,-9 L9,9 M9,-9 L-9,9', '#2a2636', 2); }), c(70)); } },
    heraldry: { h: 120, w: 9, near: 44, draw(g, p, c, at, clock) { T.drum(g, at, p.x, p.y, 0, 122, 4, 3, '#7a5632'); const s = p.x < 300 ? 1 : -1, wv = Math.sin(clock / 400 + p.id) * 5, a = at(p.x, p.y, 118), k = a.s; g.save(); g.translate(a.x, a.y); g.scale(k * s, k); slab(g, `M0,-7 L44,${-9 + wv} L58,${-2 + wv} L44,${5 + wv} L58,${12 + wv} L0,11 Z`, '#b03038', { d: 2 }); slab(g, `M14,-7 L26,${-8 + wv * 0.4} L26,${8 + wv * 0.4} L14,10 Z`, '#e4dcc4', { d: 1 }); slab(g, ngon(0, 0, 5, 8), GOLD, { metal: true }); g.restore(); } },
    well: { h: 52, w: 28, near: 58, draw(g, p, c, at) { T.drum(g, at, p.x, p.y, 0, 24, 27, 26, ST); T.stamp(g, T.pic('well', 30, g => { slab(g, ngon(0, 0, 27, 12), ST, { d: 4 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(g, `M${Math.cos(a) * 18},${Math.sin(a) * 18} L${Math.cos(a) * 26},${Math.sin(a) * 26}`, '#5a5660', 1.6); } slab(g, ngon(0, 0, 18, 12), '#1c2a3c', { d: 0.5 }); spot(g, 5, 5, 8, 4, '#7ab0d0', 0.5); }), c(24)); for (const y of [-24, 24]) T.drum(g, at, p.x, p.y + y, 20, 52, 3, 3, '#6a4a30'); T.roof(g, at, p.x, p.y, 22, 32, 50, 15, '#7a5232'); } },
    cottage: { h: 78, box: [70, 62], near: 120, draw(g, p, c, at) { T.block(g, at, p.x, p.y, 64, 56, 0, 52, '#e2d6bc', TIMBER); T.roof(g, at, p.x, p.y, 82, 72, 52, 44, '#b08a48'); T.block(g, at, p.x + 22, p.y - 40, 10, 10, 70, 116, '#8c8078', STONEWALL); const s = at(p.x + 22, p.y - 40, 120); spot(g, s.x, s.y, 7 * s.s, 7 * s.s, '#2a2028'); } },
    keep: { h: 170, box: [92, 92], near: 150, draw(g, p, c, at) { T.block(g, at, p.x, p.y, 78, 78, 0, 150, ST, STONEWALL); T.quad(g, at, p.x, p.y, 78, 78, 150, '#7c7876'); for (const [u, v] of [[-78, -78], [78, -78], [78, 78], [-78, 78]]) { T.drum(g, at, p.x + u, p.y + v, 0, 172, 26, 26, ST); T.stamp(g, T.pic('turret', 34, g => { slab(g, ngon(0, 0, 29, 14), ST, { d: 5 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; slab(g, box(Math.cos(a) * 25 - 5, Math.sin(a) * 25 - 5, 10, 10), '#b4aea4', { d: 2 }); } slab(g, ngon(0, 0, 17, 12), '#5c5860', { d: 2 }); }), at(p.x + u, p.y + v, 174)); } for (let i = -2; i <= 2; i++) for (const s of [-1, 1]) for (const [u, v] of [[i * 24, s * 74], [s * 74, i * 24]]) T.stamp(g, T.slabPic('merlon', 8, '#b4aea4'), at(p.x + u, p.y + v, 160)); } },
  };

  WORLDS.england = {
    army: { G: knight, S: longbowman, H: maceknight, C: pikeman }, bosses: { siege, grimhelm }, tops,
    lob: 'quarrel', aim: 'arrow', heavy: 'quarrel', shard: 'pebble', hand: [-28, 50], market: "Village market", yell: ['HEAVE!', 'FOR THE KING!'], mote: '#fff0b0', banner: '#b03038',
    side: ['fence', 'oak', 'lantern', 'hedge', 'heraldry', 'fence', 'hay', 'oak', 'hedge', 'well'], big: ['cottage', 'oak', 'keep', 'cottage'], tree: 'oak',
    calm: 'rgba(206,226,196,.07)', light: ['rgba(255,236,170,.15)', 'rgba(255,220,160,.05)', 'rgba(50,40,90,.12)'],
    slam: (g, x, w, end) => { g.fillStyle = 'rgba(210,225,255,.8)'; g.fillRect(x - w / 2, -20, w, end); },
    tune: { bpm: 104, under: 'triangle', voice: 'square', bass: [38, 45, 38, 45, 36, 43, 36, 43, 38, 45, 38, 45, 41, 36, 38, 38], lead: [62, 0, 65, 64, 62, 0, 69, 0, 67, 65, 64, 60, 62, 0, 0, 0, 69, 0, 72, 71, 69, 0, 67, 65, 64, 0, 60, 0, 62, 0, 0, 0], fast: [74, 69, 74, 77, 76, 72, 67, 72, 74, 69, 74, 77, 79, 77, 76, 72] },
    shots: {
      quarrel: k => { k.translate(0, 15); line(k, 'M0,18 L0,-8', INK, 7); line(k, 'M0,18 L0,-8', '#8a5c34', 4.4); part(k, 'M0,-28 L6,-11 L0,-6 L-6,-11 Z', '#ffd0dc', { metal: true, line: 2 }); part(k, 'M-7,19 L-2,10 L2,10 L7,19 L2,17 L-2,17 Z', '#ff4f8a', { line: 1.6 }); },
      boulder: k => { part(k, lump(seeded(5), 0, 0, 19, 9), '#a8a0a8', { line: 3 }); line(k, 'M-9,-5 L-1,1 L-4,10 M5,-10 L9,-2', '#4c4450', 2); line(k, oval(0, 0, 20, 20), '#ff7a9a', 1.6, 0.8); },
      pebble: k => { part(k, lump(seeded(7), 0, 0, 10, 7), '#c8bcc0', { line: 2.4 }); line(k, oval(0, 0, 10.5, 10.5), '#ff6a94', 2); },
    },
    road(g, tw, th, half) {
      const c = tw / 2, R = fields(g, tw, th, half, { seed: 12, base: '#567a3a', patch: ['#4a7034', '#648a42', '#7a9a4a', '#3f6430', '#86a050'], blade: ['#345a28', '#9ab85c', '#4c7a34', '#b8cc74'], flowers: ['#fff', '#f4d850', '#e06078', '#8a90e8'], verge: '#8a7a4c' });
      g.fillStyle = '#93683e'; g.fillRect(c - half, 0, half * 2, th);
      for (let i = 0; i < half * 0.75; i++) { const x = c - half + R() * half * 2, y = R() * th, r = 20 + R() * 60, col = ['#a87a4a', '#7a5434', '#b48a56', '#865e3a'][i % 4]; g.save(); g.beginPath(); g.rect(c - half, 0, half * 2, th); g.clip(); wrapped(g, th, () => blot(g, x, y, r, col, 0.6)); g.restore(); }
      ruts(g, c, th, [-half * 0.62, -half * 0.36, half * 0.3, half * 0.56], '#2c1a14', 15); ruts(g, c, th, [-half * 0.36 + 12, half * 0.3 + 12], '#e0c8a0', 8);
      // stones set in the mud, puddles, straw and hoofprints
      for (let i = 0; i < half * 0.32; i++) { const x = c - half + 14 + R() * (half * 2 - 28), y = R() * th, r = 3 + R() ** 2 * 8, d = lump(R, x, y, r, 7, 0.85); wrapped(g, th, () => { g.fillStyle = 'rgba(40,24,24,.45)'; g.save(); g.translate(2.5, 3); g.fill(new Path2D(d)); g.restore(); part(g, d, ['#86766a', '#786a60', '#94826e'][i % 3], { line: 0.8, ink: '#5c463a', rim: 0.2 }); }); }
      for (let i = 0; i < 7; i++) { const x = c + (R() * 2 - 1) * half * 0.8, y = R() * th, d = lump(R, x, y, 24 + R() * 22, 11, 0.7); wrapped(g, th, () => { g.fillStyle = '#58432f'; g.save(); g.translate(-2, -2); g.fill(new Path2D(d)); g.restore(); g.fillStyle = '#6e7c84'; g.fill(new Path2D(d)); line(g, `M${x - 12},${y - 4} L${x + 4},${y - 6} M${x - 2},${y + 4} L${x + 10},${y + 2}`, '#b0c0c8', 1.6, 0.5); }); }
      for (let i = 0; i < half * 1.2; i++) { const x = c + (R() * 2 - 1) * (half - 8), y = R() * th, a = R() * 3; line(g, `M${x},${y} l${Math.cos(a) * 9},${Math.sin(a) * 9}`, '#d8bc70', 1.3, 0.6); }
      for (let i = 0; i < 70; i++) { const x = c + (R() * 2 - 1) * (half - 20), y = R() * th; line(g, `M${x - 4},${y + 4} Q${x - 5},${y - 5} ${x},${y - 5} Q${x + 5},${y - 5} ${x + 4},${y + 4}`, '#4a3426', 2.4, 0.4); }
      // grass creeping in, and a low kerb of field stones so the edge is easy to read
      for (const s of [-1, 1]) for (let y = 0; y < th; y += 15) { const x = c + s * (half + 6 + R() * 4), d = lump(R, x, y + 7, 9 + R() * 3, 7); wrapped(g, th, () => part(g, d, ['#a8a298', '#8e8a86', '#bcb4a6'][R() * 3 | 0], { line: 1.8, ink: '#3a3230' })); }
      for (const s of [-1, 1]) for (let i = 0; i < 170; i++) { const x = c + s * (half + 12 + R() * 14), y = R() * th; line(g, `M${x},${y} l${-s * 5},-7 M${x},${y} l${s * 2},-8`, i % 2 ? '#3f6a30' : '#88aa4e', 2); }
    },
  };
})();
