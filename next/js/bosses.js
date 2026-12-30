// Rome's bosses from above, facing down the screen, shoulders about 150 units across. o: t seconds, wind 0..1 (weapon
// drawn back), hurt 0 or 1, p the step while running.

function champion(g, o = {}) {
  const t = o.t ?? 0, w = o.wind ?? 0, br = Math.sin(t * 2.4), p = o.p ?? 0, sk = DARKSKIN, fur = '#a06a2a';
  // a lion skin down the back
  slab(g, `M-46,-16 L-58,-58 L-44,-68 L-40,-88 L-22,-80 L-8,-96 L8,-82 L26,-92 L38,-72 L56,-66 L48,-16 Z`, fur, { d: 8, on: g => { const R = seeded(4); for (let i = 0; i < 130; i++) { const x = R() * 120 - 60, y = -14 - R() * 80; line(g, `M${x},${y} L${x + x * 0.05},${y - 9}`, R() < 0.5 ? '#d8a050' : '#5a3410', 1.5, 0.75); } } });
  for (const k of [-1, 1]) slab(g, `M${k * 50},-46 L${k * 74},-62 L${k * 80},-54 L${k * 56},-32 Z`, fur, { d: 3 }), [0, 5, 10].forEach(i => slab(g, `M${k * (72 + i * 0.6)},${-64 + i} L${k * (80 + i * 0.5)},${-68 + i} L${k * (75 + i * 0.6)},${-60 + i} Z`, '#efe6d0', { d: 0.6, line: 1 }));
  feet(g, p, 27, p ? 26 : 0, 1, (x, y) => { slab(g, `M${x - 16},${y - 22} L${x + 16},${y - 22} L${x + 15},${y + 22} L${x},${y + 34} L${x - 15},${y + 22} Z`, GOLD, { metal: true, d: 4 }); slab(g, `M${x - 11},${y + 26} L${x + 11},${y + 26} L${x + 9},${y + 44} L${x - 9},${y + 44} Z`, LEATHER); });
  slab(g, 'M-42,-14 L42,-14 L46,28 L30,42 L12,34 L0,46 L-12,34 L-30,42 L-46,28 Z', '#b9ab8c', { d: 8 }); slab(g, 'M-11,20 L11,20 L13,46 L0,56 L-13,46 Z', '#94283a', { d: 3 });
  // net arm
  const n = br * 3; g.save(); const net = `M44,${46 + n} L70,${40 + n} L88,${62 + n} L82,${88 + n} L62,${98 + n} L42,${84 + n} Z`; g.save(); g.clip(new Path2D(net)); g.fillStyle = 'rgba(22,10,28,.45)'; g.fillRect(30, 30, 80, 80); for (let i = -9; i < 12; i++) { line(g, `M${30 + i * 8},30 L${80 + i * 8},110`, '#d8c69a', 1.8); line(g, `M${80 + i * 8},30 L${30 + i * 8},110`, '#a08a60', 1.8); } g.restore(); line(g, net, '#2a160c', 2.6); for (const [x, y] of [[88, 62], [82, 88], [62, 98], [42, 84]]) slab(g, ngon(x, y + n, 5, 6), STEEL, { metal: true }); g.restore();
  arm(g, [[58, 0, 36], [72, 24, 28], [58, 46 + n, 20]], sk, { cols: [sk, '#7a4a2a'] }); for (const k of [0.25, 0.5, 0.75]) line(g, `M${lerp(60, 50, k)},${lerp(22, 38, k)} L${lerp(84, 70, k)},${lerp(30, 50, k)}`, '#2a160c', 2.4); hand(g, 57, 50 + n, sk);
  // trident arm
  g.save(); g.translate(-60, 0); g.rotate(-w * 0.35); g.translate(60, -w * 26);
  shaft(g, -66, -58, 78, 7); for (const y of [-10, -3, 4]) slab(g, box(-70.500, y, 9, 4), '#94283a', { d: 0.8 });
  slab(g, 'M-69,76 L-63,76 L-63,88 L-46,94 L-44,118 L-49,130 L-54,118 L-54,101 L-63,99 L-63,122 L-66,138 L-69,122 L-69,99 L-78,101 L-78,118 L-83,130 L-88,118 L-86,94 L-69,88 Z', w > 0.4 ? '#f0a860' : '#b9c4d4', { metal: true, d: 2 }); slab(g, box(-72, 68, 12, 11), GOLD, { metal: true }); if (w) glow(g, -66, 116, 44, '#ff8a2a', w);
  arm(g, [[-56, 0, 36], [-74, 22, 28], [-66, 44, 20]], sk); slab(g, 'M-82,22 L-60,22 L-60,36 L-80,38 Z', GOLD, { metal: true }); hand(g, -65, 46, sk);
  g.restore();
  // the back: hard planes of muscle
  slab(g, 'M-56,-20 L-34,-36 L34,-36 L56,-20 L50,16 L26,30 L-26,30 L-50,16 Z', sk, { d: 8, on: g => { for (const k of [-1, 1]) { for (const [d, c] of [[`M${k * 4},-34 L${k * 38},-32 L${k * 32},-6 L${k * 10},4 Z`, 0.16], [`M${k * 34},-30 L${k * 56},-18 L${k * 48},4 L${k * 34},-6 Z`, 0.3], [`M${k * 5},6 L${k * 30},-2 L${k * 24},28 L${k * 4},28 Z`, -0.12]]) { g.fillStyle = tone(sk, c); g.fill(new Path2D(d)); } } } }); line(g, 'M0,-36 L0,30 M-32,-4 L-10,6 M32,-4 L10,6', '#381a0e', 2.6, 0.75); line(g, 'M24,-24 L38,-8 M29,-27 L43,-12', '#d89a84', 2);
  line(g, 'M-46,-30 L34,28', '#2a160c', 13); line(g, 'M-46,-30 L34,28', LEATHER, 9.6); for (const k of [0.1, 0.3, 0.72, 0.9]) slab(g, ngon(lerp(-46, 34, k), lerp(-30, 28, k), 3.4, 6), GOLD, { d: 0.8 });
  // shoulders: spiked plate on one side, the lion's head on the other
  for (const [i, r] of [[0, 0], [1, 9], [2, 18]]) slab(g, `M-30,${-34 + i * 3} L${-68 + r},${-30 + i * 4} L${-82 + r},-8 L${-78 + r},${18 - i * 3} L-34,${22 - i * 5} Z`, i === 1 ? BRONZE : GOLD, { metal: true, d: 4, wear: 30 + i }); for (const [x, y] of [[-74, -20], [-77, 0], [-70, 14]]) slab(g, `M${x + 8},${y - 6} L${x - 13},${y} L${x + 8},${y + 6} Z`, '#c8d2de', { metal: true });
  slab(g, 'M32,-32 L58,-38 L78,-22 L80,4 L66,22 L40,20 Z', fur, { d: 6, on: g => { const R = seeded(8); for (let i = 0; i < 60; i++) { const a = R() * TAU, r = 14 + R() * 14; line(g, `M${58 + Math.cos(a) * r},${-8 + Math.sin(a) * r} l${Math.cos(a) * 8},${Math.sin(a) * 8}`, R() < 0.5 ? '#d8a050' : '#5a3410', 1.7, 0.8); } } }); slab(g, 'M46,-20 L70,-20 L72,0 L64,16 L52,16 L44,0 Z', '#c08a40', { d: 3 }); for (const k of [-1, 1]) line(g, `M${58 + k * 4},-6 L${58 + k * 10},-9`, '#241006', 3); slab(g, 'M54,6 L62,6 L58,12 Z', '#241006', { d: 0.4 });
  // horned helmet
  for (const k of [-1, 1]) slab(g, `M${k * 20},-8 L${k * 38},-6 L${k * 48},10 L${k * 45},30 L${k * 38},16 L${k * 22},10 Z`, '#e0d4b6', { d: 3 }), line(g, `M${k * 29},-5 L${k * 28},10 M${k * 37},-3 L${k * 35},13`, '#8a7450', 1.6);
  slab(g, 'M-14,14 L14,14 L12,34 L5,40 L-5,40 L-12,34 Z', GOLD, { metal: true }); slab(g, 'M-3,20 L3,20 L2,39 L-2,39 Z', '#1a0c10', { d: 0.2 }); slab(g, ngon(0, 0, 29, 14, 0.1), BRONZE, { metal: true, d: 5, wear: 33 }); line(g, ngon(0, 0, 25, 14, 0.1), GOLD, 2.4); slab(g, ngon(0, 0, 20, 10, 0.3), GOLD, { metal: true, d: 5, wear: 34 }); for (const k of [-1, 1]) { glow(g, k * 8, 26, 12 + w * 8, o.hurt ? '#ffffff' : '#ff7a2a', 0.9); spot(g, k * 8, 26, 3, 1.8, '#ffe890'); }
  crest(g, 0, -34, 0, 20, 9, '#a82434', 11);
}

