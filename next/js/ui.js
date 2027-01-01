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
// A little picture of the tiles a piece takes up.
const tiles = (id, turn = 0, tier = 1) => { const all = tier > 1 ? [shapeOfGear(id, tier)] : turns(shapeOfGear(id, 1)), c = all[turn % all.length], w = Math.max(...c.map(q => q[0])) + 1; return `<span class="sz"${all.length > 1 ? ' data-spin title="Turn it"' : ''}><span class="mini" style="grid-template-columns:repeat(${w},11px)">${c.map(([x, y]) => `<i style="grid-area:${y + 1}/${x + 1}"></i>`).join('')}</span>${tier > 1 ? `Grows to ${c.length} tiles` : `${c.length} tile${c.length > 1 ? 's' : ''}`}${all.length > 1 ? '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M16 10a6 6 0 1 1-2-4.500M14.500 1.500v4.300h-4.300"/></svg>' : ''}</span>`; };
const sizeNote = (u, turn) => (!u.shape ? '<span class="sz">Item slot, no tiles</span>' : tiles(u.id, turn, (G.owned[u.id] || 0) + 1));
const STEP = 'var(--s) + 3px', box2 = (c, x0, y0) => { const has = (x, y) => c.some(q => q[0] === x && q[1] === y); return c.map(([x, y]) => `<i class="t" style="left:calc((${STEP})*${x - x0});top:calc((${STEP})*${y - y0});width:calc(var(--s) + ${has(x + 1, y) ? 4 : 0}px);height:calc(var(--s) + ${has(x, y + 1) ? 4 : 0}px)"></i>`).join(''); };
function openShop(as) { $('shopName').textContent = land.market; G.on = false; G.me.tx = 300; shop = { offers: rollOffers(), sold: new Set(), turn: [0, 0, 0, 0], rolls: 0, heals: 0, note: '', ...as }; show('shop'); drawShop(); }
function meter(P, next) { const k = P.power / P.limit, n = next && next.power / P.limit; return `<div class="meter" role="img" aria-label="Power ${P.power.toFixed(1)} of ${P.limit.toFixed(1)}"><b style="width:${Math.min(100, k * 100)}%"></b>${n > k ? `<u style="left:${Math.min(100, k * 100)}%;width:${Math.max(0, Math.min(1, n) - Math.min(1, k)) * 100}%"></u>` : ''}</div>`; }
// ---- the saved run: kept on this device at every wave and every change in the market, gone when the run ends ----
const KEEP = ['diffId', 'route', 'stage', 'score', 'coins', 'owned', 'pack', 'packRows', 'spent', 'hp', 'shield', 'charge', 'kills', 'lost'];
function saveRun(inShop) {
  const s = { v: 1 }; for (const k of KEEP) s[k] = G[k];
  if (inShop) s.shop = { offers: shop.offers.map(u => u.id), sold: [...shop.sold], turn: shop.turn, rolls: shop.rolls, heals: shop.heals };
  store.set('run', s);
}
// Runs saved before 2027 may hold Smart Rounds, which are gone: their coins come back.
function withoutSmart(s) {
  if (s?.owned?.smart) { s.coins += s.spent.smart || 0; delete s.owned.smart; delete s.spent.smart; delete s.pack.smart; }
  const i = s?.shop?.offers?.indexOf('smart') ?? -1; if (i >= 0) s.shop.offers[i] = UPGRADES.find(u => !u.era && !u.active && !s.shop.offers.includes(u.id) && (s.owned[u.id] || 0) < u.max)?.id ?? 'vest'; return s;
}
const savedRun = () => { const s = withoutSmart(store.get('run', null)); return s?.v === 1 && DIFFICULTY[s.diffId] && s.route.every(id => WORLDS[id]) && [...Object.keys(s.owned), ...(s.shop?.offers ?? [])].every(id => UPGRADE[id]) ? s : null; };
// Gear saved before tiers took more tiles: make it its new size, with extra rows if that's what it takes.
function refit() { const rows = G.packRows; let p; while (!(p = packed(G.owned, G.pack)) && G.packRows < BACKPACK.maxRows) G.packRows++; if (p) G.pack = p; else G.packRows = rows; }
function continueRun() {
  const s = savedRun(); if (!s) return menu(); sound.start(); document.activeElement?.blur(); show('play'); newRun(s.diffId);
  G.timers = []; for (const k of KEEP) G[k] = s[k]; refit(); G.me.gear = G.owned; goTo(G.route[eraNo()]); refresh(); G.hp = s.hp; G.shield = s.shield; G.ready = {}; G.banner = null; G.streakTo = 0; itemHud(); bossHud();
  if (s.shop) { sound.play('march', E.id); openShop({ ...s.shop, offers: s.shop.offers.map(id => UPGRADE[id]), sold: new Set(s.shop.sold) }); return; }
  startStage(G.stage); if (G.stage % 5) sound.play('march', E.id);
}
function drawShop() {
  saveRun(true);
  const P = G.P, coins = Math.floor(G.coins);
  $('shopCoins').textContent = coins;
  $('cards').innerHTML = shop.offers.map((u, i) => {
    const own = G.owned[u.id] || 0, cost = priceOf(u, G.owned), sold = shop.sold.has(i), next = { ...G.owned, [u.id]: own + 1 }, room = !u.shape || !!packed(next, G.pack), np = u.active ? P : fairStats(next, G.diff.hp, level()).stats, combo = COMBOS.find(c => c.needs.includes(u.id) && c.needs.every(id => next[id]) && !G.combos.includes(c));
    const why = sold ? 'Bought' : own >= u.max ? 'Best tier' : !room ? 'No room' : coins < cost ? 'Too dear' : '', over = np.power > np.limit && np.power > P.power + 0.01;
    return `<button class="card${u.era === E.id ? ' local' : ''}" data-buy="${i}" ${why ? 'disabled' : ''}><img src="${icon(u.id)}" alt="" draggable="false"><span class="nm">${u.name}${u.max > 1 ? ` <em>${roman(sold ? own : Math.min(3, own + 1))}</em>` : ''}</span><span class="ds">${u.desc}</span>${shop.sold.has(i) ? '' : sizeNote(u, shop.turn[i])}${combo ? `<span class="cb">Combo: ${combo.name}</span>` : over ? `<span class="ov">${P.power > P.limit - 0.05 ? 'Power maxed: little extra damage until next level' : 'Fills your power: some of its damage waits until next level'}</span>` : ''}<span class="pr">${why || `<i class="c"></i>${cost}`}</span></button>`;
  }).join('');
  const cell = [];
  for (let y = 0; y < G.packRows; y++) for (let x = 0; x < BACKPACK.w; x++) cell.push(`<s style="grid-area:${y + 1}/${x + 1}"></s>`);
  const shades = ['#b06cc0', '#6f7fd0', '#c8658f', '#4f9db0', '#8a62d8', '#b9806a'], pieces = Object.entries(G.pack).map(([id, cs], i) => { const [x0, y0] = corner(cs), x1 = Math.max(...cs.map(c => c[0])), y1 = Math.max(...cs.map(c => c[1])), ell = cs.length < (x1 - x0 + 1) * (y1 - y0 + 1); return `<button class="piece in${ell ? ' ell' : ''}${shop.sel === id ? ' sel' : ''}" data-piece="${id}" aria-label="${UPGRADE[id].name} ${roman(G.owned[id])}, ${cs.length} tiles" style="--c:${shades[i % shades.length]};grid-area:${y0 + 1}/${x0 + 1}/${y1 + 2}/${x1 + 2}">${box2(cs, x0, y0)}<img src="${icon(id)}" alt="" draggable="false"><em>${roman(G.owned[id])}</em></button>`; }).join('');
  $('bag').innerHTML = cell.join('') + pieces;
  const a = P.active, sel = shop.sel && G.owned[shop.sel] ? UPGRADE[shop.sel] : null; if (!sel) shop.sel = null;
  $('bagItem').innerHTML = a ? `<button class="piece act${shop.sel === a.id ? ' sel' : ''}" data-piece="${a.id}" aria-label="${a.name}"><img src="${icon(a.id)}" alt=""></button>` : '';
  $('bagInfo').className = sel ? 'sel' : '';
  $('bagInfo').innerHTML = sel ? `<strong>${sel.name}</strong><div class="row">${sel.shape && turns(shapeOfGear(sel.id)).length > 1 ? '<button data-turn>Turn</button> ' : ''}<button data-sell="${sel.id}">Sell for ${Math.floor(G.spent[sel.id] / 2)}</button></div><p>${sel.desc}</p>` : `<strong>${shop.note || 'Your backpack'}</strong><p>${G.combos.length ? 'Combos: ' + G.combos.map(c => c.name).join(', ') : 'Drag gear in from the shop. Tap a piece to turn or sell it.'}</p>`;
  $('power').innerHTML = `<span>Power <b>${Math.min(P.power, P.limit).toFixed(1)}</b> / ${P.limit.toFixed(1)}</span>${meter(P)}<small>${P.power > P.limit + 0.01 ? 'The time drive is maxed out. Try armour, health or an item.' : 'The limit rises every level.'}</small>`;
  const roll = 3 + 2 * shop.rolls, heal = 8 + 4 * shop.heals; $('reroll').innerHTML = `New stock <i class="c"></i>${roll}`; $('reroll').disabled = coins < roll;
  $('heal').innerHTML = G.hp >= P.maxHp ? 'Full health' : `Heal 1 <i class="c"></i>${heal}`; $('heal').disabled = G.hp >= P.maxHp || coins < heal; $('shopHp').innerHTML = $('hearts').innerHTML; hud(); itemHud(); $('shopHp').innerHTML = $('hearts').innerHTML;
}
const newPlace = u => u.shape && !G.owned[u.id];
function buyCard(i, at) { const u = shop.offers[i], r = buy(u, at ?? (newPlace(u) ? spotFor(u, shop.turn[i]) : undefined)); if (Array.isArray(r)) { shop.sold.add(i); shop.sel = null; shop.note = r.length ? `Combo! ${r[0].name}` : `${u.name} packed`; sound.jingle(r.length ? [523, 659, 784, 1046] : [659, 880]); } }
function spin(i) { shop.turn[i]++; sound.beep(760, 50, 0.03, 900); }
$('shop').addEventListener('click', e => {
  if (justDragged) { justDragged = false; if (e.detail) return; }
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.buy) { if (e.target.closest('[data-spin]')) spin(+d.buy); else buyCard(+d.buy); }
  else if (d.piece) { shop.sel = shop.sel === d.piece ? null : d.piece; sound.beep(700, 40, 0.03); }
  else if ('turn' in d) turnSel();
  else if (d.sell) { sell(d.sell); shop.sel = null; shop.note = 'Sold'; sound.beep(400, 90, 0.04, 250); }
  else if (b.id === 'reroll') { G.coins -= 3 + 2 * shop.rolls++; shop.offers = rollOffers(); shop.sold.clear(); shop.turn = [0, 0, 0, 0]; sound.beep(600, 80, 0.04, 900); }
  else if (b.id === 'heal') { G.coins -= 8 + 4 * shop.heals++; G.hp++; sound.jingle([659, 988]); }
  else if (b.id === 'leave') { show('play'); G.on = true; G.shots = []; startStage(G.stage + 1); return; }
  drawShop();
});

