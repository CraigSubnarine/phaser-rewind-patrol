// The rules of play. The road is 900 deep and at least 600 wide (wider on wide screens, see setHalf), centred on x = 300: seen from above; soldiers come from small y, Vega walks the lower half. Times are ms.
const G = { t: 0, clock: 0, scroll: 0, streak: 0, foes: [], shots: [], bolts: [], picks: [], fx: [], floats: [], marks: [], fallen: [], partners: [], props: [], timers: [], me: null, boss: null, P: BASE_STATS, on: false,
  lanes: [], bulls: [], motes: Array.from({ length: 26 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random(), k: Math.random() * 9 })) };
const OPEN = ERAS.filter(e => WORLDS[e.id]); // the timelines rebuilt so far
let E = ERAS[0], land = WORLDS.rome; // the timeline we're in: its data and its look
let HALF = 300; // half the road's width; the same soldiers come on a wide road, just more spread out, so scores stay comparable
const wide = (k = 1) => 1 + k * (HALF / 300 - 1), LO = () => 300 - HALF, HI = () => 300 + HALF;
function setHalf(h) { // the screen changed shape: slide everyone to the same place on the new road
  const k = h / HALF, fit = (o, f) => { if (o[f] !== undefined) o[f] = 300 + (o[f] - 300) * k; }; HALF = h; if (k === 1) return;
  for (const o of [G.me, G.boss, G.boss?.dash, ...G.partners, ...G.foes, ...G.picks, ...G.shots, ...G.marks]) if (o) for (const f of ['x', 'tx', 'homeX', 'fromX']) fit(o, f);
}
const SHOT_R = 7; // an enemy shot hurts at its tip, the ringed part
const rand = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], drop1 = (list, o) => { const i = list.indexOf(o); if (i >= 0) list.splice(i, 1); };
const after = (ms, fn) => G.timers.push({ at: G.t + ms, fn });
const level = () => Math.ceil(G.stage / 5), eraNo = () => Math.floor((G.stage - 1) / STAGES_PER_ERA);

// ---- roadside ----
// Near things stand in rows by the kerb; big buildings sit farther back; now and then an arch spans the road.
let sideNo = 0, propNo = 0, nextSide = 0, nextBig = 0, nextArch = 900;
function growSide(from) {
  while (nextSide <= G.scroll) { const k = land.side[sideNo++ % land.side.length], y = from + (G.scroll - nextSide); for (const s of [-1, 1]) G.props.push({ id: propNo++, kind: k === 'pots' && s > 0 ? 'cypress' : k, x: 300 + s * (k === 'cypress' ? 412 : 378), y }); nextSide += 190; }
  while (nextBig <= G.scroll) { const s = sideNo % 2 ? 1 : -1, y = from + (G.scroll - nextBig); G.props.push({ id: propNo++, kind: pick(land.big), x: 300 + s * rand(640, 760), y }); G.props.push({ id: propNo++, kind: land.tree, x: 300 - s * rand(600, 900), y: y - 90 }); nextBig += 330; }
  while (nextArch <= G.scroll) { if (E.id === 'rome') G.props.push({ id: propNo++, kind: 'arch', x: 300, y: from + (G.scroll - nextArch) }); nextArch += 3600; }
}
function firstSide() { G.props = []; G.scroll = 0; nextSide = nextBig = -3300; nextArch = 700; growSide(-2300); for (const p of G.props) p.y = Math.min(p.y, 1200); }

// ---- a run ----
// Five timelines a run, starting with `from` if given; while fewer than five are rebuilt, some come round again.
function route(from) {
  const mix = a => a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), out = from && WORLDS[from] ? [from] : [];
  while (out.length < TIMELINES) for (const e of mix(OPEN)) if (out.length < TIMELINES && out.at(-1) !== e.id && (out.length >= OPEN.length || !out.includes(e.id))) out.push(e.id);
  return out;
}
function goTo(id) { G.hole = null; E = ERA[id]; land = WORLDS[id]; view.enter(id); firstSide(); G.picks = []; }
function newRun(diff, from) {
  Object.assign(G, { diff: DIFFICULTY[diff], diffId: diff, t: 0, foes: [], shots: [], bolts: [], picks: [], fx: [], floats: [], marks: [], fallen: [], partners: [], timers: [], boss: null, on: true, over: false,
    owned: {}, combos: [], pack: {}, packRows: BACKPACK.rows, spent: {}, score: 0, coins: 0, stage: 1, volleys: 0, nextFire: 0, invulnUntil: 0, shieldAt: 0, charge: 0, frozenUntil: 0, guardUntil: 0, clearNow: false,
    lanes: [], bulls: [], ready: {}, starOff: [], hole: null, drone: null, nitroUntil: 0, nextCannon: 0, route: route(from), waveOn: false, left: 0, nextCharge: 0, nextShot: 0, vacuum: false, kills: 0, lost: 0, banner: null, say: null, P: null });
  refresh(); G.hp = G.P.maxHp; G.shield = 0;
  G.me = { x: 300, y: 790, tx: 300, ty: 790, lean: 0, kick: 0, p: 0, gear: G.owned };
  startStage(1);
}
function refresh() { // stats from the gear owned; returns combos this just unlocked
  const { stats, combos } = fairStats(G.owned, G.diff.hp, level()), fresh = combos.filter(c => !G.combos.includes(c));
  G.P = stats; G.combos = combos; view.setGear(G.owned);
  if (G.hp) G.hp = Math.min(G.hp, stats.maxHp);
  G.shield = Math.min(G.shield || 0, stats.shieldMax);
  const n = G.owned.partner ? 1 : 0; while (G.partners.length > n) G.partners.pop(); while (G.partners.length < n) G.partners.push({ x: 240, y: 800, lean: 0, kick: 0, p: 0.4 });
  return fresh;
}
const banner = (s, ms, col = '#ffd23b') => { G.banner = { lines: s.split('\n'), born: G.clock, ms, col }; };
const float = (s, x, y, col = '#fff') => G.floats.push({ s, x, y, col, age: 0 });

function startStage(n) {
  G.lanes = [];
  G.stage = n; if (E.id !== G.route[eraNo()]) goTo(G.route[eraNo()]); refresh(); const s = (n - 1) % STAGES_PER_ERA + 1, boss = s % 5 === 0; G.boss = null;
  hud(); saveRun();
  const go = () => (boss ? spawnBoss(s === STAGES_PER_ERA) : spawnWave(s));
  if ((n - 1) % 5) { banner(`WAVE ${n}`, 1100); if (boss) { sound.play('boss', E.id); after(1300, go); } else after(700, go); return; }
  sound.play('march', E.id);
  const card = () => { banner(`${E.name.toUpperCase()}\n${E.year}\nLEVEL ${level()}`, 2100); after(2100, go); };
  if (s === 1) { G.streakTo = 1; banner('TIME JUMP!', 1200, '#4ff0ff'); sound.jingle([392, 523, 659, 784, 1046]); after(1250, () => { G.streakTo = 0; card(); }); } else card();
}