function centurion(g, o = {}) {
  const t = o.t ?? 0, w = o.wind ?? 0, br = Math.sin(t * 1.9), p = o.p ?? 0, iron = '#4e586c', dark = '#363d4e', core = o.hurt ? '#ffffff' : '#ff4fd8', beat = 0.6 + 0.3 * Math.sin(t * 6) + w * 0.5;
  cloak(g, t * 0.3 % 1, 56, -10, 104, '#7c1f30', '#c9963a');
  feet(g, p, 28, p ? 26 : 0, 1, (x, y) => { slab(g, `M${x - 18},${y - 24} L${x + 18},${y - 24} L${x + 18},${y + 26} L${x + 9},${y + 44} L${x - 9},${y + 44} L${x - 18},${y + 26} Z`, iron, { metal: true, d: 5, wear: 40 }); line(g, `M${x - 9},${y - 10} L${x - 7},${y + 38} M${x + 9},${y - 10} L${x + 7},${y + 38}`, GOLD, 2.6); glow(g, x, y + 8, 12, core, beat * 0.6); });
  slab(g, 'M-46,-16 L46,-16 L50,32 L-50,32 Z', '#7c1f30', { d: 6 }); for (let x = -40; x <= 40; x += 13.3) slab(g, `M${x - 5.500},16 L${x + 5.500},16 L${x + 5},42 L${x},48 L${x - 5},42 Z`, dark, { metal: true }), slab(g, ngon(x, 36, 2.4, 6), GOLD, { d: 0.5, line: 1 });
  slab(g, 'M-58,-24 L-34,-40 L34,-40 L58,-24 L56,18 L32,36 L-32,36 L-56,18 Z', iron, { metal: true, d: 8, wear: 41 }); line(g, 'M-52,-8 L-24,-22 L24,-22 L52,-8 M-48,12 L-24,24 L24,24 L48,12', '#1c202c', 3); for (const x of [-44, -30, 30, 44]) slab(g, ngon(x, -20, 2.6, 6), GOLD, { d: 0.5, line: 1 });
  // shield arm
  arm(g, [[62, 0, 40], [82, 30, 30], [56, 76, 22]], iron, { metal: true });
  g.save(); g.translate(0, br * 2); slab(g, 'M4,56 L24,68 L48,74 L74,70 L98,56 L102,72 L78,90 L50,96 L20,90 L0,74 Z', '#8a2434', { d: 7, wear: 42 }); line(g, 'M5,59 L24,71 L48,77 L74,73 L97.500,59', GOLD, 4); for (const x of [18, 82]) slab(g, ngon(x, 80 - Math.abs(x - 50) * 0.12, 3.6, 6), GOLD, { d: 0.8 });
  const teeth = Array.from({ length: 36 }, (_, i) => { const a = i / 36 * TAU + t * 0.6, r = i % 4 < 2 ? 21 : 15; return `${(50 + Math.cos(a) * r).toFixed(1)},${(84 + Math.sin(a) * r * 0.62).toFixed(1)}`; }).join(' L'); slab(g, `M${teeth} Z`, GOLD, { metal: true, d: 3 }); slab(g, ngon(50, 84, 8, 8, 0, 0.7), dark, { metal: true }); g.restore();
  // sword arm
  g.save(); g.translate(-64, 0); g.rotate(-w * 0.45); g.translate(64, -w * 22);
  if (w) glow(g, -72, 110, 60, core, w * 0.8); slab(g, 'M-82,62 L-62,62 L-61,128 L-72,152 L-83,128 Z', '#a9b6c8', { metal: true, d: 4, wear: 43 }); line(g, 'M-72,66 L-72,136', '#3a4458', 3); line(g, 'M-78,68 L-78,126 M-66,68 L-66,126', core, 1.8, 0.4 + w * 0.6); slab(g, 'M-94,54 L-50,54 L-53,64 L-91,64 Z', GOLD, { metal: true, d: 3 }); slab(g, box(-76, 34, 8, 20), LEATHER);
  arm(g, [[-62, 0, 40], [-82, 24, 30], [-73, 46, 22]], iron, { metal: true }); slab(g, 'M-83,40 L-63,38 L-60,50 L-68,56 L-80,55 Z', dark, { metal: true }); for (const x of [-78, -72, -66]) line(g, `M${x},47 L${x},55`, '#0e1018', 1.8); g.restore();
  // stacked shoulder plates, riveted
  for (const k of [-1, 1]) { for (const [i, c] of [[0, dark], [1, GOLD], [2, iron], [3, dark]]) slab(g, `M${k * 26},${-40 + i * 3} L${k * (72 - i * 10)},${-34 + i * 4} L${k * (88 - i * 11)},${-12 + i * 2} L${k * (88 - i * 11)},${12 - i * 2} L${k * (74 - i * 10)},${28 - i * 5} L${k * 28},${26 - i * 5} Z`, c, { metal: true, d: 5, wear: 44 + i }); for (const y of [-14, 0, 12]) slab(g, ngon(k * 71, y, 2.6, 6), GOLD, { d: 0.5, line: 1 }); }
  // the quartz core in the breastplate
  slab(g, 'M-20,28 L20,28 L26,42 L14,56 L-14,56 L-26,42 Z', GOLD, { metal: true, d: 3 }); slab(g, 'M-14,33 L14,33 L18,42 L10,51 L-10,51 L-18,42 Z', '#2a1230', { d: 1 }); glow(g, 0, 42, 44, core, beat); slab(g, 'M-7,36 L7,36 L11,42 L6,49 L-6,49 L-11,42 Z', '#f080dc', { metal: true, d: 1.4, ink: '#7a1468' });
  slab(g, 'M-26,-12 L-20,-36 L20,-36 L26,-12 Z', iron, { metal: true, d: 4 }); slab(g, 'M-17,12 L17,12 L15,32 L6,40 L-6,40 L-15,32 Z', dark, { metal: true, d: 3 }); for (const x of [-7, 0, 7]) line(g, `M${x},31 L${x * 0.8},37`, '#0e0812', 2.4); for (const k of [-1, 1]) { glow(g, k * 9, 26, 14 + w * 10, core, 1); slab(g, `M${k * 4},25 L${k * 14},22 L${k * 14},26 L${k * 5},28 Z`, '#ffd8f6', { d: 0.2, line: 0.6 }); }
  slab(g, 'M-26,-10 L-14,-25 L14,-25 L26,-10 L26,10 L14,22 L-14,22 L-26,10 Z', iron, { metal: true, d: 6, wear: 48 }); slab(g, 'M-29,10 L-15,20 L15,20 L29,10 L27,19 L15,28 L-15,28 L-27,19 Z', GOLD, { metal: true, d: 2.6 });
  crest(g, -54, -4, 54, -4, 14, '#a82434', 17);
}
const BOSS_ART = { champion, centurion };
