// Everyone on the road. Each is drawn standing on (0, 0), up is negative y, about 110 units tall; soldiers face us,
// Vega faces away. `p` is the step of the walk, 0 to 1.

const SKIN = '#c98a5c', STEEL = '#aab4c4', GOLD = '#e0a83c', BRONZE = '#c07a3a', LEATHER = '#6e4428';

// Two walking legs, front view: a foot that swings forward comes nearer (lower) and lifts on its way.
function legs(g, p, o) {
  const order = Math.sin(p * TAU) > 0 ? [-1, 1] : [1, -1];
  for (const s of order) {
    const a = p * TAU + (s > 0 ? Math.PI : 0), lift = Math.max(0, Math.cos(a)) * 9, near = Math.sin(a) * 4;
    const hx = s * o.hip, fx = s * (o.hip + 2), fy = -4 - lift + near;
    const ky = lerp(o.top, fy, 0.5) - lift * 0.3;
    limb(g, [[hx, o.top, o.w], [fx + s, ky, o.w * 0.86], [fx, fy, o.w * 0.66]], o.skin);
    o.boot(g, fx, fy, s, ky);
  }
}
const sandal = (g, x, y, s, ky) => {
  part(g, `M${x - 6.5},${y + 1} Q${x},${y - 5} ${x + 6.5},${y + 1} Q${x + 8},${y + 7} ${x},${y + 7} Q${x - 8},${y + 7} ${x - 6.5},${y + 1} Z`, LEATHER);
  for (const k of [0.25, 0.5, 0.75]) line(g, `M${x - 5},${lerp(y, ky, k)} L${x + 5},${lerp(y, ky, k) + 2}`, '#3a2012', 1.8);
};
const greave = (col, metal = true) => (g, x, y, s, ky) => {
  sandal(g, x, y, s, y - 4);
  part(g, `M${x - 6.5},${ky + 1} Q${x},${ky - 6} ${x + 6.5},${ky + 1} L${x + 5},${y} Q${x},${y + 3} ${x - 5},${y} Z`, col, { metal });
  line(g, `M${x},${ky - 1} L${x},${y}`, '#fff', 1, 0.35);
};
// A skirt that swings with the step.
function skirt(g, p, y, w, h, col) {
  const s = Math.sin(p * TAU) * 2.5;
  part(g, `M${-w * 0.72},${y} L${w * 0.72},${y} L${w + s},${y + h} Q${w * 0.5 + s},${y + h + 4} ${w * 0.3 + s},${y + h} Q${s},${y + h + 5} ${-w * 0.3 + s},${y + h} Q${-w * 0.5 + s},${y + h + 4} ${-w + s},${y + h} Z`, col);
  for (const k of [-0.55, -0.2, 0.2, 0.55]) line(g, `M${k * w * 0.8},${y + 4} L${k * w * 1.1 + s},${y + h}`, '#1c0a20', 1.6, 0.35);
}
// Leather strips with studs, hanging from the belt.
function strips(g, p, y, w, h, n, col, stud = GOLD) {
  for (let i = 0; i < n; i++) {
    const x = lerp(-w, w, i / (n - 1)), s = Math.sin(p * TAU + i * 0.5) * 2, b = w / n * 0.82;
    part(g, `M${x - b},${y} L${x + b},${y} L${x * 1.14 + b + s},${y + h} L${x * 1.14 + s},${y + h + 3} L${x * 1.14 - b + s},${y + h} Z`, col, { line: 1.6 });
    spot(g, x * 1.13 + s, y + h - 3, 1.7, 1.7, stud);
    spot(g, x * 1.06 + s * 0.5, y + h * 0.45, 1.3, 1.3, stud);
  }
}
function belt(g, y, w, col, buckle = GOLD) {
  part(g, `M${-w},${y} Q0,${y + 5} ${w},${y} L${w},${y + 6} Q0,${y + 11} ${-w},${y + 6} Z`, col, { line: 1.8 });
  part(g, box(-5, y + 1.5, 10, 9), buckle, { metal: true, line: 1.6 });
}
// A stern face under a helmet's brow. o.angry: 0 to 1; o.eye: glowing eyes instead.
function face(g, y, o = {}) {
  const skin = o.skin ?? SKIN;
  part(g, `M-11,${y - 12} L11,${y - 12} Q13,${y + 2} 7,${y + 10} Q0,${y + 15} -7,${y + 10} Q-13,${y + 2} -11,${y - 12} Z`, skin, { shade: 0.35 });
  part(g, `M-1.6,${y - 5} Q-3.4,${y + 3} -3,${y + 4} Q0,${y + 6} 3,${y + 4} Q3.4,${y + 3} 1.6,${y - 5} Z`, tone2(skin, 0.12), { line: 0, shade: 0.4 });
  for (const s of [-1, 1]) {
    spot(g, s * 5.4, y - 2, 3.2, 2.1, '#fff6e8');
    spot(g, s * 5.2, y - 1.7, 1.5, 1.9, o.iris ?? '#3a2414');
    spot(g, s * 5.2 - 0.6, y - 2.4, 0.6, 0.6, '#fff');
    line(g, `M${s * 2.2},${y - 3.4} L${s * 9},${y - 6}`, o.hair ?? '#3a2212', 2.4);
  }
  if (o.beard) part(g, `M-10,${y + 1} Q-6,${y + 7} 0,${y + 6} Q6,${y + 7} 10,${y + 1} Q10,${y + 12} 0,${y + 17} Q-10,${y + 12} -10,${y + 1} Z`, o.beard, { line: 0 });
  line(g, `M-3.6,${y + 9} Q0,${y + 7.4} 3.6,${y + 9}`, '#5a2a20', 1.6);
}
const tone2 = (c, k) => '#' + rgb(c).map(v => Math.round(clamp(v + 255 * k, 0, 255)).toString(16).padStart(2, '0')).join('');
// A brush of horsehair: `pts` outline, combed with fine hairs.
function brush(g, d, col, hairs) {
  part(g, d, col, { shade: 0.45 });
  for (const [a, b, c, e, f, h] of hairs) line(g, `M${a},${b} Q${c},${e} ${f},${h}`, tone(col, 0.35), 0.9, 0.7);
  for (const [a, b, c, e, f, h] of hairs) line(g, `M${a + 1.5},${b} Q${c + 1.5},${e} ${f + 1.8},${h}`, tone(col, -0.5), 0.9, 0.7);
}
const bobOf = p => Math.abs(Math.sin(p * TAU)) * 2.4;