// How a formation comes on: marching down the road from the city, streaming in from both sides, or in two wings.
const ENTRANCES = [
  (r, c, hx) => ({ fromX: hx, fromY: -520 - r * 110, wait: r * 160 }),
  (r, c, hx) => ({ fromX: hx < 300 ? LO() - 190 : HI() + 190, fromY: 40 + r * 60, wait: Math.abs(hx - 300) * 2.2 / wide() + r * 120 }),
  (r, c, hx) => ({ fromX: 300 + (hx - 300) * 0.12, fromY: -640, wait: (r * 7 + c) * 55 }),
];
function spawnWave(s) {
  const st = STAGES[s]; G.left = 0; G.waveOn = true; G.nextCharge = G.t + 3000; G.nextShot = G.t + 1600;
  if (st.formation) { const rows = st.formation, cols = Math.max(...rows.map(r => r.length)), enter = ENTRANCES[G.stage % 3]; rows.forEach((row, r) => [...row].forEach((role, c) => { if (role === '.') return; const hx = 300 + (c - (cols - 1) / 2) * 76 * wide(0.6), w = enter(r, c, hx); foe(w.fromX, w.fromY, role, { mode: 'hold', homeX: hx, homeY: 80 + r * 84, ...w, born: G.et + w.wait, ms: 1700 }); })); }
  if (st.stream) { const d0 = st.formation ? 3000 : 0; st.stream.forEach((row, i) => [...row].forEach((role, k) => { G.left++; after(d0 + i * 2800 + k * 270, () => { G.left--; foe(300, -520, role, { mode: 'stream', age: 0, side: i % 2 ? -1 : 1, phase: i * 0.9 }); }); })); }
}
function foe(x, y, role, o) { const hp = soldierHp(level()) * ROLES[role].hp, e = { x, y, z: 0, role, hp, maxHp: hp, step: Math.random(), vx: 0, hitT: 0, ...o }; G.foes.push(e); return e; }

// ---- shooting ----
function dmgNow() { const P = G.P; return P.dmg * P.scale * (G.hp >= P.maxHp ? 1 + P.fullHpDmg : 1) * (G.hp === 1 ? 1 + P.lowHpDmg : 1); }
const fireDelay = () => BASE_STATS.fireDelay / Math.min(CAPS.rate, G.P.rate + G.P.berserk * (G.P.maxHp - G.hp)) / (G.t < G.nitroUntil ? 2 : 1);
function bolt(x, y, a, dmg, o = {}) { const v = o.arrow ? 980 : 860; G.bolts.push({ x, y, vx: Math.sin(a) * v, vy: -Math.cos(a) * v, dmg, pierce: G.P.pierce, bounce: G.P.bounce, hit: new Set(), ...o }); }
function ball(a, dmg, o = {}) { const m = G.me; G.bolts.push({ x: m.x, y: m.y - 40, vx: Math.sin(a) * 460, vy: -Math.cos(a) * 460, dmg, pierce: 0, bounce: G.P.cannonBounce, hit: new Set(), kind: 'myball', blast: G.P.cannonRadius, ...o }); }
// A blast hurts everyone it reaches. boss: how much more (or less) a boss feels it.
function blast(x, y, r, dmg, boss = 1, burns = false) {
  ring(x, y, 4, r * 1.7, '#ffb040', 380); sparks(x, y, 10, 14, '#ff9a3a'); for (let i = 0; i < 5; i++) puff(x + rand(-r, r) * 0.4, y + rand(-r, r) * 0.4, 16, '#8a7468'); sound.boom(170, 0.08);
  for (const e of [...G.foes]) if (Math.hypot(e.x - x, e.y - y) < r + HIT[e.role] * 0.6) { hurtFoe(e, dmg); if (burns) ignite(e, burnDps()); }
  const b = G.boss; if (b?.ready && Math.hypot(b.x - x, b.y - y) < r + HIT.boss) hurtFoe(b, dmg * boss);
}
function fire() {
  const P = G.P, m = G.me;
  if (G.t < G.nextFire) return;
  G.nextFire = G.t + fireDelay(); G.volleys++; m.kick = 1; sound.beep(880 + Math.random() * 60, 45, 0.016, 320);
  const each = dmgNow() * shotTotal(P.shots) / P.shots;
  for (let i = 0; i < P.shots; i++) bolt(m.x + 8 + (i - (P.shots - 1) / 2) * 13, m.y - 50, (i - (P.shots - 1) / 2) * 0.1, each);
  if (P.sixShooter && G.volleys % 6 === 0) for (let i = 0; i < P.sixShooter; i++) bolt(m.x + 8, m.y - 50, -0.6 + 1.2 * i / (P.sixShooter - 1), each);
  if (P.longbowEvery && G.volleys % P.longbowEvery === 0) bolt(m.x + 8, m.y - 50, 0, P.longMult * dmgNow(), { arrow: true, pierce: 99 });
  if (P.cannons && G.t >= G.nextCannon) { G.nextCannon = G.t + 2000 / P.cannons; ball(0, 3 * dmgNow()); sound.boom(110, 0.06); }
  if (G.volleys % 2 === 0) for (const w of G.partners) { w.kick = 1; bolt(w.x + 8, w.y - 50, 0, P.partnerDmg * P.dmg * P.scale, { pierce: P.partnerPierce }); }
}
function hurtFoe(e, d, b) {
  if (e.hp <= 0) return;
  const boss = e === G.boss, P = G.P; let crit = false;
  if (boss) d *= P.bossDmg;
  if (Math.random() < P.crit) { crit = true; d *= boss && P.bossCritMult ? P.bossCritMult : P.critMult; float('CRIT', e.x, e.y - 20, '#ffd23b'); }
  e.hp -= d; e.hitT = 70;
  if (b && P.burn) ignite(e, burnDps());
  if (b) sparks(b.x, b.y, 10, 4, crit ? '#ffd23b' : '#8ff6ff');
  if (boss) { e.flashT = 60; G.charge2 = (G.charge2 || 0) + 0.1; if (G.charge2 >= 1) { G.charge2 = 0; charge(1); } sound.sample('boss', 0.35, 1, 0.14); if (e.hp <= 0) bossDown(); }
  else if (e.hp <= 0) killFoe(e, true); else { e.push = 9; sound.beep(620, 25, 0.02); }
}
function charge(n) { const a = G.P.active; if (a) { const was = G.charge; G.charge = Math.min(a.active.charge, G.charge + n * G.P.chargeMult); if (was < a.active.charge && G.charge >= a.active.charge) sound.jingle([784, 1046]); itemHud(); } }
function sparks(x, y, z, n, col) { for (let i = 0; i < n; i++) G.fx.push({ kind: 'spark', x, y, z, vx: rand(-190, 190), vy: rand(-90, 120), vz: rand(-20, 260), r: rand(7, 17), col, age: 0, life: rand(200, 480) }); }
const puff = (x, y, r = 12, col = '#e8cfa8') => G.fx.push({ kind: 'puff', x, y, z: 4, vx: rand(-16, 16), vy: rand(10, 40), vz: rand(12, 40), r, col, age: 0, life: rand(380, 700) });
const ring = (x, y, z, r, col, life = 420) => G.fx.push({ kind: 'ring', x, y, z, vx: 0, vy: 0, vz: 0, r, col, age: 0, life });

