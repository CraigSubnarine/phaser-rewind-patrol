// Rome's two bosses, about 200 units tall. o: t seconds, wind 0..1 (weapon raised), hurt 0..1, p the step while charging.

function champion(g, o = {}) {
  const t = o.t ?? 0, w = o.wind ?? 0, h = o.hurt ?? 0, br = Math.sin(t * 2.4) * 1.6, p = o.p ?? 0, sk = '#a9663c';
  // cloak: a lion's hide
  part(g, `M-46,-150 Q0,-164 46,-150 Q62,-84 ${54 + br * 2},-34 L36,-46 L22,-26 L4,-42 L-14,-26 L-32,-44 L${-54 + br * 2},-32 Q-62,-84 -46,-150 Z`, '#b5762c', { shade: 0.5 });
  for (const x of [-46, -34, 34, 46]) line(g, `M${x * 0.8},-120 L${x + br},-50`, '#5a3008', 2.4, 0.5);
  // legs, planted wide
  for (const s of [-1, 1]) {
    const lift = Math.max(0, Math.sin(p * TAU + (s > 0 ? Math.PI : 0))) * 14, fx = s * 25;
    limb(g, [[s * 15, -74, 27], [fx, -42 - lift * 0.6, 23], [fx, -12 - lift, 16]], sk);
    part(g, `M${fx - 14},${-42 - lift} Q${fx},${-58 - lift} ${fx + 14},${-42 - lift} L${fx + 11},${-9 - lift} Q${fx},${-4 - lift} ${fx - 11},${-9 - lift} Z`, GOLD, { metal: true });
    part(g, oval(fx, -40 - lift, 6.5, 7), '#b8283a', { line: 1.8 });
    line(g, `M${fx - 7},${-26 - lift} Q${fx},${-20 - lift} ${fx + 7},${-26 - lift}`, '#7a4a10', 2);
    part(g, `M${fx - 13},${-8 - lift} Q${fx},${-15 - lift} ${fx + 13},${-8 - lift} Q${fx + 16},${3 - lift} ${fx},${4 - lift} Q${fx - 16},${3 - lift} ${fx - 13},${-8 - lift} Z`, LEATHER);
  }
  g.save(); g.translate(0, br * 0.8 + h * 3); g.rotate(h * 0.05);
  part(g, 'M-26,-88 L26,-88 L34,-50 Q18,-40 0,-46 Q-18,-40 -34,-50 Z', '#d9cdb4');
  line(g, 'M-14,-82 L-19,-48 M0,-80 L0,-48 M14,-82 L19,-48', '#5a4838', 2, 0.5);
  part(g, 'M-10,-84 L10,-84 L12,-44 L0,-36 L-12,-44 Z', '#b8283a'); for (const y of [-72, -60]) spot(g, 0, y, 3, 3, '#ffd870');
  // left arm with a net
  const na = Math.sin(t * 2) * 3;
  limb(g, [[38, -138, 28], [58, -112, 23], [54, -84 + na, 18]], sk);
  part(g, `M44,${-104 + na} Q62,${-110 + na} 66,${-100 + na} L63,${-82 + na} Q54,${-76 + na} 44,${-84 + na} Z`, '#8a5a30'); for (const y of [-101, -95, -89]) line(g, `M46,${y + na} L64,${y + na}`, '#3a2010', 2);
  part(g, oval(54, -76 + na, 10, 9.4), sk);
  const net = `M54,${-76 + na} Q78,${-60 + na} 70,-22 Q58,-8 44,-20 Q38,-54 54,${-76 + na} Z`;
  g.save(); g.clip(new Path2D(net)); g.fillStyle = 'rgba(40,20,30,.35)'; g.fillRect(30, -90, 60, 90);
  for (let i = -8; i < 12; i++) { line(g, `M${30 + i * 7},-90 L${60 + i * 7},0`, '#e8d8b0', 1.7); line(g, `M${60 + i * 7},-90 L${30 + i * 7},0`, '#c0a878', 1.7); } g.restore();
  line(g, net, INK, 2.4); for (const [x, y] of [[70, -22], [57, -11], [44, -20]]) part(g, oval(x, y, 4.4, 4.4), STEEL, { metal: true, line: 1.8 });
  // chest
  part(g, 'M-42,-150 Q0,-164 42,-150 Q44,-118 27,-86 Q0,-76 -27,-86 Q-44,-118 -42,-150 Z', sk, { shade: 0.45 });
  line(g, 'M-31,-128 Q-16,-114 -2,-127 M2,-127 Q16,-114 31,-128 M0,-146 L0,-88 M-17,-112 Q-9,-108 -3,-110 M17,-112 Q9,-108 3,-110 M-15,-102 Q-8,-98 -3,-100 M15,-102 Q8,-98 3,-100 M-12,-93 L-3,-91 M12,-93 L3,-91', '#582814', 2.6, 0.75);
  line(g, 'M-30,-139 Q-18,-146 -6,-138 M8,-138 Q18,-146 30,-139', '#ffd8a8', 3, 0.45);
  line(g, 'M16,-140 L28,-124 M20,-142 L31,-128', '#e8a888', 2.2); // old scars
  line(g, 'M-34,-150 L22,-90', INK, 12); line(g, 'M-34,-150 L22,-90', '#7a4422', 8.4); for (const k of [0.15, 0.35, 0.55, 0.75]) part(g, oval(lerp(-34, 22, k), lerp(-150, -90, k), 3, 3), GOLD, { metal: true, line: 1.4 });
  part(g, 'M-30,-92 Q0,-82 30,-92 L30,-78 Q0,-68 -30,-78 Z', '#6a3a20'); part(g, oval(0, -80, 13, 11), GOLD, { metal: true });
  line(g, 'M-6,-84 L-2,-82 M6,-84 L2,-82 M-5,-76 Q0,-73 5,-76', '#5a2c08', 2.4); // a lion's face on the buckle
  part(g, 'M30,-158 Q60,-164 62,-132 Q46,-138 30,-138 Z', '#b5762c'); for (const x of [38, 46, 54]) line(g, `M${x},-156 L${x + 4},-140`, '#5a3008', 2, 0.6);
  // trident arm
  g.save(); g.translate(-52, -98 - w * 30); g.rotate(-0.12 - w * 0.5 + br * 0.01);
  line(g, 'M0,92 L0,-70', INK, 9.6); line(g, 'M0,92 L0,-70', '#7a4826', 6.4); line(g, 'M-1.6,90 L-1.6,-68', '#d09a60', 1.6);
  for (const y of [12, 18, 24]) line(g, `M-4,${y} L4,${y + 2}`, '#b8283a', 3);
  part(g, 'M-3.6,-66 L-3.6,-80 Q-19,-78 -19,-96 L-23,-96 L-18,-120 L-12,-96 L-13,-90 L-3.6,-89 L-3.6,-106 L-7,-106 L0,-134 L7,-106 L3.6,-106 L3.6,-89 L13,-90 L12,-96 L18,-120 L23,-96 L19,-96 Q19,-78 3.6,-80 L3.6,-66 Z', '#d6deea', { metal: true });
  if (w > 0.05) for (const [x, y] of [[-18, -118], [0, -132], [18, -118]]) glow(g, x, y, 15, '#ffb040', w);
  part(g, box(-6, -74, 12, 10), GOLD, { metal: true, line: 1.8 });
  g.restore();
  const hy = -98 - w * 30;
  limb(g, [[-38, -138, 28], [-58, -118 - w * 8, 23], [-52, hy, 18]], sk);
  part(g, oval(-52, hy, 11, 10), sk); for (const k of [-4, 0, 4]) line(g, `M-60,${hy + k} L-55,${hy + k}`, '#582814', 1.6);
  part(g, 'M-30,-160 Q-66,-166 -68,-128 Q-50,-134 -30,-136 Z', GOLD, { metal: true }); line(g, 'M-34,-150 Q-54,-153 -62,-134 M-34,-143 Q-48,-145 -56,-134', '#7a4a10', 2.2);
  for (const [x, y] of [[-46, -160], [-57, -154], [-64, -144]]) part(g, `M${x - 4},${y + 2} L${x - 7},${y - 11} L${x + 4},${y - 1} Z`, '#d6deea', { metal: true, line: 1.8 });
  // head: a horned golden helmet, face hidden but for the eyes
  g.save(); g.translate(0, h * 4);
  part(g, 'M-6,-196 Q-20,-232 6,-244 Q36,-236 40,-196 Q24,-214 6,-196 Z', '#d02c3c', { shade: 0.5 });
  for (const [a, c] of [[2, 6], [8, 16], [15, 26], [24, 34]]) line(g, `M${a},-200 Q${a - 2},-224 ${c},-${c > 25 ? 214 : 236}`, '#ff9a9a', 1.4, 0.6);
  for (const s of [-1, 1]) part(g, `M${s * 17},-190 Q${s * 40},-192 ${s * 42},-216 Q${s * 30},-206 ${s * 15},-202 Z`, '#f0e4c8');
  part(g, 'M-22,-184 Q-22,-206 0,-207 Q22,-206 22,-184 Q22,-160 10,-150 L0,-146 L-10,-150 Q-22,-160 -22,-184 Z', GOLD, { metal: true });
  part(g, 'M-17,-184 Q-9,-188 -3,-182 L-3,-154 L-7,-157 L-8,-172 Q-17,-172 -17,-184 Z M17,-184 Q9,-188 3,-182 L3,-154 L7,-157 L8,-172 Q17,-172 17,-184 Z', '#160a14', { flat: true, line: 1.6 });
  for (const s of [-1, 1]) { glow(g, s * 10, -179, 10 + w * 8, h ? '#ffffff' : '#ff7a2a', 0.9); spot(g, s * 10, -179, 3.4, 2, '#ffe890'); }
  part(g, 'M-32,-188 Q0,-206 32,-188 Q30,-181 22,-184 Q0,-196 -22,-184 Q-30,-181 -32,-188 Z', BRONZE, { metal: true });
  g.restore();
  g.restore();
}