// ---- Rome's army ----
function legionary(g, p) {
  const b = -bobOf(p), sw = Math.sin(p * TAU);
  legs(g, p, { hip: 8, top: -40, w: 11, skin: SKIN, boot: sandal });
  g.save(); g.translate(0, b);
  skirt(g, p, -48, 20, 19, '#a82430');
  strips(g, p, -46, 13, 14, 5, '#7a4a2a');
  // spear arm and pilum
  const hy = -50 + sw * 3;
  limb(g, [[-17, -76, 11], [-26, -62, 9.5], [-29, hy, 8]], SKIN);
  line(g, `M-29,${hy + 46} L-29,${hy - 48}`, INK, 5.4); line(g, `M-29,${hy + 46} L-29,${hy - 48}`, '#9a6236', 3.2); line(g, `M-29.7,${hy + 44} L-29.7,${hy - 46}`, '#d89a60', 1);
  line(g, `M-29,${hy - 48} L-29,${hy - 70}`, INK, 3.6); line(g, `M-29,${hy - 48} L-29,${hy - 70}`, '#c8d0dc', 1.8);
  part(g, `M-29,${hy - 86} L-25,${hy - 72} L-29,${hy - 67} L-33,${hy - 72} Z`, STEEL, { metal: true, line: 1.8 });
  part(g, box(-32, hy - 50, 6, 7), BRONZE, { metal: true, line: 1.6 });
  part(g, oval(-29, hy, 5.4, 5), SKIN, { line: 1.8 });
  // banded armour
  part(g, 'M-18,-80 Q0,-86 18,-80 L16,-48 Q0,-43 -16,-48 Z', STEEL, { metal: true });
  for (const y of [-73, -66.5, -60, -53.5]) { line(g, `M-17,${y} Q0,${y + 5} 17,${y}`, '#2a2438', 1.5, 0.85); line(g, `M-16,${y + 1.8} Q0,${y + 6.8} 15,${y + 1.8}`, '#fff', 1, 0.55); }
  for (const y of [-70, -63, -57]) spot(g, 0, y + 3, 1.8, 1.8, GOLD);
  belt(g, -51, 16.5, '#5a3420');
  part(g, 'M-11,-84 Q0,-74 11,-84 Q8,-90 0,-90 Q-8,-90 -11,-84 Z', '#c23440'); // neck scarf
  for (const s of [-1, 1]) for (const [k, w] of [[2, 11], [1, 12], [0, 11]]) part(g, `M${s * 8},${-86 + k * 5} Q${s * (15 + w * 0.6)},${-88 + k * 5} ${s * (13 + w)},${-75 + k * 5} Q${s * 16},${-78 + k * 5} ${s * 9},${-78 + k * 5} Z`, STEEL, { metal: true, line: 1.7 });
  // shield
  const sh = sw * 1.6;
  g.save(); g.translate(sh, -sh * 0.6);
  part(g, 'M3,-74 Q19,-79 36,-72 Q38,-42 34,-14 Q18,-8 4,-15 Q1,-44 3,-74 Z', '#b8283a', { shade: 0.45 });
  line(g, 'M5.5,-71.5 Q19,-76 33.6,-69.6 Q35.4,-42 31.8,-16 Q18,-11 6.4,-17 Q3.6,-44 5.5,-71.5 Z', '#f0c050', 2);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) line(g, `M19,${-43 + s * 9} Q${19 + (i - 1.5) * 5},${-43 + s * (15 + i)} ${19 + (i - 1.5) * 7.4},${-43 + s * (21 + (i % 3 ? 3 : 0))}`, '#ffd870', 2);
  part(g, box(6, -47, 27, 8), GOLD, { metal: true, line: 1.6 });
  part(g, oval(19.5, -43, 8, 8.6), STEEL, { metal: true, line: 2 });
  spot(g, 17, -46, 2.4, 2, '#fff', 0.85);
  g.restore();
  // head
  face(g, -98);
  brush(g, 'M-6,-114 Q-8,-134 0,-138 Q8,-134 6,-114 Z', '#d02c3c', [[-3, -116, -4, -128, -3, -134], [0, -116, 0, -128, 0, -136], [3, -116, 4, -128, 3, -134]]);
  part(g, 'M-14,-102 Q-16,-120 0,-121 Q16,-120 14,-102 Q0,-108 -14,-102 Z', STEEL, { metal: true });
  part(g, 'M-16,-103 Q0,-110 16,-103 L15,-99 Q0,-106 -15,-99 Z', GOLD, { metal: true, line: 1.6 });
  for (const s of [-1, 1]) part(g, `M${s * 14},-101 Q${s * 15},-90 ${s * 8},-84 Q${s * 5},-88 ${s * 8},-94 Q${s * 9},-99 ${s * 10},-101 Z`, STEEL, { metal: true, line: 1.8 });
  part(g, box(-3, -119, 6, 7), GOLD, { metal: true, line: 1.6 });
  g.restore();
}