function killFoe(e, mine) {
  drop1(G.foes, e);
  G.fallen.push({ x: e.x, y: e.y, z: 2, vx: rand(-90, 90), vy: -rand(120, 230), vz: rand(230, 340), rot: 0, spin: rand(-7, 7), a: 1, age: 0, sh: view.soldier(e.role, e.step, 0) }); // knocked back, dissolving into time
  sparks(e.x, e.y, 60, 9, pick(['#ffd23b', '#ff4fd8', '#4ff0ff'])); ring(e.x, e.y, 50, 70, '#4ff0ff', 300); sound.sample('hit', 0.45); sound.boom(80, 0.05);
  if (!mine) return;
  if (G.P.dynamite && !G.blasting) after(90, () => { G.blasting = true; blast(e.x, e.y, G.P.dynamite, 1.2 * dmgNow(), 0.5, G.P.dynamiteBurns); G.blasting = false; }); // a blast's own victims don't blow up too

  G.kills++; score(100 * (eraNo() + 1) * ROLES[e.role].score); charge(1);
  const roll = Math.random(), c = COIN_CHANCE * G.P.coinChance;
  if (roll < c || ROLES[e.role].coin) drop('coin', e.x, e.y); else if (roll < c + 0.03) drop('donut', e.x, e.y);
}
function drop(kind, x, y, o) { G.picks.push({ kind, x: clamp(x, LO() + 30, HI() - 30), y, z: 40, vx: rand(-40, 40), vy: 110, vz: 240, age: 0, ...o }); }
function score(n) { G.score += n; hud(); }

// ---- enemies ----
const toMe = (x, y) => Math.atan2(G.me.x - x, G.me.y - y); // 0 = straight at the camera
function shoot(x, y, kind, speed, a) { G.shots.push({ x, y, kind, vx: Math.sin(a) * speed, vy: Math.cos(a) * speed }); }
const easeOut = k => 1 - (1 - k) ** 3;
function moveFoes(dt) {
  const sway = Math.sin(G.et / (900 * wide(0.3))) * 46 * wide(), S = G.diff.shotSpeed;
  for (const e of [...G.foes]) {
    const ox = e.x, oy = e.y;
    if (e.mode === 'hold') { const k = clamp((G.et2(e.born)) / e.ms, 0, 1); e.settled = k >= 1; e.x = lerp(e.fromX, e.homeX + sway, easeOut(k)); e.y = lerp(e.fromY, e.homeY + Math.sin(G.et / 600 + e.homeX) * 5, easeOut(k)); }
    else if (e.mode === 'stream') { e.age += dt; e.y = -520 + (e.age < 1.2 ? e.age * 430 : 516 + (e.age - 1.2) * 150); const k = clamp((e.y + 400) / 500, 0, 1); e.x = 300 + k * e.side * (Math.sin(e.age * 1.6 + e.phase) * 215 * wide(0.5) + 90 * wide() - 90); if (e.y > 980) { drop1(G.foes, e); continue; } }
    else if (e.dive) { e.x += e.dvx * dt; e.y += e.dvy * dt; if (Math.random() < dt * 22) puff(e.x, e.y); if (e.y > 990) { if (e.homeX === undefined) { drop1(G.foes, e); continue; } Object.assign(e, { mode: 'hold', dive: false, fromX: e.homeX, fromY: -560, born: G.et, ms: 1900 }); } }
    e.push = Math.max(0, (e.push || 0) - dt * 60);
    e.vx = lerp(e.vx, (e.x - ox) / Math.max(dt, 0.001), 0.2); e.step += Math.max(0.5, Math.hypot(e.x - ox, (e.y - oy) || 0) / Math.max(dt, 0.001) / 190) * dt; e.z = 0;
    if (e.windup && G.et >= e.windup) { const vy = 440; Object.assign(e, { windup: 0, mode: 'run', dive: true, dvy: vy, dvx: clamp((G.me.x - e.x) * vy / Math.max(200, G.me.y - e.y), -420, 420) }); sound.beep(280, 90, 0.03, 180); }
    if (e.snipeAt && G.et >= e.snipeAt) { e.snipeAt = 0; shoot(e.x, e.y + 44, land.aim, S * 1.4, toMe(e.x, e.y + 44)); sound.beep(1400, 50, 0.02, 500); }
    const m = G.me; e.face = lerp(e.face || 0, clamp(-toMe(e.x, e.y), -0.7, 0.7) * (e.mode === 'stream' ? 0.4 : 0.8), 0.08); // they turn to face Vega
    if (!m.gone && Math.hypot(e.x - m.x, e.y - m.y) < HIT[e.role] + HIT.vega - 5 && hitMe()) killFoe(e, false);
  }
  if (G.me.gone) return;
  const press = (1 + 0.2 * eraNo() + 0.04 * ((G.stage - 1) % STAGES_PER_ERA)) * G.diff.fire * wide(0.25) * (G.stage < 5 ? 0.75 : 1); // the first waves go easy
  if (G.t > G.nextCharge) { G.nextCharge = G.t + 1500 / G.diff.fire; const e = pick(G.foes.filter(x => x.role === 'C' && !x.windup && !x.dive && (x.settled || x.mode === 'stream' && x.y > 60 && x.y < 400))); if (e) e.windup = G.et + 420; }
  if (G.t > G.nextShot) {
    const can = G.foes.filter(x => x.role !== 'C' && !x.snipeAt && x.y > 0 && x.y < 620); G.nextShot = G.t + (can.length ? 1000 : 300) / press; const e = pick(can); if (!e) return;
    const lob = clamp(toMe(e.x, e.y) * 0.5, -0.5, 0.5);
    if (e.role === 'S') e.snipeAt = G.et + 520; else if (e.role === 'H') for (const d of [-0.3, 0, 0.3]) shoot(e.x, e.y + 44, land.heavy, S * 0.9, lob + d); else shoot(e.x + land.hand[0], e.y + land.hand[1], land.lob, S, lob);
  }
}

