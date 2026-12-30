// Plays the rebuild (next/) in a headless browser. A bot dodges, shops at random and plays on; any page error fails.
//   node tools/playtest-next.js [rules|long|screens]      (NODE_PATH must reach playwright; SHOTS=dir saves pictures)
const { chromium } = require('playwright'), path = require('path');
const ROOT = path.join(__dirname, '..'), part = process.argv[2], bad = [];
const ok = (c, s) => { console.log(`${c ? 'ok  ' : 'FAIL'} ${s}`); if (!c) bad.push(s); };
// Runs in the page: plays waves fast, with no drawing, until the run ends or `until` waves are done.
function bot({ diff, until, god }) {
  newRun(diff); show('play'); const log = { boss: [], power: [], coins: [], bought: 0 }; let start = 0, was = null, ticks = 0; const real = setTimeout; window.setTimeout = f => { f(); return 0; };
  while (ticks++ < 60 * 60 * 40) {
    if (screen === 'end') break;
    if (screen === 'shop') {
      log.coins.push(Math.floor(G.coins)); log.power.push(+G.P.power.toFixed(2)); log.hp = [...(log.hp || []), `${G.hp}/${G.P.maxHp}`];
      if (G.stage >= until) break;
      if (G.hp < G.P.maxHp && !$('heal').disabled) $('heal').click();
      for (let i = 0; i < 4; i++) { const c = [...document.querySelectorAll('.card:not(:disabled)')]; if (!c.length) break; c[Math.random() * c.length | 0].click(); log.bought++; }
      if (G.coins < 0 || Object.keys(G.pack).length !== Object.keys(G.owned).filter(k => UPGRADE[k].shape).length) throw Error('backpack does not match the gear owned');
      $('leave').click();
    }
    const m = G.me, foe = [...G.foes, G.boss].filter(Boolean).sort((a, b) => b.y - a.y)[0]; let best = 1e9, bx = m.x, by = m.y;
    for (const dx of [-90, -45, 0, 45, 90]) for (const dy of [-45, 0, 45]) { const x = Math.max(34, Math.min(566, m.x + dx)), y = Math.max(560, Math.min(862, m.y + dy)); let c = Math.abs(x - (foe ? foe.x : 300)) * 0.25 + Math.abs(y - 800) * 0.1 + Math.hypot(dx, dy) * 0.05;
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
  const open = async (w, h, o = {}) => { const p = await b.newPage({ viewport: { width: w, height: h }, ...o }); p.on('pageerror', e => { ok(false, 'page error: ' + e.message + (e.stack || '').split('\n')[1]); }); await p.goto(srv.url + '/next/index.html'); await p.waitForFunction(() => screen === 'menu', null, { timeout: 60000 }); return p; };
  if (!part || part === 'rules') {
    const p = await open(390, 844);
    for (const [diff, n] of [['easy', 2], ['normal', 4], ['hard', 2]]) for (let i = 0; i < n; i++) { const r = await p.evaluate(bot, { diff, until: 10 }); ok(!r.stuck && (r.over || r.stage >= 10), `${diff}: reached wave ${r.stage}${r.over ? ' and fell' : ''}, ${r.lost} hits, ${r.mins} min, bosses ${r.boss} s, coins at shop ${r.coins}`); }
    await p.close();
  }
  if (!part || part === 'long') {
    const p = await open(390, 844), all = []; for (let i = 0; i < 3; i++) { const r = await p.evaluate(bot, { diff: 'normal', until: 50, god: true }); all.push(...r.boss); ok(!r.stuck && r.stage === 50 && r.boss.length === 10, `whole run with no damage taken: ${r.mins} min, bosses ${r.boss} s, power ${r.power}`); }
    ok(Math.min(...all) >= 5, `no boss fell in under 5 s (quickest ${Math.min(...all)} s)`);
    await p.close();
  }
  if (!part || part === 'screens') for (const [w, h, o] of [[390, 844, { hasTouch: true, isMobile: true }], [360, 640, { hasTouch: true, isMobile: true }], [844, 390, { hasTouch: true, isMobile: true }], [820, 1180, {}], [1280, 720, {}], [1920, 1080, {}]]) {
    const p = await open(w, h, o), n = `${w}x${h}`, shot = k => process.env.SHOTS && p.screenshot({ path: `${process.env.SHOTS}/${n}-${k}.png` });
    await p.waitForTimeout(300); await shot('menu'); const seen = async s => ok(await p.locator(s).evaluate(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }), `${n}: ${s} is on screen and not covered`);
    await seen('#start'); await p.click('#start'); await p.waitForTimeout(700); await seen('#pauseBtn');
    const x0 = await p.evaluate(() => G.me.x); if (o.hasTouch) { const c = await p.context().newCDPSession(p); await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: w / 2, y: h / 2 }] }); for (let i = 1; i < 6; i++) await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: w / 2 + i * 12, y: h / 2 }] }); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); } else await p.mouse.move(w * 0.6, h * 0.8);
    ok(await p.waitForFunction(x => G.me.x > x + 25, x0, { timeout: 4000 }).then(() => true, () => false), `${n}: ${o.hasTouch ? 'dragging' : 'the mouse'} moves Vega`);
    await p.click('#pauseBtn'); await p.waitForTimeout(100); await seen('#resume'); await p.click('#resume');
    await p.evaluate(() => { for (let i = 0; i < 60 * 9; i++) { G.invulnUntil = 1e9; aim(300 + Math.sin(i / 40) * 170, 760); step(1 / 60); } }); await p.waitForTimeout(150); await shot('play');
    await p.evaluate(() => { G.coins = 60; Object.assign(G, { foes: [], shots: [], timers: [], stage: 5 }); openShop(); }); await p.waitForTimeout(100); await seen('#leave'); await p.locator('.card:not(:disabled)').first().click(); await shot('shop');
    ok(await p.evaluate(() => Object.keys(G.owned).length === 1 && document.documentElement.scrollWidth <= innerWidth), `${n}: buying works, nothing wider than the screen`);
    await p.evaluate(() => { show('play'); newRun('normal'); G.hp = 1; G.invulnUntil = 0; hitMe(); }); await p.waitForFunction(() => screen === 'end', null, { timeout: 8000 }).catch(() => {}); await seen('#again'); await shot('end'); await p.click('#again'); await p.waitForTimeout(400);
    const c0 = await p.evaluate(() => G.clock); await p.waitForTimeout(200); ok(await p.evaluate(c => G.clock > c && G.hp === 3 && !G.me.gone, c0), `${n}: falling shows the end screen, and trying again works`);
    await p.close();
  }
  await b.close(); console.log(bad.length ? `${bad.length} FAILED` : 'all good'); process.exit(bad.length ? 1 : 0);
})();
