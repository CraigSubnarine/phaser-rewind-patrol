// The gear that works by itself (axes, drone, orbiting stars...) and the special items of the later timelines.
// The numbers here match the sums in balance.js (powerOf), which keep any backpack fair.
const onScreen = () => G.foes.filter(e => e.y > -20 && e.y < 960);
const nearest = (x, y, r = 1e9) => { let t = null; for (const e of G.boss?.ready && (G.boss.a ?? 1) > 0.5 ? [...onScreen(), G.boss] : onScreen()) { const d = Math.hypot(e.x - x, e.y - y); if (d < r) { r = d; t = e; } } return t; };
const share = k => { if (G.boss?.ready) hurtFoe(G.boss, G.boss.maxHp * k); }; // special items take a slice of a boss's health
const ignite = (e, dps) => { e.burn = Math.max(e.burn || 0, dps); e.burnTo = G.t + 3000; e.burnAt ??= G.t + 500; };
const burnDps = () => 2 * Math.max(1, G.P.burn) * dmgNow();
function thrown(kind, a, v, dmg, o = {}) { const m = G.me; G.bolts.push({ x: m.x, y: m.y - 34, vx: Math.sin(a) * v, vy: -Math.cos(a) * v, v, dmg, pierce: 99, bounce: 0, hit: new Set(), kind, keep: true, born: G.t, ...o }); }

function gadgets(dt) {
  const P = G.P, m = G.me, every = (k, ms) => { if (G.t < (G.ready[k] ??= G.t + ms * 0.4)) return false; G.ready[k] = G.t + ms; return true; };
  const tgt = nearest(m.x, m.y - 300), at = tgt ? clamp(Math.atan2(tgt.x - m.x, m.y - tgt.y), -0.7, 0.7) : 0;
  if (P.axes && every('axe', 1500 / P.axes)) { thrown('myaxe', at * 0.6, 470, 2 * dmgNow(), { back: P.axesReturn }); sound.beep(300, 70, 0.02, 180); }
  if (P.boomerangs && every('boom', 2000 / P.boomerangs)) thrown('myboomerang', at, 520, 1.5 * dmgNow(), { back: true });
  if (P.molotovs && every('molotov', 3000 / P.molotovs)) thrown('mybottle', at, 400, 2 * dmgNow(), { pierce: 0, blast: 80, burns: true });
  if (P.drills && every('drill', 1200 / P.drills)) { thrown('mydrill', 0, 820, 4 * dmgNow()); sound.beep(180, 90, 0.025, 420); }
  if (P.torpedoes && every('torpedo', 2500 / P.torpedoes)) { thrown('mytorpedo', rand(-0.5, 0.5), 400, 4 * dmgNow(), { pierce: 0, blast: 70, home: 5 }); sound.beep(240, 140, 0.03, 90); }
  if (P.droneOn) { const d = G.drone ??= { x: m.x + 70, y: m.y }; if (every('drone', P.droneDelay)) { const t = nearest(d.x, d.y); if (t) { d.kick = 1; bolt(d.x, d.y - 16, Math.atan2(t.x - d.x, d.y - t.y), 0.8 * dmgNow(), { pierce: 0, bounce: 0 }); } } }
}
// Things that go on whether or not Vega is shooting.
function gadgetsMove(dt) {
  const P = G.P, m = G.me;
  if (!P.droneOn) G.drone = null; else if (G.drone) { const d = G.drone, k = Math.min(1, dt * 6); d.x += (clamp(m.x + 68, LO(), HI() + 40) - d.x) * k; d.y += (m.y - 14 + Math.sin(G.clock / 300) * 6 - d.y) * k; d.kick = Math.max(0, (d.kick || 0) - dt * 8); }
  // orbiting stars cut soldiers and knock a shot away, then need a moment
  if (P.orbitals && !m.gone) for (let i = 0; i < P.orbitals; i++) {
    const [x, y] = starAt(i); for (const e of G.boss?.ready ? [...G.foes, G.boss] : [...G.foes]) if (G.t > (e.cutAt || 0) && Math.hypot(e.x - x, e.y - y) < (e === G.boss ? HIT.boss : HIT[e.role]) + 14) { e.cutAt = G.t + 900 / P.orbitals; hurtFoe(e, 1.5 * dmgNow(), { x, y }); }
    if (G.t > (G.starOff[i] || 0)) { const s = G.shots.find(s => !s.fall && Math.hypot(s.x - x, s.y - y) < 20); if (s) { drop1(G.shots, s); G.starOff[i] = G.t + 1600; sparks(x, y, 10, 5, '#8ff6ff'); sound.sample('block', 0.4, 1.5); } }
  }
  for (const e of G.boss ? [...G.foes, G.boss] : [...G.foes]) if (e.burnTo) { if (Math.random() < dt * 9) G.fx.push({ kind: 'spark', x: e.x + rand(-16, 16), y: e.y + rand(-10, 14), z: 20, vx: 0, vy: -30, vz: 40, r: rand(10, 18), col: pick(['#ff9a3a', '#ff5a2a', '#ffd23b']), age: 0, life: 380 }); if (G.t >= e.burnAt) { e.burnAt = G.t + 500; hurtFoe(e, e.burn / 2); } if (G.t > e.burnTo) e.burnTo = e.burn = 0, e.burnAt = undefined; }
  for (const b of G.bolts) {
    if (b.home || !b.kind && P.homing) { const t = b.aimed && b.aimed.hp > 0 && !b.hit.has(b.aimed) ? b.aimed : b.aimed = nearest(b.x, b.y, 420); if (t && !b.hit.has(t)) { const v = Math.hypot(b.vx, b.vy), a = Math.atan2(b.vx, -b.vy), d = Math.atan2(Math.sin(Math.atan2(t.x - b.x, b.y - t.y) - a), Math.cos(Math.atan2(t.x - b.x, b.y - t.y) - a)), n = a + clamp(d, -1, 1) * Math.min(1, (b.home || P.homing) * dt); b.vx = Math.sin(n) * v; b.vy = -Math.cos(n) * v; } }
    if (b.back && G.t - b.born > 1200) { if (!b.turned) { b.turned = true; b.hit.clear(); } const d = Math.hypot(m.x - b.x, m.y - b.y); if (d < 30 || G.t - b.born > 5000) b.y = 2000; else { b.vx = (m.x - b.x) / d * b.v; b.vy = (m.y - b.y) / d * b.v; } }
  }
  if (G.hole) { const h = G.hole, k = clamp((G.t - h.born) / 2100, 0, 1); for (const e of onScreen()) { const q = k * k * 0.85 * clamp(1.6 - Math.hypot(e.x - h.x, e.y - h.y) / 480, 0, 1); e.x = lerp(e.x, h.x, q); e.y = lerp(e.y, h.y, q); } G.shots = G.shots.filter(s => Math.hypot(s.x - h.x, s.y - h.y) > 40 + k * 130); if (k >= 1) { G.hole = null; ring(h.x, h.y, 10, 340, '#c08aff', 600); view.shake(0.9); sound.sample('blast', 1, 0.6, 0); for (const e of onScreen()) if (Math.hypot(e.x - h.x, e.y - h.y) < 230) hurtFoe(e, 9 * dmgNow()); share(0.12); } }
}
const starAt = i => { const a = G.t / 1000 * G.P.orbitSpeed + i / G.P.orbitals * TAU; return [G.me.x + Math.cos(a) * G.P.orbitRadius, G.me.y + Math.sin(a) * G.P.orbitRadius]; };

