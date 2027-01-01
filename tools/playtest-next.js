// Plays the rebuild (next/) in a headless browser. A bot dodges, shops at random and plays on; any page error fails.
//   node tools/playtest-next.js [rules|bag|worlds|gear|scenery|long|screens]      (NODE_PATH must reach playwright; SHOTS=dir saves pictures)
const { chromium } = require('playwright'), path = require('path');
const ROOT = path.join(__dirname, '..'), part = process.argv[2], bad = [];
const ok = (c, s) => { console.log(`${c ? 'ok  ' : 'FAIL'} ${s}`); if (!c) bad.push(s); };
// Runs in the page: plays waves fast, with no drawing, until the run ends or `until` waves are done.
function bot({ diff, until, god, from }) {
  newRun(diff, from); show('play'); const log = { boss: [], power: [], coins: [], bought: 0 }; let start = 0, was = null, ticks = 0; const real = setTimeout; window.setTimeout = f => { f(); return 0; };
  while (ticks++ < 60 * 60 * 40) {
    if (screen === 'end') break;
    if (screen === 'shop') {
      log.coins.push(Math.floor(G.coins)); log.power.push(+G.P.power.toFixed(2)); log.hp = [...(log.hp || []), `${G.hp}/${G.P.maxHp}`];
      if (G.stage >= until) break;
      if (G.hp < G.P.maxHp && !$('heal').disabled) $('heal').click();
      for (let i = 0; i < 4; i++) { const c = [...document.querySelectorAll('.card:not(:disabled)')]; if (!c.length) break; c[Math.random() * c.length | 0].click(); log.bought++; }
      const cs = Object.values(G.pack).flat().map(String); if (new Set(cs).size !== cs.length || !Object.values(G.pack).every(inBag)) throw Error('two things share a place in the backpack'); if (G.coins < 0 || Object.keys(G.pack).length !== Object.keys(G.owned).filter(k => UPGRADE[k].shape).length) throw Error('backpack does not match the gear owned');
      $('leave').click();
    }
    const m = G.me, foe = [...G.foes, G.boss].filter(Boolean).sort((a, b) => b.y - a.y)[0]; let best = 1e9, bx = m.x, by = m.y;
    for (const dx of [-90, -45, 0, 45, 90]) for (const dy of [-45, 0, 45]) { const x = Math.max(LO(), Math.min(HI(), m.x + dx)), y = Math.max(560, Math.min(862, m.y + dy)); let c = Math.abs(x - (foe ? foe.x : 300)) * 0.25 + Math.abs(y - 800) * 0.1 + Math.hypot(dx, dy) * 0.05;
      for (const s of G.shots) for (const t of [0.12, 0.3, 0.5]) { const d = Math.hypot(s.x + s.vx * t - x, s.y + s.vy * t - y); if (d < 55) c += (55 - d) * 6; }
      for (const e of G.foes) if (Math.hypot(e.x - x, e.y + (e.dvy || 0) * 0.3 - y) < 80) c += 300; for (const k of G.marks) if (Math.hypot(k.x - x, k.y - y) < 62) c += 400; if (G.boss?.dash && Math.hypot(G.boss.dash.tx - x, G.boss.dash.ty - y) < 120) c += 500;
      if (c < best) { best = c; bx = x; by = y; } }
    aim(bx, by); if (god) G.invulnUntil = 1e12; if (G.P.active && G.charge >= G.P.active.active.charge) useItem();
    if (G.boss?.ready && !was) { was = G.boss; start = G.t; } if (was && !G.boss) { log.boss.push(+((G.t - start) / 1000).toFixed(1)); was = null; }
    step(1 / 60);
    if (!Number.isFinite(m.x + G.score + G.coins)) throw Error('a number went wrong');
  }
  window.setTimeout = real; return { ...log, stage: G.stage, over: G.over, lost: G.lost, mins: +(G.t / 60000).toFixed(1), score: G.score, stuck: ticks >= 60 * 60 * 40 };
}
(async () => {
  const srv = await require('./server').serve(ROOT), b = await chromium.launch();
  const open = async (w, h, o = {}) => { const p = await b.newPage({ viewport: { width: w, height: h }, ...o }); p.on('pageerror', e => { ok(false, 'page error: ' + e.message + (e.stack || '').split('\n')[1]); }); await p.goto(srv.url + '/index.html'); await p.waitForFunction(() => screen === 'menu', null, { timeout: 60000 }); return p; };
  if (!part || part === 'rules') {
    for (const [w, h] of [[390, 844], [1280, 720]]) { const p = await open(w, h);
    for (const [diff, n] of [['easy', 1], ['normal', 3], ['hard', 1]]) for (let i = 0; i < n; i++) { const r = await p.evaluate(bot, { diff, until: 10 }); ok(!r.stuck && (r.over || r.stage >= 10), `${w}x${h} ${diff}: reached wave ${r.stage}${r.over ? ' and fell' : ''}, ${r.lost} hits, ${r.mins} min, bosses ${r.boss} s, coins at shop ${r.coins}`); }
    await p.close(); }
  }
  if (!part || part === 'worlds') { // (all of them, or a few: worlds japan mars) each timeline: its first ten waves, every boss attack, every piece of its gear, every picture
    const p = await open(1280, 720), ids = (await p.evaluate(() => OPEN.map(e => e.id))).filter(id => !process.argv[3] || process.argv.includes(id)); console.log('     timelines: ' + ids.join(', '));
    ok(await p.evaluate(() => { for (let i = 0; i < 300; i++) { const r = route(i % 2 ? pick(OPEN).id : ''); if (r.length !== 5 || r.some((id, k) => id === r[k - 1])) return false; } return true; }), 'every route has 5 timelines and never the same one twice in a row');
    for (const id of ids) {
      const r = await p.evaluate(bot, { diff: 'normal', until: 10, god: true, from: id }); ok(!r.stuck && r.stage === 10 && r.boss.length === 2, `${id}: ten waves, bosses lasted ${r.boss.join(' and ')} s`);
      const res = await p.evaluate(id => {
        const out = { attacks: [], quiet: [], noArt: [], gear: [], idle: [] }, blank = document.createElement('canvas').getContext('2d');
        for (const u of UPGRADES.filter(u => !u.era || u.era === id)) { if (!ICONS[u.id]) out.noArt.push('icon ' + u.id); }
        for (const [k, main] of [['mid', false], ['boss', true]]) for (const name of new Set(ERA[id][k].phases.flat())) {
          newRun('normal', id); show('play'); G.timers = []; startStage(main ? 10 : 5); G.foes = []; G.invulnUntil = 1e12; for (let i = 0; i < 400 && !G.boss?.ready; i++) { step(1 / 60); G.foes = []; }
          const b = G.boss; if (!b) throw Error('no boss came: ' + name); b.phase = b.cfg.phases.length - 1; G.shots = []; G.marks = []; G.lanes = []; b.next = 1e12; b.a = 1; const hp = b.hp; const [n, arg] = name.split(':'), sp = 1; G.foes = []; bossAttack(b, n, arg, sp); let seen = 0, hits = 0; const kinds = new Set();
          for (let i = 0; i < 260; i++) { G.invulnUntil = 1e12; G.bolts = []; step(1 / 60); seen = Math.max(seen, G.shots.length + G.marks.length + G.lanes.length + G.foes.length + (b.dash ? 1 : 0)); G.shots.forEach(s => kinds.add(s.kind)); if (i % 40 === 20) view.draw(G, 1 / 60); }
          out.attacks.push(name); if (!seen) out.quiet.push(name); for (const s of kinds) if (!view.known(s)) out.noArt.push('shot ' + s);
        }
        const hurtBy = own => { newRun('normal', id); show('play'); G.owned = own; refresh(); G.me.gear = G.owned; G.timers = []; startStage(2); G.shots = []; for (let i = 0; i < 500; i++) { G.invulnUntil = 1e12; G.charge = 999; if (i === 200 && G.P.active) useItem(); step(1 / 60); if (i % 50 === 0) view.draw(G, 1 / 60); } return G.kills; };
        const seeded = s => () => (s = s * 16807 % 2147483647) / 2147483647, was = Math.random; const run = own => { Math.random = seeded(5); const k = hurtBy(own); Math.random = was; return k; }; const bare = run({});
        for (const u of UPGRADES.filter(u => u.era === id)) { const k = run({ [u.id]: u.max }); out.gear.push(`${u.id} ${k}`); if (u.active && k <= bare && !['invuln', 'emp'].includes(u.active.effect)) out.idle.push(u.id); }
        out.bare = bare; menu(); return out;
      }, id);
      ok(!res.quiet.length, `${id}: all ${res.attacks.length} boss attacks do something${res.quiet.length ? ', but not ' + res.quiet : ''}`); ok(!res.noArt.length, `${id}: every shot and item has a picture ${[...new Set(res.noArt)]}`); ok(!res.idle.length, `${id}: gear works (soldiers beaten in 8 s: bare ${res.bare}; ${res.gear.join(', ')}) ${res.idle}`);
    }
    await p.close();
  }
  if (!part || part === 'bag') { // tiers take more tiles, the bag stays small, carried gear sells everywhere, old saves still open
    const p = await open(390, 844);
    const r = await p.evaluate(() => {
      const out = [], say = (c, s) => out.push([!!c, s]), sizes = id => [1, 2, 3].map(l => gearCells(id, l).length), gear = UPGRADES.filter(u => u.shape); newRun('normal');
      say(gear.every(u => { const [a, b, c] = sizes(u.id); return b === a + 1 && c === b + 1; }), 'every tier takes one more tile');
      say(gear.every(u => [2, 3].every(l => { G.packRows = 5; const was = packed({ [u.id]: l - 1 })[u.id], now = packed({ [u.id]: l }, { [u.id]: was })[u.id]; return was.every(q => overlaps([q], now)); })), 'an upgraded piece grows where it lies');
      say(!UPGRADE.smart && COMBOS.every(c => c.needs.every(id => UPGRADE[id])), 'no homing shots, and every combo can still be made');
      G.packRows = 3; G.owned = { vest: 3, plate: 2 }; G.pack = packed(G.owned); say(G.pack && !packed({ vest: 3, plate: 3, magnum: 1 }, G.pack), 'a full bag says no');
      goTo('mars'); G.owned = { pilum: 1, aquila: 3 }; let seen = 0, wrong = 0; for (let i = 0; i < 400; i++) { const o = rollOffers(); if (o.length !== 4 || new Set(o).size !== 4) wrong++; if (o.some(u => u.id === 'pilum')) seen++; if (o.some(u => u.id === 'aquila' || u.era && u.era !== 'mars' && u.id !== 'pilum')) wrong++; }
      say(seen > 120 && seen < 280 && !wrong, `gear from Rome can be upgraded on Mars (${seen} of 400 shops, ${wrong} wrong)`);
      // a run saved before this change: small tier III pieces, homing shots, a 7-row bag
      const owned = { rapid: 3, barrel: 3, vest: 2, smart: 2, magnum: 3 }, pack = { rapid: [[0, 0], [0, 1]], barrel: [[1, 0], [2, 0]], vest: [[1, 1], [2, 1], [1, 2], [2, 2]], smart: [[3, 0]], magnum: [[3, 1]] };
      store.set('run', { v: 1, diffId: 'normal', route: G.route, stage: 20, score: 9, coins: 10, owned, pack, packRows: 3, spent: { rapid: 9, barrel: 9, vest: 9, smart: 40, magnum: 9 }, hp: 2, shield: 0, charge: 0, kills: 0, lost: 0, shop: { offers: ['smart', 'vest', 'lucky', 'map'], sold: [], turn: [0, 0, 0, 0], rolls: 0, heals: 0 } });
      continueRun(); const cs = Object.values(G.pack).flat().map(String);
      say(screen === 'shop' && G.coins === 50 && !G.owned.smart && shop.offers.length === 4 && new Set(shop.offers).size === 4 && Object.entries(G.owned).every(([id, l]) => G.pack[id].length === gearCells(id, l).length) && new Set(cs).size === cs.length, `an old saved run opens, refunds homing shots and refits the bag (${G.packRows} rows)`);
      return out;
    });
    for (const [c, s] of r) ok(c, s);
    await p.evaluate(() => { goTo('mars'); G.coins = 90; G.packRows = 4; G.owned = { pilum: 1, rapid: 2, vest: 2, magnum: 3 }; G.spent = { pilum: 9, rapid: 9, vest: 9, magnum: 9 }; G.pack = packed(G.owned); refresh(); openShop({ offers: ['drill', 'pilum', 'vest', 'sneakers'].map(k => UPGRADE[k]) }); }); if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, 'bag.png'), fullPage: true });
    const label = () => p.evaluate(() => document.querySelector('[data-buy="0"] .ov')?.textContent ?? ''), part1 = await label(); await p.evaluate(() => { G.owned.magnum = 3; G.owned.rapid = 3; G.owned.lucky = 3; G.owned.blaster = 3; G.pack = {}; refresh(); drawShop(); }); const full = await label(); ok(part1.startsWith('Fills') && full.startsWith('Power maxed'), `the card says when power is nearly or fully maxed ("${part1}" / "${full}")`); if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, 'label.png') });
    await p.evaluate(() => $('bag').scrollIntoView({ block: 'center' })); if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, 'bag2.png') }); await p.close();
  }
  if (!part || part === 'gear') { // gear that works by itself, burning, healing, homing, and what each special item does to a boss
    const p = await open(1280, 720), r = await p.evaluate(() => {
      const out = [], say = (c, s) => out.push([!!c, s]), rnd = Math.random;
      const boss = (own, t = 8, o = {}) => { Math.random = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(9); newRun('normal', 'rome'); show('play'); G.timers = []; startStage(5); G.foes = []; for (let i = 0; i < 400 && !G.boss?.ready; i++) { G.invulnUntil = 1e12; step(1 / 60); } G.owned = own; refresh(); G.me.gear = own; const b = G.boss; b.maxHp = b.hp = 5000; b.next = 1e12; b.dash = null; G.bolts = []; for (let i = 0; i < t * 60; i++) { G.invulnUntil = 1e12; G.shots = G.shots.filter(s => s.mine); b.x = G.me.x = G.me.tx = 300; b.a = 1; b.jumpAt = 1e12; if (o.noGun) G.nextFire = 1e12; if (o.use && i === 5) { G.charge = 999; useItem(); } step(1 / 60); if (i % 30 === 0) view.draw(G, 1 / 60); } Math.random = rnd; return b.maxHp - b.hp; };
      const gun = boss({}), quiet = boss({}, 8, { noGun: true }); say(gun > 15 && quiet === 0, `plain pistol does ${gun.toFixed(0)} to a boss in 8 s, and nothing when it's off`);
      for (const id of ['cannon', 'shuriken', 'axes', 'boomerang', 'drone', 'molotov', 'drill', 'torpedo']) { const d = id === 'cannon' ? boss({ cannon: 1 }) - gun : boss({ [id]: 1 }, 8, { noGun: true }); say(id === 'shuriken' ? d === 0 : d > 3 && d < gun * 2.4, `${id} alone does ${d.toFixed(0)}${id === 'shuriken' ? ' from afar (it needs to touch)' : ''}`); }
      for (const id of ['fire', 'cyberarm', 'blaster']) { const d = boss({ [id]: 1 }); say(d > gun * 1.05, `${id}: ${d.toFixed(0)} against ${gun.toFixed(0)} without`); }
      for (const u of UPGRADES.filter(u => u.active && u.era)) { const d = boss({ [u.id]: 1 }, 5, { use: true, noGun: true }) / 5000; if (u.id === 'broadside') { say(d > 0, `broadside does ${d * 5000 | 0} to a boss`); continue; } say(u.active.effect === 'invuln' || u.active.effect === 'nitro' ? d === 0 : d > 0.03 && d < 0.17, `${u.id} takes ${(d * 100).toFixed(0)}% of a boss`); }
      const set = own => { newRun('normal', 'rome'); show('play'); G.timers = []; startStage(1); G.foes = []; G.left = 9; G.owned = own; refresh(); };
      set({ shuriken: 1 }); foe(G.me.x + G.P.orbitRadius, G.me.y - 10, 'H', { mode: 'still' }); const h = G.foes[0].hp; for (let i = 0; i < 240; i++) { G.invulnUntil = 1e12; G.nextFire = 1e12; step(1 / 60); } say(!G.foes.length || G.foes[0].hp < h, 'shuriken cut a soldier who comes close');
      set({ shuriken: 1 }); { const [x, y] = starAt(0); G.shots = [{ x, y, kind: 'pilum', vx: 0, vy: 0 }, { x, y, kind: 'pilum', vx: 0, vy: 0 }]; G.nextShot = 1e12; step(1 / 60); say(G.shots.length === 1 && G.starOff[0] > G.t, 'a star knocks away one shot, then needs a moment'); }
      set({ hearth: 2 }); G.hp = 1; levelCleared(); say(G.hp === 1 + G.P.regen && G.P.regen > 0, `hearth heals ${G.P.regen} after a level`);
      set({ axes: 1 }); for (let i = 0; i < 900; i++) { G.invulnUntil = 1e12; step(1 / 60); } say(G.bolts.length < 30, 'nothing thrown is left flying for ever');
      for (const c of Object.values(COMBOS ?? {})) { set(Object.fromEntries(c.needs.map(k => [k, 1]))); for (let i = 0; i < 90; i++) { G.invulnUntil = 1e12; step(1 / 60); } if (!Number.isFinite(G.P.power + G.P.scale)) say(false, c.id + ' breaks the sums'); }
      return out; });
    for (const [c, s] of r) ok(c, s); await p.close();
  }
  if (!part || part === 'scenery') { // roadside pieces must slide past smoothly: no flicker, spin or sudden change of light
    const p = await open(1280, 720), r = await p.evaluate(() => {
      screen = 'pause'; const c = document.createElement('canvas'), bad = []; let n = 0; c.width = c.height = 300; const g = c.getContext('2d', { willReadFrequently: true });
      // Draws one piece in the middle of a small picture, leaning as it would at (x, y) on the road.
      const pic = (kind, x, y, py = y) => { const at = (X, Y, z = 0) => { const s = 1500 / (1500 - z), Yy = Y - py + y; return { x: 150 + (X - 300) * s * 0.8 - (x - 300) * 0.8, y: 150 + (Yy - 450) * s * 0.8 - (y - 450) * 0.8, s: s * 0.8 }; }, q = { kind, x, y: py, id: 7 }; g.fillStyle = '#808080'; g.fillRect(0, 0, 300, 300); TOPS.shade(g, q, at); TOPS.draw(g, q, at, null, 1000); return g.getImageData(0, 0, 300, 300).data; };
      const diff = (a, b) => { let t = 0; for (let i = 0; i < a.length; i += 16) t += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); return t; };
      for (const e of OPEN) { if (view.world !== e.id) view.enter(e.id); const w = WORLDS[e.id]; for (const kind of new Set([...w.side, ...w.big, w.tree])) for (const x of [-190, 790]) {
        n++; const still = pic(kind, x, 300, 300); if ([301, 302, 303, 347.3, 911.7].some(py => diff(still, pic(kind, x, 300, py)) > 400)) bad.push(`${e.id} ${kind} changes as it moves`);
        const d = []; let was = null; for (let y = -150; y < 1050; y += 3) { const now = pic(kind, x, y); if (was) d.push(diff(was, now)); was = now; } const mid = [...d].sort((a, b) => a - b)[d.length >> 1]; if (Math.max(...d) > Math.max(mid * 5, 9000)) bad.push(`${e.id} ${kind} jumps`);
      } } return { n, bad }; });
    ok(!r.bad.length, `scenery slides past smoothly (${r.n} pieces checked) ${r.bad.join(', ')}`); await p.close();
  }
  if (!part || part === 'long') {
    const p = await open(390, 844), all = []; for (let i = 0; i < 3; i++) { const r = await p.evaluate(bot, { diff: 'normal', until: 50, god: true }); all.push(...r.boss); ok(!r.stuck && r.stage === 50 && r.boss.length === 10, `whole run with no damage taken: ${r.mins} min, bosses ${r.boss} s, power ${r.power}`); }
    ok(Math.min(...all) >= 5, `no boss fell in under 5 s (quickest ${Math.min(...all)} s)`);
    await p.close();
  }
  if (!part || part === 'screens') for (const [w, h, o] of [[390, 844, { hasTouch: true, isMobile: true }], [360, 640, { hasTouch: true, isMobile: true }], [844, 390, { hasTouch: true, isMobile: true }], [820, 1180, {}], [1280, 720, {}], [1920, 1080, {}]].filter(([w]) => !process.argv[3] || (process.argv[3] === 'small') === (w < 850))) {
    const p = await open(w, h, o), n = `${w}x${h}`, shot = k => process.env.SHOTS && p.screenshot({ path: `${process.env.SHOTS}/${n}-${k}.png` });
    await p.waitForTimeout(300); await shot('menu'); const seen = async s => ok(await p.locator(s).evaluate(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }), `${n}: ${s} is on screen and not covered`);
    await seen('#start'); await p.click('#start'); await p.waitForTimeout(700); await seen('#pauseBtn');
    const x0 = await p.evaluate(() => G.me.x); if (o.hasTouch) { const c = await p.context().newCDPSession(p); await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: w / 2, y: h / 2 }] }); for (let i = 1; i < 6; i++) await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: w / 2 + i * 12, y: h / 2 }] }); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); } else await p.mouse.move(w * 0.6, h * 0.8);
    ok(await p.waitForFunction(x => G.me.x > x + 25, x0, { timeout: 4000 }).then(() => true, () => false), `${n}: ${o.hasTouch ? 'dragging' : 'the mouse'} moves Vega`);
    await p.click('#pauseBtn'); await p.waitForTimeout(100); await seen('#resume'); await p.click('#resume');
    await p.evaluate(() => { for (let i = 0; i < 60 * 9; i++) { G.invulnUntil = 1e9; aim(300 + Math.sin(i / 40) * 170, 760); step(1 / 60); } }); await p.waitForTimeout(150); await shot('play');
    await p.evaluate(() => { G.coins = 60; Object.assign(G, { foes: [], shots: [], timers: [], stage: 5 }); openShop(); }); await p.waitForTimeout(100); await seen('#leave'); await p.locator('.card:not(:disabled)').first().click(); await shot('shop');
    ok(await p.evaluate(() => Object.keys(G.owned).length === 1 && document.documentElement.scrollWidth <= innerWidth), `${n}: buying works, nothing wider than the screen`);
    // the backpack: drag a piece to the far corner, onto another piece, and out of the bag; then turn one
    await p.evaluate(() => { G.owned = { scutum: 1, aquila: 1, magnum: 1 }; G.spent = { scutum: 9, aquila: 9, magnum: 9 }; G.pack = packed(G.owned); shop.sel = null; refresh(); drawShop(); $('bag').scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(80);
    const cell = (x, y) => p.evaluate(([x, y]) => { const r = $('bag').querySelectorAll('s')[y * 4 + x].getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, [x, y]), first = id => p.evaluate(id => G.pack[id][0], id), packNow = () => p.evaluate(() => JSON.stringify(G.pack));
    const cdp = o.hasTouch && await p.context().newCDPSession(p), send = (type, q) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [q] : [] });
    const drag = async (a, b, mid) => { if (cdp) { await send('touchStart', a); for (let i = 1; i <= 6; i++) await send('touchMove', { x: a.x + (b.x - a.x) * i / 6, y: a.y + (b.y - a.y) * i / 6 }); if (mid) await shot(mid); await send('touchEnd'); } else { await p.mouse.move(a.x, a.y); await p.mouse.down(); await p.mouse.move(b.x, b.y, { steps: 6 }); if (mid) await shot(mid); await p.mouse.up(); } await p.waitForTimeout(90); };
    const a0 = await first('magnum'), free = await p.evaluate(() => { for (let y = 2; y >= 0; y--) for (let x = 3; x >= 0; x--) if (!Object.values(G.pack).flat().some(c => c[0] === x && c[1] === y)) return [x, y]; }); await drag(await cell(...a0), await cell(...free), 'drag'); ok(String(await first('magnum')) === String(free), `${n}: dragging moves a piece to an empty tile`);
    const s0 = await first('scutum'); await drag(await cell(...free), await cell(...s0)); ok(String(await first('magnum')) === String(s0) && await p.evaluate(() => { const c = Object.values(G.pack).flat().map(String); return new Set(c).size === c.length && Object.keys(G.pack).length === 3; }), `${n}: dropping on another piece makes it move over`);
    const kept = await packNow(); await drag(await cell(...await first('aquila')), { x: 4, y: 4 }); ok(await packNow() === kept, `${n}: dropping outside puts it back`);
    await drag(await cell(...await first('aquila')), await cell(3, 2)); ok(await p.evaluate(() => String(G.pack.aquila) === '3,1,3,2'), `${n}: a tall piece dropped on the bottom row snaps inside`); const kept2 = await packNow();
    await p.waitForTimeout(150);
    await p.evaluate(() => { shop.sel = null; drawShop(); }); const q = await cell(...await first('aquila')); if (cdp) await p.touchscreen.tap(q.x, q.y); else await p.mouse.click(q.x, q.y); await p.waitForTimeout(120); await shot('turn'); await seen('[data-turn]'); await p.locator('[data-turn]').click({ timeout: 4000 }).catch(() => {}); ok(await packNow() !== kept2, `${n}: tapping picks a piece and Turn turns it`);
    // the shop: turn a card, drag it into a chosen place, turn one while holding it, let go outside, and drag an upgrade in
    await p.evaluate(() => { Object.assign(G, { owned: {}, spent: {}, pack: {}, coins: 200 }); Object.assign(shop, { offers: ['pilum', 'aquila', 'scutum', 'testudo'].map(k => UPGRADE[k]), sold: new Set(), turn: [0, 0, 0, 0], sel: null }); refresh(); drawShop(); }); const card = i => p.locator(`[data-buy="${i}"]`), grip = async i => { await card(i).locator('img').evaluate(e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(150); const r = await card(i).locator('img').boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
    const wide = await p.evaluate(() => shop.turn[0]); await card(0).locator('[data-spin]').click(); ok(await p.evaluate(t => shop.turn[0] === t + 1 && !G.owned.pilum, wide), `${n}: a card's tiles turn without buying it`);
    const bring = async (i, x, y, o = {}) => { const a = await grip(i), go = q => (cdp ? send('touchMove', q) : p.mouse.move(q.x, q.y)); if (cdp) await send('touchStart', a); else { await p.mouse.move(a.x, a.y); await p.mouse.down(); } await go({ x: a.x + 12, y: a.y + 4 }); await p.waitForTimeout(120); if (o.turn) await p.evaluate(() => turnGrab()); const lift = await p.evaluate(() => (grab?.lift ? 1.1 * bagStep().d : 0)), q = o.out ? { x: 6, y: 6 } : await cell(x, y); q.y += o.out ? 0 : lift; await go(q); await p.waitForTimeout(40); if (o.shot) await shot(o.shot); if (cdp) await send('touchEnd'); else await p.mouse.up(); await p.waitForTimeout(150); };
    await bring(1, 0, 0, { out: true }); ok(await p.evaluate(() => !G.owned.aquila && G.coins === 200), `${n}: a card let go outside the bag isn't bought`);
    await bring(0, 2, 2, { shot: 'bring' }); ok(await p.evaluate(() => { const c = G.pack.pilum; return G.owned.pilum === 1 && c?.length === 3 && c.every(q => q[1] === 2); }), `${n}: a turned card dragged in lands flat on the bottom row`);
    await bring(1, 1, 0, { turn: true }); ok(await p.evaluate(() => G.owned.aquila === 1 && G.pack.aquila.every(q => q[1] === G.pack.aquila[0][1])), `${n}: turning it while holding it works`);
    await bring(3, 1, 1); ok(await p.evaluate(() => G.owned.testudo === 1), `${n}: an item can be dragged in too`);
    await p.evaluate(() => { Object.assign(shop, { sold: new Set() }); drawShop(); }); await bring(0, 0, 0); ok(await p.evaluate(() => G.owned.pilum === 2 && G.pack.pilum.length === 4 && G.pack.pilum.filter(q => q[1] === 2).length === 3), `${n}: an upgrade dragged in grows the piece by a tile where it lies`);
    await p.waitForTimeout(400); await card(2).locator('.pr').click(); ok(await p.evaluate(() => G.owned.scutum === 1), `${n}: tapping the price still buys`);
    await p.evaluate(() => { shop.sel = null; drawShop(); }); await p.locator('[data-piece=scutum]').press('Enter'); ok(await p.evaluate(() => shop.sel === 'scutum'), `${n}: pieces can be picked from the keyboard`);
    await p.evaluate(() => { show('play'); newRun('normal'); G.hp = 1; G.invulnUntil = 0; hitMe(); }); await p.waitForFunction(() => screen === 'end', null, { timeout: 8000 }).catch(() => {}); await seen('#again'); await shot('end'); await p.click('#again'); await p.waitForTimeout(400);
    const c0 = await p.evaluate(() => G.clock); await p.waitForTimeout(200); ok(await p.evaluate(c => G.clock > c && G.hp === 3 && !G.me.gone, c0), `${n}: falling shows the end screen, and trying again works`);
    await p.close();
  }
  await b.close(); console.log(bad.length ? `${bad.length} FAILED` : 'all good'); process.exit(bad.length ? 1 : 0);
})();
