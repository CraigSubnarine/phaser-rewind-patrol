// Menus, the shop, the bar at the top, and the controls.
const $ = id => document.getElementById(id), keys = { x: 0, y: 0 };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('rewind2.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('rewind2.' + k, JSON.stringify(v)); } catch {} } };
let screen = 'load', diff = store.get('diff', 'normal');
const show = name => { screen = name; for (const el of document.querySelectorAll('.screen')) el.hidden = el.id !== name; document.body.dataset.screen = name; if (name === 'play') document.activeElement?.blur(); };

function hud() {
  if (!G.P) return; const h = [];
  for (let i = 0; i < G.P.maxHp; i++) h.push(`<i class="${i < G.hp ? 'on' : ''}"></i>`); for (let i = 0; i < G.P.shieldMax; i++) h.push(`<i class="sh ${i < G.shield ? 'on' : ''}"></i>`);
  $('hearts').innerHTML = h.join(''); $('hearts').setAttribute('aria-label', `${G.hp} of ${G.P.maxHp} health`); $('coins').textContent = Math.floor(G.coins); $('score').textContent = G.score.toLocaleString(); $('wave').textContent = `Wave ${G.stage}`;
}
function bossHud() { const b = G.boss; $('boss').hidden = !b; if (b) { $('bossName').textContent = b.cfg.name.replace('\n', ' '); $('bossBar').style.width = Math.max(0, b.hp / b.maxHp * 100) + '%'; $('bossMarks').dataset.n = b.cfg.phases.length; } }
function itemHud() { const a = G.P?.active, el = $('item'); el.hidden = !a; if (!a) return; const k = G.charge / a.active.charge; el.style.setProperty('--k', k); el.classList.toggle('ready', k >= 1); $('itemIcon').src = icon(a.id); el.setAttribute('aria-label', `${a.name}${k >= 1 ? ', ready' : ''}`); }

// ---- shop ----
const roman = n => ['', 'I', 'II', 'III'][n];
let shop;
function openShop() { G.on = false; G.me.tx = 300; shop = { offers: rollOffers(), sold: new Set(), rolls: 0, heals: 0, note: '' }; show('shop'); drawShop(); }
function meter(P, next) { const k = P.power / P.limit, n = next && next.power / P.limit; return `<div class="meter" role="img" aria-label="Power ${P.power.toFixed(1)} of ${P.limit.toFixed(1)}"><b style="width:${Math.min(100, k * 100)}%"></b>${n > k ? `<u style="left:${Math.min(100, k * 100)}%;width:${Math.max(0, Math.min(1, n) - Math.min(1, k)) * 100}%"></u>` : ''}</div>`; }
function drawShop() {
  const P = G.P, coins = Math.floor(G.coins);
  $('shopCoins').textContent = coins;
  $('cards').innerHTML = shop.offers.map((u, i) => {
    const own = G.owned[u.id] || 0, cost = priceOf(u, G.owned), sold = shop.sold.has(i), next = { ...G.owned, [u.id]: own + 1 }, room = !u.shape || !!packed(next), np = u.active ? P : fairStats(next, G.diff.hp, level()).stats, combo = COMBOS.find(c => c.needs.includes(u.id) && c.needs.every(id => next[id]) && !G.combos.includes(c));
    const why = sold ? 'Bought' : own >= u.max ? 'Best tier' : !room ? 'No room' : coins < cost ? 'Too dear' : '', over = np.power > np.limit && np.power > P.power + 0.01;
    return `<button class="card${u.era ? ' local' : ''}" data-buy="${i}" ${why ? 'disabled' : ''}><img src="${icon(u.id)}" alt=""><span class="nm">${u.name}${u.max > 1 ? ` <em>${roman(sold ? own : Math.min(3, own + 1))}</em>` : ''}</span><span class="ds">${u.desc}</span>${combo ? `<span class="cb">Combo: ${combo.name}</span>` : over ? '<span class="ov">Over the power limit</span>' : ''}<span class="pr">${why || `<i class="c"></i>${cost}`}</span></button>`;
  }).join('');
  const cell = [];
  for (let y = 0; y < G.packRows; y++) for (let x = 0; x < BACKPACK.w; x++) cell.push(`<s style="grid-area:${y + 1}/${x + 1}"></s>`);
  const pieces = Object.entries(G.pack).map(([id, cs]) => { const xs = cs.map(c => c[0]), ys = cs.map(c => c[1]), x0 = Math.min(...xs), y0 = Math.min(...ys); return `<button class="piece${shop.sel === id ? ' sel' : ''}" data-piece="${id}" aria-label="${UPGRADE[id].name} ${roman(G.owned[id])}" style="grid-area:${y0 + 1}/${x0 + 1}/${Math.max(...ys) + 2}/${Math.max(...xs) + 2}"><img src="${icon(id)}" alt=""><em>${roman(G.owned[id])}</em></button>`; }).join('');
  $('bag').innerHTML = cell.join('') + pieces;
  const a = P.active, sel = shop.sel && G.owned[shop.sel] ? UPGRADE[shop.sel] : null; if (!sel) shop.sel = null;
  $('bagItem').innerHTML = a ? `<button class="piece act${shop.sel === a.id ? ' sel' : ''}" data-piece="${a.id}" aria-label="${a.name}"><img src="${icon(a.id)}" alt=""></button>` : '';
  $('bagInfo').innerHTML = sel ? `<strong>${sel.name}</strong><p>${sel.desc}</p><button data-sell="${sel.id}">Sell for ${Math.floor(G.spent[sel.id] / 2)}</button>` : `<strong>${shop.note || 'Your backpack'}</strong><p>${G.combos.length ? 'Combos: ' + G.combos.map(c => c.name).join(', ') : 'Tap a piece to see what it does or sell it.'}</p>`;
  $('power').innerHTML = `<span>Power <b>${Math.min(P.power, P.limit).toFixed(1)}</b> / ${P.limit.toFixed(1)}</span>${meter(P)}<small>${P.power > P.limit + 0.01 ? 'The time drive is maxed out. Try armour, health or an item.' : 'The limit rises every level.'}</small>`;
  const roll = 3 + 2 * shop.rolls, heal = 8 + 4 * shop.heals; $('reroll').innerHTML = `New stock <i class="c"></i>${roll}`; $('reroll').disabled = coins < roll;
  $('heal').innerHTML = G.hp >= P.maxHp ? 'Full health' : `Heal 1 <i class="c"></i>${heal}`; $('heal').disabled = G.hp >= P.maxHp || coins < heal; $('shopHp').innerHTML = $('hearts').innerHTML; hud(); itemHud(); $('shopHp').innerHTML = $('hearts').innerHTML;
}
$('shop').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.buy) { const u = shop.offers[d.buy], r = buy(u); if (Array.isArray(r)) { shop.sold.add(+d.buy); shop.sel = null; shop.note = r.length ? `Combo! ${r[0].name}` : `${u.name} packed`; sound.jingle(r.length ? [523, 659, 784, 1046] : [659, 880]); } }
  else if (d.piece) { shop.sel = shop.sel === d.piece ? null : d.piece; sound.beep(700, 40, 0.03); }
  else if (d.sell) { sell(d.sell); shop.sel = null; shop.note = 'Sold'; sound.beep(400, 90, 0.04, 250); }
  else if (b.id === 'reroll') { G.coins -= 3 + 2 * shop.rolls++; shop.offers = rollOffers(); shop.sold.clear(); sound.beep(600, 80, 0.04, 900); }
  else if (b.id === 'heal') { G.coins -= 8 + 4 * shop.heals++; G.hp++; sound.jingle([659, 988]); }
  else if (b.id === 'leave') { show('play'); G.on = true; G.shots = []; startStage(G.stage + 1); return; }
  drawShop();
});

