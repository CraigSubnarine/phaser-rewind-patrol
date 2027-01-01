// Keeps the backpack fair. Loaded after the shared ../js/data.js (still used, untouched, by the live game): gentler
// numbers for the gear that used to multiply together, hard caps, and a power limit that grows with each level.
const CAPS = { rate: 2, crit: 0.35, critMult: 4, armor: 0.4, shield: 3, recharge: 6000, extraHp: 5, coin: 2, bossDmg: 1.5, magnet: 400 };
const PIERCE_KEEP = 0.7; // a shot keeps this much of its damage for each enemy it goes through
const shotTotal = n => 1 + 0.4 * (n - 1); // extra barrels: total damage of one volley, shared between its bullets

Object.assign(BASE_STATS, { rate: 1, longMult: 2 }); // rate: every fire-rate bonus is added here, never multiplied
const retune = (list, id, desc, apply) => { const u = list.find(u => u.id === id); u.desc = desc; if (apply) u.apply = apply; };
const gear = (...a) => retune(UPGRADES, ...a), combo = (...a) => retune(COMBOS, ...a);
gear('rapid', 'Fire 20% faster per tier.', p => { p.rate += 0.2; });
gear('magnum', '+35% damage per tier.', p => { p.dmg += 0.35; });
gear('barrel', '+1 bullet per tier, fanned out: 40% more damage in all.', p => { p.shots += 1; });
gear('lucky', '+8% chance of a 3x critical hit, per tier.', p => { p.crit += 0.08; });
gear('pilum', 'Shots pierce 1 more enemy per tier, losing some force each time.', p => { p.pierce += 1; });
gear('aquila', '+25% damage while at full HP, per tier.', p => { p.fullHpDmg += 0.25; });
gear('longbow', 'An arrow that pierces everything for 2x damage: every 4th shot, then every 3rd, then every 2nd.');
gear('plate', '+1 max HP and a 12% chance to shrug off a hit, per tier. Heals 1.', p => { p.maxHp += 1; p.armor += 0.12; });
gear('crossbow', '+20% damage to bosses, per tier.', p => { p.bossDmg += 0.2; });
gear('map', '+25% coins per tier.', p => { p.coinMult += 0.25; });
gear('deadeye', '+10% critical chance, and crits deal 3.5x. Tier III: 4x.', (p, l) => { p.crit += [0, 0.1, 0.05, 0][l]; p.critMult = l < 3 ? 3.5 : 4; });
gear('bushido', '+40% damage while on your last HP, per tier.', p => { p.lowHpDmg += 0.4; });
gear('berserk', 'Fire 10% faster for every HP you are missing, per tier.', p => { p.berserk += 0.1; });
gear('hearth', 'Heal 1 HP every time you finish a level (2, then 3 with tiers).', (p, l) => { p.regen = l; });
gear('cyberarm', 'Fire 12% faster and hit 20% harder, per tier.', p => { p.rate += 0.12; p.dmg += 0.2; });
gear('scraparmor', '+1 max HP and a 10% chance to shrug off a hit, per tier. Heals 1.', p => { p.maxHp += 1; p.armor += 0.1; });
gear('scavenger', 'Enemies drop coins 40% more often (70%, then twice as often with tiers).', (p, l) => { p.coinChance = 1.1 + 0.3 * l; });
gear('nitro', 'Active, charges with 25 kills: for 5 s, fire and move twice as fast.');
gear('blaster', '+60% damage, but fire 10% slower, per tier.', p => { p.dmg += 0.6; p.rate -= 0.1; });
gear('deflector', 'A shield that blocks 1 hit and recharges in 8 s (7 s, then 6 s with tiers).', (p, l) => { if (l === 1) p.shieldMax += 1; p.shieldRecharge = 9000 - 1000 * l; });
gear('ricochet', 'Shots bounce back off the kerbs and the top of the screen, once more per tier.');
gear('dynamite', 'Enemies you take down blow up, hurting the ones nearby (but those don\'t blow up too). Bigger blasts with tiers.', (p, l) => { p.dynamite = 55 + 20 * l; });
gear('shuriken', '2 throwing stars circle you (3, then 4 with tiers), cutting enemies. Each can knock away a shot, then needs a moment.');
gear('blossom', 'Active, charges with 30 kills: razor petals cut every enemy on screen and wipe out their shots.');
gear('broadside', 'Active, charges with 30 kills: fire 12 exploding cannonballs in a wide fan.');
gear('remote', 'Active, charges with 60 kills: fast-forward past the current wave. Not on bosses.');
combo('chainreaction', 'Dynamite blasts are 40% bigger.', p => { p.dynamite *= 1.4; });
combo('fullbroadside', 'Broadside fires 18 cannonballs.', p => { p.broadside = 18; });
combo('volley', 'Longbow arrows come more often.', p => { p.longbowEvery = Math.max(2, p.longbowEvery - 1); });
combo('battery', 'Cannonballs deal 50% more damage to bosses.', p => { p.cannonBossMult = 1.5; });
combo('xmarks', 'Coins worth +25% more, pulled in from far away.', p => { p.coinMult += 0.25; p.magnet = CAPS.magnet; });
combo('ironwill', 'The full-HP bonus grows by another 25%.', p => { p.fullHpDmg += 0.25; });
combo('bullseye', 'Critical hits on bosses deal 4x.', p => { p.bossCritMult = 4; });
combo('laststand', 'On your last HP, +40% more damage.', p => { p.lowHpDmg += 0.4; });
combo('scrapyard', 'Coins are worth 25% more.', p => { p.coinMult += 0.25; });
combo('overclock', 'Fire 20% faster again.', p => { p.rate += 0.2; });
combo('fortress', 'The shield recharges 25% faster.', p => { p.shieldRecharge *= 0.75; });