function spawnBoss(main) {
  const cfg = main ? E.boss : E.mid, hp = bossHealth(main, eraNo(), G.diff);
  banner(cfg.name.replace('\n', ' '), 2200, '#ff5a6a');
  G.boss = { cfg, main, x: 300, y: -640, hp, maxHp: hp, phase: 0, step: 0, age: 0, wind: 0, run: 0.01, hurtT: 0, flashT: 0, born: G.t, ready: false, sweep: 1, role: 'B' };
  G.nextCharge = Infinity; bossHud();
}
function moveBoss(dt) {
  const b = G.boss; if (!b) return; const cfg = b.cfg, sp = G.diff.shotSpeed / 250;
  b.age += dt * 1000; b.hurtT -= dt * 1000; b.flashT -= dt * 1000; const ox = b.x;
  if (!b.ready) { const k = clamp((G.t - b.born) / 2600, 0, 1); b.y = lerp(-640, 190, easeOut(k)); b.run += dt * 1.5; if (Math.random() < dt * 14) puff(b.x + rand(-40, 40), b.y, 18); if (k === 1) { b.ready = true; b.run = 0; b.readyAt = G.et; b.next = G.t + 900; say(cfg.taunts[0]); view.shake(0.5); sound.boom(260, 0.14); } return; }
  if (b.dash) { dashBoss(b, dt); b.a = 1; }
  else if (cfg.move === 'teleport') { // goes under, comes up somewhere else
    const k = G.t - (b.jumpAt ??= G.t + 2600); b.a = k < 0 ? 1 : k < 380 ? 1 - k / 380 : k < 760 ? (k - 380) / 380 : 1;
    if (k >= 380 && !b.jumped) { b.jumped = 1; b.x = clamp(300 + rand(-1, 1) * (HALF - 90), LO() + 90, HI() - 90); b.y = rand(170, 250); for (let i = 0; i < 12; i++) puff(b.x + rand(-70, 70), b.y + rand(-50, 50), 18, land.splash ?? '#c8b8ff'); }
    if (k >= 760) { b.jumpAt = G.t + 2600 + rand(0, 900); b.jumped = 0; } b.y += (190 + Math.sin(G.et / 700) * 8 - b.y) * Math.min(1, dt); }
  else { const k = G.et - b.readyAt, hover = cfg.move === 'hover', x = 300 + Math.sin(k / ((hover ? 2100 : 1300) * wide(0.4))) * (hover ? 130 : 185) * wide(), e = Math.min(1, dt * 4); b.x += (x - b.x) * e; b.y += (190 + (hover ? Math.sin(k / 800) * 18 : 0) - b.y) * e; }
  b.tilt = lerp(b.tilt || 0, clamp((b.x - ox) / Math.max(dt, 0.001) * 0.0003, -0.09, 0.09), 0.1);
  b.wind = clamp(b.wind + (b.windTo ? 5 : -4) * dt, 0, 1); if (b.windTo && G.t > b.windTo) b.windTo = 0;
  const n = cfg.phases.length, ph = Math.min(n - 1, Math.floor((1 - b.hp / b.maxHp) * n));
  if (ph > b.phase) { Object.assign(b, { phase: ph, step: 0, stream: null, next: G.t + 1500, hurtT: 700 }); G.shots = []; G.marks = []; G.lanes = []; say(cfg.taunts[ph]); view.shake(0.6); ring(b.x, b.y, 120, 260, '#ff4fd8', 700); sound.jingle([392, 330, 262]); }
  const st = b.stream; if (st && G.t >= st.next) { st.fn(st.i++); st.next += st.every; if (st.i >= st.count) b.stream = null; }
  if (G.t > b.next && !b.stream && !b.dash && !G.me.gone) { const list = cfg.phases[b.phase], [name, arg] = list[b.step++ % list.length].split(':'); b.windTo = G.t + 420; b.next = Infinity; after(420, () => { if (G.boss === b) b.next = G.t + bossAttack(b, name, arg, sp) + (1000 - 200 * b.phase) / G.diff.fire; }); }
  const m = G.me; if (!m.gone && Math.hypot(b.x - m.x, b.y - m.y) < HIT.boss + HIT.vega - 8 && (b.a ?? 1) > 0.7) hitMe();
}
function dashBoss(b, dt) { // shakes, then runs right down the road at Vega and back
  const d = b.dash, k = G.t - d.at; b.run += dt * 2.6;
  if (k < 0) { b.run = 0.01; b.x += rand(-3, 3); return; }
  if (Math.random() < dt * 40) puff(b.x + rand(-50, 50), b.y, 20);
  if (k < 620) { const e = (k / 620) ** 2; b.x = lerp(d.x, d.tx, e); b.y = lerp(d.y, d.ty, e); if (!d.hit && k > 560) { d.hit = 1; view.shake(0.8); ring(d.tx, d.ty, 6, 200, '#ffd23b'); sound.boom(260, 0.16); } } else if (k > 860) { const e = clamp((k - 860) / 700, 0, 1); b.x = lerp(d.tx, d.x, e); b.y = lerp(d.ty, d.y, e); if (e === 1) { b.dash = null; b.run = 0; } }
}
function bossAttack(b, name, arg, sp) {
  const name0 = arg || b.cfg.shot, kind = SHOT_NAME[name0] ?? name0, y = b.y + 70, ticks = (count, every, fn) => { b.stream = { count, every, i: 0, next: G.t, fn }; return count * every; }; sound.beep(180, 120, 0.04, 90);
  switch (name) {
    case 'fan': { const n = 5 + b.phase; for (let i = 0; i < n; i++) shoot(b.x, y, kind, 220 * sp, -0.8 + 1.6 * i / (n - 1)); return 400; }
    case 'aimed': return ticks(3 + b.phase, 160, () => { if (!G.me.gone) shoot(b.x, b.y + 70, kind, 320 * sp, toMe(b.x, b.y + 70)); });
    case 'ring': { const n = 14 + 4 * b.phase, off = Math.random(); for (let i = 0; i < n; i++) shoot(b.x, b.y, kind, 200 * sp, (i + off) / n * TAU); ring(b.x, b.y, 80, 240, '#ff4fd8'); view.shake(0.3); return 600; }
    case 'spiral': return ticks(24, 85, i => { for (const a of [0, Math.PI]) shoot(b.x, b.y, kind, 190 * sp, i * 0.33 + a); });
    case 'sweep': { const dir = b.sweep = -b.sweep; return ticks(16, 95, i => shoot(b.x + dir * (i - 7.5) * 1.5, y, kind, 300 * sp, dir * (-0.95 + 1.9 * i / 15))); }
    case 'mortar': return ticks(2 + b.phase, 380, () => { const x = clamp(G.me.x + rand(-50, 50), LO() + 40, HI() - 40), my = clamp(G.me.y + rand(-50, 30), 440, 860); G.marks.push({ x, y: my, r: 46, born: G.t, life: 1050 }); G.shots.push({ kind, x, y: my, z: 1000, vx: 0, vy: 0, vz: -1000 / 1.05, fall: true, big: true, burst: 6, sp: 170 * sp }); }) + 900;
    case 'lanes': { const w = 92, n = Math.floor(HALF * 2 / w), all = [...Array(n).keys()], mine = clamp(Math.floor((G.me.x - LO()) / (HALF * 2 / n)), 0, n - 1), hit = new Set([mine]); while (hit.size < Math.min(n - 2, Math.round((2 + b.phase) * wide(0.8)))) hit.add(pick(all)); for (const i of hit) G.lanes.push({ x: LO() + (i + 0.5) * HALF * 2 / n, w, born: G.t, at: G.t + 950, end: G.t + 1350 }); return 1500; }
    case 'wall': { const n = Math.round(HALF / 25), gap = Math.random() * 10 | 0; for (let i = 0; i < n; i++) if ((i - gap + 12) % 12 > 1) shoot(LO() + 25 + i * 50, b.y + 40, kind, 170 * sp, 0); return 900; }
    case 'rain': return ticks(11, 150, () => { const x = clamp(G.me.x + rand(-210, 210), LO() + 40, HI() - 40), ry = clamp(G.me.y + rand(-150, 110), 470, 860); G.marks.push({ x, y: ry, r: 38, born: G.t, life: 950 }); G.shots.push({ kind, x, y: ry, z: 1000, vx: 0, vy: 0, vz: -1000 / 0.95, fall: true }); });
    case 'charge': b.dash = { at: G.t + 480, x: b.x, y: b.y, tx: clamp(G.me.x, LO() + 70, HI() - 70), ty: Math.min(G.me.y, 850) }; say(land.yell[+b.main], 700); return 2100;
    case 'summon': { const role = arg || 'G', n = Math.min(role === 'H' ? 2 : 3 + b.phase, 8 - G.foes.length); for (let i = 0; i < n; i++) { const x = 300 + (i - (n - 1) / 2) * 110 * wide(0.6), from = i % 2 ? HI() + 190 : LO() - 190; foe(from, 330, role, { mode: 'hold', homeX: x, homeY: 385, fromX: from, fromY: 330, born: G.et + i * 90, ms: 1200 }); } G.nextCharge = G.t + 2000; return 1000; }
  }
  return 0;
}
const say = (text, ms = 2600) => { G.say = { text, until: G.clock + ms }; };

