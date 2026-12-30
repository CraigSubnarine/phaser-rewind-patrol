// The camera and everything drawn. The game thinks in a flat 600 x 900 road (x across, y towards us); this file tilts it
// away into the distance, scales things by how far they are, and stands every picture up on its feet with a shadow.
const view = (() => {
  const cv = document.getElementById('game'), g = cv.getContext('2d', { alpha: false });
  let vw, vh, dpr, U, hor, bot, cx, q, cam = 0, roll = 0, shake = 0, flash = 0, rowP = [], quality = 0, ROW = 1, art = {}, roadTex;
  const ROAD_W = 2800, ROAD_H = 900, ROAD_Q = 1.2;
  const P0 = -4, P1 = 1.6, STEP = 0.005, table = [];
  const S = p => (p >= 0 ? 0.64 + 0.36 * p : 0.64 * Math.exp(0.5625 * p - 0.45 * p * p)); // how big things look at depth p (0: far edge of play, 1: nearest)
  { let sum = 0; for (let p = P0; p <= P1; p += STEP) { table.push(sum); sum += S(p) ** 1.5 * STEP; } const one = table[Math.round((1 - P0) / STEP)]; for (let i = 0; i < table.length; i++) table[i] /= one; }
  const F = p => { const i = clamp((p - P0) / STEP, 0, table.length - 1.001), k = i | 0; return lerp(table[k], table[k + 1], i - k); };

  function resize() {
    vw = innerWidth; vh = innerHeight; dpr = Math.min(devicePixelRatio || 1, quality ? 1.25 : 2); ROW = quality ? 2 : 1;
    cv.width = vw * dpr; cv.height = vh * dpr;
    U = Math.min(vw / 610, vh / 760); hor = vh * 0.235; bot = vh * (vh > vw ? 0.93 : 0.95); cx = vw / 2;
    q = clamp(U * dpr * 1.1, 1, 2.2); // picture pixels per unit
    rowP = []; let p = P0;
    for (let y = Math.floor(hor); y < vh + 40; y += ROW) { const f = (y - hor) / (bot - hor); while (p < P1 && F(p) < f) p += STEP / 2; rowP.push(p); }
    const layer = (w, h, fn) => { const c = canvas(w * dpr, h * dpr), k = c.getContext('2d'); k.scale(dpr, dpr); fn(k, w, h); return c; };
    const s = Math.min(hor / 205, vw / 470), W2 = vw * 1.12;
    art = { sky: layer(vw, hor + 30, (k, w, h) => ROME.sky(k, w, h)), far: layer(W2, hor, (k, w, h) => ROME.farCity(k, w, h, s)), near: layer(W2, hor + 4, (k, w, h) => ROME.nearCity(k, w, h, s)),
      clouds: [1, 5, 9, 14].map((n, i) => { const w = (190 + i * 34) * s, h = 78 * s; return { x: i / 4 * vw * 1.4, y: hor * (0.1 + [0.16, 0.02, 0.24, 0.08][i]), w, h, v: 3 + i, img: layer(w, h, (k, a, b) => ROME.cloud(k, a, b, n)) }; }) };
    const hz = g.createLinearGradient(0, hor, 0, hor + (bot - hor) * 0.34); hz.addColorStop(0, alpha('#ffd2a0', 0.95)); hz.addColorStop(0.3, alpha('#f8b488', 0.4)); hz.addColorStop(1, alpha('#f0a080', 0)); art.haze = hz;
    const vg = g.createRadialGradient(cx, vh * 0.52, Math.min(vw, vh) * 0.5, cx, vh * 0.52, Math.hypot(vw, vh) * 0.62); vg.addColorStop(0, 'rgba(40,10,40,0)'); vg.addColorStop(1, 'rgba(40,10,40,.5)'); art.vig = vg;
    sprites.clear();
  }

  // Pictures are drawn once and kept: { img, w, h, ox, oy } in units, feet at (ox, oy).
  const sprites = new Map();
  function sprite(key, hw, top, fn, below = 14) {
    let s = sprites.get(key);
    if (!s) {
      const c = canvas(hw * 2 * q, (top + below) * q), k = c.getContext('2d'); k.scale(q, q); k.translate(hw, top); fn(k);
      s = { img: c, hw, top, h: top + below }; sprites.set(key, s);
    }
    return s;
  }
  function silhouette(s, color) {
    const id = 'sil' + color; if (s[id]) return s[id];
    const c = canvas(s.img.width, s.img.height), k = c.getContext('2d'); k.drawImage(s.img, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = color; k.fillRect(0, 0, c.width, c.height); return (s[id] = c);
  }

  const at = (x, y, z = 0) => { const p = y / 900, s = S(p) * U; return { x: cx + (x - 300 - cam) * s, y: hor + (bot - hor) * F(p) - z * s, s }; };
  function toGame(sx, sy) { const f = (sy - hor) / (bot - hor), i = clamp(Math.round((sy - Math.floor(hor)) / ROW), 0, rowP.length - 1), p = f <= 0 ? 0 : rowP[i]; return { x: (sx - cx) / (S(p) * U) + 300 + cam, y: p * 900 }; }

  // o: size, a (alpha), rot, sx (squash sideways, for spinning), tint
  function put(s, x, y, z = 0, o = {}) {
    const c = at(x, y, z), k = c.s * (o.size ?? 1);
    if (o.a === 0) return;
    g.save(); g.translate(c.x, c.y); if (o.rot) { g.translate(0, -(o.pivot ?? 0) * k); g.rotate(o.rot); g.translate(0, (o.pivot ?? 0) * k); } g.scale(k * (o.sx ?? 1), k * (o.sy ?? 1)); if (o.a !== undefined) g.globalAlpha = o.a;
    g.drawImage(s.img, -s.hw, -s.top, s.hw * 2, s.h);
    if (o.tint) { g.globalAlpha = (o.a ?? 1) * (o.tintA ?? 1); g.drawImage(silhouette(s, o.tint), -s.hw, -s.top, s.hw * 2, s.h); }
    g.restore();
  }
  // The sun is ahead of us, low, so shadows fall towards the camera.
  function shadow(s, x, y, z = 0, o = {}) {
    const c = at(x, y), k = c.s * (o.size ?? 1), lean = (x - 300) * 0.0011;
    g.save(); g.translate(c.x, c.y); g.globalAlpha = 0.3 * (o.a ?? 1) / (1 + z / 90); g.fillStyle = '#2a1030'; if (s.hw < 125) { g.beginPath(); g.ellipse(0, 0, s.hw * 0.52 * k, s.hw * 0.17 * k, 0, 0, TAU); g.fill(); }
    g.globalAlpha *= 0.8; g.transform(k, 0, -lean * k, -0.42 * k, 0, z * 0.3 * k); g.drawImage(silhouette(s, '#2a1030'), -s.hw, -s.top, s.hw * 2, s.h); g.restore();
  }
  const disc = (x, y, r, col, a, ring) => { const c = at(x, y); g.save(); g.globalAlpha = a; g.beginPath(); g.ellipse(c.x, c.y, r * c.s, r * c.s * 0.52, 0, 0, TAU); if (ring) { g.strokeStyle = col; g.lineWidth = ring * c.s; g.stroke(); } else { g.fillStyle = col; g.fill(); } g.restore(); };
  function halo(x, y, r, col, a) { // x, y on screen: a soft light, from one kept picture per colour
    const key = 'halo' + col; let s = sprites.get(key); if (!s) { const c = canvas(64, 64); glow(c.getContext('2d'), 32, 32, 32, col, 1); s = { img: c }; sprites.set(key, s); }
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = clamp(a, 0, 1); g.drawImage(s.img, x - r, y - r, r * 2, r * 2); g.restore();
  }

  // ---- the pictures ----
  const STEPS = 8, step = p => ((Math.round(p * STEPS) % STEPS) + STEPS) % STEPS;
  const soldier = (role, p, act = 0) => sprite(`${role}${act}${step(p)}`, role === 'H' ? 62 : 52, role === 'H' ? 158 : 146, k => SOLDIERS[role](k, step(p) / STEPS, act));
  const PARTNER = { suit: '#8a3a9a', dark: '#4c2468', trim: '#ffd23b', hair: '#c8702c', skin: '#e0a878' };
  function hero(o, look) { const l = Math.round(o.lean * 3) / 3, k = o.kick > 0.4 ? 1 : 0, f = step(o.p); return sprite(`v${look ? 'p' : gearKey}${f},${l},${k}`, 52, 158, c => vega(c, { p: f / STEPS, lean: l, kick: k, gear: look ? {} : o.gear, look, t: f * 0.3 })); }
  let gearKey = '';
  function setGear(owned) { gearKey = ['pilum', 'aquila', 'scutum', 'vest'].map(k => owned[k] || 0).join(''); for (const k of sprites.keys()) if (k.startsWith('v0') || /^v[1-3]/.test(k)) sprites.delete(k); }
  const bossPic = b => { const f = Math.floor(b.age / 110) % 24, w = Math.round(b.wind * 3) / 3, h = b.hurtT > 0 ? 1 : 0, p = b.run ? step(b.run) / STEPS : 0; return sprite(`${b.cfg.key}${b.run ? 'r' + p : f},${w},${h}`, 118, 272, k => BOSS_ART[b.cfg.key](k, { t: f * 0.109, wind: w, hurt: h, p })); };
  const THINGS = {
    pilum: k => { line(k, 'M0,30 L0,-14', INK, 6); line(k, 'M0,30 L0,-14', '#b06a38', 3.6); part(k, 'M0,-34 L6,-14 L0,-8 L-6,-14 Z', '#ffe0f0', { metal: true, line: 2 }); line(k, 'M-3,24 L3,24 M-3,19 L3,19', '#ff4fd8', 2.4); },
    arrow: k => { line(k, 'M0,24 L0,-16', INK, 4.4); line(k, 'M0,24 L0,-16', '#f0dcb0', 2.4); part(k, 'M0,-30 L5,-15 L-5,-15 Z', '#ff7a9a', { line: 1.8 }); part(k, 'M0,14 L6,24 L0,20 L-6,24 Z', '#fff', { line: 1.4 }); },
    orb: k => { glow(k, 0, 0, 24, '#ff4fd8', 1); part(k, oval(0, 0, 10, 10), '#ff6ae0', { line: 2 }); spot(k, -2, -3, 4, 3.4, '#fff', 0.9); },
    coin: k => { part(k, oval(0, -13, 13, 13), '#f0b030', { metal: true }); line(k, oval(0, -13, 9, 9), '#8a5410', 1.8); part(k, 'M0,-21 L3,-15 L-3,-15 Z M0,-5 L3,-11 L-3,-11 Z', '#fff0a8', { line: 0 }); line(k, 'M-4,-13 L4,-13', '#8a5410', 2.4); },
    donut: k => { part(k, oval(0, -14, 17, 14), '#d89a54'); part(k, 'M-16,-16 Q-14,-30 0,-29 Q14,-30 16,-16 Q12,-9 8,-14 Q4,-7 0,-13 Q-5,-7 -8,-13 Q-13,-8 -16,-16 Z', '#ff7ac8'); part(k, oval(0, -17, 5, 3.6), '#5a3020', { line: 1.6 }); for (const [x, y, c] of [[-9, -22, '#4ff0ff'], [-3, -25, '#ffd23b'], [6, -25, '#fff'], [10, -19, '#4ff0ff'], [-11, -16, '#ffd23b']]) line(k, `M${x},${y} l3,1.6`, c, 2.2); },
    coffee: k => { part(k, 'M15,-30 Q32,-32 28,-16 Q25,-6 13,-8 L13,-13 Q22,-12 22,-20 Q22,-25 15,-24 Z', '#f4eee4'); part(k, 'M-17,-38 L17,-38 L14,-2 Q0,3 -14,-2 Z', '#f4eee4'); part(k, 'M-16.6,-26 L16.6,-26 L15.4,-13 L-15.4,-13 Z', '#2f56b8', { line: 1.4 }); part(k, oval(0, -38, 17, 5), '#5a2f1c', { line: 2 }); line(k, 'M-6,-46 q-4,-6 0,-11 q4,-5 0,-11 M6,-46 q-4,-6 0,-11 q4,-5 0,-11', '#fff', 2.4, 0.8); },
    core: k => { glow(k, 0, -30, 46, '#ff4fd8', 1); part(k, 'M0,-60 L17,-40 L11,-6 L-11,-6 L-17,-40 Z', '#ff8ae8', { ink: '#8a1470' }); line(k, 'M0,-59 L0,-7 M-16,-40 L0,-31 L16,-40', '#fff', 2, 0.9); },
    ring: k => { k.strokeStyle = '#4ff0ff'; },
  };
  const thing = kind => sprite(kind, { coin: 16, donut: 22, coffee: 34, core: 50, orb: 26 }[kind] ?? 12, { coin: 30, donut: 36, coffee: 74, core: 80, orb: 26 }[kind] ?? 40, THINGS[kind], { orb: 26, pilum: 36, arrow: 30, core: 18 }[kind] ?? 6);
  const prop = kind => { const [hw, h] = PROP_BOX[kind]; return sprite('prop' + kind, hw, h, k => (kind === 'ruin' ? ROME.column(k, true) : ROME[kind](k))); };

  // Draws every picture play needs ahead of time, a few at a time, so nothing hitches later.
  async function warm(tick) {
    if (!roadTex) { roadTex = canvas(ROAD_W * ROAD_Q, ROAD_H * ROAD_Q); const k = roadTex.getContext('2d'); k.scale(ROAD_Q, ROAD_Q); ROME.road(k, ROAD_W, ROAD_H); }
    const jobs = [...Object.keys(PROP_BOX).map(k => () => prop(k)), ...['pilum', 'arrow', 'orb', 'coin', 'donut', 'coffee', 'core'].map(k => () => thing(k))];
    for (let i = 0; i < STEPS; i++) { for (const r of 'GSHC') jobs.push(() => silhouette(soldier(r, i / STEPS), '#2a1030')); jobs.push(() => soldier('C', i / STEPS, 1), () => soldier('S', i / STEPS, 1)); for (const lean of [-1, -0.67, -0.33, 0, 0.33, 0.67, 1]) jobs.push(() => hero({ p: i / STEPS, lean, kick: 0, gear: {} })); }
    let t = performance.now();
    for (let i = 0; i < jobs.length; i++) { jobs[i](); if (performance.now() - t > 24) { tick(i / jobs.length); await new Promise(r => setTimeout(r)); t = performance.now(); } }
    tick(1);
  }

  function backdrop(time) {
    const par = -cam * U;
    g.drawImage(art.sky, 0, 0, vw, hor + 30);
    for (const c of art.clouds) { const span = vw * 1.4 + c.w, x = ((c.x + time * c.v / 1000) % span) - c.w + par * 0.02; g.drawImage(c.img, x, c.y, c.w, c.h); }
    const w = vw * 1.12, x = -(w - vw) / 2;
    g.drawImage(art.far, x + par * 0.06, 0, w, hor);
    g.drawImage(art.near, x + par * 0.12, 0, w, hor + 4);
  }
  function road(scroll) {
    g.fillStyle = '#b89a5c'; g.fillRect(-20, hor, vw + 40, vh - hor + 40);
    const y0 = Math.floor(hor), h = ROAD_H * ROAD_Q;
    for (let i = 0; i < rowP.length - 1; i++) {
      const p = rowP[i], s = S(p) * U; if (s < 0.004) continue;
      let ty = ((p * 900 - scroll) % ROAD_H + ROAD_H) % ROAD_H * ROAD_Q; const th = clamp((rowP[i + 1] - p) * 900 * ROAD_Q, 0.5, 8); if (ty + th > h) ty = h - th;
      const w = ROAD_W * s; g.drawImage(roadTex, 0, ty, ROAD_W * ROAD_Q, th, cx - w / 2 - cam * s, y0 + i * ROW, w, ROW + 0.5);
    }
    g.fillStyle = art.haze; g.fillRect(-20, hor - 1, vw + 40, (bot - hor) * 0.36);
  }

  function draw(G, dt) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const me = G.me;
    cam += ((me ? (me.x - 300) * 0.2 : Math.sin(G.clock / 5200) * 26) - cam) * Math.min(1, dt * 3.5);
    roll += ((me ? me.lean * 0.013 : 0) - roll) * Math.min(1, dt * 5);
    shake = Math.max(0, shake - dt * 2.4); flash = Math.max(0, flash - dt * 2.2);
    g.save(); g.translate(cx + (Math.random() - 0.5) * shake * 16, vh * 0.6 + (Math.random() - 0.5) * shake * 16); g.rotate(-roll); g.scale(1.022, 1.022); g.translate(-cx, -vh * 0.6);
    g.imageSmoothingQuality = 'medium';
    backdrop(G.clock); road(G.scroll);

    // on the ground: marks, danger lanes, shadows
    for (const m of G.marks) { const k = clamp((G.t - m.born) / m.life, 0, 1); disc(m.x, m.y, m.r, '#ff2f5a', 0.18 + 0.22 * k); disc(m.x, m.y, m.r, '#ff5a7a', 0.9, 3); disc(m.x, m.y, m.r * (1 - k), '#fff', 0.8, 2); }
    const list = [];
    for (const p of G.props) list.push({ y: p.y, sh: prop(p.kind), x: p.x, p });
    for (const e of G.foes) { const run = e.dive || e.windup; list.push({ y: e.y, x: e.x, sh: soldier(e.role, e.step, e.role === 'C' && run || e.role === 'S' && e.snipeAt ? 1 : 0), e }); }
    if (G.boss) list.push({ y: G.boss.y, x: G.boss.x, sh: bossPic(G.boss), b: G.boss });
    for (const c of G.picks) list.push({ y: c.y, x: c.x, sh: thing(c.kind), c });
    if (me && !me.gone) { list.push({ y: me.y, x: me.x, sh: hero(me), me }); for (const w of G.partners) list.push({ y: w.y, x: w.x, sh: hero({ ...w, gear: {} }, PARTNER), w }); }
    for (const f of G.fallen) list.push({ y: f.y, x: f.x, sh: f.sh, f });
    list.sort((a, b) => a.y - b.y);
    for (const o of list) if (o.y > -2000) { const z = o.e?.z ?? o.c?.z ?? o.f?.z ?? o.b?.z ?? 0; shadow(o.sh, o.x, o.y, z, { size: o.b ? 1.4 : 1, a: o.f ? o.f.a : o.p ? 0.8 * fade(o.p) : 1 }); }
    for (const s of G.shots) { disc(s.x, s.y, 13, '#2a0a30', 0.4); disc(s.x, s.y, 15, '#ff4fd8', 0.55, 2); }
    if (me && !me.gone) { disc(me.x, me.y, 17, '#4ff0ff', 0.5, 2); if (me.shield > 0) disc(me.x, me.y, 40, '#4ff0ff', 0.25); }

    // everything standing, far to near
    for (const o of list) {
      if (o.p) { put(o.sh, o.x, o.y, 0, { a: fade(o.p) }); if (o.p.kind === 'brazier') fire(o.p); continue; }
      if (o.e) { const e = o.e, bob = e.windup ? (Math.random() - 0.5) * 5 : 0; put(o.sh, o.x + bob, o.y, e.z, { rot: clamp((e.vx || 0) * 0.0006, -0.16, 0.16), tint: e.hitT > 0 ? '#ffffff' : G.frozen ? '#8fd0ff' : e.windup || e.snipeAt ? '#ff3a4a' : null, tintA: e.hitT > 0 ? 0.85 : G.frozen ? 0.5 : 0.35 });
        if (e.hp < e.maxHp && e.maxHp > G.P.dmg) { const c = at(o.x, o.y, (e.role === 'H' ? 152 : 134) + e.z), w = 36 * c.s, k = Math.max(0, e.hp / e.maxHp); g.fillStyle = 'rgba(20,8,28,.8)'; g.fillRect(c.x - w / 2 - 1, c.y - 1, w + 2, 5); g.fillStyle = k > 0.5 ? '#7ee05a' : '#ff5a4a'; g.fillRect(c.x - w / 2, c.y, w * k, 3); } }
      else if (o.b) put(o.sh, o.x, o.y, o.b.z || 0, { size: 1.4, rot: o.b.tilt || 0, tint: o.b.flashT > 0 ? '#ffffff' : G.frozen ? '#8fd0ff' : null, tintA: 0.45, a: o.b.a });
      else if (o.c) { const spin = o.c.kind === 'coin' ? Math.cos(o.c.age * 0.007) : 1; put(o.sh, o.x, o.y, o.c.z + (o.c.kind === 'coin' ? 4 : 8 + Math.sin(o.c.age * 0.005) * 5), { sx: Math.sign(spin || 1) * Math.max(0.16, Math.abs(spin)), size: 1.2 }); }
      else if (o.f) put(o.sh, o.x, o.y, o.f.z, { rot: o.f.rot, pivot: 55, a: o.f.a, tint: '#4ff0ff', tintA: 1 - o.f.a });
      else { const m = o.me ?? o.w, blink = o.me && G.t < G.invulnUntil && !G.guard && Math.floor(G.t / 90) % 2; put(o.sh, o.x, o.y, 0, { a: blink ? 0.45 : 1 }); if (m.kick > 0.3) { const c = at(m.x + 27 + m.lean * 14, m.y, 116); halo(c.x, c.y, 30 * c.s * m.kick, '#4ff0ff', 1); halo(c.x, c.y, 13 * c.s, '#ffffff', 1); }
        if (o.me) { if (G.shield > 0) bubble(m, '#4ff0ff', 0.3 + 0.12 * G.shield); if (G.guard) bubble(m, '#ffd23b', 0.75); } }
    }

    // shots fly at chest height; their spots on the road show where they really are
    for (const s of G.shots) { const a = at(s.x, s.y, s.z), b = at(s.x + s.vx * 0.03, s.y + s.vy * 0.03, s.z + (s.vz || 0) * 0.03), r = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2, t = thing(s.kind), k = a.s * 1.25; halo(a.x, a.y, 34 * a.s, '#ff4fd8', 0.75); g.save(); g.translate(a.x, a.y); g.rotate(r); g.scale(k, k); g.drawImage(t.img, -t.hw, -t.top, t.hw * 2, t.h); g.restore(); }
    g.save(); g.lineCap = 'round';
    for (const b of G.bolts) { const a = at(b.x, b.y, 62), c = at(b.x - b.vx * 0.045, b.y - b.vy * 0.045, 62), col = b.crit ? '#ffd23b' : b.arrow ? '#c8ff8a' : '#4ff0ff'; g.globalCompositeOperation = 'lighter'; g.strokeStyle = alpha(col, 0.35); g.lineWidth = 13 * a.s; g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(a.x, a.y); g.stroke(); g.strokeStyle = col; g.lineWidth = 6 * a.s; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2.6 * a.s; g.beginPath(); g.moveTo(lerp(c.x, a.x, 0.4), lerp(c.y, a.y, 0.4)); g.lineTo(a.x, a.y); g.stroke(); }
    g.restore();
    for (const f of G.fx) { const k = 1 - f.age / f.life, c = at(f.x, f.y, f.z); if (f.kind === 'ring') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = k; g.strokeStyle = f.col; g.lineWidth = 9 * k * c.s; g.beginPath(); g.ellipse(c.x, c.y, f.r * (1.2 - k) * c.s, f.r * (1.2 - k) * 0.6 * c.s, 0, 0, TAU); g.stroke(); g.restore(); } else if (f.kind === 'puff') { g.globalAlpha = k * 0.42; g.fillStyle = f.col; g.beginPath(); g.arc(c.x, c.y, f.r * (1.7 - k) * c.s, 0, TAU); g.fill(); g.globalAlpha = 1; } else halo(c.x, c.y, f.r * (0.4 + k) * c.s, f.col, k * 1.2); }
    for (const m of G.motes) { const y = m.y * vh, x = ((m.x * vw - cam * U * m.z * 1.6) % (vw + 40) + vw + 40) % (vw + 40) - 20; halo(x, y, 3 + m.z * 6, '#ffc070', 0.25 + 0.4 * m.z * (0.6 + 0.4 * Math.sin(G.clock / 400 + m.k))); }
    if (G.streak > 0) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 70; i++) { const a = i * 2.399, d = ((G.clock * 0.0011 + i * 0.137) % 1), r0 = d * d * Math.hypot(vw, vh) * 0.7, r1 = r0 * 1.35 + 8; g.strokeStyle = alpha(['#4ff0ff', '#ff4fd8', '#ffd23b'][i % 3], G.streak * d); g.lineWidth = 1 + d * 5; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, hor + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, hor + Math.sin(a) * r1); g.stroke(); } g.restore(); }
    g.restore();
    g.fillStyle = art.vig; g.fillRect(0, 0, vw, vh);
    if (flash) { const f = g.createRadialGradient(cx, vh / 2, vh * 0.2, cx, vh / 2, vh * 0.75); f.addColorStop(0, 'rgba(255,30,70,0)'); f.addColorStop(1, `rgba(255,30,70,${flash * 0.75})`); g.fillStyle = f; g.fillRect(0, 0, vw, vh); }
    words(G);
  }
  const fade = p => (p.kind === 'arch' ? clamp((880 - p.y) / 260, 0, 1) : clamp((1180 - p.y) / 160, 0, 1)) * clamp((p.y + 2300) / 500, 0, 1);
  function fire(p) { const c = at(p.x, p.y, 92), t = performance.now() / 90 + p.x; for (let i = 0; i < 6; i++) { const k = (t * 0.13 + i / 6) % 1; halo(c.x + Math.sin(t * 0.4 + i * 2) * 6 * c.s * k, c.y - k * 44 * c.s, (22 - k * 14) * c.s, k < 0.35 ? '#ffe08a' : '#ff7a2a', 1 - k * 0.8); } halo(c.x, c.y, 90 * c.s, '#ff9a3a', 0.4); }
  function bubble(m, col, a) { const c = at(m.x, m.y, 62), r = 74 * c.s; g.save(); const f = g.createRadialGradient(c.x - r * 0.3, c.y - r * 0.4, r * 0.1, c.x, c.y, r); f.addColorStop(0, alpha('#ffffff', a * 0.35)); f.addColorStop(0.7, alpha(col, a * 0.18)); f.addColorStop(1, alpha(col, a)); g.fillStyle = f; g.strokeStyle = alpha(col, a); g.lineWidth = 2; g.beginPath(); g.ellipse(c.x, c.y, r * 0.8, r, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); }

  function text(s, x, y, size, col, a = 1) { g.save(); g.globalAlpha = a; g.font = `${size}px Bungee, sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = size * 0.28; g.strokeStyle = '#1c1024'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.restore(); }
  function words(G) {
    for (const f of G.floats) { const c = at(f.x, f.y, 130 + f.age * 0.05); text(f.s, clamp(c.x, 50, vw - 50), c.y, Math.max(12, 19 * c.s), f.col, clamp(2 - f.age / 400, 0, 1)); }
    if (G.banner) { const b = G.banner, k = clamp((G.clock - b.born) / 220, 0, 1), out = clamp((b.born + b.ms - G.clock) / 250, 0, 1), size = Math.min(vw / 11, 50); b.lines.forEach((s, i) => text(s, cx + (1 - k) * (i % 2 ? 90 : -90), vh * 0.4 + i * size * 1.12, i ? size * 0.62 : size, i ? '#fff' : b.col, Math.min(k, out))); }
    if (G.say) { const b = G.say, size = Math.min(17, vw / 24), a = clamp((b.until - G.clock) / 300, 0, 1); g.save(); g.globalAlpha = a; g.font = `600 ${size}px "Barlow Semi Condensed", sans-serif`; const L = []; let l = ''; for (const w of b.text.split(' ')) { if (g.measureText(l + w).width > vw * 0.72) { L.push(l); l = ''; } l += w + ' '; } L.push(l); const w = Math.max(...L.map(s => g.measureText(s).width)) + 30, h = L.length * size * 1.25 + 18, y = vh * 0.6; g.fillStyle = '#fff8ea'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(cx - w / 2, y, w, h, 12); g.stroke(); g.fill(); g.fillStyle = '#2a1420'; g.textAlign = 'center'; L.forEach((s, i) => g.fillText(s.trim(), cx, y + 10 + size * (0.85 + i * 1.25))); g.restore(); }
  }
  return { resize, draw, warm, toGame, at, soldier, hero, bossPic, setGear, prop, shake: k => { shake = Math.min(1.4, shake + k); }, hurt: () => { flash = 1; }, lighten() { quality = 1; resize(); }, get quality() { return quality; }, get size() { return { vw, vh, U, hor }; } };
})();