const zap = (kind, x, y, col, life = 260) => G.fx.push({ kind, x, y, z: 0, vx: 0, vy: 0, vz: 0, r: 1, seed: Math.random() * 999 | 0, col, age: 0, life });
const SPECIALS = {
  blossom() { G.shots = []; for (let i = 0; i < 70; i++) G.fx.push({ kind: 'petal', x: rand(LO(), HI()), y: rand(-260, 500), z: 0, vx: rand(-90, 90), vy: rand(420, 760), vz: 0, r: rand(7, 12), col: pick(['#ffb7d5', '#ff8abf', '#ffe0ee']), age: 0, life: rand(900, 1600) }); for (const e of onScreen()) after(rand(100, 600), () => hurtFoe(e, 6 * dmgNow())); share(0.1); sound.jingle([1318, 1046, 1568, 1318]); },
  thunder() { for (let i = 0; i < 10; i++) after(i * 100, () => { const all = onScreen(), boss = G.boss?.ready && (i % 3 === 0 || !all.length), t = boss ? G.boss : pick(all); if (!t) return; zap('zap', t.x, t.y, '#bfe8ff'); sparks(t.x, t.y, 10, 12, '#d8f4ff'); view.shake(0.25); sound.boom(140, 0.09); if (boss) { if (i % 3 === 0) share(0.03); } else hurtFoe(t, 8 * dmgNow()); }); },
  meteor() { for (let i = 0; i < 15; i++) after(i * 200, () => { const all = onScreen(), boss = G.boss?.ready && i % 3 === 0, t = boss ? G.boss : pick(all), x = t ? t.x + rand(-20, 20) : rand(LO(), HI()), y = t ? t.y + rand(-10, 20) : rand(90, 420); G.shots.push({ kind: 'mymeteor', x, y, z: 760, vx: 0, vy: 0, vz: -1500, fall: true, big: true, mine: () => { blast(x, y, 85, 5 * dmgNow(), 0); if (boss) share(0.025); view.shake(0.2); } }); }); },
  emp() { G.shots = []; G.marks = []; G.frozenUntil = G.t + 3000; const m = G.me; for (const r of [200, 420, 700]) ring(m.x, m.y, 10, r, '#4ff0ff', 700); for (const [i, e] of onScreen().entries()) { if (i % 5 === 0) zap('zap', e.x, e.y, '#ff8ae8', 200); else sparks(e.x, e.y, 20, 2, '#ff8ae8'); hurtFoe(e, 4 * dmgNow()); } share(0.08); sound.boom(400, 0.1); },
  nitro() { G.nitroUntil = G.t + 5000; sound.jingle([392, 523, 784, 1046]); view.shake(0.4); },
  orbital() { view.shake(0.8); sound.sample('blast', 1, 0.8, 0); for (const [i, e] of onScreen().sort((a, b) => a.x - b.x).entries()) after(i * 22, () => { if (i % 4 === 0) zap('beam', e.x, e.y, '#ff8a3a', 340); hurtFoe(e, 10 * dmgNow()); }); if (G.boss?.ready) { zap('beam', G.boss.x, G.boss.y, '#ffb06a', 600); share(0.12); } },
  blackhole() { const b = G.boss?.ready ? G.boss : null, all = onScreen(), x = b ? b.x : all.length ? all.reduce((a, e) => a + e.x, 0) / all.length : 300, y = b ? b.y + 40 : all.length ? all.reduce((a, e) => a + e.y, 0) / all.length : 260; G.hole = { x: clamp(x, LO() + 60, HI() - 60), y: clamp(y, 120, 480), born: G.t }; sound.beep(90, 900, 0.06, 30); },
};