function sagittarius(g, p, act = 0) { // act: 0 to 1 = drawing the bow
  const b = -bobOf(p), sw = Math.sin(p * TAU);
  legs(g, p, { hip: 7.5, top: -40, w: 10.5, skin: '#b87a4c', boot: greave('#5a4630', false) });
  g.save(); g.translate(0, b);
  part(g, 'M12,-88 L20,-96 L27,-90 L18,-66 L10,-68 Z', LEATHER); // quiver
  for (const [x, y] of [[17, -103], [21, -106], [25, -101]]) { line(g, `M${x},${y} L${x - 3},${y + 13}`, INK, 3); part(g, `M${x - 3},${y + 5} L${x},${y - 5} L${x + 3},${y + 5} Z`, '#f0e8d8', { line: 1.4 }); }
  skirt(g, p, -50, 19, 23, '#3c7a4c');
  line(g, 'M-18,-30 Q0,-24 18,-30', '#f0c050', 2.2);
  part(g, 'M-16,-82 Q0,-88 16,-82 L15,-49 Q0,-44 -15,-49 Z', BRONZE, { inside: g => {
    for (let r = 0; r < 7; r++) for (let c = -3; c <= 3; c++) { const x = c * 5.6 + (r % 2) * 2.8, y = -82 + r * 5.4; line(g, `M${x - 2.8},${y} Q${x},${y + 7.5} ${x + 2.8},${y}`, '#4a2410', 1.3); line(g, `M${x - 1.6},${y + 1} Q${x - 1},${y + 3.6} ${x},${y + 4}`, '#ffdca0', 0.9, 0.8); }
  } });
  belt(g, -53, 16, '#4a2a18');
  part(g, 'M-15,-83 Q0,-72 15,-83 Q9,-92 0,-92 Q-9,-92 -15,-83 Z', '#2f6040');
  // bow, held out on the left; the other hand pulls the string
  const pull = act * 15, bx = -27, by = -62 + sw * (1 - act) * 2;
  limb(g, [[-15, -78, 10], [-22, -68, 9], [bx, by, 7.5]], '#b87a4c');
  line(g, `M${bx + 4},${by - 34} L${bx + 5 + pull},${by} L${bx + 4},${by + 34}`, '#f8f0dc', 1.2);
  const bow = `M${bx + 4},${by - 35} Q${bx - 6},${by - 28} ${bx - 5},${by - 14} Q${bx - 1},${by} ${bx - 5},${by + 14} Q${bx - 6},${by + 28} ${bx + 4},${by + 35}`;
  line(g, bow, INK, 6.6); line(g, bow, '#8a4a24', 4.2); line(g, bow, '#e0a060', 1.3);
  part(g, oval(bx, by, 5, 5), '#b87a4c', { line: 1.8 });
  const hx = act ? bx + 9 + pull : 20, hy = act ? by : -52 - sw * 2;
  limb(g, [[15, -78, 10], [24, -66, 9], [hx, hy, 7.5]], '#b87a4c');
  if (act) { line(g, `M${bx - 12},${by} L${hx},${hy}`, INK, 3.4); line(g, `M${bx - 12},${by} L${hx},${hy}`, '#e8d8b0', 1.8); part(g, `M${bx - 20},${by} L${bx - 11},${by - 4} L${bx - 11},${by + 4} Z`, '#ff6a7a', { line: 1.6 }); }
  part(g, oval(hx, hy, 4.8, 4.8), '#b87a4c', { line: 1.8 });
  // head: pointed helmet with a scale curtain
  part(g, 'M-14,-104 Q-18,-90 -13,-83 L13,-83 Q18,-90 14,-104 Z', '#8a5a30');
  face(g, -99, { skin: '#b87a4c', beard: '#2c1a14' });
  part(g, 'M-14,-102 Q-13,-118 0,-134 Q13,-118 14,-102 Q0,-108 -14,-102 Z', BRONZE, { metal: true });
  for (const x of [-6, 0, 6]) line(g, `M${x},-105 Q${x * 0.7},-118 0,-131`, '#5a2c12', 1.2, 0.7);
  part(g, 'M-15.5,-103 Q0,-110 15.5,-103 L15,-98.5 Q0,-105 -15,-98.5 Z', GOLD, { metal: true, line: 1.6 });
  part(g, oval(0, -135, 2.6, 2.6), GOLD, { metal: true, line: 1.6 });
  g.restore();
}