function endRun(won) {
  G.on = false; G.over = true; G.banner = G.say = null; const best = store.get('best.' + G.diffId, 0), fresh = G.score > best; if (fresh) store.set('best.' + G.diffId, G.score); sound.play(null); sound.jingle(won ? [523, 659, 784, 1046, 1318] : [392, 330, 262, 196]);
  $('endTitle').textContent = won ? 'Rome is safe!' : 'Lost in time'; $('endStats').innerHTML = `<li><b>${G.score.toLocaleString()}</b>${fresh ? 'New best score' : `Score (best ${best.toLocaleString()})`}</li><li><b>${G.stage}</b>Wave reached</li><li><b>${G.kills}</b>Soldiers beaten</li>`; show('end');
}
const begin = () => { sound.start(); document.activeElement?.blur(); show('play'); newRun(diff); itemHud(); bossHud(); };
function menu() { G.on = false; G.me = null; Object.assign(G, { foes: [], shots: [], bolts: [], picks: [], marks: [], boss: null, banner: null, say: null, timers: [], streakTo: 0, over: false }); bossHud(); sound.play(null); show('menu'); }
const pause = () => { if (screen === 'play' && !G.over) { show('pause'); sound.hush(true); } };
const resume = () => { sound.hush(false); show('play'); };
$('start').onclick = begin; $('again').onclick = begin; $('toMenu').onclick = menu; $('quit').onclick = () => { sound.hush(false); menu(); }; $('resume').onclick = resume; $('pauseBtn').onclick = pause;
$('item').onclick = e => { e.preventDefault(); useItem(); };
for (const el of document.querySelectorAll('[name=diff]')) { el.checked = el.value === diff; el.onchange = () => { diff = el.value; store.set('diff', diff); }; }
for (const [id, get, set] of [['sound', () => sound.on, v => sound.setOn(v)], ['music', () => sound.music, v => sound.setMusic(v)]]) for (const el of document.querySelectorAll(`[data-set=${id}]`)) { set(store.get(id, true)); el.checked = get(); el.onchange = () => { set(el.checked); store.set(id, el.checked); for (const o of document.querySelectorAll(`[data-set=${id}]`)) o.checked = el.checked; }; }