function turnSel() { if (turnPiece(shop.sel)) sound.beep(760, 50, 0.03, 900); else { shop.note = ''; sound.beep(200, 90, 0.04, 140); } }

// ---- moving things about: drag a piece in the bag, or a card into it (on a phone, by its picture or tiles).
// R, a right click or a tap with another finger turns what you're holding ----
let grab = null, justDragged = false;
const bagStep = () => { const [a, b] = $('bag').querySelectorAll('s'), r = a.getBoundingClientRect(); return { x: r.left, y: r.top, d: b.getBoundingClientRect().left - r.left }; };
function lightBag(cells, good) { const all = $('bag').querySelectorAll('s'); for (const el of all) el.className = ''; for (const [x, y] of cells) if (x >= 0 && y >= 0 && x < BACKPACK.w && y < G.packRows) all[y * BACKPACK.w + x].className = good ? 'yes' : 'no'; }
function drawGrab() {
  const b = bagStep(), el = grab.el; if (grab.stale) { el.innerHTML = box2(grab.cells, 0, 0) + el.dataset.top; grab.stale = false; el.style.width = `calc((${STEP}) * ${Math.max(...grab.cells.map(c => c[0])) + 1} - 3px)`; el.style.height = `calc((${STEP}) * ${Math.max(...grab.cells.map(c => c[1])) + 1} - 3px)`; }
  const left = grab.x - (grab.cx + 0.5) * b.d, mid = { x: left + (Math.max(...grab.cells.map(c => c[0])) + 1) * b.d / 2, y: grab.y - (grab.cy + 0.5) * b.d + (Math.max(...grab.cells.map(c => c[1])) + 1) * b.d / 2 }, top = grab.y - (grab.cy + 0.5) * b.d; el.style.left = left + 'px'; el.style.top = top + 'px';
  const mw = Math.max(...grab.cells.map(c => c[0])), mh = Math.max(...grab.cells.map(c => c[1])), over = mid.x > b.x - b.d / 2 && mid.y > b.y - b.d / 2 && mid.x < b.x + b.d * (BACKPACK.w + 0.5) && mid.y < b.y + b.d * (G.packRows + 0.5);
  $('bag').classList.toggle('in', !!grab.loose && over); if (!over || grab.loose) { grab.to = over ? 'buy' : null; return lightBag([]); }
  const tx = clamp(Math.round((left - b.x) / b.d), 0, BACKPACK.w - 1 - mw), ty = clamp(Math.round((top - b.y) / b.d), 0, G.packRows - 1 - mh); // kept inside the bag
  grab.to = placed(grab.id, grab.cells.map(c => [c[0] + tx, c[1] + ty])); lightBag(grab.cells.map(c => [c[0] + tx, c[1] + ty]), grab.to);
}
$('bag').addEventListener('pointerdown', e => {
  justDragged = false; const el = e.target.closest('[data-piece]'); if (!el || e.button || grab) return;
  const id = el.dataset.piece, b = bagStep(), [x0, y0] = corner(G.pack[id]); grab = { id, pid: e.pointerId, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY, from: el, cells: atCorner(G.pack[id]), cx: Math.floor((e.clientX - b.x) / b.d) - x0, cy: Math.floor((e.clientY - b.y) / b.d) - y0 };
});
const middle = () => { grab.cx = Math.max(...grab.cells.map(c => c[0])) / 2; grab.cy = Math.max(...grab.cells.map(c => c[1])) / 2 + (grab.lift ? 1.1 : 0); };
$('cards').addEventListener('pointerdown', e => {
  justDragged = false; const el = e.target.closest('[data-buy]'); if (!el || el.disabled || e.button || grab) return; if (e.pointerType !== 'mouse' && !e.target.closest('img, .sz')) return; // elsewhere a finger scrolls
  const i = +el.dataset.buy, u = shop.offers[i], loose = !newPlace(u), all = loose ? [[[0, 0]]] : turns(shapeOfGear(u.id));
  grab = { id: u.id, card: i, loose, lift: e.pointerType !== 'mouse', pid: e.pointerId, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY, from: el, cells: all[shop.turn[i] % all.length] }; middle();
});
function turnGrab() { if (!grab?.el || grab.loose) return; grab.cells = turned({ id: grab.id, at: grab.cells }); if (grab.card !== undefined) shop.turn[grab.card]++; middle(); grab.stale = true; sound.beep(760, 50, 0.03, 900); drawGrab(); }
addEventListener('pointerdown', e => { if (grab?.el && e.pointerId !== grab.pid) { e.preventDefault(); e.stopPropagation(); turnGrab(); } }, true);
addEventListener('mousedown', e => { if (e.button === 2) turnGrab(); }); addEventListener('contextmenu', e => { if (screen === 'shop') e.preventDefault(); });
addEventListener('pointermove', e => {
  if (!grab || e.pointerId !== grab.pid) return; grab.x = e.clientX; grab.y = e.clientY;
  if (!grab.el) { if (Math.hypot(e.clientX - grab.sx, e.clientY - grab.sy) < 7) return; const el = grab.el = document.createElement('div'); el.className = 'piece in held' + (grab.cells.length < (Math.max(...grab.cells.map(c => c[0])) + 1) * (Math.max(...grab.cells.map(c => c[1])) + 1) ? ' ell' : ''); el.style.setProperty('--s', bagStep().d - 3 + 'px'); el.dataset.top = grab.from.querySelector('img').outerHTML; grab.stale = true; document.body.append(el); grab.from.classList.add('gone'); if (grab.card !== undefined) { const r = $('bag').getBoundingClientRect(), a = document.querySelector('.acts').getBoundingClientRect(); if (r.top < 0 || r.bottom > Math.min(innerHeight, a.left < r.right ? a.top : innerHeight)) $('bag').scrollIntoView({ block: 'center' }); } sound.beep(620, 30, 0.02); }
  drawGrab();
});
function letGo(keep) {
  if (!grab) return; const { el, to, card } = grab, id = grab.id; grab = null; $('bag').classList.remove('in');
  if (card !== undefined && !el) return; // just a tap: the click does the rest
  justDragged = true; setTimeout(() => { justDragged = false; }, 60); // the click that may follow is not a second tap
  if (!el) { if (keep) { shop.sel = shop.sel === id ? null : id; sound.beep(700, 40, 0.03); drawShop(); } return; } el.remove();
  if (keep && to && card !== undefined) { buyCard(card, to === 'buy' ? undefined : to); drawShop(); } else if (keep && to) { G.pack = to; shop.sel = id; sound.beep(520, 50, 0.04, 700); } else sound.beep(220, 80, 0.03, 160); drawShop();
}
addEventListener('pointerup', e => { if (grab?.pid === e.pointerId) letGo(true); }); addEventListener('pointercancel', e => { if (grab?.pid === e.pointerId) letGo(false); });
addEventListener('keydown', e => { if (screen !== 'shop' || e.key.toLowerCase() !== 'r' || e.ctrlKey || e.metaKey) return; const c = document.activeElement?.closest?.('[data-buy]'); if (grab?.el) turnGrab(); else if (c && newPlace(shop.offers[c.dataset.buy])) { const i = c.dataset.buy; spin(i); drawShop(); document.querySelector(`[data-buy="${i}"]`).focus(); } else if (shop.sel && G.pack[shop.sel]) { turnSel(); drawShop(); } });
// Pointing at something for sale shows where it would go.
$('cards').addEventListener('pointerover', e => { const c = e.target.closest('[data-buy]'), u = c && shop.offers[c.dataset.buy]; if (e.pointerType !== 'mouse' || !u?.shape || G.owned[u.id] || c.disabled || grab?.el) return lightBag([]); const p = spotFor(u, shop.turn[c.dataset.buy]); if (p) lightBag(p[u.id], true); });
$('cards').addEventListener('pointerleave', () => lightBag([]));

