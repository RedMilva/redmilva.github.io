// Ljudeffekter som räknas fram direkt i webbläsaren, inga ljudfiler behövs.
'use strict';
const SFX = {
  ctx:null, on:true, vol:1, last:{},
  level() { if (this.out) this.out.gain.value = .5 * this.vol; if (Music.dst) Music.dst.gain.value = .42 * Music.vol; }, // styrkan ställs för sig, .5 och .42 är full styrka
  unlock() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); this.out = this.ctx.createGain(); this.out.gain.value = .5 * this.vol; this.master = this.ctx.createDynamicsCompressor(); this.master.threshold.value = -14; this.master.ratio.value = 5; this.master.attack.value = .004; this.master.release.value = .18; this.out.connect(this.master).connect(this.ctx.destination); const n = this.ctx.sampleRate; this.noise = this.ctx.createBuffer(1, n, n); const d = this.noise.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; } catch (e) { return; } } if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {}); },
  tone(f0, f1, dur, vol = .3, type = 'square', at = 0) { const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(this.out); o.start(t); o.stop(t + dur); },
  hiss(f0, f1, dur, vol = .4, type = 'lowpass', at = 0) { const c = this.ctx, t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; f.type = type; f.Q.value = 1.2; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f).connect(g).connect(this.out); s.start(t, Math.random() * .4); s.stop(t + dur); },
  // Inställningarna ligger för sig, så att de gäller alla hjältar
  load() { try { const o = JSON.parse(localStorage.getItem('askheim-sound')) || {}; this.on = o.s !== 0; Music.on = o.m !== 0; if (Array.isArray(o.w)) this.was = [o.w[0] ? 1 : 0, o.w[1] ? 1 : 0]; const v = x => Number.isFinite(x) && x > 0 && x <= 1 ? x : 1; this.vol = v(o.sv); Music.vol = v(o.mv); } catch (e) {} },
  store() { try { localStorage.setItem('askheim-sound', JSON.stringify({s:+this.on, m:+Music.on, sv:this.vol, mv:Music.vol, w:this.was})); } catch (e) {} },
  // Allt ljud av och på med ett tryck (startskärmen). was = [effekter, musik] innan det stängdes av, så att samma sak kommer tillbaka
  was:[1, 1], loud() { return this.on || Music.on; },
  mute() { if (this.loud()) { this.was = [+this.on, +Music.on]; this.on = Music.on = false; } else { const [s, m] = this.was.some(Boolean) ? this.was : [1, 1]; this.on = !!s; Music.on = !!m; } this.store(); },
  // Träffar: en tung duns i botten, ett slag i mitten och vapnets egen klang överst. Kritiska träffar får mer av allt
  strike(kind, crit) {
    const r = .92 + Math.random() * .16, v = crit ? 2 : 1.5, T = this.tone.bind(this), H = this.hiss.bind(this); T((crit ? 150 : 125) * r, 38, crit ? .26 : .17, .55 * v, 'sine');
    if (kind === 'melee') { H(2600 * r, 280, .11, .75 * v); T(210 * r, 85, .08, .2 * v, 'triangle'); T(2300 * r, 1900 * r, crit ? .3 : .12, .05 * v, 'triangle', .005); } else if (kind === 'bow') { H(1500 * r, 240, .09, .75 * v); T(320 * r, 110, .06, .2 * v, 'triangle'); } else { H(1100 * r, 300, .16, .55 * v, 'bandpass'); T(620 * r, 180, .14, .12 * v, 'sine'); }
    if (crit) { H(5200, 900, .22, .45, 'bandpass', .02); T(75, 30, .34, .5, 'sine', .03); }
  },
  play(n, a, b) {
    if (!this.on || !this.ctx || this.ctx.state !== 'running') return; const t = this.ctx.currentTime; if (t - (this.last[n] || -1) < .05) return; this.last[n] = t; const T = this.tone.bind(this), H = this.hiss.bind(this);
    ({
      hit:() => this.strike(a, b), howl() { T(230, 470, .7, .13, 'sine'); T(470, 430, .9, .13, 'sine', .7); T(430, 210, .8, .1, 'sine', 1.6); T(345, 640, .7, .05, 'sine', .9); T(640, 330, 1.2, .05, 'sine', 1.6); }, dawn() { [523, 659, 784, 1047].forEach((f, i) => T(f, f, .7, .07, 'sine', i * .16)); }, pick() { const r = .94 + Math.random() * .12; T(2100 * r, 1700 * r, .16, .16, 'triangle'); T(150, 60, .1, .5, 'sine'); H(3800, 700, .09, .6, 'bandpass'); }, ore() { H(1400, 200, .25, .7); [1320, 1760, 2200].forEach((f, i) => T(f, f, .22, .08, 'sine', .05 + i * .06)); }, tip() { T(880, 880, .12, .07, 'sine'); T(1320, 1320, .2, .06, 'sine', .08); }, hurt() { H(1000, 130, .16, .7); T(140, 48, .18, .32, 'sawtooth'); T(80, 36, .16, .35, 'sine'); },
      cast2() { H(700, 2600, .22, .22, 'bandpass'); T(620, 180, .12, .08, 'sine', .28); H(1800, 500, .12, .2, 'lowpass', .28); }, nib() { T(520, 380, .06, .09, 'sine'); }, bite() { T(240, 90, .16, .4, 'sine'); T(1050, 1050, .08, .1, 'square', .02); T(1400, 1400, .12, .1, 'square', .11); H(1500, 300, .2, .4); }, splash() { H(2600, 400, .35, .5); T(300, 700, .14, .14, 'sine'); T(880, 880, .18, .08, 'sine', .16); },
      sizzle() { H(5200, 3600, .7, .3, 'highpass'); T(660, 660, .16, .08, 'sine', .45); T(880, 880, .22, .08, 'sine', .55); }, eat() { [0, .14, .28].forEach(a => H(1600, 500, .08, .4, 'bandpass', a)); T(520, 780, .2, .08, 'sine', .42); },
      swing() { H(600, 3000, .18, .4, 'bandpass'); }, bow() { T(500, 120, .08, .18, 'triangle'); H(3000, 900, .1, .25, 'bandpass'); },
      cast() { T(420, 900, .12, .12, 'sine'); T(640, 1300, .12, .08, 'sine', .03); }, fire() { H(500, 1800, .28, .5, 'bandpass'); T(200, 80, .2, .1, 'sawtooth'); },
      ice() { T(1800, 900, .22, .12, 'sine'); T(2500, 1400, .18, .08, 'sine', .04); H(6000, 3000, .2, .15, 'highpass'); }, zap() { for (let i = 0; i < 4; i++) T(1400 - i * 200, 100, .07, .16, 'sawtooth', i * .045); },
      boom() { H(800, 50, .55, 1); T(105, 28, .5, .65, 'sine'); H(3000, 500, .12, .35); }, horn() { T(147, 196, .5, .16, 'sawtooth'); T(196, 196, 1.1, .16, 'sawtooth', .45); T(98, 98, 1.5, .14, 'triangle', .1); }, warn() { T(300, 260, .09, .1, 'square'); T(300, 260, .09, .1, 'square', .13); },
      heal() { [523, 659, 784].forEach((f, i) => T(f, f, .22, .13, 'sine', i * .07)); }, drink() { [300, 380, 460].forEach((f, i) => T(f, f * 1.3, .07, .16, 'sine', i * .08)); },
      coin() { T(1250, 1250, .06, .1); T(1700, 1700, .16, .1, 'square', .06); }, equip() { H(3500, 1200, .08, .35, 'bandpass'); T(700, 500, .07, .1, 'triangle', .03); },
      forge() { [0, .16, .32].forEach(a => { T(1900, 1500, .16, .13, 'triangle', a); H(5000, 2500, .05, .3, 'bandpass', a); }); }, click() { T(700, 600, .04, .1, 'triangle'); },
      die() { H(800, 90, .3, .65); T(240, 45, .3, .2, 'sawtooth'); T(90, 32, .28, .45, 'sine', .04); }, boss() { T(160, 30, 1, .4, 'sawtooth'); H(900, 50, 1, .8); [392, 523, 659, 784].forEach((f, i) => T(f, f, .3, .12, 'square', .6 + i * .12)); },
      level() { [392, 494, 587, 784, 988].forEach((f, i) => T(f, f, .3, .13, 'square', i * .09)); }, quest() { [587, 740, 880].forEach((f, i) => T(f, f, .24, .12, 'triangle', i * .11)); },
      dead() { [330, 277, 220, 147].forEach((f, i) => T(f, f * .97, .45, .18, 'triangle', i * .22)); }, door() { H(300, 90, .4, .6); T(90, 50, .3, .25, 'sine'); },
    })[n]?.();
  },
};
