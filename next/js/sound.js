// Sounds: made here with the Web Audio API, plus a few recorded hits (Kenney, CC0). And Rome's music.
const sound = (() => {
  let ac, master, tune, noise, on = true, music = true, playing = null; const buf = {}, last = {};
  function start() {
    if (ac) return void ac.resume();
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    master = ac.createGain(); master.gain.value = on ? 1 : 0; const c = ac.createDynamicsCompressor(); master.connect(c); c.connect(ac.destination);
    tune = ac.createGain(); tune.gain.value = music ? 0.5 : 0; tune.connect(master);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    for (const k of ['blast', 'block', 'boss', 'hit', 'hurt']) fetch(`../assets/sound/${k}.ogg`).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(b => { buf[k] = b; }).catch(() => {});
  }
  function sample(k, vol = 0.5, rate = 1, gap = 0.07) { if (!ac || !buf[k] || ac.currentTime - (last[k] || 0) < gap) return; last[k] = ac.currentTime; const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = buf[k]; s.playbackRate.value = rate * (0.94 + Math.random() * 0.12); v.gain.value = vol; s.connect(v); v.connect(master); s.start(); }
  function note(f, at, len, vol, type = 'square', out = master, slide = 0, cut = 0) { const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, at); if (slide) o.frequency.exponentialRampToValueAtTime(slide, at + len); v.gain.setValueAtTime(0.0001, at); v.gain.linearRampToValueAtTime(vol, at + 0.012); v.gain.exponentialRampToValueAtTime(0.0008, at + len); let n = o; if (cut) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(cut, at); q.frequency.exponentialRampToValueAtTime(cut * 0.35, at + len); o.connect(q); n = q; } n.connect(v); v.connect(out); o.start(at); o.stop(at + len + 0.02); }
  function hiss(at, len, vol, hz, out = master, type = 'bandpass') { const s = ac.createBufferSource(), q = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = noise; q.type = type; q.frequency.value = hz; v.gain.setValueAtTime(vol, at); v.gain.exponentialRampToValueAtTime(0.0008, at + len); s.connect(q); q.connect(v); v.connect(out); s.start(at, Math.random() * 0.5, len + 0.02); }
  const beep = (f, ms = 60, vol = 0.05, to = 0) => { if (ac) note(f, ac.currentTime, ms / 1000, vol, 'square', master, to); };
  const boom = (ms = 120, vol = 0.1) => { if (ac) { hiss(ac.currentTime, ms / 1000, vol * 2, 500, master, 'lowpass'); note(130, ac.currentTime, ms / 1000, vol, 'sine', master, 40); } };
  const jingle = notes => { if (ac) notes.forEach((f, i) => note(f, ac.currentTime + i * 0.09, 0.22, 0.07, 'triangle')); };
  // Rome marches: D minor with a raised fourth, war drums, horns, and a synth bass from 1986.
  const hz = n => 440 * 2 ** ((n - 69) / 12), BASS = [38, 38, 50, 38, 38, 50, 38, 45, 34, 34, 46, 34, 36, 36, 48, 43], HORN = [62, 0, 0, 65, 69, 0, 68, 0, 70, 0, 69, 65, 64, 0, 0, 0, 62, 0, 0, 65, 69, 0, 74, 0, 72, 0, 70, 0, 69, 0, 0, 0], FAST = [74, 77, 81, 77, 80, 77, 74, 77, 70, 74, 77, 74, 72, 76, 79, 76];
  function play(kind) { // 'march', 'boss' or null
    if (!ac || kind === playing) { playing = kind; return; }
    playing = kind;
  }
  let at = 0, i = 0;
  setInterval(() => {
    if (!ac || !playing || !music || !on || ac.state !== 'running') { at = 0; return; }
    const boss = playing === 'boss', beat = 60 / (boss ? 138 : 112) / 2; if (at < ac.currentTime) at = ac.currentTime + 0.05;
    while (at < ac.currentTime + 0.3) {
      const s = i % 64, b = BASS[(s >> 1) % 16]; note(hz(b), at, beat * 0.9, 0.16, 'sawtooth', tune, 0, 620);
      if (s % 4 === 0) { note(95, at, 0.2, 0.42, 'sine', tune, 38); hiss(at, 0.05, 0.12, 900, tune); } if (s % 8 === 4 || boss && s % 8 === 7) hiss(at, 0.14, 0.24, 1700, tune); if (s % 2 || boss) hiss(at, 0.03, 0.05, 7000, tune, 'highpass'); if (s % 16 > 13) note(150 - (s % 2) * 30, at, 0.14, 0.24, 'sine', tune, 70);
      const h = HORN[(s >> 1) % 32]; if (h && s % 2 === 0 && (boss || i % 128 >= 32)) { note(hz(h), at, beat * 2.6, 0.075, 'sawtooth', tune, 0, 1500); note(hz(h - 12), at, beat * 2.6, 0.06, 'sawtooth', tune, 0, 900); }
      if (boss || i % 128 >= 64) note(hz(FAST[s % 16] ), at, beat * 0.7, 0.028, 'square', tune, 0, 2600);
      at += beat; i++;
    }
  }, 90);
  return { start, sample, beep, boom, jingle, play, get on() { return on; }, get music() { return music; }, setOn(v) { on = v; if (master) master.gain.value = v ? 1 : 0; }, setMusic(v) { music = v; if (tune) tune.gain.value = v ? 0.5 : 0; }, hush(v) { if (ac) v ? ac.suspend() : ac.resume(); } };
})();
