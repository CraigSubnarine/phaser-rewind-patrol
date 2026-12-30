// The Arcade account: the feedback flag, Google sign-in and leaderboards, all from the shared js/arcade.js. Loaded last
// and deferred, with supabase-js, so the game never waits for it and plays the same without it. Its own name in the
// database keeps its scores and reports apart from the classic game's (the two score differently).
const account = createArcade('rewind-patrol', () => whoAmI());
const DIFFS = Object.keys(DIFFICULTY);

// ---- the flag ----
addEventListener('arcade-suggest', () => { if (grab) letGo(false); pause(); });
// Feedback says where the player was, so a report can be tried again.
const sendWords = account.suggest;
const whereAmI = () => (G.me && G.route ? `${E.name}, wave ${G.stage}, ${G.diffId}` : 'menu') + `, ${innerWidth}x${innerHeight}`;
account.suggest = (kind, text) => { text = String(text ?? '').trim().slice(0, 900); return sendWords(kind, text.length < 3 ? text : `${text}\n[${whereAmI()}]`); };
const openForm = account.openSuggest;
account.openSuggest = () => { openForm(); document.querySelector('#arcade-suggest .as-about').textContent = "No sign-in needed. We add your wave, timeline and screen size."; };

// ---- signing in ----
let synced = null, trouble = '';
function whoAmI() {
  const inn = !!account.user; $('guest').hidden = inn || !account.online; $('member').hidden = !inn; $('myName').textContent = account.name ?? ''; // names are player input: text only
  if (!inn) { synced = null; $('nameForm').hidden = true; } else if (synced !== account.user.id) { synced = account.user.id; syncBest(); }
  if (screen === 'board') openBoard(tab, from);
}
// Your bests: the higher of this device's and the cloud's, then any not posted yet goes on its board (so guest play counts).
const postedBy = () => store.get('posted.' + account.user.id, {});
async function syncBest() {
  const id = account.user.id, here = Object.fromEntries(DIFFS.map(d => [d, store.get('best.' + d, 0)])), all = await account.sync({ best: here }, (a, b) => ({ best: mergeMax(a.best, b.best) }));
  if (account.user?.id !== id) return;
  const done = postedBy(), jobs = []; for (const d of DIFFS) { const best = all.best[d] ?? 0; if (best > store.get('best.' + d, 0)) store.set('best.' + d, best); if (best > (done[d] ?? 0)) { done[d] = best; jobs.push(account.post(best, d)); } }
  store.set('posted.' + id, done); if ((await Promise.all(jobs)).length && screen === 'board') openBoard(tab, from);
}
$('signIn').onclick = async () => { try { localStorage.setItem('rewind-signin', 'new'); } catch {} if (!(await account.signIn())) $('you').textContent = "Can't reach sign-in right now. Check your connection."; };
$('signOut').onclick = () => account.signOut();
$('reName').onclick = () => { $('nameForm').hidden = !$('nameForm').hidden; $('newName').value = account.name ?? ''; if (!$('nameForm').hidden) $('newName').focus(); };
$('nameForm').onsubmit = async e => { e.preventDefault(); const wrong = await account.rename($('newName').value); if (wrong) $('you').textContent = wrong; else $('nameForm').hidden = true; };
for (const t of ['keydown', 'keyup']) $('newName').addEventListener(t, e => e.stopPropagation()); // letters, not steering

// ---- leaderboards: one for each difficulty, everyone's best ----
let tab = 'normal', from = 'menu', loads = 0;
async function openBoard(which, back = screen) {
  tab = which; from = back; const load = ++loads, tries = trouble; trouble = '';
  for (const b of $('tabs').children) { b.classList.toggle('on', b.dataset.tab === tab); b.setAttribute('aria-pressed', b.dataset.tab === tab); }
  if (screen !== 'board') show('board'); $('ranks').replaceChildren(); $('you').textContent = 'Loading...';
  const [rows, me] = await Promise.all([account.top(tab), account.standing(tab)]).catch(() => [null, null]);
  if (load !== loads || screen !== 'board') return;
  if (!rows) { $('you').textContent = "Couldn't load the scores. Check your connection."; return; }
  $('ranks').replaceChildren(...rows.map((r, i) => { const li = document.createElement('li'); if (r.me) li.className = 'me'; for (const t of [i + 1, r.name, r.score.toLocaleString()]) { const s = document.createElement('span'); s.textContent = t; li.append(s); } return li; }));
  const best = store.get('best.' + tab, 0); $('you').textContent = tries || (me ? `You are #${me.rank} of ${me.of}` : !rows.length ? 'No scores yet. Be the first!' : best ? `Your best: ${best.toLocaleString()}` : '');
}
for (const b of document.querySelectorAll('[data-board]')) b.onclick = () => openBoard(screen === 'end' ? G.diffId : diff);
for (const b of $('tabs').children) b.onclick = () => openBoard(b.dataset.tab, from);
const closeBoard = () => { if (from === 'end') show('end'); else showMenu(); };
$('boardBack').onclick = closeBoard; addEventListener('keydown', e => { if (e.key === 'Escape' && screen === 'board') closeBoard(); });

// A run just ended (ui.js calls this): post it, then say where that leaves you.
window.postRun = async () => {
  const say = t => { if (screen === 'end' && run === G.route) $('endRank').textContent = t; }, run = G.route, d = G.diffId, points = G.score;
  if (!account.user) return say(account.online ? 'Sign in on the leaderboard to post your best.' : '');
  if (!points) return say('');
  const done = postedBy(); done[d] = Math.max(done[d] ?? 0, points); store.set('posted.' + account.user.id, done); say('Posting your score...');
  const ok = await account.post(points, d); syncBest(); const me = ok ? await account.standing(d).catch(() => null) : null;
  say(me ? `${DIFFICULTY[d].label} leaderboard: your best is #${me.rank} of ${me.of}` : ok ? '' : "Offline: your score will post when you're back.");
};
whoAmI();
// Back from Google: straight to the scores.
{ const q = new URLSearchParams(location.search), back = q.has('code'), no = q.has('error'); if (no) trouble = "That sign-in didn't go through."; if (back || no) { const t = setInterval(() => { if (screen !== 'load') { clearInterval(t); if (screen === 'menu') openBoard(diff, 'menu'); } }, 100); } }
