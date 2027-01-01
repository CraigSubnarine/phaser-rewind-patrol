// Is any backpack too strong? Hunts for the strongest build that fits at every level, under the live game's numbers and
// under the rebuild's (next/js/balance.js), and says how long the level's boss lasts against it if every shot hits.
//   node tools/balance.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const load = files => { const c = vm.createContext({ Math }); vm.runInContext('const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));' + files.map(read).join('\n') + ';this.api={UPGRADES,UPGRADE,BACKPACK,SHAPES,cellsOf,pack,gearCells:typeof gearCells==="undefined"?null:gearCells,computeStats,DIFFICULTY,powerOf:typeof powerOf==="undefined"?null:powerOf,fairStats:typeof fairStats==="undefined"?null:fairStats,bossHealth:typeof bossHealth==="undefined"?null:bossHealth}', c); return c.api; };
const now = load(['js/data.js', 'next/js/balance.js']), old = load(['js/data.js']);
// The live game's own damage sums, for the same "bare pistol = 1" yardstick.
function oldPower(owned) {
  const P = old.computeStats(owned, 3).stats, per = ms => 220 / ms, rate = 220 / P.fireDelay / Math.max(0.35, 1 - P.berserk * 2);
  const crit = 1 + Math.min(1, P.crit) * (Math.max(P.critMult, P.bossCritMult) - 1), dmg = P.dmg * (1 + Math.max(P.fullHpDmg, P.lowHpDmg));
  const volley = P.shots + P.sixShooter / 12 + (P.longbowEvery ? 3 / P.longbowEvery : 0);
  const side = P.cannons * 3 * per(2000) + P.axes * 2 * per(1500) * (P.axesReturn ? 2 : 1) + P.boomerangs * 3 * per(2000) + P.molotovs * 2 * per(3000) + P.drills * 4 * per(1200) + P.torpedoes * 4 * per(2500) + P.orbitals * 1.5 * per(400) + (owned.drone ? 0.8 * per(P.droneDelay) : 0);
  return P.bossDmg * (dmg * crit * (volley * rate + side) + (owned.partner ? P.partnerDmg * P.dmg * rate / 2 : 0) + P.burn * 2 * P.dmg * 0.22);
}
const newPower = level => owned => { const P = now.fairStats(owned, 3, level).stats; return P.power * P.scale * P.bossDmg; };
let seed = 1; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const fits = (o, rows, g) => { const p = Object.keys(o).map(id => ({ id, cells: g.gearCells ? g.gearCells(id, o[id]) : g.cellsOf(g.SHAPES[g.UPGRADE[id].shape]) })); return Object.keys(o).filter(id => g.UPGRADE[id].companion).length <= 2 && !!g.pack(p, g.BACKPACK.w, rows); };
function best(score, level, g) { // hill climbing from many starts. About 3 buys a level, which is generous
  const rows = 3 + Math.floor((level - 1) / (g === old ? 2 : 4)), tiers = 3 * (level - 1), ids = g.UPGRADES.filter(u => !u.active).map(u => u.id);
  let top = { v: 1, o: {} };
  for (let s = 0; s < 24; s++) {
    let o = {}, v = score(o);
    for (let i = 0; i < 2000; i++) {
      const q = { ...o }, a = ids[rnd() * ids.length | 0];
      if (Object.values(q).reduce((x, y) => x + y, 0) >= tiers || rnd() < 0.6) { const k = Object.keys(q); const d = k[rnd() * k.length | 0]; if (d && --q[d] < 1) delete q[d]; }
      if ((q[a] || 0) >= 3 || !tiers) continue;
      q[a] = (q[a] || 0) + 1;
      const w = score(q); if (w >= v && fits(q, rows, g)) { o = q; v = w; }
    }
    if (v > top.v) top = { v, o };
  }
  return top;
}
let bad = 0;
console.log('level | live game: strongest build, boss lasts | rebuild: strongest build, boss lasts');
for (let level = 1; level <= 10; level++) {
  const era = level - 1 >> 1, main = level % 2 === 0, a = best(oldPower, level, old), b = best(newPower(level), level, now), base = 1000 / 220;
  const tOld = (main ? 90 + 50 * era : 50 + 30 * era) / (a.v * base), tNew = now.bossHealth(main, era, now.DIFFICULTY.normal) / (b.v * base);
  if (tNew < 5) bad++;
  console.log(`${String(level).padStart(5)} | ${a.v.toFixed(1).padStart(6)}x  ${tOld.toFixed(1).padStart(5)} s | ${b.v.toFixed(1).padStart(5)}x  ${tNew.toFixed(1).padStart(5)} s   ${level === 10 ? '\nlive best: ' + JSON.stringify(a.o) + '\nrebuild best: ' + JSON.stringify(b.o) : ''}`);
}
console.log(bad ? `FAIL: ${bad} bosses can be beaten in under 5 s` : 'ok: every boss lasts at least 5 s against the strongest build');
process.exit(bad ? 1 : 0);