function bossDown() {
  const b = G.boss; G.boss = null; G.dying = b; b.hurtT = 9999; b.dash = null; G.shots = []; G.marks = []; G.lanes = []; G.say = null; bossHud();
  G.fallen.push({ x: b.x, y: b.y, z: 0, vx: 0, vy: 0, vz: 0, rot: 0, spin: 0, a: 1, age: 0, slow: true, sh: view.bossPic(b) });
  for (const e of [...G.foes]) killFoe(e, false);
  score((b.main ? 5000 : 2500) * (eraNo() + 1)); if (b.main && eraNo() % 2 && G.packRows < BAG_ROWS) G.packRows++;
  view.shake(1.2); sound.sample('blast', 1, 0.6, 0); sound.play(null);
  for (let i = 0; i < 8; i++) after(i * 130, () => { const x = b.x + rand(-60, 60), y = b.y + rand(-10, 20); sparks(x, y, rand(30, 220), 14, pick(['#ffd23b', '#ff7a2a', '#ff4fd8'])); ring(x, y, rand(40, 200), 130, '#ffb040'); sound.boom(220, 0.12); });
  after(1100, () => { for (let i = 0; i < (b.main ? 18 : 10); i++) drop('coin', b.x + rand(-50, 50), b.y + rand(-20, 30), { vx: rand(-130, 130), vy: rand(20, 190), vz: rand(200, 420) }); drop(b.main ? 'core' : 'coffee', b.x, b.y); after(2300, levelCleared); });
}
function levelCleared() {
  if (G.over) return; G.vacuum = true; if (G.P.regen) G.hp = Math.min(G.P.maxHp, G.hp + G.P.regen); if (G.P.stageShield) G.shield = G.P.shieldMax;
  after(1500, () => { if (G.over) return; for (const p of [...G.picks]) take(p); G.vacuum = false; if (G.stage >= FINAL_STAGE) return endRun(true); openShop(); });
}
function take(p) {
  drop1(G.picks, p); const m = G.me;
  if (p.kind === 'coin') { G.coins += G.P.coinMult; sound.beep(1500, 40, 0.025, 1900); sparks(m.x, m.y, 60, 2, '#ffd23b'); }
  else if (p.kind === 'donut') { G.hp = Math.min(G.P.maxHp, G.hp + 1); float('+1 HP', m.x, m.y, '#ff7ac8'); sound.jingle([659, 988]); }
  else if (p.kind === 'coffee') { G.hp = G.P.maxHp; banner('COFFEE BREAK!\nFULL HEALTH', 1300, '#ff7ac8'); sound.jingle([523, 784, 1046]); }
  else { G.hp = G.P.maxHp; score(2000); banner(`${E.part}!\nTIME DRIVE PART`, 1800, '#ff8ae8'); sound.jingle([523, 659, 784, 1046, 1318]); ring(m.x, m.y, 60, 300, '#ff4fd8', 800); }
  hud();
}