function praetorian(g, p) {
  const b = -bobOf(p), sw = Math.sin(p * TAU);
  part(g, `M-24,-94 Q0,-102 24,-94 Q32,-50 ${30 + sw * 3},-12 Q16,-6 ${sw * 3},-11 Q-16,-6 ${-30 + sw * 3},-12 Q-32,-50 -24,-94 Z`, '#55307e'); // cloak
  for (const x of [-22, -12, 12, 22]) line(g, `M${x * 0.8},-80 Q${x * 1.1},-50 ${x * 1.15 + sw * 3},-14`, '#1c0a30', 2, 0.4);
  legs(g, p, { hip: 10, top: -44, w: 14, skin: SKIN, boot: greave(GOLD) });
  g.save(); g.translate(0, b);
  skirt(g, p, -52, 24, 19, '#4a2a70');
  strips(g, p, -51, 18, 17, 6, '#33222e');
  limb(g, [[-24, -86, 14], [-34, -70, 12], [-36, -54 + sw * 3, 10]], SKIN);
  part(g, `M-41,${-66 + sw * 3} L-31,${-68 + sw * 3} L-31,${-54 + sw * 3} L-40,${-53 + sw * 3} Z`, GOLD, { metal: true, line: 1.8 });
  // gladius
  g.save(); g.translate(-37, -50 + sw * 3); g.rotate(-0.12);
  part(g, 'M-4.6,-6 L-5.4,-42 L0,-54 L5.4,-42 L4.6,-6 Z', '#c8d2e0', { metal: true }); line(g, 'M0,-8 L0,-46', '#5a6478', 1.2);
  part(g, box(-9, -8, 18, 5), GOLD, { metal: true, line: 1.8 }); part(g, oval(0, 1, 5.6, 5.4), SKIN, { line: 1.8 }); part(g, oval(0, 9, 4, 3.6), GOLD, { metal: true, line: 1.6 });
  g.restore();
  // muscled breastplate
  part(g, 'M-23,-92 Q0,-99 23,-92 Q25,-72 19,-54 Q0,-46 -19,-54 Q-25,-72 -23,-92 Z', '#33293f', { metal: true, rim: 0.6 });
  line(g, 'M-17,-76 Q-9,-68 -1,-76 M1,-76 Q9,-68 17,-76 M0,-88 L0,-56 M-10,-66 Q0,-62 10,-66 M-9,-59 Q0,-55 9,-59', '#0e0818', 1.8);
  line(g, 'M-16,-78 Q-9,-71 -2,-78 M2,-78 Q9,-71 16,-78', '#b8a8d8', 1, 0.7);
  part(g, 'M-7,-89 L0,-84 L7,-89 L4,-80 L0,-76 L-4,-80 Z', GOLD, { metal: true, line: 1.4 });
  belt(g, -57, 20, '#7a2438');
  for (const s of [-1, 1]) { part(g, `M${s * 12},-97 Q${s * 32},-100 ${s * 35},-80 Q${s * 24},-83 ${s * 13},-83 Z`, GOLD, { metal: true }); line(g, `M${s * 15},-88 Q${s * 26},-90 ${s * 32},-82`, '#7a4a10', 1.4); }
  // oval shield
  g.save(); g.translate(sw * 1.4, 0);
  part(g, 'M24,-84 C46,-84 48,-14 26,-12 C4,-12 2,-84 24,-84 Z', '#4a2a70', { shade: 0.5 });
  line(g, 'M24.4,-80 C42,-80 43.4,-18 26,-16.4 C8,-16.4 6.4,-80 24.4,-80 Z', '#f0c050', 2.6);
  line(g, 'M25,-72 L22,-62 L28,-60 L24,-54 M25,-24 L28,-33 L22,-36 L26,-42', '#ffd870', 2.4);
  line(g, 'M13,-58 Q19,-52 18,-46 M37,-58 Q31,-52 32,-46 M13,-38 Q18,-43 18,-48 M37,-38 Q32,-43 32,-48', '#ffd870', 1.8);
  part(g, oval(25, -48, 7.6, 8.4), GOLD, { metal: true }); spot(g, 23, -51, 2, 1.8, '#fff', 0.9);
  g.restore();
  // head: crest runs ear to ear
  brush(g, 'M-25,-120 Q-22,-148 0,-150 Q22,-148 25,-120 Q12,-128 0,-128 Q-12,-128 -25,-120 Z', '#2a2036', [[-17, -125, -20, -136, -15, -142], [-9, -128, -10, -140, -7, -147], [0, -129, 0, -140, 0, -149], [9, -128, 10, -140, 7, -147], [17, -125, 20, -136, 15, -142]]);
  line(g, 'M-24,-122 Q-20,-131 0,-132 Q20,-131 24,-122', '#e0a83c', 2.4);
  face(g, -106, { iris: '#5a2a10' });
  part(g, 'M-16,-110 Q-18,-130 0,-131 Q18,-130 16,-110 Q0,-117 -16,-110 Z', GOLD, { metal: true });
  part(g, 'M-18,-111 Q0,-119 18,-111 L17,-106 Q0,-114 -17,-106 Z', '#4a2a70', { line: 1.6 });
  for (const s of [-1, 1]) part(g, `M${s * 16},-109 Q${s * 17},-97 ${s * 9},-90 Q${s * 5},-95 ${s * 9},-102 L${s * 11},-109 Z`, GOLD, { metal: true, line: 1.8 });
  g.restore();
}