// ---- controls: drag anywhere on a phone (Vega moves as far as your finger does, a bit more), or the mouse, or keys ----
let drag = null; const cv = $('game');
cv.addEventListener('pointerdown', e => { sound.start(); if (e.pointerType !== 'mouse') { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); } });
cv.addEventListener('pointermove', e => {
  if (screen !== 'play' || !G.me) return;
  if (e.pointerType === 'mouse') { const p = view.toGame(e.clientX, e.clientY); aim(p.x, p.y); }
  else if (drag?.id === e.pointerId) { const k = 1.45 / view.size.U; aim(G.me.tx + (e.clientX - drag.x) * k, G.me.ty + (e.clientY - drag.y) * k); drag.x = e.clientX; drag.y = e.clientY; }
});
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { drag = null; });
document.addEventListener('touchmove', e => { if (screen === 'play') e.preventDefault(); }, { passive: false });
const held = new Set(), DIRS = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1] };
const steer = () => { keys.x = keys.y = 0; for (const k of held) { keys.x += DIRS[k][0]; keys.y += DIRS[k][1]; } keys.x = Math.sign(keys.x); keys.y = Math.sign(keys.y); };
addEventListener('keydown', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (DIRS[k]) { held.add(k); steer(); if (screen === 'play') e.preventDefault(); } if (k === ' ' && screen === 'play') { e.preventDefault(); useItem(); } if ((k === 'Escape' || k === 'p') && !e.repeat) screen === 'pause' ? resume() : pause(); });
addEventListener('keyup', e => { held.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key); steer(); });
addEventListener('blur', () => { held.clear(); steer(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

// ---- go ----
let sizeT; addEventListener('resize', () => { clearTimeout(sizeT); sizeT = setTimeout(() => { view.resize(); if (G.owned) view.setGear(G.owned); }, 120); });
// If the device can't keep up for a couple of seconds, draw a little less finely (once).
let before = 0, slow = 0;
function frame(now) { requestAnimationFrame(frame); const dt = Math.min(0.05, (now - before) / 1000 || 0); before = now; if (screen === 'play' && view.quality === 0) { slow = dt > 1 / 42 ? slow + dt : Math.max(0, slow - dt * 2); if (slow > 2) view.lighten(); }
  if (screen === 'pause' || document.hidden) return; step(dt); view.draw(G, dt); }
(async () => {
  view.resize(); await Promise.race([document.fonts.load('20px Bungee'), new Promise(r => setTimeout(r, 1500))]).catch(() => {});
  await view.warm(k => { $('loadBar').style.width = k * 100 + '%'; }); firstSide(); show('menu'); requestAnimationFrame(frame);
})();