function endRun(won) {
  store.set('run', null);
  G.on = false; G.over = true; G.banner = G.say = null; const best = store.get('best.' + G.diffId, 0), fresh = G.score > best; if (fresh) store.set('best.' + G.diffId, G.score); sound.play(null); sound.jingle(won ? [523, 659, 784, 1046, 1318] : [392, 330, 262, 196]);
  $('endTitle').textContent = won ? 'Home in 1986!' : 'Lost in time'; $('endStats').innerHTML = `<li><b>${G.score.toLocaleString()}</b>${fresh ? 'New best score' : `Score (best ${best.toLocaleString()})`}</li><li><b>${G.stage}</b>Wave reached</li><li><b>${G.kills}</b>Soldiers beaten</li>`; show('end'); window.postRun?.();
}
const begin = () => { sound.start(); document.activeElement?.blur(); show('play'); newRun(diff, startIn); itemHud(); bossHud(); };
function menu() { G.on = false; G.me = null; G.lanes = []; G.bulls = []; goTo('rome'); Object.assign(G, { foes: [], shots: [], bolts: [], picks: [], marks: [], boss: null, banner: null, say: null, timers: [], streakTo: 0, over: false }); bossHud(); sound.play(null); showMenu(); }
function showMenu() { // with a run saved, going on with it comes first
  const s = savedRun(); $('goOn').hidden = !s; $('start').className = s ? '' : 'go'; $('start').textContent = s ? 'New patrol' : 'Start patrol'; sure = false; if (s) $('goOn').innerHTML = `Continue<small>${ERA[s.route[Math.floor((s.stage - 1) / STAGES_PER_ERA)]].name}, wave ${s.stage}, ${DIFFICULTY[s.diffId].label}</small>`;
  document.body.classList.toggle('saved', !!s); show('menu');
}
let sure = false; // starting afresh over a saved run takes a second tap
const pause = () => { if (screen === 'play' && !G.over) { show('pause'); sound.hush(true); } };
const resume = () => { sound.hush(false); show('play'); };
$('start').onclick = () => { if (savedRun() && !sure) { sure = true; $('start').textContent = 'End the saved run? Tap again'; } else begin(); }; $('goOn').onclick = continueRun; $('again').onclick = begin; $('toMenu').onclick = menu; $('quit').onclick = () => { sound.hush(false); menu(); }; $('resume').onclick = resume; $('pauseBtn').onclick = pause;
$('item').onclick = e => { e.preventDefault(); useItem(); };
for (const el of document.querySelectorAll('[name=diff]')) { el.checked = el.value === diff; el.onchange = () => { diff = el.value; store.set('diff', diff); }; }
let startIn = store.get('from', ''); $('from').innerHTML = [{ id: '', name: 'Surprise me' }, ...OPEN].map(e => `<option value="${e.id}">${e.name}${e.year ? ', ' + e.year : ''}</option>`).join(''); $('from').value = WORLDS[startIn] ? startIn : (startIn = '');
$('from').onchange = e => { startIn = e.target.value; store.set('from', startIn); };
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
let sizeT; addEventListener('resize', () => { clearTimeout(sizeT); sizeT = setTimeout(() => { view.resize(); setHalf(view.size.half); if (G.owned) view.setGear(G.owned); }, 120); });
// If the device can't keep up for a couple of seconds, draw a little less finely (once).
let before = 0, slow = 0;
function frame(now) { requestAnimationFrame(frame); const dt = Math.min(0.05, (now - before) / 1000 || 0); before = now; if (screen === 'play' && view.quality === 0) { slow = dt > 1 / 42 ? slow + dt : Math.max(0, slow - dt * 2); if (slow > 2) view.lighten(); }
  if (screen === 'pause' || document.hidden) return; step(dt); view.draw(G, dt); }
(async () => {
  view.resize(); setHalf(view.size.half); await Promise.race([document.fonts.load('20px Bungee'), new Promise(r => setTimeout(r, 1500))]).catch(() => {});
  await view.warm(k => { $('loadBar').style.width = k * 100 + '%'; }); firstSide(); showMenu(); requestAnimationFrame(frame);
})();