function hitMe() { // true if something really touched Vega (even if it was blocked)
  const m = G.me; if (m.gone || G.t < G.invulnUntil || G.t < G.guardUntil || G.over) return false;
  if (G.shield > 0) { G.shield--; G.invulnUntil = G.t + 600; float('BLOCKED', m.x, m.y, '#4ff0ff'); ring(m.x, m.y, 60, 130, '#4ff0ff'); sound.sample('block', 0.7); hud(); return true; }
  if (Math.random() < G.P.armor) { G.invulnUntil = G.t + 600; float('CLANG!', m.x, m.y, '#d8e0f0'); sound.sample('block', 0.6, 1.3); return true; }
  G.hp--; G.lost++; sparks(m.x, m.y, 20, 18, '#ff4f6a'); view.shake(0.7); view.hurt(); sound.sample('hurt', 0.9, 0.85); sound.boom(300, 0.12); hud();
  if (G.hp <= 0) { G.over = true; m.gone = true; G.fallen.push({ x: m.x, y: m.y, z: 0, vx: 0, vy: -60, vz: 320, rot: 0, spin: 6, a: 1, age: 0, slow: true, sh: view.hero(m) }); sparks(m.x, m.y, 60, 40, '#4ff0ff'); sound.play(null); setTimeout(() => endRun(false), 1500); return true; }
  G.invulnUntil = G.t + G.P.invuln; return true;
}

// ---- the active item ----
function useItem() {
  const a = G.P?.active; if (!G.on || G.over || !a || G.charge < a.active.charge || !G.waveOn && !G.boss) return;
  const fx = a.active.effect; if (fx === 'skip' && G.boss) return void float('NOT ON BOSSES', G.me.x, G.me.y, '#ff9a9a');
  G.charge = 0; itemHud(); sound.jingle([523, 784, 1318]);
  if (fx === 'clear') { view.shake(1.1); sound.sample('blast', 1, 0.8, 0); for (let i = 0; i < 9; i++) after(i * 70, () => { const x = rand(LO() + 60, HI() - 60), y = rand(90, 480); ring(x, y, 20, 190, '#ffb040', 500); sparks(x, y, 40, 16, '#ff9a3a'); sound.boom(180, 0.1); }); for (const e of [...G.foes]) if (e.y > -300) killFoe(e, true); if (G.boss?.ready) hurtFoe(G.boss, G.boss.maxHp * 0.12); G.shots = []; }
  else if (fx === 'skip') { G.timers = G.timers.filter(t => t.keep); G.left = 0; for (const e of [...G.foes]) killFoe(e, false); G.shots = []; G.streakTo = 1; after(700, () => { G.streakTo = 0; }); }
  else if (fx === 'trebuchet') { const near = f => G.foes.filter(e => Math.hypot(e.x - f.x, e.y - f.y) < 170).length, t = G.boss?.ready ? G.boss : [...G.foes].filter(e => e.y > 0).sort((a, b) => near(b) - near(a))[0] ?? { x: 300, y: 260 }, { x, y } = t; G.shots.push({ kind: 'boulder', x, y, z: 1000, vx: 0, vy: 0, vz: -1100, fall: true, big: true, mine: () => { blast(x, y, 175, 9 * dmgNow(), 0); if (G.boss?.ready) hurtFoe(G.boss, G.boss.maxHp * 0.12); view.shake(1); sound.sample('blast', 1, 0.7, 0); } }); }
  else if (fx === 'broadside') { const n = G.P.broadside; for (let i = 0; i < n; i++) ball(-1 + 2 * i / (n - 1), 3 * dmgNow()); view.shake(0.6); sound.sample('blast', 0.9, 0.9, 0); }
  else if (fx === 'stampede') { const n = Math.round(HALF * 2 / 95); for (let i = 0; i < n; i++) G.bulls.push({ x: LO() + (i + 0.5) * HALF * 2 / n + rand(-14, 14), y: 960 + rand(0, 260), vy: -rand(560, 660), p: Math.random(), hit: new Set() }); view.shake(0.5); for (let i = 0; i < 8; i++) after(i * 150, () => sound.boom(110, 0.07)); }
  else if (fx === 'freeze') { G.frozenUntil = G.t + 5000; G.shots = []; G.marks = []; }
  else if (SPECIALS[fx]) SPECIALS[fx]();
  else if (fx === 'invuln') { G.guardUntil = G.t + G.P.testudoMs; if (G.P.testudoShield) G.shield = G.P.shieldMax; }
}