function gladiator(g, p, act = 0) { // act 1: charging, head down
  const b = -bobOf(p) * 1.5, sw = Math.sin(p * TAU);
  legs(g, p, { hip: 8.5, top: -38, w: 12, skin: '#a8683e', boot: greave(BRONZE) });
  g.save(); g.translate(0, b + act * 5);
  part(g, `M-13,-48 L13,-48 L${15 + sw * 2},-30 Q${sw * 2},-18 ${-15 + sw * 2},-30 Z`, '#d8cbb0');
  line(g, `M0,-44 L${sw * 2},-25 M-7,-44 L${-8 + sw * 2},-29 M7,-44 L${8 + sw * 2},-29`, '#5a4838', 1.4, 0.5);
  // bare chest
  part(g, 'M-20,-80 Q0,-87 20,-80 Q20,-62 13,-46 Q0,-41 -13,-46 Q-20,-62 -20,-80 Z', '#b87648', { shade: 0.4 });
  line(g, 'M-14,-69 Q-7,-62 -1,-69 M1,-69 Q7,-62 14,-69 M0,-78 L0,-50 M-8,-60 L-2,-59 M8,-60 L2,-59 M-7,-54 L-2,-53 M7,-54 L2,-53', '#5c2c18', 1.7, 0.75);
  line(g, 'M-13,-74 Q-8,-77 -3,-74 M4,-74 Q8,-77 13,-74', '#ffd8a8', 1.8, 0.5);
  line(g, 'M-15,-81 L11,-48', INK, 7); line(g, 'M-15,-81 L11,-48', '#7a4422', 4.6); for (const k of [0.2, 0.45, 0.7]) spot(g, lerp(-15, 11, k), lerp(-81, -48, k), 1.6, 1.6, '#ffd870');
  belt(g, -50, 14.5, '#7a3020');
  // trident arm, wrapped
  const hy = -56 + sw * 4 - act * 8;
  g.save(); g.translate(-30, hy); g.rotate(-0.1 + act * 0.35);
  line(g, 'M0,44 L0,-44', INK, 5.6); line(g, 'M0,44 L0,-44', '#8a5630', 3.4); line(g, 'M-0.8,42 L-0.8,-42', '#d09a60', 1);
  part(g, 'M-1.8,-42 L-1.8,-52 Q-9,-51 -9,-60 L-11,-60 L-8.6,-71 L-6,-60 L-6.4,-57 L-1.8,-57 L-1.8,-66 L-3,-66 L0,-78 L3,-66 L1.8,-66 L1.8,-57 L6.4,-57 L6,-60 L8.6,-71 L11,-60 L9,-60 Q9,-51 1.8,-52 L1.8,-42 Z', '#c8d2e0', { metal: true, line: 2 });
  g.restore();
  limb(g, [[-19, -76, 13], [-29, -66, 11], [-30, hy, 9]], '#b87648');
  part(g, oval(-30, hy, 5.6, 5.2), '#b87648', { line: 1.8 });
  // armoured sleeve and small shield
  limb(g, [[19, -76, 14], [28, -64, 12], [26, -50, 10]], BRONZE, { metal: true });
  for (const k of [0, 0.35, 0.7, 1]) { const x = lerp(19, 28, k), y = lerp(-78, -62, k); line(g, `M${x - 6},${y + 5} Q${x + 2},${y + 6} ${x + 7},${y - 2}`, '#4a2410', 1.6); }
  part(g, 'M10,-82 Q27,-92 33,-72 Q22,-74 11,-74 Z', BRONZE, { metal: true });
  g.save(); g.translate(25 - sw * 1.5, -46);
  part(g, oval(0, 0, 14, 14.6), '#3c8ab0'); line(g, oval(0, 0, 11, 11.6), '#f0c050', 2.4);
  for (let i = 0; i < 6; i++) line(g, `M0,0 L${Math.cos(i * TAU / 6) * 10},${Math.sin(i * TAU / 6) * 10}`, '#bfe8ff', 1.6, 0.7);
  part(g, oval(0, 0, 5, 5), GOLD, { metal: true, line: 1.8 });
  g.restore();
  // helmet: wide brim, grille
  part(g, 'M-12,-104 L12,-104 Q15,-90 9,-82 Q0,-76 -9,-82 Q-15,-90 -12,-104 Z', BRONZE, { metal: true });
  for (let r = 0; r < 4; r++) for (let c = -2 + (r > 2); c <= 2 - (r > 2); c++) spot(g, c * 3.9, -99 + r * 4.6, 1.4, 1.7, '#1a0a10');
  spot(g, -4.2, -95, 2.2, 1.3, '#ffb040'); spot(g, 4.2, -95, 2.2, 1.3, '#ffb040');
  part(g, 'M-3,-116 Q-5,-132 2,-136 Q12,-132 8,-116 Z', '#3c8ab0', { shade: 0.5 });
  for (const x of [0, 3, 6]) line(g, `M${x - 1},-117 Q${x - 2},-126 ${x},-133`, '#bfe8ff', 1, 0.7);
  part(g, 'M-13,-103 Q-12,-119 0,-120 Q12,-119 13,-103 Z', BRONZE, { metal: true });
  part(g, 'M-21,-101 Q0,-112 21,-101 Q20,-97 14,-99 Q0,-105 -14,-99 Q-20,-97 -21,-101 Z', GOLD, { metal: true, line: 1.8 });
  g.restore();
}
const SOLDIERS = { G: legionary, S: sagittarius, H: praetorian, C: gladiator };

