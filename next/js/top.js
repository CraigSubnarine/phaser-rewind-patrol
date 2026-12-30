// Roman scenery from straight above. Tall things are built up in slices, each nudged away from the middle of the screen
// the higher it is, so columns, trees and walls lean out and slide past as you walk: at(x, y, height) gives the place.
const TOPS = (() => {
  const H = { column: 150, ruin: 62, statue: 95, cypress: 165, pine: 120, brazier: 52, banner: 120, pots: 26, temple: 130, house: 95, arch: 0 };
  const mine = p => WORLDS[view.world].tops[p.kind], height = p => mine(p)?.h ?? H[p.kind] ?? 0;
  const pic = (key, r, fn) => { let c = pic.kept[key]; if (!c) { c = pic.kept[key] = canvas(r * 4, r * 4); const g = c.getContext('2d'); g.scale(2, 2); g.translate(r, r); fn(g); c.r = r; } return c; }; pic.kept = {};
  function stamp(g, img, c, k = 1, rot = 0) { const r = img.r * c.s * k; g.save(); g.translate(c.x, c.y); if (rot) g.rotate(rot); g.drawImage(img, -r, -r, r * 2, r * 2); g.restore(); }
  // A round shaft from height a to height b, shaded across and fluted.
  function drum(g, at, x, y, a, b, r0, r1, col) {
    const p = at(x, y, a), q = at(x, y, b), dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy); if (l < 1) return;
    const nx = -dy / l, ny = dx / l, R0 = r0 * p.s, R1 = r1 * q.s, f = g.createLinearGradient(p.x + nx * R0, p.y + ny * R0, p.x - nx * R0, p.y - ny * R0), lit = (1 - (nx + ny) / 1.42) / 2; // 0 to 1, eased so the light never flips as you walk past
    [[0, lerp(-0.5, 0.35, lit)], [0.35, lerp(-0.2, 0.1, lit)], [0.7, lerp(0.15, -0.25, lit)], [1, lerp(0.35, -0.55, lit)]].forEach(([k, v]) => f.addColorStop(k, tone(col, v)));
    g.fillStyle = f; g.strokeStyle = tone(col, -0.8); g.lineWidth = 1.6; g.beginPath(); g.moveTo(p.x + nx * R0, p.y + ny * R0); g.lineTo(q.x + nx * R1, q.y + ny * R1); g.lineTo(q.x - nx * R1, q.y - ny * R1); g.lineTo(p.x - nx * R0, p.y - ny * R0); g.closePath(); g.stroke(); g.fill();
    g.strokeStyle = tone(col, -0.45); g.lineWidth = 1; g.globalAlpha = 0.6; for (const k of [-0.6, -0.2, 0.2, 0.6]) { g.beginPath(); g.moveTo(p.x + nx * R0 * k, p.y + ny * R0 * k); g.lineTo(q.x + nx * R1 * k, q.y + ny * R1 * k); g.stroke(); } g.globalAlpha = 1;
  }
  const M = '#dccbb4';
  const slabPic = (key, half, col, extra) => pic(key, half + 6, g => { slab(g, box(-half, -half, half * 2, half * 2), col, { d: 4, wear: half }); if (typeof extra === 'string') line(g, extra, tone(col, -0.5), 2.4); else extra?.(g); });
  function leaves(key, r, col, n) { return pic(key, r + 6, g => { const R = seeded(r + n); slab(g, ngon(0, 0, r, n, R() * 3).replace(/L/g, 'L'), col, { d: r * 0.24 }); for (let i = 0; i < r * 2.6; i++) { const a = R() * TAU, q = Math.sqrt(R()) * r * 0.92, x = Math.cos(a) * q, y = Math.sin(a) * q; g.fillStyle = tone(col, x + y < R() * r - r * 0.4 ? 0.12 + R() * 0.3 : -0.1 - R() * 0.35); g.beginPath(); g.moveTo(x, y - 3.4); g.lineTo(x + 2.6, y); g.lineTo(x, y + 3.4); g.lineTo(x - 2.6, y); g.fill(); } }); }
  // A box building: the walls facing the middle of the screen show, then the roof. art(g, w, h) paints a wall.
  function block(g, at, x, y, hw, hd, a, b, wall, tex = { n: () => 1, cells: [] }) {
    const P = z => [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(([u, v]) => at(x + u, y + v, z)), lo = P(a), hi = P(b);
    [[0, 1], [1, 2], [2, 3], [3, 0]].forEach(([i, j], n) => {
      const area = (lo[j].x - lo[i].x) * (hi[i].y - lo[i].y) - (lo[j].y - lo[i].y) * (hi[i].x - lo[i].x); if (area <= 0) return; // turned away
      const A = lo[i], B = lo[j], C = hi[j], D = hi[i], path = () => { g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.lineTo(C.x, C.y); g.lineTo(D.x, D.y); g.closePath(); };
      path(); g.strokeStyle = tone(wall, -0.8); g.lineWidth = 2; g.stroke(); g.fillStyle = tone(wall, [0.1, -0.34, -0.2, 0.16][n]); g.fill();
      const cnt = tex.n(n % 2 ? hd : hw), pt = (k, h) => { const p = [lerp(A.x, B.x, k), lerp(A.y, B.y, k)], q = [lerp(D.x, C.x, k), lerp(D.y, C.y, k)]; return [lerp(p[0], q[0], h), lerp(p[1], q[1], h)]; };
      for (let c = 0; c < cnt; c++) for (const [k0, k1, h0, h1, col] of tex.cells) { g.fillStyle = col; g.beginPath(); [[k0, h0], [k1, h0], [k1, h1], [k0, h1]].forEach(([k, h], i) => g[i ? 'lineTo' : 'moveTo'](...pt((c + k) / cnt, h))); g.fill(); }
    });
    return hi;
  }
  // A pitched roof running up the screen, tiles and all, from its four corners at the eaves to the ridge.
  function roof(g, at, x, y, hw, hd, z, rise, col) {
    const e = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(([u, v]) => at(x + u, y + v, z)), r0 = at(x, y - hd, z + rise), r1 = at(x, y + hd, z + rise);
    for (const [A, B, lit] of [[e[0], e[3], 0.16], [e[1], e[2], -0.3]]) {
      g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.lineTo(r1.x, r1.y); g.lineTo(r0.x, r0.y); g.closePath(); g.strokeStyle = tone(col, -0.8); g.lineWidth = 2; g.stroke(); g.fillStyle = tone(col, lit); g.fill();
      const n = Math.round(hd / 7); for (let i = 1; i < n; i++) { const k = i / n; g.strokeStyle = tone(col, lit - 0.32); g.lineWidth = 1.5; g.beginPath(); g.moveTo(lerp(A.x, B.x, k), lerp(A.y, B.y, k)); g.lineTo(lerp(r0.x, r1.x, k), lerp(r0.y, r1.y, k)); g.stroke(); }
      for (const k of [0.25, 0.5, 0.75]) { g.strokeStyle = alpha('#1c0a20', 0.25); g.lineWidth = 1; g.beginPath(); g.moveTo(lerp(A.x, r0.x, k), lerp(A.y, r0.y, k)); g.lineTo(lerp(B.x, r1.x, k), lerp(B.y, r1.y, k)); g.stroke(); }
    }
    g.strokeStyle = tone(col, 0.5); g.lineWidth = 4; g.beginPath(); g.moveTo(r0.x, r0.y); g.lineTo(r1.x, r1.y); g.stroke();
  }
  const PILLARS = { n: h => Math.round(h / 17), cells: [[0, 1, 0, 1, '#3c2438'], [0.1, 0.62, 0, 0.92, '#cdbaa4'], [0.1, 0.3, 0, 0.92, '#f0e2cc'], [0, 1, 0.9, 1, '#e6d6be']] };
  const WINDOWS = { n: h => Math.round(h / 32), cells: [[0.32, 0.68, 0.3, 0.72, '#40243a'], [0.3, 0.7, 0.72, 0.78, '#f0d8b0'], [0, 1, 0, 0.1, '#7a4a3c']] };

  // ground pieces under the tall ones, and the long shadows of late afternoon
  const wide = { column: 13, ruin: 13, statue: 24, cypress: 20, pine: 46, brazier: 18, banner: 9, pots: 20 };
  function shade(g, p, at) {
    const h = height(p), k = 0.72, own = mine(p), box = own?.box ?? { temple: [118, 150], house: [74, 66] }[p.kind]; g.save(); g.fillStyle = '#24102e'; g.globalAlpha = 0.27;
    if (own?.flat) { g.restore(); return; }
    if (box) { const [hw, hd] = box, L = h * k; g.beginPath(); [[-hw, hd], [-hw + L, hd + L], [hw + L, hd + L], [hw + L, -hd + L], [hw, -hd], [hw, hd]].forEach(([u, v], i) => { const c = at(p.x + u, p.y + v); g[i ? 'lineTo' : 'moveTo'](c.x, c.y); }); g.fill(); }
    else if (own || wide[p.kind]) { const r = own?.w ?? wide[p.kind], tree = own?.tree || p.kind === 'pine', a = at(p.x, p.y), b = at(p.x + h * k, p.y + h * k), R = r * a.s; g.lineCap = 'round'; g.strokeStyle = '#24102e'; g.lineWidth = (tree ? 12 : r * 1.5) * a.s; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); if (tree || p.kind === 'statue') { g.beginPath(); g.arc(b.x, b.y, R, 0, TAU); g.fill(); } }
    g.restore();
  }
  function draw(g, p, at, prop, clock) {
    const own = mine(p); if (own) return own.draw(g, p, z => at(p.x, p.y, z), at, clock);
    const { x, y, kind } = p, c = (z = 0) => at(x, y, z), n = x * 7 % 3;
    if (kind === 'column' || kind === 'ruin') {
      const top = height(p); stamp(g, slabPic('base', 23, M, g => slab(g, ngon(0, 0, 19, 14), M, { d: 3 })), c());
      drum(g, at, x, y, 6, top, 14, 12.5, M);
      if (kind === 'ruin') { stamp(g, pic('stump', 16, g => { slab(g, 'M-13,-2 L-9,-11 L-1,-9 L6,-13 L13,-4 L9,2 L12,8 L3,13 L-4,9 L-11,11 Z', M, { d: 3 }); line(g, 'M-7,-5 L0,1 L6,-3 M0,1 L-2,8', '#6a4c58', 1.4); }), c(top)); stamp(g, pic('rubble', 30, g => { slab(g, 'M-24,-6 L-4,-16 L6,-4 L-14,8 Z', M, { d: 3 }); slab(g, ngon(14, 10, 9, 6, 0.3), M, { d: 3 }); slab(g, ngon(-10, 18, 6, 5), M, { d: 2 }); }), at(x + 34, y + 22)); }
      else stamp(g, slabPic('capital', 21, M, g => { slab(g, box(-15, -15, 30, 30), tone2(M, 0.05), { d: 3 }); for (const [u, v] of [[-17, -17], [17, -17], [17, 17], [-17, 17]]) slab(g, ngon(u, v, 5, 8), M, { d: 1.4 }); }), c(top));
    } else if (kind === 'statue') {
      stamp(g, slabPic('plinth', 30, '#cdb9a0'), c()); block(g, at, x, y, 23, 23, 8, 62, '#cdb9a0', { n: () => 1, cells: [[0.2, 0.8, 0.25, 0.75, '#a08a74']] }); stamp(g, slabPic('plinthtop', 26, M), c(62));
      stamp(g, pic('eagle', 62, g => { for (const k of [-1, 1]) { slab(g, `M${k * 5},-10 L${k * 22},-24 L${k * 54},-20 L${k * 50},-11 L${k * 45},-4 L${k * 38},3 L${k * 28},8 L${k * 8},14 Z`, GOLD, { metal: true, d: 4 }); for (const [a, b] of [[45, -4], [38, 3], [28, 8], [50, -11]]) line(g, `M${k * 14},${-6 + b * 0.3} L${k * a},${b}`, '#5a3a10', 1.6); } slab(g, 'M-8,8 L8,8 L13,34 L4,30 L0,37 L-4,30 L-13,34 Z', GOLD, { metal: true, d: 3 }); slab(g, 'M-10,-14 L10,-14 L11,8 L0,18 L-11,8 Z', GOLD, { metal: true, d: 4 }); slab(g, 'M-7,-28 L7,-28 L8,-14 L-8,-14 Z', '#dcae52', { d: 3 }); slab(g, 'M-3,-36 L3,-36 L4,-27 L-4,-27 Z', '#7a5418', { d: 1 }); }), c(86));
    } else if (kind === 'cypress') { for (let i = 0; i < 9; i++) { const k = i / 8; stamp(g, leaves('cy' + i, 29 * (1 - k * k * 0.86) * (i ? 1 : 0.8), ['#2c4a3a', '#335540', '#3c6245'][Math.min(2, i / 3 | 0)], 9 + i % 3), c(12 + k * 150)); } }
    else if (kind === 'pine') { drum(g, at, x, y, 0, 84, 9, 6, '#6e4632'); for (const [dx, dy, r, z, col] of [[0, 0, 50, 84, '#33563c'], [-26, 14, 32, 94, '#3e6644'], [27, 8, 33, 96, '#3e6644'], [4, -24, 32, 98, '#46704a'], [-8, 2, 36, 112, '#527e50'], [6, -6, 21, 122, '#669258']]) stamp(g, leaves(`pi${r}${col}`, r, col, 11), at(x + dx, y + dy, z), 1, n); }
    else if (kind === 'brazier') { stamp(g, pic('tripod', 28, g => { for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * TAU / 3 + 0.5); slab(g, box(-3, 0, 6, 25), '#3c3440', { metal: true }); g.restore(); } }), c()); stamp(g, pic('bowl', 28, g => { slab(g, ngon(0, 0, 24, 14), BRONZE, { metal: true, d: 5 }); slab(g, ngon(0, 0, 17, 12), '#2c1218', { d: 2 }); const R = seeded(2); for (let i = 0; i < 14; i++) { const a = R() * TAU, r = R() * 13; slab(g, ngon(Math.cos(a) * r, Math.sin(a) * r, 3.4, 5, a), R() < 0.6 ? '#ff8a2a' : '#4a2020', { d: 0.8, line: 1 }); } }), c(52)); view.flame(x, y, 52, clock); }
    else if (kind === 'banner') { const s = x < 300 ? 1 : -1, a = c(118), sway = Math.sin(clock / 500 + x) * 5; stamp(g, slabPic('foot', 9, M), c()); drum(g, at, x, y, 0, 122, 3.4, 3, WOOD); const e = at(x + s * 34, y, 118), f = at(x + s * 34 + sway, y + 30, 60), h = at(x + sway, y + 30, 60); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(e.x, e.y); g.lineTo(f.x, f.y); g.lineTo(lerp(f.x, h.x, 0.5), lerp(f.y, h.y, 0.5) - 9 * a.s); g.lineTo(h.x, h.y); g.closePath(); g.strokeStyle = '#2c0a16'; g.lineWidth = 2; g.stroke(); g.fillStyle = WORLDS[view.world].banner; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(30,8,30,.25)'; g.fillRect(lerp(a.x, e.x, 0.55), 0, Math.abs(e.x - a.x), 9999); g.restore(); line(g, `M${lerp(a.x, h.x, 0.5) + s * 7},${lerp(a.y, h.y, 0.5)} L${lerp(e.x, f.x, 0.5) - s * 7},${lerp(e.y, f.y, 0.5)}`, GOLD, 4 * a.s); line(g, `M${a.x - s * 5},${a.y} L${e.x + s * 5},${e.y}`, '#2c160c', 6 * a.s); line(g, `M${a.x - s * 5},${a.y} L${e.x + s * 5},${e.y}`, GOLD, 3.4 * a.s); stamp(g, pic('finial', 9, g => slab(g, ngon(0, 0, 6, 6), GOLD, { metal: true })), c(126)); }
    else if (kind === 'pots') for (const [dx, dy, r, col] of [[-20, 6, 15, '#a8603a'], [14, 12, 12, '#bd7a48'], [4, -14, 16, '#96503a']]) { stamp(g, pic('pot' + r, r + 6, g => { slab(g, ngon(0, 0, r, 14), col, { d: 5 }); line(g, ngon(0, 0, r * 0.74, 14), '#3a1a20', 1.6, 0.7); for (const k of [-1, 1]) slab(g, box(k * r * 0.62 - 3, -2.4, 6, 4.8), col, { d: 0.8 }); slab(g, ngon(0, 0, r * 0.44, 10), tone2(col, 0.1), { d: 1.6 }); spot(g, 0, 0, r * 0.27, r * 0.27, '#24101a'); }), at(x + dx, y + dy, 18)); }
    else if (kind === 'temple') { block(g, at, x, y, 134, 166, 0, 9, '#c4b29c', { n: () => 1, cells: [] }); quad(g, at, x, y, 134, 166, 9, '#d4c4ae'); quad(g, at, x, y, 124, 156, 14, '#e2d4be'); block(g, at, x, y, 108, 140, 14, 100, '#cdbaa4', PILLARS); quad(g, at, x, y, 122, 154, 104, '#e6d8c2'); roof(g, at, x, y, 116, 148, 106, 32, '#a4493a'); for (const v of [-148, 148]) stamp(g, pic('finial2', 14, g => slab(g, ngon(0, 0, 9, 8), GOLD, { metal: true })), at(x, y + v, 140)); }
    else if (kind === 'house') { block(g, at, x, y, 66, 58, 0, 74, '#cf9f74', WINDOWS); roof(g, at, x, y, 76, 66, 74, 24, '#a4493a'); const s = x < 300 ? 1 : -1; for (let i = 0; i < 6; i++) { const u = at(x + s * 66, y - 48 + i * 16, 44), v = at(x + s * 66, y - 32 + i * 16, 44), w = at(x + s * 100, y - 32 + i * 16, 30), z = at(x + s * 100, y - 48 + i * 16, 30); g.fillStyle = i % 2 ? '#eadcc4' : n ? '#2f6f8e' : '#a82a38'; g.strokeStyle = '#2c1020'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(u.x, u.y); g.lineTo(v.x, v.y); g.lineTo(w.x, w.y); g.lineTo(z.x, z.y); g.closePath(); g.fill(); g.stroke(); } }
  }
  function quad(g, at, x, y, hw, hd, z, col) { g.beginPath(); [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].forEach(([u, v], i) => { const c = at(x + u, y + v, z); g[i ? 'lineTo' : 'moveTo'](c.x, c.y); }); g.closePath(); g.strokeStyle = tone(col, -0.75); g.lineWidth = 2; g.stroke(); g.fillStyle = col; g.fill(); }
  return { draw, shade, height, pic, stamp, drum, leaves, slabPic, block, roof, quad };
})();