// ---- every frame ----
G.et = 0; G.et2 = born => G.et - born; // et: the enemies' clock, which stops while they're frozen
function step(dt) {
  G.clock += dt * 1000; G.streak += ((G.streakTo || 0) - G.streak) * Math.min(1, dt * 6);
  const speed = ROAD_SPEED * (1 + G.streak * 9); G.scroll += speed * dt; for (const p of G.props) p.y += speed * dt; G.props = G.props.filter(p => p.y < 1400); growSide(-2300);
  for (const m of G.motes) { m.y -= dt * (0.02 + m.z * 0.04); m.x += dt * Math.sin(G.clock / 900 + m.k) * 0.02; if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); } }
  const age = list => { for (const f of [...list]) { f.age += dt * 1000; if (f.age > (f.life ?? 900)) drop1(list, f); } };
  for (const f of G.fx) { f.x += f.vx * dt; f.y += f.vy * dt; f.z = Math.max(0, f.z + f.vz * dt); if (f.kind === 'spark') f.vz -= 620 * dt; } age(G.fx); age(G.floats);
  for (const f of [...G.fallen]) { f.age += dt * 1000; f.x += f.vx * dt; f.y += f.vy * dt; f.z = Math.max(0, f.z + f.vz * dt); f.vz -= 760 * dt; f.rot += f.spin * dt * (f.z > 0); f.a = clamp(1 - (f.age - (f.slow ? 700 : 260)) / 500, 0, 1); if (!f.a) drop1(G.fallen, f); }
  if (G.banner && G.clock > G.banner.born + G.banner.ms) G.banner = null; if (G.say && G.clock > G.say.until) G.say = null;
  if (!G.on) return;
  G.t += dt * 1000; const m = G.me, P = G.P; G.frozen = G.t < G.frozenUntil; G.guard = G.t < G.guardUntil; if (!G.frozen) G.et += dt * 1000;
  for (const t of G.timers.filter(t => t.at <= G.t)) { drop1(G.timers, t); t.fn(); }
  if (!G.on) return;

  if (!m.gone) {
    const k = keys, sp = P.moveSpeed * wide(0.35) * (G.t < G.nitroUntil ? 2 : 1); if (G.t < G.nitroUntil && Math.random() < dt * 40) puff(m.x + rand(-12, 12), m.y + 26, 9, '#ff9a3a'); if (k.x || k.y) aim(m.tx + k.x * sp * dt, m.ty + k.y * sp * dt);
    const dx = m.tx - m.x, dy = m.ty - m.y, d = Math.hypot(dx, dy), s = sp * dt, ox = m.x; if (d > s) { m.x += dx / d * s; m.y += dy / d * s; } else { m.x = m.tx; m.y = m.ty; }
    const v = (m.x - ox) / Math.max(dt, 0.001); m.lean += (clamp(v / 330, -1, 1) - m.lean) * Math.min(1, dt * 12); m.p = (m.p + dt * (1.5 + Math.abs(v) / 420)) % 1; m.kick = Math.max(0, m.kick - dt * 9); m.shield = G.shield;
    const f = Math.floor(m.p * 2); if (f !== m.foot) { m.foot = f; puff(m.x + (f ? 9 : -9), m.y + 6, 7); }
    for (const w of G.partners) { const e = Math.min(1, dt * 8), wx = w.x; w.x += (clamp(m.x - 66, LO(), HI()) - w.x) * e; w.y += (m.y + 12 - w.y) * e; w.lean += (clamp((w.x - wx) / Math.max(dt, 0.001) / 330, -1, 1) - w.lean) * e; w.p = (w.p + dt * 1.7) % 1; w.kick = Math.max(0, w.kick - dt * 9); }
    if (G.waveOn || G.boss?.ready) { fire(); gadgets(dt); }
  }
  if (G.shield < P.shieldMax) { if (G.t >= G.shieldAt) { G.shield++; G.shieldAt = G.t + P.shieldRecharge; hud(); sound.beep(700, 80, 0.03, 1200); } } else G.shieldAt = G.t + P.shieldRecharge;
  for (const e of G.foes) e.hitT -= dt * 1000;
  if (!G.frozen) { moveFoes(dt); moveBoss(dt); } else if (G.boss) { G.boss.flashT -= dt * 1000; if (G.boss.next < Infinity) G.boss.next += dt * 1000; if (G.boss.stream) G.boss.stream.next += dt * 1000; if (G.boss.dash) G.boss.dash.at += dt * 1000; if (!G.boss.ready) G.boss.born += dt * 1000; }

  gadgetsMove(dt);
  for (const b of [...G.bolts]) {
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.bounce > 0) { const side = b.x < LO() - 26 && b.vx < 0 || b.x > HI() + 26 && b.vx > 0, top = b.y < 6 && b.vy < 0; if (side) b.vx *= -1; if (top) b.vy *= -1; if (side || top) { b.bounce--; b.hit.clear(); sound.beep(1900, 20, 0.012); } }
    if (b.y > 1000 || b.y < -60 || b.x < LO() - 120 || b.x > HI() + 120) { drop1(G.bolts, b); continue; }
    for (const e of G.boss?.ready ? [...G.foes, G.boss] : [...G.foes]) { const boss = e === G.boss; if (b.hit.has(e) || boss && (e.a ?? 1) < 0.4 || Math.hypot(b.x - e.x, b.y - e.y) > (boss ? HIT.boss : HIT[e.role]) + 5) continue; b.hit.add(e); if (b.blast) { drop1(G.bolts, b); blast(b.x, b.y, b.blast, b.dmg, b.kind === 'myball' ? G.P.cannonBossMult : 1, b.burns); break; } hurtFoe(e, b.dmg, b); if (b.pierce > 0) { b.pierce--; if (!b.arrow && !b.keep) b.dmg *= PIERCE_KEEP; } else { drop1(G.bolts, b); break; } }
  }
  if (!G.frozen) for (const s of [...G.shots]) {
    s.x += s.vx * dt; s.y += s.vy * dt; if (s.fall) { s.z += s.vz * dt; if (s.z <= 30) { drop1(G.shots, s); if (s.mine) { s.mine(); continue; } for (let i = 0; i < 4; i++) puff(s.x, s.y, 11); ring(s.x, s.y, 4, s.big ? 90 : 60, '#ff7a9a', 260); for (let i = 0; i < (s.burst || 0); i++) shoot(s.x, s.y, land.shard ?? s.kind, s.sp, (i + 0.5) / s.burst * TAU); sound.beep(150, 60, 0.04, 60); if (!m.gone && Math.hypot(s.x - m.x, s.y - m.y) < (s.big ? 46 : 38) + HIT.vega * 0.5) hitMe(); } continue; }
    if (s.y > 1010 || s.y < -200 || s.x < LO() - 90 || s.x > HI() + 90) drop1(G.shots, s); else if (!m.gone && Math.hypot(s.x - m.x, s.y - m.y) < HIT.vega + SHOT_R && hitMe()) drop1(G.shots, s);
  }
  for (const l of G.lanes) if (G.t >= l.at) { if (!l.hit) { l.hit = 1; view.shake(0.35); sound.boom(150, 0.08); } if (G.t < l.end && !m.gone && Math.abs(m.x - l.x) < l.w / 2 + HIT.vega - 6) hitMe(); }
  G.lanes = G.lanes.filter(l => G.t < l.end + 160);
  for (const b of G.bulls) { b.y += b.vy * dt; b.p = (b.p + dt * 2.6) % 1; if (Math.random() < dt * 10) puff(b.x, b.y + 30, 14); for (const e of G.boss?.ready ? [...G.foes, G.boss] : [...G.foes]) if (!b.hit.has(e) && Math.hypot(e.x - b.x, e.y - b.y) < 40 + (e === G.boss ? HIT.boss : HIT[e.role])) { b.hit.add(e); hurtFoe(e, e === G.boss ? G.boss.maxHp * 0.035 * Math.min(1.5, G.P.stampedeMult) : 8 * dmgNow() * G.P.stampedeMult); } }
  G.bulls = G.bulls.filter(b => b.y > -120);
  G.marks = G.marks.filter(k => G.t < k.born + k.life);
  for (const p of [...G.picks]) {
    p.age += dt * 1000; const d = Math.hypot(p.x - m.x, p.y - m.y), pull = !m.gone && (G.vacuum || p.age > 500 && (p.kind === 'coffee' || p.kind === 'core' || p.kind === 'coin' && d < P.magnet));
    p.z = Math.max(0, p.z + p.vz * dt); p.vz -= 780 * dt; if (p.z === 0 && p.vz < -90) p.vz *= -0.45; if (pull) { const s = 520 * dt; p.x += (m.x - p.x) / Math.max(d, 1) * Math.min(s, d); p.y += (m.y - p.y) / Math.max(d, 1) * Math.min(s, d); } else { p.x = clamp(p.x + p.vx * dt, LO() + 20, HI() - 20); p.y += p.vy * dt; p.vy += (110 - p.vy) * dt * 2; }
    if (!m.gone && d < 36) take(p); else if (p.y > 1010) drop1(G.picks, p);
  }
  if (G.waveOn && !G.left && !G.foes.length && !G.over) { G.waveOn = false; G.coins += (2 + eraNo()) * P.coinMult; hud(); if (P.o2Every && G.stage % P.o2Every === 0) G.hp = Math.min(P.maxHp, G.hp + 1); after(900, () => { if (!G.over) startStage(G.stage + 1); }); }
  bossHud();
}
const aim = (x, y) => { if (G.me) { G.me.tx = clamp(x, LO() - 2, HI() + 2); G.me.ty = clamp(y, 460, 862); } };