// Smart Rounds (homing shots) are out: shots that find their own target took the aiming out of the game.
// Its two combos pair with other gear instead. The classic game still has it.
UPGRADES.splice(UPGRADES.indexOf(UPGRADE.smart), 1); delete UPGRADE.smart;
COMBOS.find(c => c.id === 'torpedobay').needs = ['torpedo', 'cannon'];
COMBOS.find(c => c.id === 'droneswarm').needs = ['drone', 'cyberarm'];

// The backpack stays small (12 tiles, 20 at most), and gear takes one more tile with each tier. Every shape holds
// the one before it, so an upgraded piece can grow where it lies.
const BAG_ROWS = 5; // it gains a row after the 2nd and 4th timelines
const L4 = ['#.', '#.', '##'], P5 = ['#.', '##', '##'];
const TIER_SHAPES = { one: [SHAPES.one, SHAPES.tall, SHAPES.ell], tall: [SHAPES.tall, SHAPES.long, L4], wide: [SHAPES.wide, SHAPES.ell, SHAPES.big],
  long: [SHAPES.long, L4, P5], ell: [SHAPES.ell, SHAPES.big, P5], big: [SHAPES.big, P5, ['##', '##', '##']] };
const gearCells = (id, tier = 1) => cellsOf(TIER_SHAPES[UPGRADE[id].shape][Math.min(tier, MAX_LEVEL) - 1]);

// Everything a build can do each second to one target at its very best, in units of Vega's bare pistol (1).
function powerOf(P) {
  const cond = 1 + Math.max(P.fullHpDmg, P.lowHpDmg), dmg = P.dmg * cond, per = ms => BASE_STATS.fireDelay / ms;
  const crit = 1 + P.crit * (Math.max(P.critMult, P.bossCritMult) - 1), rate = Math.min(CAPS.rate, P.rate + P.berserk * 2);
  const volley = shotTotal(P.shots) + (P.sixShooter ? P.sixShooter / P.shots * shotTotal(P.shots) / 12 : 0) + (P.longbowEvery ? P.longMult / P.longbowEvery : 0);
  const side = P.cannons * 3 * per(2000) + P.axes * 2 * per(1500) * (P.axesReturn ? 2 : 1) + P.boomerangs * 3 * per(2000) + P.molotovs * 2 * per(3000) + P.drills * 4 * per(1200)
    + P.torpedoes * 4 * per(2500) + P.orbitals * 1.5 * per(900) * (P.orbitSpeed / 3) + (P.droneOn ? 0.8 * per(P.droneDelay) : 0);
  return dmg * crit * (volley * rate + side) + (P.partnerOn ? P.partnerDmg * P.dmg * rate / 2 : 0) + P.burn * 2 * P.dmg * BASE_STATS.fireDelay / 1000;
}
// The time drive can only feed so much power: about what the enemies of that level can stand up to.
const powerLimit = level => 1.6 + 0.55 * (level - 1);

function fairStats(owned, maxHp, level) {
  const { stats: P, combos } = computeStats(owned, maxHp);
  P.partnerOn = !!owned.partner; P.droneOn = !!owned.drone;
  P.rate = clamp(P.rate, 0.6, CAPS.rate);
  P.crit = Math.min(P.crit, CAPS.crit); P.critMult = Math.min(P.critMult, CAPS.critMult); P.bossCritMult = Math.min(P.bossCritMult, CAPS.critMult);
  P.armor = Math.min(P.armor, CAPS.armor); P.shieldMax = Math.min(P.shieldMax, CAPS.shield); P.shieldRecharge = Math.max(P.shieldRecharge, CAPS.recharge);
  P.maxHp = Math.min(P.maxHp, maxHp + CAPS.extraHp); P.coinMult = Math.min(P.coinMult, CAPS.coin); P.magnet = Math.min(P.magnet, CAPS.magnet); P.bossDmg = Math.min(P.bossDmg, CAPS.bossDmg);
  P.power = powerOf(P); P.limit = powerLimit(level);
  P.scale = Math.min(1, P.limit / P.power); // over the limit, every hit is weakened to fit
  return { stats: P, combos };
}
const soldierHp = level => 1 + 0.3 * (level - 1);
const bossHealth = (main, era, diff) => Math.round((main ? 90 + 70 * era : 50 + 45 * era) * diff.bossHp);
