// Rome, 44 BC, late afternoon: the sky, the city on the horizon, the paved road, and everything that stands beside it.

const HAZE = '#f3b98a';
const far = (c, k) => '#' + rgb(c).map((v, i) => Math.round(lerp(v, rgb(HAZE)[i], k)).toString(16).padStart(2, '0')).join(''); // faded by distance

const ROME = {
  haze: HAZE, ground: '#a58a4c',

  sky(g, w, h) {
    const f = g.createLinearGradient(0, 0, 0, h);
    [[0, '#3a4d94'], [0.3, '#7b77b4'], [0.55, '#d58f98'], [0.78, '#f8b27c'], [1, '#ffdf9e']].forEach(([k, c]) => f.addColorStop(k, c));
    g.fillStyle = f; g.fillRect(0, 0, w, h);
    const sx = w * 0.5, sy = h * 0.86, r = h * 0.95; // the sun, low over the city
    for (let i = 0; i < 14; i++) { // rays
      const a = Math.PI + (i + 0.5) / 14 * Math.PI, d = 0.035 + (i % 3) * 0.018;
      const q = g.createRadialGradient(sx, sy, h * 0.1, sx, sy, r * 1.5); q.addColorStop(0, 'rgba(255,236,170,.34)'); q.addColorStop(1, 'rgba(255,236,170,0)');
      g.fillStyle = q; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(a - d) * r * 1.6, sy + Math.sin(a - d) * r * 1.6); g.lineTo(sx + Math.cos(a + d) * r * 1.6, sy + Math.sin(a + d) * r * 1.6); g.fill();
    }
    glow(g, sx, sy, r, '#ffcf7a', 0.9); glow(g, sx, sy, h * 0.3, '#fff4c8', 1); spot(g, sx, sy, h * 0.1, h * 0.1, '#fffbe4');
  },

  // One big cloud, lit from below by the low sun.
  cloud(g, w, h, seed) {
    const R = seeded(seed), puffs = Array.from({ length: 15 }, () => { const x = 0.13 + R() * 0.74, k = 1 - Math.abs(x - 0.5) * 1.7; return [x * w, h * (0.72 - R() * 0.42 * k), h * (0.12 + 0.2 * k * (0.6 + R() * 0.5))]; });
    const all = (dx, dy, k, c) => { g.fillStyle = c; for (const [x, y, r] of puffs) { g.beginPath(); g.arc(x + dx * r, y + dy * r, r * k, 0, TAU); g.fill(); } };
    all(0, 0, 1, '#a885b8'); all(0, 0.1, 0.9, '#e09aa4'); all(0.05, 0.22, 0.72, '#ffc49a'); all(0.05, 0.42, 0.42, '#ffe7b8');
    g.globalCompositeOperation = 'destination-out'; const f = g.createLinearGradient(0, h * 0.68, 0, h * 0.9); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = f; g.fillRect(0, h * 0.68, w, h); g.globalCompositeOperation = 'source-over';
  },

  // The city, in two layers. `s`: size of one unit; the ground line is y = h.
  farCity(g, w, h, s) {
    const c = w / 2, hill = (x, r, ht, k) => { g.fillStyle = far('#5a5a86', k); g.beginPath(); g.moveTo(x - r, h); g.bezierCurveTo(x - r * 0.55, h - ht, x + r * 0.45, h - ht * 1.15, x + r, h); g.fill(); };
    for (let x = -100 * s; x < w + 200 * s; x += 230 * s) hill(x + Math.sin(x) * 40 * s, 250 * s, (62 + 26 * Math.sin(x * 1.7)) * s, 0.5);
    for (let x = 0; x < w + 200 * s; x += 170 * s) hill(x + Math.cos(x) * 40 * s, 170 * s, (34 + 16 * Math.sin(x * 2.3)) * s, 0.34);
    // aqueduct striding in from the left
    const k = 0.3, stone = far('#a8764e', k), dark = far('#5a3450', k), lit = far('#ffd9a0', k * 0.5), y = h - 58 * s, span = 25 * s, end = c - 95 * s;
    g.fillStyle = stone; g.fillRect(-10, y, end + 10, 62 * s); g.fillStyle = dark; g.fillRect(-10, y + 3 * s, end + 10, 1.6 * s); g.fillRect(-10, y + 24 * s, end + 10, 1.6 * s); g.fillStyle = lit; g.fillRect(-10, y - 1.6 * s, end + 12, 2.4 * s);
    for (let x = end - span; x > -span * 2; x -= span) { g.fillStyle = dark; g.beginPath(); g.moveTo(x + 4 * s, h); g.lineTo(x + 4 * s, y + 40 * s); g.arc(x + span / 2, y + 40 * s, span / 2 - 4 * s, Math.PI, 0); g.lineTo(x + span - 4 * s, h); g.fill();
      for (const q of [0, 0.5]) { g.beginPath(); const u = x + (q + 0.12) * span; g.moveTo(u, y + 21 * s); g.lineTo(u, y + 13 * s); g.arc(u + span * 0.13, y + 13 * s, span * 0.13, Math.PI, 0); g.lineTo(u + span * 0.26, y + 21 * s); g.fill(); } }
    // the great amphitheatre on the right
    const ax = c + 175 * s, aw = 105 * s, top = h - 92 * s;
    const f = g.createLinearGradient(ax - aw, 0, ax + aw, 0); f.addColorStop(0, far('#ffd29a', 0.1)); f.addColorStop(0.45, far('#c08a5e', 0.2)); f.addColorStop(1, far('#6a4260', 0.2));
    g.fillStyle = f; g.beginPath(); g.moveTo(ax - aw, h); g.lineTo(ax - aw, top); g.quadraticCurveTo(ax, top - 16 * s, ax + aw * 0.45, top - 8 * s); g.lineTo(ax + aw * 0.55, top + 14 * s); g.lineTo(ax + aw * 0.8, top + 18 * s); g.lineTo(ax + aw * 0.86, top + 36 * s); g.lineTo(ax + aw, top + 40 * s); g.lineTo(ax + aw, h); g.fill();
    for (let r = 0; r < 4; r++) for (let i = -9; i <= 9; i++) { const a = i / 10 * 1.45, x = ax + Math.sin(a) * aw, yy = top + (14 + r * 21) * s - Math.cos(a) * 6 * s, ww = 4.2 * s * Math.cos(a) + 0.4; if (r === 0 && i > 4 || r === 1 && i > 7) continue; g.fillStyle = far(r === 0 ? '#ffe2ac' : '#4a2644', r === 0 ? 0 : 0.18); g.beginPath(); g.moveTo(x - ww, yy + 14 * s); g.lineTo(x - ww, yy + 5 * s); g.ellipse(x, yy + 5 * s, ww, 4.4 * s, 0, Math.PI, 0); g.lineTo(x + ww, yy + 14 * s); g.fill(); }
    for (let r = 1; r < 4; r++) { g.strokeStyle = alpha('#ffe2b0', 0.45); g.lineWidth = 1.6 * s; g.beginPath(); g.moveTo(ax - aw, top + (12 + r * 21) * s); g.quadraticCurveTo(ax, top + (r * 21) * s, ax + aw, top + (12 + r * 21) * s); g.stroke(); }
    this.haze(g, w, h, 0.75);
  },
  nearCity(g, w, h, s) {
    const c = w / 2, R = seeded(7), k = 0.12;
    // rooftops
    for (let x = -20 * s; x < w + 40 * s; x += (24 + R() * 20) * s) {
      if (Math.abs(x - c) < 38 * s) continue; // leave the road's end open
      const bw = (30 + R() * 26) * s, bh = (17 + R() * 24) * s, wall = ['#e0b288', '#d49a78', '#e8c8a0', '#c98a70'][R() * 4 | 0];
      const f = g.createLinearGradient(x, 0, x + bw, 0); f.addColorStop(0, far(wall, 0.05)); f.addColorStop(1, far('#8a5468', k)); g.fillStyle = f; g.fillRect(x, h - bh, bw, bh);
      g.fillStyle = far('#b04a38', k); g.beginPath(); g.moveTo(x - 3 * s, h - bh + 1); g.lineTo(x + 5 * s, h - bh - 9 * s); g.lineTo(x + bw - 5 * s, h - bh - 9 * s); g.lineTo(x + bw + 3 * s, h - bh + 1); g.fill();
      g.fillStyle = alpha('#ffc890', 0.6); g.fillRect(x + 5 * s, h - bh - 9.6 * s, bw - 10 * s, 1.5 * s);
      g.strokeStyle = alpha('#5a1c28', 0.4); g.lineWidth = 0.9 * s; for (let q = x + 4 * s; q < x + bw - 2 * s; q += 4 * s) { g.beginPath(); g.moveTo(q, h - bh); g.lineTo(q + 1 * s, h - bh - 9 * s); g.stroke(); }
      for (let q = x + 6 * s; q < x + bw - 6 * s; q += 9 * s) { const on = R() < 0.35; g.fillStyle = on ? '#ffe08a' : '#4c2c48'; g.fillRect(q, h - bh + 6 * s, 3.4 * s, 5.4 * s); }
    }
    // a temple on its hill, left of the road
    const tx = c - 128 * s, ty = h - 42 * s;
    g.fillStyle = far('#5c6a4a', 0.15); g.beginPath(); g.moveTo(tx - 95 * s, h); g.quadraticCurveTo(tx - 45 * s, ty - 4 * s, tx, ty); g.quadraticCurveTo(tx + 45 * s, ty - 4 * s, tx + 90 * s, h); g.fill();
    g.save(); g.translate(tx, ty + 3 * s); g.scale(s * 0.46, s * 0.46); this.temple(g); g.restore();
    for (const [dx, z] of [[-215, 1], [-62, 0.8], [66, 0.9], [92, 0.7], [205, 1.1], [300, 0.9], [-320, 1]]) { g.save(); g.translate(c + dx * s, h + 2); g.scale(s * 0.42 * z, s * 0.42 * z); (dx % 2 ? this.pine : this.cypress).call(this, g); g.restore(); }
    this.haze(g, w, h, 0.5);
  },
  haze(g, w, h, a) { // mist gathering at the ground line, over what's painted only
    const f = g.createLinearGradient(0, h * 0.45, 0, h); f.addColorStop(0, alpha('#ffc890', 0)); f.addColorStop(1, alpha('#ffd6a0', a));
    g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = f; g.fillRect(0, 0, w, h); g.restore();
  },

  // The road from straight above, `tw` x `th` units, repeating top to bottom. The middle `half` x 2 units are the road.
  road(g, tw, th, half = 300) {
    const c = tw / 2, R = seeded(44), wrap = fn => { for (const dy of [-th, 0, th]) { g.save(); g.translate(0, dy); fn(); g.restore(); } };
    g.fillStyle = this.ground; g.fillRect(0, 0, tw, th);
    for (let i = 0; i < 520; i++) { // fields: patches of dry and green grass
      const x = R() * tw, y = R() * th, r = 26 + R() * 74, col = ['#8f8a44', '#7a8442', '#b8964e', '#c8a860', '#6e7a40'][R() * 5 | 0];
      wrap(() => { const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, alpha(col, 0.55)); f.addColorStop(1, alpha(col, 0)); g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2); });
    }
    for (let i = 0; i < 2600; i++) { const x = R() * tw, y = R() * th; if (Math.abs(x - c) < half + 20) continue; g.strokeStyle = ['#59682e', '#d8c070', '#8a9a48', '#e8d890'][i % 4]; g.lineWidth = 1.6; g.globalAlpha = 0.7; g.beginPath(); g.moveTo(x - 3, y - 5); g.lineTo(x, y); g.lineTo(x + 3, y - 6); g.stroke(); }
    g.globalAlpha = 1;
    for (let i = 0; i < 420; i++) { const x = R() * tw, y = R() * th; if (Math.abs(x - c) < half + 30) continue; spot(g, x, y, 2.6, 2.6, ['#e0483c', '#fff', '#f0c040', '#c070c0'][i % 4]); spot(g, x, y, 1, 1, '#4a2020'); }
    // dusty verge, then the bed of the road
    for (const s of [-1, 1]) for (let i = 0; i < 90; i++) { const x = c + s * (half + 22 + R() * 40), y = R() * th, r = 22 + R() * 26; wrap(() => { const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, alpha('#dcb880', 0.8)); f.addColorStop(1, alpha('#dcb880', 0)); g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2); }); }
    g.fillStyle = '#6a565a'; g.fillRect(c - half, 0, half * 2, th);
    // big worn paving stones that fit together
    const cols = Math.round(half / 33.4), rows = Math.round(th / 64), cw = half * 2 / cols, rh = th / rows, pt = (i, j) => { const q = seeded((i + 3) * 977 + ((j % rows + rows) % rows) * 131); const e = i === 0 || i === cols; return [c - half + i * cw + (e ? 0 : (q() - 0.5) * cw * 0.55) , j * rh + (q() - 0.5) * rh * 0.6 + (i % 2) * rh * 0.45]; };
    for (let j = -2; j <= rows; j++) for (let i = 0; i < cols; i++) {
      const Q = seeded(i * 53 + ((j % rows + rows) % rows) * 997 + 5), P = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)], mx = P.reduce((a, q) => a + q[0], 0) / 4, my = P.reduce((a, q) => a + q[1], 0) / 4;
      const V = P.map(([x, y]) => [lerp(x, mx, 0.055), lerp(y, my, 0.055)]), col = ['#a48c88', '#94807f', '#b09a8e', '#8a7a80', '#a89080', '#9c8a90'][Q() * 6 | 0];
      const round = (o = 0) => { g.beginPath(); for (let k = 0; k < 4; k++) { const a = V[k], b = V[(k + 1) % 4], m = [(a[0] + b[0]) / 2 + o, (a[1] + b[1]) / 2 + o]; k ? 0 : g.moveTo(...m); const n = V[(k + 2) % 4], z = [(b[0] + n[0]) / 2 + o, (b[1] + n[1]) / 2 + o], e = 0.72; g.lineTo(lerp(m[0], b[0] + o, e), lerp(m[1], b[1] + o, e)); g.quadraticCurveTo(b[0] + o, b[1] + o, lerp(z[0], b[0] + o, e), lerp(z[1], b[1] + o, e)); } g.closePath(); };
      round(2.6); g.fillStyle = '#4c3a44'; g.fill();
      round(); const f = g.createLinearGradient(mx - cw / 2, my - rh / 2, mx + cw / 2, my + rh / 2); f.addColorStop(0, tone(col, 0.2)); f.addColorStop(0.5, tone(col, 0.05)); f.addColorStop(1, tone(col, -0.1)); g.fillStyle = f; g.fill();
      g.save(); g.clip(); g.strokeStyle = alpha('#fff0d8', 0.4); g.lineWidth = 3; round(1.2); g.stroke();
      for (let k = 0; k < 9; k++) spot(g, mx + (Q() - 0.5) * cw, my + (Q() - 0.5) * rh, 1 + Q() * 3, 1 + Q() * 2, Q() < 0.5 ? '#4a3844' : '#e8d8c8', 0.22);
      if (Q() < 0.25) { const x = mx + (Q() - 0.5) * 20, y = my - rh * 0.4; line(g, `M${x},${y} L${x + 8 * (Q() - 0.5)},${y + 14} L${x + 20 * (Q() - 0.5)},${y + 30}`, '#4a3844', 1.4, 0.45); }
      if (Q() < 0.12) for (let k = 0; k < 6; k++) spot(g, V[2][0] - Q() * 16, V[2][1] - Q() * 9, 3.4, 2.6, '#7c8a44', 0.8);
      g.restore();
    }
    for (const x of [-132, 132]) { const f = g.createLinearGradient(c + x - 24, 0, c + x + 24, 0); f.addColorStop(0, 'rgba(50,28,40,0)'); f.addColorStop(0.5, 'rgba(50,28,40,.18)'); f.addColorStop(1, 'rgba(50,28,40,0)'); g.fillStyle = f; g.fillRect(c + x - 24, 0, 48, th); } // cart ruts
    // marble kerbs
    for (const s of [-1, 1]) for (let y = 0; y < th; y += 50) {
      const x = s > 0 ? c + half - 2 : c - half - 26, f = g.createLinearGradient(x, 0, x + 28, 0); f.addColorStop(0, '#fff2d8'); f.addColorStop(0.6, '#dcc4a8'); f.addColorStop(1, '#a88a88');
      g.fillStyle = '#4a3440'; g.fillRect(x - 1, y, 31, 50); g.fillStyle = f; g.fillRect(x, y + 1.6, 28, 46); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x, y + 1.6, 28, 2.6); g.fillStyle = 'rgba(70,40,60,.35)'; g.fillRect(x, y + 43, 28, 4.4);
      line(g, `M${x + 6},${y + 12 + R() * 8} L${x + 14},${y + 22} L${x + 11},${y + 34}`, '#b09a98', 1.2, 0.7);
    }
  },

  // ---- things beside the road (feet at 0, 0) ----
  column(g, broken) {
    const h = broken ? 118 : 210, m = '#ecdcc6';
    part(g, box(-24, -12, 48, 12), m); part(g, box(-20, -22, 40, 11), m); part(g, oval(0, -25, 18, 6), m, { line: 2 });
    part(g, broken ? `M-15,-26 L-14,${-h} L-7,${-h + 9} L0,${-h - 5} L6,${-h + 12} L13,${-h + 4} L15,-26 Z` : `M-15,-26 L-13,${-h} L13,${-h} L15,-26 Z`, m, { shade: 0.5 });
    for (const x of [-9, -4.4, 0.6, 5.6, 10]) { line(g, `M${x},-28 L${x * 0.87},${-h + 14}`, '#8a6a78', 1.7, 0.6); line(g, `M${x + 1.6},-28 L${x * 0.87 + 1.5},${-h + 14}`, '#fff', 1, 0.6); }
    if (broken) { part(g, 'M22,0 L20,-19 Q36,-26 50,-17 L52,-1 Z', m); line(g, 'M27,-20 L28,-2 M35,-22 L36,-2 M43,-20 L45,-2', '#8a6a78', 1.6, 0.6); for (const [x, y] of [[-15, -40], [-13, -54], [-9, -46], [-16, -29], [-6, -33]]) spot(g, x, y, 6, 5, '#6c8a3c'); return; }
    part(g, `M-16,${-h} L16,${-h} L21,${-h - 16} L-21,${-h - 16} Z`, m);
    for (const s of [-1, 1]) { part(g, oval(s * 18, -h - 10, 7, 7), m, { line: 2 }); line(g, `M${s * 18},${-h - 6} q${s * -4},-1 ${s * -2},-5 q${s * 3},-1 ${s * 3},2`, '#8a6a78', 1.5); }
    part(g, box(-25, -h - 25, 50, 10), m);
  },
  statue(g) { // a gilded eagle on a plinth
    part(g, box(-30, -14, 60, 14), '#ecdcc6'); part(g, box(-24, -78, 48, 65), '#dcc6b0', { shade: 0.45 }); part(g, box(-30, -90, 60, 13), '#ecdcc6');
    part(g, box(-16, -64, 32, 34), '#b0987e', { line: 1.6 }); line(g, 'M-10,-56 L10,-56 M-10,-48 L10,-48 M-10,-40 L4,-40', '#5a4048', 2.4);
    part(g, oval(0, -96, 15, 7), GOLD, { metal: true });
    part(g, 'M-10,-100 L-15,-90 L15,-90 L10,-100 Z', GOLD, { metal: true });
    for (const s of [-1, 1]) { part(g, `M${s * 6},-124 Q${s * 22},-172 ${s * 60},-172 Q${s * 57},-160 ${s * 50},-154 Q${s * 50},-144 ${s * 40},-140 Q${s * 39},-130 ${s * 28},-126 Q${s * 22},-114 ${s * 8},-108 Z`, GOLD, { metal: true }); line(g, `M${s * 14},-124 Q${s * 26},-150 ${s * 52},-164 M${s * 16},-117 Q${s * 30},-138 ${s * 46},-149`, '#7a4a10', 2, 0.8); }
    part(g, 'M-12,-128 Q-15,-104 0,-96 Q15,-104 12,-128 Q8,-142 0,-142 Q-8,-142 -12,-128 Z', GOLD, { metal: true });
    part(g, 'M-8,-140 Q-10,-158 2,-158 Q12,-157 12,-150 L21,-146 Q17,-141 10,-143 L7,-136 Z', GOLD, { metal: true }); spot(g, 5, -151, 1.8, 1.8, '#2a1008');
  },
  cypress(g) {
    part(g, box(-5, -26, 10, 26), '#6a4430');
    part(g, 'M0,-222 Q17,-170 23,-104 Q27,-46 11,-19 Q0,-12 -11,-19 Q-27,-46 -23,-104 Q-17,-170 0,-222 Z', '#3e6442', { shade: 0.5, inside: g => {
      const R = seeded(3); for (let i = 0; i < 90; i++) { const y = -20 - R() * 190, w = 24 * (1 - Math.max(0, (-y - 100) / 125)), x = (R() * 2 - 1) * w; line(g, `M${x},${y} Q${x + 3},${y - 8} ${x + 1},${y - 17}`, x < 0 ? '#9ab25a' : '#1c3a34', 2.4, 0.55); }
    } });
  },
  pine(g) {
    part(g, 'M-7,0 Q-3,-60 -10,-118 L-4,-120 L2,-96 L12,-122 L18,-118 Q6,-70 9,0 Z', '#7a4c34');
    for (const [x, y, rx, ry] of [[-38, -132, 34, 19], [38, -134, 36, 20], [0, -148, 50, 25], [-20, -160, 32, 17], [24, -162, 32, 16]]) part(g, oval(x, y, rx, ry), '#4e7444', { shade: 0.45 });
    const R = seeded(9); for (let i = 0; i < 70; i++) { const a = R() * TAU, q = Math.sqrt(R()), x = Math.cos(a) * q * 62, y = -146 + Math.sin(a) * q * 26; spot(g, x, y, 4, 2.6, y < -148 ? '#a8bc62' : '#2a4a3a', 0.55); }
  },
  brazier(g) { // its flame is drawn live
    part(g, 'M-4,-62 L-20,0 L-13,0 L0,-52 L13,0 L20,0 L4,-62 Z', '#4a3c4c', { metal: true });
    part(g, 'M-24,-82 L24,-82 Q20,-56 0,-54 Q-20,-56 -24,-82 Z', BRONZE, { metal: true }); part(g, oval(0, -82, 24, 6.4), '#3a1a18', { line: 2 }); spot(g, 0, -82, 18, 4, '#ffb040'); glow(g, 0, -86, 30, '#ff8a2a', 0.8);
  },
  banner(g) {
    line(g, 'M0,0 L0,-196', INK, 9); line(g, 'M0,0 L0,-196', '#8a5630', 6); line(g, 'M-1.6,0 L-1.6,-196', '#d09a60', 1.6);
    line(g, 'M-30,-180 L30,-180', INK, 7); line(g, 'M-30,-180 L30,-180', GOLD, 4.4);
    part(g, 'M-26,-178 L26,-178 L26,-92 L13,-104 L0,-88 L-13,-104 L-26,-92 Z', '#b8283a', { shade: 0.5 }); line(g, 'M-21,-173 L21,-173 L21,-104 M-21,-173 L-21,-104', '#f0c050', 2.6);
    for (const s of [-1, 1]) line(g, `M0,-120 Q${s * 18},-128 ${s * 13},-152 M${s * 8},-126 l${s * 5},-1 M${s * 12},-134 l${s * 5},-2 M${s * 13},-143 l${s * 4},-4`, '#ffd870', 2.8);
    part(g, oval(0, -138, 6.5, 6.5), GOLD, { metal: true, line: 1.6 }); part(g, 'M0,-218 L6,-203 L0,-194 L-6,-203 Z', GOLD, { metal: true });
  },
  pots(g) {
    for (const [x, y, z, c] of [[-20, -3, 0.95, '#c8703c'], [22, -5, 0.8, '#d88a4c'], [2, 2, 1.1, '#b8603a']]) { g.save(); g.translate(x, y); g.scale(z, z); for (const s of [-1, 1]) { line(g, `M${s * 7},-52 Q${s * 19},-50 ${s * 13},-36`, INK, 6); line(g, `M${s * 7},-52 Q${s * 19},-50 ${s * 13},-36`, c, 3.4); } part(g, 'M-7,-56 L7,-56 L6,-46 Q18,-38 15,-20 Q10,-4 5,0 L-5,0 Q-10,-4 -15,-20 Q-18,-38 -6,-46 Z', c, { shade: 0.45 }); line(g, 'M-15,-30 Q0,-25 15,-30 M-14.6,-25 Q0,-20 14.6,-25', '#3a1a20', 2); part(g, oval(0, -57, 9, 3.4), c, { line: 1.8 }); spot(g, 0, -57, 6, 1.8, '#3a1a20'); g.restore(); }
  },
  temple(g) { // 340 wide
    const m = '#f0e0c8';
    for (let i = 0; i < 4; i++) part(g, box(-172 + i * 7, -10 - i * 10, 344 - i * 14, 11), m, { line: 2 });
    part(g, box(-138, -186, 276, 146), '#6e4660', { shade: 0.5 }); part(g, 'M-27,-41 L-27,-132 Q0,-152 27,-132 L27,-41 Z', '#2a1428'); glow(g, 0, -80, 70, '#ff9a3a', 0.75);
    for (let i = 0; i < 6; i++) { const x = -132 + i * 52.8; part(g, `M${x - 13},-40 L${x - 11},-180 L${x + 11},-180 L${x + 13},-40 Z`, m, { shade: 0.5 }); for (const q of [-6, 0, 6]) line(g, `M${x + q},-46 L${x + q * 0.9},-174`, '#90707c', 1.8, 0.6); part(g, box(x - 16, -190, 32, 11), m, { line: 2 }); part(g, box(x - 16, -46, 32, 7), m, { line: 2 }); }
    part(g, box(-160, -214, 320, 25), m); for (let x = -148; x < 150; x += 23) part(g, box(x, -210, 11, 16), '#b84a3a', { line: 1.4 });
    part(g, 'M-172,-214 L0,-284 L172,-214 Z', m); part(g, 'M-124,-220 L0,-270 L124,-220 Z', '#a04050', { line: 2 });
    part(g, oval(0, -238, 13, 13), GOLD, { metal: true }); for (const s of [-1, 1]) line(g, `M${s * 18},-232 Q${s * 40},-246 ${s * 66},-226 M${s * 28},-226 L${s * 88},-226`, '#ffd870', 3.4);
    for (const [x, y] of [[-168, -218], [0, -288], [168, -218]]) part(g, `M${x - 8},${y + 4} L${x},${y - 20} L${x + 8},${y + 4} Z`, GOLD, { metal: true });
  },
  house(g) { // a market stall and shop front, 200 wide
    part(g, box(-100, -150, 200, 150), '#dca878', { shade: 0.4 }); part(g, 'M-112,-148 L-92,-190 L92,-190 L112,-148 Z', '#b04a38', { shade: 0.45 }); for (let x = -96; x <= 96; x += 13) line(g, `M${x * 1.08},-149 L${x * 0.92},-188`, '#6a1e28', 2.4, 0.6);
    part(g, box(-22, -78, 44, 78), '#4a2834'); for (const x of [-70, 52]) { part(g, box(x, -128, 24, 32), '#5a3048'); line(g, `M${x + 12},-126 L${x + 12},-98`, '#c89a60', 2.4); }
    for (const s of [-1, 1]) { part(g, `M${s * 34},-86 L${s * 96},-86 L${s * 106},-60 L${s * 30},-60 Z`, s < 0 ? '#3c8ab0' : '#c23440'); for (let i = 0; i < 3; i++) { const x = s * (43 + i * 21); line(g, `M${x},-84 L${x * 1.04},-61`, '#f8ecd8', 6, 0.9); } part(g, box(s < 0 ? -96 : 34, -34, 62, 34), '#8a5630'); for (let i = 0; i < 5; i++) part(g, oval((s < 0 ? -88 : 42) + i * 11.6, -37, 6.4, 6), s < 0 ? '#e8a030' : '#a8c048', { line: 1.6 }); }
  },
  arch(g) { // spans the road: the opening is 720 wide
    const m = '#ead6bc';
    part(g, 'M-460,0 L-460,-520 L460,-520 L460,0 L360,0 L360,-230 Q350,-425 0,-430 Q-350,-425 -360,-230 L-360,0 Z', m, { shade: 0.4, line: 4 });
    for (let y = -40; y > -500; y -= 40) for (const s of [-1, 1]) line(g, `M${s * 456},${y} L${s * (y < -240 ? 392 : 366)},${y}`, '#a08088', 2.4, 0.55);
    line(g, 'M-360,-226 Q-350,-418 0,-424 Q350,-418 360,-226', '#8a6470', 7); line(g, 'M-378,-226 Q-368,-440 0,-446 Q368,-440 378,-226', '#fff4dc', 4);
    for (const s of [-1, 1]) { g.save(); g.translate(s * 410, 0); g.scale(1.25, 1.6); this.column(g); g.restore(); part(g, oval(s * 408, -440, 30, 30), '#b8283a'); part(g, oval(s * 408, -440, 19, 19), GOLD, { metal: true }); }
    part(g, box(-480, -545, 960, 30), m, { line: 4 }); part(g, box(-250, -512, 500, 58), '#cdb49c'); g.fillStyle = '#5a3a44'; g.font = '700 40px Bungee, serif'; g.textAlign = 'center'; g.fillText('SALVE · ROMA', 0, -469);
    for (const s of [-1, 1]) { g.save(); g.translate(s * 330, -545); g.scale(0.85, 0.85); this.statue(g); g.restore(); }
  },
};
// What lines the road: [painter, how near the kerb, how often]. Sizes are the box each picture needs: half width, height.
const PROP_BOX = { column: [60, 245], ruin: [60, 135], statue: [66, 182], cypress: [32, 230], pine: [80, 184], brazier: [40, 125], banner: [36, 226], pots: [46, 72], temple: [184, 312], house: [118, 196], arch: [490, 710] };