// ---- the shop's stock ----
// Each timeline sells its own gear (up to 2 cards). Gear you carry from other timelines can be upgraded anywhere: one
// such card comes up half the time. General gear fills the rest.
function rollOffers() {
  const open = UPGRADES.filter(u => (G.owned[u.id] || 0) < u.max), mixUp = a => a.map(u => [Math.random(), u]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const local = mixUp(open.filter(u => u.era === E.id)).slice(0, 2), carried = Math.random() < 0.5 ? mixUp(open.filter(u => u.era && u.era !== E.id && G.owned[u.id])).slice(0, 1) : [];
  return [...local, ...carried, ...mixUp(open.filter(u => !u.era))].slice(0, 4);
}
// The backpack keeps the places you gave things. G.pack = { id: [[x, y], ...] }
const shapeOfGear = (id, tier = G.owned[id]) => gearCells(id, tier), overlaps = (a, b) => a.some(([x, y]) => b.some(c => c[0] === x && c[1] === y));
const inBag = cells => cells.every(([x, y]) => x >= 0 && y >= 0 && x < BACKPACK.w && y < G.packRows);
const everywhere = cells => turns(cells).flatMap(t => Array.from({ length: G.packRows * BACKPACK.w }, (_, i) => t.map(([x, y]) => [x + i % BACKPACK.w, y + Math.floor(i / BACKPACK.w)]))).filter(inBag);
// Everything in `owned` packed: what's in `keep` stays put and the rest fits round it; failing that, all of it is repacked.
function packed(owned, keep = {}) {
  const ids = Object.keys(owned).filter(id => UPGRADE[id].shape), piece = id => ({ id, cells: shapeOfGear(id, owned[id]) }), kept = ids.filter(id => keep[id]), stay = Object.fromEntries(kept.map(id => [id, keep[id]]));
  for (const id of kept) { // a new tier is a tile bigger: it grows where it lies if there's room, or else finds a new place
    const { cells } = piece(id); if (cells.length === keep[id].length) continue; delete stay[id]; const full = Object.values(stay).flat();
    const at = everywhere(cells).find(c => keep[id].every(q => overlaps([q], c)) && !overlaps(c, full)); if (at) stay[id] = at;
  }
  const rest = pack(ids.filter(id => !stay[id]).map(piece), BACKPACK.w, G.packRows, Object.values(stay).flat());
  return rest ? { ...stay, ...rest } : pack(ids.map(piece), BACKPACK.w, G.packRows);
}
// Put one piece on these cells. Whatever is there moves over: into the space just left if it can, or any other. Returns the new pack or null.
function placed(id, cells) {
  if (!inBag(cells)) return null; const stay = { [id]: cells }, moved = [];
  for (const [o, c] of Object.entries(G.pack)) if (o !== id) overlaps(c, cells) ? moved.push(o) : (stay[o] = c);
  const rest = pack(moved.map(o => ({ id: o, cells: shapeOfGear(o) })), BACKPACK.w, G.packRows, Object.values(stay).flat()); if (rest) return { ...stay, ...rest };
  const all = pack(Object.keys(G.pack).filter(o => o !== id).map(o => ({ id: o, cells: shapeOfGear(o) })), BACKPACK.w, G.packRows, cells); return all && { [id]: cells, ...all };
}
const corner = cells => [Math.min(...cells.map(c => c[0])), Math.min(...cells.map(c => c[1]))];
const atCorner = cells => { const [x, y] = corner(cells); return cells.map(c => [c[0] - x, c[1] - y]).sort((a, b) => a[1] - b[1] || a[0] - b[0]); };
const turned = cells => { const all = turns(shapeOfGear(cells.id)), i = all.findIndex(t => String(t) === String(atCorner(cells.at))); return all[(i + 1) % all.length]; };
function turnPiece(id) { // round in place, or as near as it will go
  const now = G.pack[id], t = turned({ id, at: now }), [x0, y0] = corner(now), spots = []; for (let y = 0; y < G.packRows; y++) for (let x = 0; x < BACKPACK.w; x++) spots.push([x, y]);
  spots.sort((a, b) => Math.hypot(a[0] - x0, a[1] - y0) - Math.hypot(b[0] - x0, b[1] - y0));
  for (const [x, y] of spots) { const p = placed(id, t.map(c => [c[0] + x, c[1] + y])); if (p) { G.pack = p; return true; } } return false;
}
// Where something new would go, turned the way you turned it on its card if there's room for that. Returns the whole pack or null.
function spotFor(u, turn = 0) {
  const all = turns(shapeOfGear(u.id)), t = all[turn % all.length], full = Object.values(G.pack).flat();
  for (let y = 0; y < G.packRows; y++) for (let x = 0; x < BACKPACK.w; x++) { const c = t.map(q => [q[0] + x, q[1] + y]); if (inBag(c) && !overlaps(c, full)) return { ...G.pack, [u.id]: c }; }
  return packed({ ...G.owned, [u.id]: 1 }, G.pack);
}
function buy(u, at) { // at: the pack to end up with, if it was dragged in
  const cost = priceOf(u, G.owned); if (G.coins < cost) return 'coins';
  const next = { ...G.owned, [u.id]: (G.owned[u.id] || 0) + 1 }; if (u.active) for (const o of UPGRADES) if (o.active && o !== u && next[o.id]) { G.coins += Math.floor(G.spent[o.id] / 2); delete next[o.id]; delete G.spent[o.id]; G.charge = 0; }
  const p = at ?? packed(next, G.pack); if (!p) return 'room';
  G.coins -= cost; G.spent[u.id] = (G.spent[u.id] || 0) + cost; G.owned = G.me.gear = next; G.pack = p; const fresh = refresh(); if (u.heal) G.hp = Math.min(G.P.maxHp, G.hp + u.heal); return fresh;
}
function sell(id) { G.coins += Math.floor(G.spent[id] / 2); delete G.spent[id]; const next = { ...G.owned }; delete next[id]; G.owned = G.me.gear = next; G.pack = packed(next, G.pack) ?? Object.fromEntries(Object.entries(G.pack).filter(([o]) => o !== id)); if (UPGRADE[id].active) G.charge = 0; refresh(); }
