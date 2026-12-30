// The Arcade account: the feedback flag, with sign-in and leaderboards to follow. Loaded last and deferred, with
// supabase-js, so the game never waits for it. Its own name in the database keeps it apart from the classic game.
const account = createArcade('rewind-patrol', () => {});
addEventListener('arcade-suggest', () => { if (grab) letGo(false); pause(); });
// Feedback says where the player was, so a report can be tried again.
const sendWords = account.suggest;
const whereAmI = () => (G.me && G.route ? `${E.name}, wave ${G.stage}, ${G.diffId}` : 'menu') + `, ${innerWidth}x${innerHeight}`;
account.suggest = (kind, text) => { text = String(text ?? '').trim().slice(0, 900); return sendWords(kind, text.length < 3 ? text : `${text}\n[${whereAmI()}]`); };
const openForm = account.openSuggest;
account.openSuggest = () => { openForm(); document.querySelector('#arcade-suggest .as-about').textContent = "No sign-in needed. We add your wave, timeline and screen size."; };
