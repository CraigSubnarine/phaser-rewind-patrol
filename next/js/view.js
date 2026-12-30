// Everything drawn. Play is seen from straight above: flat, one scale, so what you see is exactly what can be hit; only
// tall scenery (top.js) leans outwards, as it would under a camera. The title screen looks down the road to the horizon.
const view = (() => {
  const cv = document.getElementById('game'), g = cv.getContext('2d', { alpha: false });
  let vw, vh, dpr, U, hor, bot, cx, q, cam = 0, shake = 0, flash = 0, rowP = [], quality = 0, ROW = 1, art = {}, roadTex, wideTex, half = 300, world = 'rome';
  const ROAD_W = 2800, ROAD_H = 900, ROAD_Q = 1.2;
  const P0 = -4, P1 = 1.6, STEP = 0.005, table = [];
  const S = p => (p >= 0 ? 0.64 + 0.36 * p : 0.64 * Math.exp(0.5625 * p - 0.45 * p * p)); // how big things look at depth p (0: far edge of play, 1: nearest)
  { let sum = 0; for (let p = P0; p <= P1; p += STEP) { table.push(sum); sum += S(p) ** 1.5 * STEP; } const one = table[Math.round((1 - P0) / STEP)]; for (let i = 0; i < table.length; i++) table[i] /= one; }
  const F = p => { const i = clamp((p - P0) / STEP, 0, table.length - 1.001), k = i | 0; return lerp(table[k], table[k + 1], i - k); };

  function resize() {
    vw = innerWidth; vh = innerHeight; dpr = Math.min(devicePixelRatio || 1, quality ? 1.25 : 2); ROW = quality ? 2 : 1;
    cv.width = vw * dpr; cv.height = vh * dpr;
    U = Math.min(vw / 610, vh / 760); FU = Math.min(vw / 680, vh / 900); half = clamp(Math.round((vw / FU / 2 - 110) / 20) * 20, 300, 560); // on a wide screen the road takes most of it
     oy = vh - Math.min(vh * 0.035, 30); hor = vh * 0.235; bot = vh * (vh > vw ? 0.93 : 0.95); cx = vw / 2;
    q = clamp(Math.max(U, FU) * dpr * 1.25, 1, 2.4); // picture pixels per unit
    rowP = []; let p = P0;
    for (let y = Math.floor(hor); y < vh + 40; y += ROW) { const f = (y - hor) / (bot - hor); while (p < P1 && F(p) < f) p += STEP / 2; rowP.push(p); }
    const layer = (w, h, fn) => { const c = canvas(w * dpr, h * dpr), k = c.getContext('2d'); k.scale(dpr, dpr); fn(k, w, h); return c; };
    const s = Math.min(hor / 205, vw / 470), W2 = vw * 1.12;
    art = { sky: layer(vw, hor + 30, (k, w, h) => ROME.sky(k, w, h)), far: layer(W2, hor, (k, w, h) => ROME.farCity(k, w, h, s)), near: layer(W2, hor + 4, (k, w, h) => ROME.nearCity(k, w, h, s)),
      clouds: [1, 5, 9, 14].map((n, i) => { const w = (190 + i * 34) * s, h = 78 * s; return { x: i / 4 * vw * 1.4, y: hor * (0.1 + [0.16, 0.02, 0.24, 0.08][i]), w, h, v: 3 + i, img: layer(w, h, (k, a, b) => ROME.cloud(k, a, b, n)) }; }) };
    const hz = g.createLinearGradient(0, hor, 0, hor + (bot - hor) * 0.34); hz.addColorStop(0, alpha('#ffd2a0', 0.95)); hz.addColorStop(0.3, alpha('#f8b488', 0.4)); hz.addColorStop(1, alpha('#f0a080', 0)); art.haze = hz;
    const vg = g.createRadialGradient(cx, vh * 0.52, Math.min(vw, vh) * 0.5, cx, vh * 0.52, Math.hypot(vw, vh) * 0.62); vg.addColorStop(0, 'rgba(40,10,40,0)'); vg.addColorStop(1, 'rgba(40,10,40,.5)'); art.vig = vg; light();
    sprites.clear();
  }

  const paveRoad = (h, w = 'rome') => { const c = canvas(ROAD_W * ROAD_Q, ROAD_H * ROAD_Q), k = c.getContext('2d'); k.scale(ROAD_Q, ROAD_Q); WORLDS[w].road(k, ROAD_W, ROAD_H, h); c.half = h; c.world = w; return c; };
  const playRoad = () => (half === 300 && world === 'rome' ? roadTex : wideTex?.half === half && wideTex.world === world ? wideTex : (wideTex = paveRoad(half, world)));

  function light() { const f = g.createLinearGradient(0, 0, vw * 0.7, vh); WORLDS[world].light.forEach((c, i) => f.addColorStop(i / 2, c)); art.warm = f; }
  // Moving to another timeline: its road at once, then its people a few at a time so nothing hitches.
  async function enter(id) {
    if (id === world) return; for (const k of [...sprites.keys()]) if (k.startsWith(world + ':')) sprites.delete(k);
    world = id; light(); playRoad(); let t = performance.now();
    for (let i = 0; i < STEPS; i++) for (const [r, act] of [['G', 0], ['S', 0], ['H', 0], ['C', 0], ['C', 1], ['S', 1]]) { if (world !== id) return; silhouette(soldier(r, i / STEPS, act), '#24102e'); if (performance.now() - t > 8) { await new Promise(r => setTimeout(r, 12)); t = performance.now(); } }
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

  let flat = false, FU = 1, oy = 0; // flat: the view from above. FU: pixels per unit, oy: where y = 900 lands
  const CAM_H = 1500, up = z => CAM_H / (CAM_H - z); // how much nearer the camera makes something `z` units up
  function at(x, y, z = 0) {
    if (flat) { const k = up(Math.min(z, 1200)), my = vh * 0.6; return { x: cx + (x - 300 - cam) * FU * k, y: my + (oy - (900 - y) * FU - my) * k, s: FU * k }; }
    const p = y / 900, s = S(p) * U; return { x: cx + (x - 300 - cam) * s, y: hor + (bot - hor) * F(p) - z * s, s };
  }
  const toGame = (sx, sy) => ({ x: (sx - cx) / FU + 300 + cam, y: 900 - (oy - sy) / FU });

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
  const soldier = (role, p, act = 0) => sprite(`${world}:${role}${act}${step(p)}`, role === 'H' ? 56 : 48, role === 'H' ? 64 : 60, k => WORLDS[world].army[role](k, step(p) / STEPS, act), role === 'H' ? 84 : 96);
  function hero(o, look) { const k = o.kick > 0.4 ? 1 : 0, f = step(o.p); return sprite(`v${look ? 'p' : gearKey}${f},${k}`, 46, 62, c => vega(c, { p: f / STEPS, kick: k, gear: look ? {} : o.gear, look, t: f * 0.3 }), 50); }
  let gearKey = '';
  function setGear(owned) { gearKey = ['pilum', 'aquila', 'scutum', 'vest', 'longbow', 'cannon', 'dynamite'].map(k => owned[k] || 0).join(''); for (const k of sprites.keys()) if (/^v[0-3]/.test(k)) sprites.delete(k); }
  const bossPic = b => { const f = Math.floor(b.age / 110) % 24, w = Math.round(b.wind * 3) / 3, h = b.hurtT > 0 ? 1 : 0, p = b.run ? step(b.run) / STEPS : 0; return sprite(`${world}:${b.cfg.key}${b.run ? 'r' + p : f},${w},${h}`, 128, 128, k => WORLDS[world].bosses[b.cfg.key](k, { t: f * 0.109, wind: w, hurt: h, p }), 175); };
  const SHOTS = Object.assign({}, ...Object.values(WORLDS).map(w => w.shots));
  const THINGS = {
    pilum: k => { k.translate(0, 20); line(k, 'M0,30 L0,-14', INK, 6); line(k, 'M0,30 L0,-14', '#b06a38', 3.6); part(k, 'M0,-34 L6,-14 L0,-8 L-6,-14 Z', '#ffe0f0', { metal: true, line: 2 }); line(k, 'M-3,24 L3,24 M-3,19 L3,19', '#ff4fd8', 2.4); },
    arrow: k => { k.translate(0, 19); line(k, 'M0,24 L0,-16', INK, 4.4); line(k, 'M0,24 L0,-16', '#f0dcb0', 2.4); part(k, 'M0,-30 L5,-15 L-5,-15 Z', '#ff7a9a', { line: 1.8 }); part(k, 'M0,14 L6,24 L0,20 L-6,24 Z', '#fff', { line: 1.4 }); },
    orb: k => { glow(k, 0, 0, 24, '#ff4fd8', 1); part(k, oval(0, 0, 10, 10), '#ff6ae0', { line: 2 }); spot(k, -2, -3, 4, 3.4, '#fff', 0.9); },
    coin: k => { k.translate(0, 13); part(k, oval(0, -13, 13, 13), '#f0b030', { metal: true }); line(k, oval(0, -13, 9, 9), '#8a5410', 1.8); part(k, 'M0,-21 L3,-15 L-3,-15 Z M0,-5 L3,-11 L-3,-11 Z', '#fff0a8', { line: 0 }); line(k, 'M-4,-13 L4,-13', '#8a5410', 2.4); },
    donut: k => { k.translate(0, 15); part(k, oval(0, -14, 17, 14), '#d89a54'); part(k, 'M-16,-16 Q-14,-30 0,-29 Q14,-30 16,-16 Q12,-9 8,-14 Q4,-7 0,-13 Q-5,-7 -8,-13 Q-13,-8 -16,-16 Z', '#ff7ac8'); part(k, oval(0, -17, 5, 3.6), '#5a3020', { line: 1.6 }); for (const [x, y, c] of [[-9, -22, '#4ff0ff'], [-3, -25, '#ffd23b'], [6, -25, '#fff'], [10, -19, '#4ff0ff'], [-11, -16, '#ffd23b']]) line(k, `M${x},${y} l3,1.6`, c, 2.2); },
    coffee: k => { k.translate(0, 26); part(k, 'M15,-30 Q32,-32 28,-16 Q25,-6 13,-8 L13,-13 Q22,-12 22,-20 Q22,-25 15,-24 Z', '#f4eee4'); part(k, 'M-17,-38 L17,-38 L14,-2 Q0,3 -14,-2 Z', '#f4eee4'); part(k, 'M-16.6,-26 L16.6,-26 L15.4,-13 L-15.4,-13 Z', '#2f56b8', { line: 1.4 }); part(k, oval(0, -38, 17, 5), '#5a2f1c', { line: 2 }); line(k, 'M-6,-46 q-4,-6 0,-11 q4,-5 0,-11 M6,-46 q-4,-6 0,-11 q4,-5 0,-11', '#fff', 2.4, 0.8); },
    core: k => { k.translate(0, 32); glow(k, 0, -30, 46, '#ff4fd8', 1); part(k, 'M0,-60 L17,-40 L11,-6 L-11,-6 L-17,-40 Z', '#ff8ae8', { ink: '#8a1470' }); line(k, 'M0,-59 L0,-7 M-16,-40 L0,-31 L16,-40', '#fff', 2, 0.9); },
    myball: k => { glow(k, 0, 0, 20, '#4ff0ff', 0.9); part(k, oval(0, 0, 10, 10), '#3a4660', { metal: true, line: 2.4 }); line(k, oval(0, 0, 11.4, 11.4), '#8af6ff', 2.2); },
    myaxe: k => { line(k, 'M0,20 L0,-14', INK, 7); line(k, 'M0,20 L0,-14', '#9a6a3c', 4.4); for (const s of [-1, 1]) part(k, `M${s * 2},-15 L${s * 11},-20 Q${s * 17},-11 ${s * 11},-1 L${s * 2},-6 Z`, '#bfe8f4', { metal: true, line: 2 }); },
    myboomerang: k => { part(k, 'M-15,12 L-2,-14 Q0,-18 2,-14 L15,12 Q16,17 11,15 L0,-3 L-11,15 Q-16,17 -15,12 Z', '#f4ecd4', { line: 2.4, ink: '#1a5a70' }); line(k, 'M-9,5 L-7,7 M9,5 L7,7', '#4ff0ff', 2.4); },
    mybottle: k => { part(k, 'M-7,16 L-7,-2 L-3,-8 L-3,-15 L3,-15 L3,-8 L7,-2 L7,16 Z', '#5ac0a0', { line: 2.4 }); part(k, 'M-6,4 L6,4 L6,15 L-6,15 Z', '#ffb040', { line: 0 }); glow(k, 0, -20, 14, '#ff9a3a', 1); spot(k, 0, -19, 3, 5, '#fff0b0'); },
    mydrill: k => { glow(k, 0, 0, 24, '#4ff0ff', 0.9); part(k, 'M0,-20 L9,8 L6,18 L-6,18 L-9,8 Z', '#8af6ff', { metal: true, line: 2 }); line(k, 'M-4,-6 L5,-2 M-6,2 L8,7 M-7,10 L7,15', '#147a94', 2); },
    mytorpedo: k => { glow(k, 0, 18, 18, '#ff8ae8', 1); part(k, 'M0,-19 Q7,-13 7,-4 L7,13 L-7,13 L-7,-4 Q-7,-13 0,-19 Z', '#d8ecff', { metal: true, line: 2.2 }); part(k, 'M-7,6 L-13,16 L-7,14 Z M7,6 L13,16 L7,14 Z', '#4ff0ff', { line: 1.4 }); },
    mystar: k => { glow(k, 0, 0, 22, '#4ff0ff', 0.7); part(k, 'M0,-16 L4,-4 L16,0 L4,4 L0,16 L-4,4 L-16,0 L-4,-4 Z', '#d8f4ff', { metal: true, line: 2.2 }); spot(k, 0, 0, 3, 3, '#1a4a60'); },
    mymeteor: k => { glow(k, 0, 0, 34, '#ff9a3a', 1); part(k, lump(seeded(9), 0, 0, 15, 9), '#8a5a48', { line: 2 }); line(k, 'M-8,-3 L0,2 L5,-6 M0,2 L-3,10', '#ffd23b', 2.4); },
    mydrone: k => { for (const [x, y] of [[-15, -12], [15, -12], [15, 12], [-15, 12]]) { line(k, `M0,0 L${x},${y}`, INK, 6); line(k, `M0,0 L${x},${y}`, '#6a7a94', 3.4); part(k, oval(x, y, 8, 8), '#26303f', { line: 1.6 }); line(k, `M${x - 6},${y - 2} L${x + 6},${y + 2}`, '#a8f4ff', 1.8, 0.8); } part(k, 'M-9,-10 L9,-10 L11,6 L0,13 L-11,6 Z', '#e84fc0', { metal: true }); part(k, oval(0, -4, 4.6, 4.6), '#4ff0ff', { line: 1.6 }); },
    ring: k => { k.strokeStyle = '#4ff0ff'; },
  };
  const thing = kind => sprite(kind, { coin: 16, donut: 22, coffee: 34, core: 50, orb: 26 }[kind] ?? 17, { coin: 30, donut: 36, coffee: 74, core: 80, orb: 26 }[kind] ?? 40, THINGS[kind] ?? SHOTS[kind], { orb: 26, pilum: 56, arrow: 50, core: 50, coin: 20, donut: 24, coffee: 34 }[kind] ?? 56);
  const prop = kind => { const [hw, h] = PROP_BOX[kind]; return sprite('prop' + kind, hw, h, k => (kind === 'ruin' ? ROME.column(k, true) : ROME[kind](k))); };

  // Draws every picture play needs ahead of time, a few at a time, so nothing hitches later.
  async function warm(tick) {
    roadTex ??= paveRoad(300); playRoad();
    const jobs = [...Object.keys(PROP_BOX).map(k => () => prop(k)), ...['pilum', 'arrow', 'orb', 'coin', 'donut', 'coffee', 'core'].map(k => () => thing(k))];
    for (let i = 0; i < STEPS; i++) { for (const r of 'GSHC') jobs.push(() => silhouette(soldier(r, i / STEPS), '#2a1030')); jobs.push(() => soldier('C', i / STEPS, 1), () => soldier('S', i / STEPS, 1)); }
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

  function title(G) { // the road up to the city at sunset
    flat = false; cam += (Math.sin(G.clock / 5200) * 26 - cam) * 0.05;
    backdrop(G.clock); road(G.scroll);
    const list = [...G.props].sort((a, b) => a.y - b.y);
    for (const p of list) shadow(prop(p.kind), p.x, p.y, 0, { a: 0.8 * fade(p) });
    for (const p of list) { put(prop(p.kind), p.x, p.y, 0, { a: fade(p) }); if (p.kind === 'brazier') fire(p); }
    motes(G);
  }

  // A picture lying flat on the road, turned by `rot`, with its shadow falling to the lower right.
  function lay(s, x, y, o = {}) {
    const c = at(x, y, o.z || 0), k = c.s * (o.size ?? 1); if (o.a === 0) return;
    g.save(); g.globalAlpha = o.a ?? 1; g.translate(c.x, c.y); g.rotate(o.rot || 0); g.scale(k * (o.sx ?? 1), k);
    g.drawImage(s.img, -s.hw, -s.top, s.hw * 2, s.h);
    if (o.tint) { g.globalAlpha *= o.tintA ?? 1; g.drawImage(silhouette(s, o.tint), -s.hw, -s.top, s.hw * 2, s.h); }
    g.restore();
  }
  function cast(s, x, y, o = {}) { const h = (o.h ?? 9) + (o.z || 0) * 0.6, c = at(x + h * 0.8, y + h), k = c.s * (o.size ?? 1); g.save(); g.globalAlpha = 0.4 * (o.a ?? 1); g.translate(c.x, c.y); g.rotate(o.rot || 0); g.scale(k * (o.sx ?? 1), k); g.drawImage(silhouette(s, '#24102e'), -s.hw, -s.top, s.hw * 2, s.h); g.restore(); }
  const circle = (x, y, r, col, a, ring) => { const c = at(x, y); g.save(); g.globalAlpha = a; g.beginPath(); g.arc(c.x, c.y, r * c.s, 0, TAU); if (ring) { g.strokeStyle = col; g.lineWidth = ring * c.s; g.stroke(); } else { g.fillStyle = col; g.fill(); } g.restore(); };

  function ground(G) {
    const tex = playRoad(), s = FU, h = ROAD_H * s, w = ROAD_W * s, x = cx - w / 2 - cam * s, y0 = oy - (900 - G.scroll % ROAD_H) * s;
    g.fillStyle = '#4a4038'; g.fillRect(-20, -20, vw + 40, vh + 40);
    for (let y = y0 - Math.ceil((y0 + 20) / h) * h; y < vh + 20; y += h) { g.drawImage(tex, x, y, w, h + 0.6); for (const d of [-1, 1]) if (d < 0 ? x > -20 : x + w < vw + 20) g.drawImage(tex, 0, 0, 1000 * ROAD_Q, ROAD_H * ROAD_Q, d < 0 ? x - 1000 * s : x + w, y, 1000 * s, h + 0.6); }
  }
  const NEAR = { column: 354, ruin: 354, brazier: 354, banner: 346, pots: 366, statue: 384, cypress: 392 }; // close enough to the road to show on a phone
  function play(G, dt) {
    flat = true; const me = G.me; cam += ((me.x - 300) * 0.13 * 300 / half - cam) * Math.min(1, dt * 4);
    ground(G);
    { const a = at(272 - half, 0), b = at(328 + half, 0); g.fillStyle = WORLDS[world].calm; g.fillRect(a.x, -20, b.x - a.x, vh + 40); } // a calmer road, so people stand out
    const seen = G.props.map(p => { const off = Math.abs(p.x - 300); p = { ...p, x: 300 + Math.sign(p.x - 300) * (half - 300 + (300 + WORLDS[world].tops[p.kind]?.near || (NEAR[p.kind] ?? 300 + (off - 300) * 0.75))) }; return { p, c: at(p.x, p.y) }; }).filter(o => o.c.y > -260 * FU && o.c.y < vh + 260 * FU && Math.abs(o.c.x - cx) < vw / 2 + 320 * FU).sort((a, b) => TOPS.height(a.p) - TOPS.height(b.p));
    for (const o of seen) TOPS.shade(g, o.p, at);
    // clouds' shadows drift over the ground
    for (let i = 0; i < 4; i++) { const span = 2400, y = ((i * 613 + G.scroll * 1 + G.clock * 0.012) % span) - 700, c = at(i * 421 % 900 - 150, y); g.save(); g.globalAlpha = 0.13; g.scale(1.5, 1); g.drawImage(silhouette(cloudSpot(), '#2a1440'), c.x / 1.5 - 260 * FU, c.y - 200 * FU, 520 * FU, 400 * FU); g.restore(); }
    for (const o of seen) if (TOPS.height(o.p) < 60) TOPS.draw(g, o.p, at, prop, G.clock);

    // danger marks: exactly the circle that will hurt
    for (const m of G.marks) { const k = clamp((G.t - m.born) / m.life, 0, 1); circle(m.x, m.y, m.r, '#ff2f5a', 0.2 + 0.25 * k); circle(m.x, m.y, m.r, '#ff5a7a', 0.95, 3); circle(m.x, m.y, m.r * (1 - k), '#fff', 0.8, 2); }
    for (const l of G.lanes) lane(l, G);
    if (G.hole) { const h = G.hole, k = clamp((G.t - h.born) / 2100, 0, 1), c = at(h.x, h.y), R = (50 + 120 * k) * c.s; halo(c.x, c.y, R * 2.4, '#8a4fff', 0.9); g.save(); g.translate(c.x, c.y); for (let i = 0; i < 5; i++) { g.rotate(G.t / 260 + i); g.strokeStyle = ['#c08aff', '#4ff0ff', '#ff8ae8'][i % 3]; g.globalAlpha = 0.75; g.lineWidth = (6 - i) * c.s; g.beginPath(); g.ellipse(0, 0, R * (0.7 + i * 0.16), R * (0.5 + i * 0.13), 0, 0, 4.2); g.stroke(); } g.globalAlpha = 1; g.fillStyle = '#08040f'; g.beginPath(); g.arc(0, 0, R * 0.62, 0, TAU); g.fill(); g.restore(); }
    if (G.boss?.dash && G.t < G.boss.dash.at + 560) { const d = G.boss.dash; circle(d.tx, d.ty, HIT.boss, '#ff2f5a', 0.25); circle(d.tx, d.ty, HIT.boss, '#ff5a7a', 0.9, 4); }
    for (const c of G.picks) { const sx = c.kind === 'coin' ? Math.max(0.2, Math.abs(Math.cos(c.age * 0.006))) : 1, s = thing(c.kind), o = { z: c.z, sx, size: c.kind === 'coin' ? 1.15 : 1.25 }; cast(s, c.x, c.y, { ...o, h: 4 }); lay(s, c.x, c.y, o); }
    for (const f of G.fallen) { const o = { z: f.z, rot: f.rot, a: f.a, size: f.size }; cast(f.sh, f.x, f.y, o); lay(f.sh, f.x, f.y, { ...o, tint: '#4ff0ff', tintA: 1 - f.a }); }
    const turn = e => clamp(-(e.vx || 0) * 0.0011, -0.4, 0.4) + (e.face || 0);
    for (const e of G.foes) cast(foePic(e), e.x, e.y, { rot: turn(e) });
    for (const e of G.foes) {
      const j = e.windup ? (Math.random() - 0.5) * 5 : 0; if (e.windup || e.snipeAt) circle(e.x, e.y, HIT[e.role] + 7, '#ff2f4a', 0.85, 3);
      lay(foePic(e), e.x + j, e.y, { rot: turn(e), tint: e.hitT > 0 ? '#ffffff' : G.frozen ? '#8fd0ff' : e.windup || e.snipeAt ? '#ff3a4a' : null, tintA: e.hitT > 0 ? 0.8 : G.frozen ? 0.5 : 0.3 });
      if (e.hp < e.maxHp && e.maxHp > G.P.dmg) { const c = at(e.x, e.y - HIT[e.role] - 13), w = 42 * c.s, k = Math.max(0, e.hp / e.maxHp); g.fillStyle = 'rgba(20,8,28,.85)'; g.fillRect(c.x - w / 2 - 1, c.y - 1, w + 2, 5); g.fillStyle = k > 0.5 ? '#7ee05a' : '#ff5a4a'; g.fillRect(c.x - w / 2, c.y, w * k, 3); }
    }
    if (G.boss) { const b = G.boss, s = bossPic(b), o = { rot: (b.tilt || 0) * 1.6, a: b.a ?? 1, size: 0.8 + 0.2 * (b.a ?? 1) }; cast(s, b.x, b.y, { ...o, h: 20 }); lay(s, b.x, b.y, { ...o, tint: b.flashT > 0 ? '#ffffff' : G.frozen ? '#8fd0ff' : null, tintA: 0.4 }); }
    if (!me.gone) for (const [m, s] of [...G.partners.map(w => [w, hero(w, PARTNER_LOOK)]), [me, hero(me)]]) {
      const rot = m.lean * 0.26, own = m === me; cast(s, m.x, m.y, { rot }); const rim = 2.2; for (const [dx, dy] of [[rim, 0], [-rim, 0], [0, rim], [0, -rim]]) lay(s, m.x + dx, m.y + dy, { rot, tint: own ? '#e8ffff' : '#ffe9a8' }); lay(s, m.x, m.y, { rot, a: own && G.t < G.invulnUntil && !G.guard && Math.floor(G.t / 90) % 2 ? 0.45 : 1 });
      if (m.kick > 0.3) { const c = at(m.x + 8 + m.lean * 14, m.y - 54); halo(c.x, c.y, 26 * c.s * m.kick, '#4ff0ff', 1); halo(c.x, c.y, 11 * c.s, '#ffffff', 1); }
      if (own && G.drone) { const d = G.drone, t = thing('mydrone'); cast(t, d.x, d.y, { h: 30 }); lay(t, d.x, d.y, { z: 20, size: 1.1 }); if (d.kick > 0.3) { const c = at(d.x, d.y - 18); halo(c.x, c.y, 18 * c.s, '#4ff0ff', d.kick); } }
      if (own) for (let i = 0; i < (G.P?.orbitals || 0); i++) { const [x, y] = starAt(i); lay(thing('mystar'), x, y, { rot: G.t / 60, size: 1.1, a: G.t > (G.starOff[i] || 0) ? 1 : 0.35 }); }
      if (own) { circle(me.x, me.y, HIT.vega + 2, '#4ff0ff', 0.9, 2.4); if (G.shield > 0) circle(me.x, me.y, 42, '#4ff0ff', 0.8, 3), circle(me.x, me.y, 42, '#4ff0ff', 0.12); if (G.guard) circle(me.x, me.y, 48, '#ffd23b', 0.95, 5), circle(me.x, me.y, 48, '#ffd23b', 0.16); }
    }

    // shots, right where they hit
    for (const s of G.shots) {
      const t = thing(s.kind), r = Math.atan2(s.vx, -s.vy), size = s.kind === 'orb' ? 1.05 : 1.15;
      if (s.fall) { lay(t, s.x, s.y, { z: s.z, rot: s.big ? G.t / 200 : Math.PI, size: s.big ? 1.7 : 1 }); continue; }
      cast(t, s.x, s.y, { rot: r, h: 7, size }); const c = at(s.x, s.y); halo(c.x, c.y, 30 * c.s, '#ff4fd8', 0.7); lay(t, s.x, s.y, { rot: r, size }); circle(s.x, s.y, 9, '#ff7ae4', 1, 2);
    }
    g.save(); g.lineCap = 'round';
    for (const b of G.bulls) { const s = sprite('bull' + step(b.p), 40, 60, k => bullTop(k, step(b.p) / STEPS), 50); cast(s, b.x, b.y, { size: 1.15 }); lay(s, b.x, b.y, { size: 1.15 }); }
    for (const b of G.bolts) { if (b.kind) { const c = at(b.x, b.y), fly = b.kind === 'mydrill' || b.kind === 'mytorpedo'; halo(c.x, c.y, 34 * c.s, '#4ff0ff', 0.3); lay(thing(b.kind), b.x, b.y, { size: 1.5, rot: fly ? Math.atan2(b.vx, -b.vy) : G.t / (b.kind === 'myball' ? 160 : 70) }); continue; } const a = at(b.x, b.y), c = at(b.x - b.vx * 0.03, b.y - b.vy * 0.03), col = b.arrow ? '#c8ff8a' : '#4ff0ff'; g.globalCompositeOperation = 'lighter'; g.strokeStyle = alpha(col, 0.35); g.lineWidth = 14 * a.s; g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(a.x, a.y); g.stroke(); g.strokeStyle = col; g.lineWidth = 7 * a.s; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 3 * a.s; g.stroke(); }
    g.restore();
    fxAll(G);
    for (const o of seen) if (TOPS.height(o.p) >= 60) TOPS.draw(g, o.p, at, prop, G.clock);
    motes(G); g.fillStyle = art.warm; g.fillRect(-20, -20, vw + 40, vh + 40);
  }
  // A lane of the road: flashes red, then something slams down it.
  function lane(l, G) {
    const a = at(l.x - l.w / 2, 0), b = at(l.x + l.w / 2, 0), k = clamp((G.t - l.born) / (l.at - l.born), 0, 1), w = b.x - a.x; g.save();
    if (G.t < l.at) { g.fillStyle = `rgba(255,40,80,${0.12 + 0.22 * k + 0.1 * Math.sin(G.t / 45)})`; g.fillRect(a.x, -20, w, vh + 40); g.fillStyle = 'rgba(255,110,130,.9)'; g.fillRect(a.x, -20, 3, vh + 40); g.fillRect(b.x - 3, -20, 3, vh + 40); }
    else { const out = clamp((G.t - l.at) / 90, 0, 1) * clamp((l.end + 160 - G.t) / 200, 0, 1), end = lerp(-40, vh + 60, out); WORLDS[world].slam(g, (a.x + b.x) / 2, w, end, a.s, G.t); }
    g.restore();
  }
  const foePic = e => soldier(e.role, e.step, e.role === 'C' && (e.dive || e.windup) || e.role === 'S' && e.snipeAt ? 1 : 0);
  const cloudSpot = () => sprite('cloudspot', 128, 128, k => { const R = seeded(5); for (let i = 0; i < 16; i++) { const x = (R() - 0.5) * 150, y = (R() - 0.5) * 110, r = 34 + R() * 26, f = k.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, 'rgba(0,0,0,.7)'); f.addColorStop(1, 'rgba(0,0,0,0)'); k.fillStyle = f; k.fillRect(x - r, y - r, r * 2, r * 2); } }, 128);
  function fxAll(G) { for (const f of G.fx) { const k = 1 - f.age / f.life, c = at(f.x, f.y, f.z); if (f.kind === 'ring') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = k; g.strokeStyle = f.col; g.lineWidth = 9 * k * c.s; g.beginPath(); g.arc(c.x, c.y, Math.max(1, f.r * (1.2 - k) * c.s), 0, TAU); g.stroke(); g.restore(); } else if (f.kind === 'puff') { g.globalAlpha = k * 0.4; g.fillStyle = f.col; g.beginPath(); g.arc(c.x, c.y, f.r * (1.7 - k) * c.s, 0, TAU); g.fill(); g.globalAlpha = 1; } else if (f.kind === 'petal') { g.save(); g.translate(c.x, c.y); g.rotate(f.age / 140 + f.r); g.globalAlpha = Math.min(1, k * 2); g.fillStyle = f.col; g.strokeStyle = 'rgba(120,30,80,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -f.r); g.quadraticCurveTo(f.r, 0, 0, f.r); g.quadraticCurveTo(-f.r, 0, 0, -f.r); g.fill(); g.stroke(); g.restore(); }
    else if (f.kind === 'zap' || f.kind === 'beam') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = k; const q = seeded(f.seed + 1); g.lineJoin = 'round'; for (const [w, col] of f.kind === 'beam' ? [[46, f.col], [18, '#fff2d0']] : [[16, f.col], [5, '#ffffff']]) { const Q = seeded(f.seed + 1); g.strokeStyle = col; g.lineWidth = w * c.s * (f.kind === 'beam' ? k : 1); g.beginPath(); g.moveTo(c.x + (f.kind === 'beam' ? 0 : (Q() - 0.5) * 140), -20); if (f.kind === 'zap') for (let i = 1; i < 7; i++) g.lineTo(c.x + (Q() - 0.5) * 60, -20 + (c.y + 20) * i / 7); g.lineTo(c.x, c.y); g.stroke(); } g.restore(); halo(c.x, c.y, 60 * c.s, f.col, k); }
    else halo(c.x, c.y, f.r * (0.4 + k) * c.s, f.col, k * 1.2); } }
  function motes(G) { for (const m of G.motes) { const y = m.y * vh, x = ((m.x * vw - cam * U * m.z * 1.6) % (vw + 40) + vw + 40) % (vw + 40) - 20; halo(x, y, 3 + m.z * 6, WORLDS[world].mote, 0.25 + 0.4 * m.z * (0.6 + 0.4 * Math.sin(G.clock / 400 + m.k))); } }

  function draw(G, dt) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingQuality = 'medium';
    shake = Math.max(0, shake - dt * 2.4); flash = Math.max(0, flash - dt * 2.2);
    g.save(); g.translate((Math.random() - 0.5) * shake * 14, (Math.random() - 0.5) * shake * 14);
    if (G.me) play(G, dt); else title(G);
    if (G.streak > 0.01) { const y0 = flat ? vh / 2 : hor; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 70; i++) { const a = i * 2.399, d = ((G.clock * 0.0011 + i * 0.137) % 1), r0 = d * d * Math.hypot(vw, vh) * 0.7, r1 = r0 * 1.35 + 8; g.strokeStyle = alpha(['#4ff0ff', '#ff4fd8', '#ffd23b'][i % 3], G.streak * d); g.lineWidth = 1 + d * 5; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, y0 + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, y0 + Math.sin(a) * r1); g.stroke(); } g.restore(); }
    g.restore();
    g.fillStyle = art.vig; g.fillRect(0, 0, vw, vh);
    if (flash) { const f = g.createRadialGradient(cx, vh / 2, vh * 0.2, cx, vh / 2, vh * 0.75); f.addColorStop(0, 'rgba(255,30,70,0)'); f.addColorStop(1, `rgba(255,30,70,${flash * 0.75})`); g.fillStyle = f; g.fillRect(0, 0, vw, vh); }
    words(G);
  }
  const fade = p => (p.kind === 'arch' ? clamp((880 - p.y) / 260, 0, 1) : clamp((1180 - p.y) / 160, 0, 1)) * clamp((p.y + 2300) / 500, 0, 1);
  const fire = p => flame(p.x, p.y, 92, performance.now());
  function flame(x, y, h, now) { const c = at(x, y, h), t = now / 90 + x; for (let i = 0; i < 6; i++) { const k = (t * 0.13 + i / 6) % 1, e = flat ? at(x + Math.sin(t * 0.4 + i * 2) * 8 * k, y - k * 10, h + k * 70) : { x: c.x + Math.sin(t * 0.4 + i * 2) * 6 * c.s * k, y: c.y - k * 44 * c.s }; halo(e.x, e.y, (22 - k * 13) * c.s, k < 0.35 ? '#ffe08a' : '#ff7a2a', 1 - k * 0.8); } halo(c.x, c.y, 90 * c.s, '#ff9a3a', 0.4); }

  function text(s, x, y, size, col, a = 1) { g.save(); g.globalAlpha = a; g.font = `${size}px Bungee, sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = size * 0.28; g.strokeStyle = '#1c1024'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.restore(); }
  function words(G) {
    for (const f of G.floats) { const c = at(f.x, f.y - 46 - f.age * 0.05); text(f.s, clamp(c.x, 50, vw - 50), c.y, Math.max(12, 19 * c.s), f.col, clamp(2 - f.age / 400, 0, 1)); }
    if (G.banner) { const b = G.banner, k = clamp((G.clock - b.born) / 220, 0, 1), out = clamp((b.born + b.ms - G.clock) / 250, 0, 1), size = Math.min(vw / 11, 50); b.lines.forEach((s, i) => text(s, cx + (1 - k) * (i % 2 ? 90 : -90), vh * 0.4 + i * size * 1.12, i ? size * 0.62 : size, i ? '#fff' : b.col, Math.min(k, out))); }
    if (G.say) { const b = G.say, size = Math.min(17, vw / 24), a = clamp((b.until - G.clock) / 300, 0, 1); g.save(); g.globalAlpha = a; g.font = `600 ${size}px "Barlow Semi Condensed", sans-serif`; const L = []; let l = ''; for (const w of b.text.split(' ')) { if (g.measureText(l + w).width > vw * 0.72) { L.push(l); l = ''; } l += w + ' '; } L.push(l); const w = Math.max(...L.map(s => g.measureText(s).width)) + 30, h = L.length * size * 1.25 + 18, y = vh * 0.6; g.fillStyle = '#fff8ea'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(cx - w / 2, y, w, h, 12); g.stroke(); g.fill(); g.fillStyle = '#2a1420'; g.textAlign = 'center'; L.forEach((s, i) => g.fillText(s.trim(), cx, y + 10 + size * (0.85 + i * 1.25))); g.restore(); }
  }
  return { resize, draw, warm, enter, known: k => !!(THINGS[k] ?? SHOTS[k]), get world() { return world; }, flame, toGame, at, soldier, hero, bossPic, setGear, prop, shake: k => { shake = Math.min(1.4, shake + k); }, hurt: () => { flash = 1; }, lighten() { quality = 1; resize(); }, get quality() { return quality; }, get size() { return { vw, vh, U: FU, half }; } };
})();