// ---- Officer Vega, seen from behind ----
// o: p step, lean -1..1 (which way they're running), kick 0..1 (the pistol's recoil), gear { id: tier }, look (partner's colours)
function vega(g, o = {}) {
  const p = o.p ?? 0, lean = o.lean ?? 0, kick = o.kick ?? 0, own = o.gear ?? {}, c = o.look ?? { suit: '#2f56b8', dark: '#22357c', trim: '#4ff0ff', hair: '#3a2230', skin: '#a86a44' };
  const sw = Math.sin(p * TAU), b = -Math.abs(sw) * 3, t = o.t ?? 0;
  // legs from behind: the lifted foot shows its sole
  const order = sw > 0 ? [1, -1] : [-1, 1];
  for (const s of order) {
    const a = p * TAU + (s > 0 ? Math.PI : 0), lift = Math.max(0, Math.cos(a)) * 15, away = Math.sin(a) * 3;
    const hx = s * 8, fx = s * 9 - lean * lift * 0.5 + lean * away, fy = -5 - lift + away, ky = lerp(-42, fy, 0.5) + 1;
    limb(g, [[hx + lean * 2, -42, 14], [fx + s * 1.5 + lean * 3, ky, 12], [fx, fy - 4, 9.5]], c.dark);
    line(g, `M${hx + s * 5 + lean * 2},-40 L${fx + s * 6 + lean * 3},${ky}`, c.trim, 1.6, 0.75);
    if (lift > 4) { // sole up
      part(g, oval(fx, fy, 7, 5 + lift * 0.3), '#2a2434'); part(g, oval(fx, fy, 4.8, 3.2 + lift * 0.26), '#e8e2f4', { line: 0 });
      for (const k of [-0.5, 0, 0.5]) line(g, `M${fx - 4},${fy + k * (3 + lift * 0.3)} L${fx + 4},${fy + k * (3 + lift * 0.3)}`, c.trim, 1.2);
    } else {
      part(g, `M${fx - 7},${fy - 5} Q${fx},${fy - 9} ${fx + 7},${fy - 5} L${fx + 8},${fy + 5} Q${fx},${fy + 8} ${fx - 8},${fy + 5} Z`, '#f2eef8'); line(g, `M${fx - 7.4},${fy + 4} Q${fx},${fy + 7} ${fx + 7.4},${fy + 4}`, '#ff4fd8', 2.2); line(g, `M${fx},${fy - 6} L${fx},${fy + 1}`, c.trim, 2);
    }
  }
  g.save(); g.translate(lean * 3, b); g.transform(1, 0, -lean * 0.16, 1, -lean * 7, 0);
  // far arm, bracing the pistol hand
  limb(g, [[-17, -80, 12], [-25, -72, 10.5], [-16 + lean * 2, -84 - kick * 2, 8]], c.suit);
  // body
  part(g, 'M-12,-50 L12,-50 Q17,-42 16,-37 Q0,-32 -16,-37 Q-17,-42 -12,-50 Z', c.dark);
  part(g, 'M-20,-86 Q0,-94 20,-86 Q22,-66 15,-46 Q0,-42 -15,-46 Q-22,-66 -20,-86 Z', c.suit, { shade: 0.4 });
  line(g, 'M-15,-80 Q-17,-64 -12,-50 M15,-80 Q17,-64 12,-50', '#101a4a', 1.4, 0.5);
  part(g, 'M-15,-52 Q0,-47 15,-52 L15.5,-46 Q0,-41 -15.5,-46 Z', '#2a2030', { line: 1.8 });
  for (const x of [-12, 10]) part(g, box(x - 2, -52, 6, 9), '#3a2c40', { line: 1.4 });
  part(g, oval(-15, -42, 3.4, 5), '#c8d2e0', { metal: true, line: 1.4 });
  backpack(g, own, t);
  // pistol arm: out to the right, firing up the road
  const hx = 25 + lean * 2, hy = -86 + kick * 7;
  part(g, `M${hx - 4},${hy - 2} L${hx - 3.4},${hy - 21} L${hx + 3.4},${hy - 21} L${hx + 4},${hy - 2} Z`, '#d8d2ea', { metal: true });
  part(g, box(hx - 4.6, hy - 24, 9.2, 5), '#ff4fd8', { line: 1.8 }); line(g, `M${hx - 2.6},${hy - 6} L${hx - 2.6},${hy - 17}`, '#4ff0ff', 1.8);
  limb(g, [[17, -81, 13], [28, -72, 11], [hx, hy + 3, 9]], c.suit);
  part(g, `M${hx - 5.6},${hy + 7} L${hx + 5.6},${hy + 7} L${hx + 5},${hy + 1} L${hx - 5},${hy + 1} Z`, '#ff4fd8', { line: 1.6 });
  part(g, oval(hx, hy - 1, 5.6, 5.4), c.skin, { line: 1.8 });
  for (const s of [-1, 1]) { part(g, `M${s * 9},-91 Q${s * 23},-93 ${s * 24},-79 Q${s * 16},-82 ${s * 10},-82 Z`, c.dark, { line: 2 }); line(g, `M${s * 12},-87 Q${s * 18},-88 ${s * 21},-83`, '#ffd23b', 1.8); }
  // neck, hair, cap
  g.translate(lean * 3, 0);
  part(g, 'M-6,-98 L6,-98 L7,-87 L-7,-87 Z', c.skin);
  part(g, 'M-14.5,-108 Q-16,-96 -10,-92 L-6,-96 L-2,-91 L2,-96 L6,-91 L10,-95 Q16,-97 14.5,-108 Z', c.hair);
  for (const s of [-1, 1]) part(g, oval(s * 14.6, -104, 3, 4.6), c.skin, { line: 1.8 });
  part(g, 'M-17,-109 Q-25,-118 -20,-126 Q0,-139 20,-126 Q25,-118 17,-109 Q0,-104 -17,-109 Z', c.suit, { shade: 0.4 });
  line(g, 'M-19,-122 Q0,-131 19,-122', '#8fb8ff', 1.4, 0.7);
  part(g, 'M-17,-110 Q0,-105 17,-110 L17,-115 Q0,-110 -17,-115 Z', '#1a1a34', { line: 1.6 });
  line(g, 'M-16,-112.6 Q0,-107.6 16,-112.6', c.trim, 1.5);
  if (lean) part(g, lean > 0 ? 'M15,-116 Q26,-114 27,-108 Q20,-107 15,-109 Z' : 'M-15,-116 Q-26,-114 -27,-108 Q-20,-107 -15,-109 Z', '#1a1a34', { line: 1.8 }); // the peak, as the head turns
  g.restore();
}
// The backpack holds the time drive, and the gear you own really hangs off it.
function backpack(g, own, t) {
  const pulse = 0.6 + 0.4 * Math.sin(t * 5);
  if (own.pilum) for (let i = 0; i < own.pilum; i++) { const x = -12 - i * 4; line(g, `M${x + 5},-50 L${x - 5},-118`, INK, 4.4); line(g, `M${x + 5},-50 L${x - 5},-118`, '#a86a3a', 2.6); part(g, `M${x - 7},-130 L${x - 1.4},-118 L${x - 8.6},-117 Z`, '#c8d2e0', { metal: true, line: 1.6 }); }
  if (own.aquila) { line(g, 'M13,-52 L15,-132', INK, 5); line(g, 'M13,-52 L15,-132', '#b87a40', 3); part(g, 'M15,-150 Q19,-150 18,-145 Q30,-152 33,-142 Q24,-136 18,-136 L18,-131 L12,-131 L12,-136 Q6,-136 -3,-142 Q0,-152 12,-145 Q11,-150 15,-150 Z', GOLD, { metal: true, line: 2 }); }
  part(g, 'M-13,-84 Q0,-89 13,-84 L14,-54 Q0,-49 -14,-54 Z', '#7a3a8a', { shade: 0.42 });
  if (own.scutum) { part(g, 'M-15,-86 Q0,-91 15,-86 L15,-50 Q0,-45 -15,-50 Z', '#b8283a', { shade: 0.45 }); line(g, 'M-12,-83 Q0,-87 12,-83 L12,-53 Q0,-49 -12,-53 Z', '#f0c050', 1.8); for (const s of [-1, 1]) line(g, `M${s * 5},-76 L${s * 10},-80 M${s * 5},-61 L${s * 10},-57`, '#ffd870', 1.8); }
  else { part(g, 'M-13,-84 Q0,-89 13,-84 L13,-77 Q0,-73 -13,-77 Z', '#9a50aa', { line: 1.8 }); for (const x of [-7, 7]) { line(g, `M${x},-86 L${x},-70`, '#3a1848', 3.4); part(g, box(x - 2.4, -76, 4.8, 5), GOLD, { metal: true, line: 1.2 }); } part(g, 'M-9,-59 L9,-59 L9,-53.4 Q0,-51 -9,-53.4 Z', '#9a50aa', { line: 1.6 }); }
  part(g, oval(0, -67, 7.6, 7.6), '#c8c2dc', { metal: true, line: 2 });
  spot(g, 0, -67, 5, 5, '#10263a'); glow(g, 0, -67, 13, '#4ff0ff', 0.55 + pulse * 0.4); spot(g, 0, -67, 2.8, 2.8, '#d8ffff');
  const a = t * 3; line(g, `M0,-67 L${Math.cos(a) * 4},${-67 + Math.sin(a) * 4}`, '#ff4fd8', 1.6);
  if (own.vest) for (const y of [-80, -56]) for (const s of [-1, 1]) part(g, box(s * 16 - 3, y, 6, 8), '#39454f', { line: 1.4 });
}