function centurion(g, o = {}) {
  const t = o.t ?? 0, w = o.wind ?? 0, h = o.hurt ?? 0, br = Math.sin(t * 1.9) * 1.8, p = o.p ?? 0, iron = '#5d6880', core = h ? '#ffffff' : '#ff4fd8';
  const beat = 0.65 + 0.35 * Math.sin(t * 6) + w * 0.6;
  part(g, `M-54,-168 Q0,-184 54,-168 Q72,-90 ${70 + br * 3},-14 L50,-22 L34,-8 L12,-20 L-10,-8 L-32,-22 L-50,-9 L${-70 + br * 3},-16 Q-72,-90 -54,-168 Z`, '#8e1e30', { shade: 0.55 });
  for (const x of [-54, -40, 40, 54]) line(g, `M${x * 0.8},-140 L${x * 1.08 + br},-24`, '#3a0a18', 3, 0.5);
  for (const s of [-1, 1]) {
    const lift = Math.max(0, Math.sin(p * TAU + (s > 0 ? Math.PI : 0))) * 14, fx = s * 27;
    limb(g, [[s * 17, -80, 30], [fx, -46 - lift * 0.6, 26], [fx, -14 - lift, 19]], iron, { metal: true });
    part(g, `M${fx - 16},${-48 - lift} Q${fx},${-66 - lift} ${fx + 16},${-48 - lift} L${fx + 13},${-9 - lift} Q${fx},${-3 - lift} ${fx - 13},${-9 - lift} Z`, iron, { metal: true });
    line(g, `M${fx - 8},${-46 - lift} L${fx - 6},${-14 - lift} M${fx + 8},${-46 - lift} L${fx + 6},${-14 - lift}`, GOLD, 2.4);
    glow(g, fx, -50 - lift, 12, core, beat * 0.7); spot(g, fx, -50 - lift, 3.6, 3.6, '#ffe0f8');
    part(g, `M${fx - 16},${-7 - lift} Q${fx},${-17 - lift} ${fx + 16},${-7 - lift} L${fx + 18},${4 - lift} L${fx - 18},${4 - lift} Z`, '#454e64', { metal: true });
  }
  g.save(); g.translate(0, br * 0.7 + h * 3);
  part(g, 'M-30,-94 L30,-94 L39,-54 Q0,-40 -39,-54 Z', '#8e1e30'); strips(g, t * 0.3 % 1, -93, 28, 34, 6, '#454e64');
  // shield arm: a tower shield with a cog
  limb(g, [[46, -154, 30], [64, -128, 25], [58, -100, 20]], iron, { metal: true });
  g.save(); g.translate(br * 0.8, 0);
  part(g, 'M34,-140 Q64,-150 92,-136 Q96,-84 88,-28 Q62,-16 38,-30 Q32,-84 34,-140 Z', '#8e1e30', { shade: 0.5 });
  line(g, 'M39,-134.6 Q64,-143 87,-131.4 Q90.6,-84 83.6,-32 Q62,-22 42.4,-34 Q37,-84 39,-134.6 Z', '#f0b848', 3.4);
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t * 0.6; part(g, `M${63 + Math.cos(a - 0.2) * 15},${-84 + Math.sin(a - 0.2) * 15} L${63 + Math.cos(a - 0.13) * 23},${-84 + Math.sin(a - 0.13) * 23} L${63 + Math.cos(a + 0.13) * 23},${-84 + Math.sin(a + 0.13) * 23} L${63 + Math.cos(a + 0.2) * 15},${-84 + Math.sin(a + 0.2) * 15} Z`, GOLD, { metal: true, line: 1.8 }); }
  part(g, oval(63, -84, 17, 17), GOLD, { metal: true }); part(g, oval(63, -84, 9, 9), '#454e64', { metal: true, line: 1.8 }); spot(g, 60, -88, 3, 2.4, '#fff', 0.8);
  for (const [x, y] of [[44, -128], [82, -126], [46, -40], [80, -38]]) part(g, oval(x, y, 3, 3), GOLD, { metal: true, line: 1.4 });
  g.restore();
  // iron chest with the quartz core burning in it
  part(g, 'M-47,-168 Q0,-184 47,-168 Q51,-130 32,-92 Q0,-80 -32,-92 Q-51,-130 -47,-168 Z', iron, { metal: true, rim: 0.7 });
  line(g, 'M-38,-150 Q-22,-128 -17,-126 M38,-150 Q22,-128 17,-126 M-28,-112 Q0,-100 28,-112 M-25,-103 Q0,-91 25,-103', '#1a1628', 2.8);
  line(g, 'M-38,-153 Q-22,-131 -17,-129 M-28,-115 Q0,-103 28,-115', '#cfe0ff', 1.4, 0.6);
  for (const [x, y] of [[-34, -160], [34, -160], [-30, -122], [30, -122]]) part(g, oval(x, y, 3.2, 3.2), GOLD, { metal: true, line: 1.4 });
  part(g, oval(0, -136, 21, 21), GOLD, { metal: true }); part(g, oval(0, -136, 15.5, 15.5), '#2a1230', { flat: true, line: 2 });
  glow(g, 0, -136, 46, core, beat * 0.85);
  part(g, 'M0,-150 L9,-140 L6,-125 L-6,-125 L-9,-140 Z', '#ff8ae8', { line: 1.6, ink: '#a01880' }); line(g, 'M0,-149 L0,-126 M-8,-140 L0,-136 L8,-140', '#fff', 1.4, 0.9);
  part(g, 'M-33,-98 Q0,-86 33,-98 L33,-84 Q0,-72 -33,-84 Z', '#3a2430'); part(g, box(-11, -96, 22, 17), GOLD, { metal: true }); line(g, 'M-5,-91 L5,-91 M0,-91 L0,-84 M-5,-84 L5,-84', '#5a2c08', 2);
  // sword arm
  g.save(); g.translate(-60, -108 - w * 34); g.rotate(-0.2 - w * 0.55 + br * 0.012);
  part(g, 'M-9,-14 L-11,-86 L0,-112 L11,-86 L9,-14 Z', '#c4cee0', { metal: true, line: 2.8 }); line(g, 'M0,-16 L0,-96', '#4a5270', 2.6);
  line(g, 'M-3.6,-22 L-3.6,-84 M3.6,-22 L3.6,-84', core, 2, 0.4 + w * 0.6); if (w > 0.05) glow(g, 0, -70, 60, core, w * 0.8);
  part(g, 'M-24,-18 Q0,-10 24,-18 L24,-8 Q0,0 -24,-8 Z', GOLD, { metal: true }); part(g, box(-4.6, -8, 9.2, 24), '#5a2a20'); part(g, oval(0, 20, 7, 6.4), GOLD, { metal: true });
  g.restore();
  const hy = -106 - w * 34;
  limb(g, [[-46, -154, 30], [-68, -132 - w * 10, 25], [-60, hy, 20]], iron, { metal: true });
  part(g, oval(-60, hy, 12, 11), '#454e64', { metal: true }); for (const k of [-5, 0, 5]) line(g, `M-70,${hy + k} L-63,${hy + k}`, '#1a1628', 2);
  for (const s of [-1, 1]) for (const [k, r] of [[2, 0], [1, 2], [0, 4]]) part(g, `M${s * 26},${-178 + k * 9} Q${s * (66 + r)},${-186 + k * 9} ${s * (72 + r)},${-146 + k * 7} Q${s * 50},${-154 + k * 8} ${s * 28},${-156 + k * 8} Z`, k === 1 ? GOLD : iron, { metal: true });
  // head: ear-to-ear crest, a closed iron mask
  g.translate(0, h * 4);
  brush(g, 'M-44,-206 Q-42,-254 0,-258 Q42,-254 44,-206 Q22,-222 0,-222 Q-22,-222 -44,-206 Z', '#d02c3c', [[-32, -214, -36, -234, -27, -245], [-20, -219, -23, -240, -16, -252], [-8, -222, -9, -242, -6, -256], [6, -222, 7, -242, 5, -256], [18, -219, 21, -240, 15, -252], [30, -214, 34, -234, 25, -245]]);
  line(g, 'M-43,-208 Q-22,-225 0,-225 Q22,-225 43,-208', '#f0b848', 3.6);
  part(g, 'M-25,-198 Q-26,-226 0,-227 Q26,-226 25,-198 L22,-176 Q12,-162 0,-160 Q-12,-162 -22,-176 Z', iron, { metal: true });
  part(g, 'M-20,-200 L-4,-194 L-4,-187 Q-14,-187 -20,-193 Z M20,-200 L4,-194 L4,-187 Q14,-187 20,-193 Z', '#160a1c', { flat: true, line: 1.6 });
  for (const s of [-1, 1]) { glow(g, s * 11, -193, 13 + w * 10, core, 1); part(g, `M${s * 17},-197.4 L${s * 6},-193 L${s * 7},-190 L${s * 15},-192 Z`, '#ffd8f6', { flat: true, line: 0 }); }
  part(g, 'M-3,-202 L3,-202 L4.4,-178 L0,-174 L-4.4,-178 Z', iron, { metal: true, line: 1.8 });
  for (const x of [-10, -5, 0, 5, 10]) line(g, `M${x},-172 L${x * 0.9},-167`, '#160a1c', 2.6);
  part(g, 'M-29,-202 Q0,-218 29,-202 L27,-194 Q0,-210 -27,-194 Z', GOLD, { metal: true });
  if (h) for (const [x, y] of [[-24, -140], [22, -118], [10, -170]]) glow(g, x, y, 14, '#ffe080', 0.9);
  g.restore();
}
const BOSS_ART = { champion, centurion };
