// Musiken räknas fram i webbläsaren medan man spelar, inga ljudfiler behövs. Varje område har ett eget stycke,
// och trummorna växer fram när det blir strid. Bossar har ett eget stycke.
'use strict';
const M_SC = {moll:[0,2,3,5,7,8,10], dor:[0,2,3,5,7,9,10], dur:[0,2,4,5,7,9,11], mix:[0,2,4,5,7,9,10], frig:[0,1,3,5,7,8,10], lyd:[0,2,4,6,7,9,11]};
// root = grundton (midi), ch = ackord per takt som steg i skalan, mel/bas = steg i skalan per åttondel (. = paus, - = håll kvar), tr/tr2 = trummor i lugn och i strid
// ljud: lead och pad = klangfärg, pv/lv/bv = styrka, eko = hur mycket rum
const SONGS = {
  town: {bpm:84, root:57, sc:'dor', ch:[0,3,6,0, 5,3,4,0], mel:'4.2.0.2. 3-5.4.2. 1.3.5.3. 4---2... 7.6.4.2. 5-4.3.1. 3.1.6.1. 0---....', bas:'0...4...', tr:'........', tr2:'k..hs..h', lead:'pluck', pad:'warm', lv:.13, pv:.045, bv:.12, eko:.3},
  wild: {bpm:76, root:52, sc:'moll', ch:[0,0,5,6, 0,3,4,4], mel:'....4--. 2-1-0--. ....7--. 5-4---.. ....4--. 7-5-3--. 4-2-1--. ........', bas:'0-------', tr:'........', tr2:'k..hk.sh', lead:'flute', pad:'dark', lv:.11, pv:.06, bv:.13, eko:.5},
  wood: {bpm:70, root:50, sc:'dor', ch:[0,6,3,0, 0,6,5,4], mel:'0..2..4. ....3-.. 5..4..1. ....2-.. 0..2..7. ....6-.. 4..2..0. ........', bas:'0-----4.', tr:'........', tr2:'k..k..s.', lead:'pluck', pad:'dark', lv:.15, pv:.06, bv:.13, eko:.55},
  orcs: {bpm:92, root:45, sc:'frig', ch:[0,0,1,0, 0,0,3,1], mel:'0-..0-1. 0-...... 1-..3-1. 0-...... 4-..3-1. 0-...... 3-..1-0. ........', bas:'0.0.0.1.', tr:'t...t.t.', tr2:'k.tks.tt', lead:'horn', pad:'dark', lv:.1, pv:.05, bv:.17, eko:.35},
  crypt:{bpm:60, root:48, sc:'moll', ch:[0,5,3,4, 0,5,1,4], mel:'7---6--- 4---5--- 3---2--- 1---.... 7---9--- 8---7--- 5---4--- 6---....', bas:'0-------', tr:'........', tr2:'k...s...', lead:'organ', pad:'choir', lv:.07, pv:.06, bv:.12, eko:.75},
  cave: {bpm:66, root:43, sc:'moll', ch:[0,0,3,0, 0,5,4,0], mel:'9....... ...7.... ....11... ........ 9..8.... ....7... ......4. ........', bas:'0---....', tr:'........', tr2:'t..t.t.s', lead:'drop', pad:'dark', lv:.14, pv:.07, bv:.16, eko:.85},
  lair: {bpm:72, root:40, sc:'frig', ch:[0,1,0,1, 0,3,1,0], mel:'0------- 1-----0- 3------- 1------- 0-----4- 3-----1- 1------- 0-------', bas:'0.0...0.', tr:'t.......', tr2:'k.k.s.tt', lead:'horn', pad:'choir', lv:.1, pv:.07, bv:.18, eko:.6},
  snow: {bpm:64, root:59, sc:'lyd', ch:[0,4,5,1, 0,4,2,1], mel:'4...7... 9...8... 7...4... 3...1... 4...7... 11...9... 8...6... 7.......', bas:'0-------', tr:'........', tr2:'k...h.s.', lead:'bell', pad:'glass', lv:.12, pv:.05, bv:.1, eko:.85},
  coast:{bpm:58, root:50, sc:'dor', ch:[0,0,3,4, 0,5,3,0], mel:'....4--- 5---4--- 2------- ....0--- ....4--- 7---5--- 4---2--- 0-------', bas:'0-------', tr:'........', tr2:'k..k.s.t', lead:'flute', pad:'dark', lv:.09, pv:.06, bv:.14, eko:.8},
  sunk: {bpm:52, root:54, sc:'lyd', ch:[0,1,0,4, 5,1,0,0], mel:'7.....9. ....4... 8.....7. ....3... 7.....11 ....9... 4------- ........', bas:'0-------', tr:'........', tr2:'t..k..s.', lead:'bell', pad:'choir', lv:.1, pv:.07, bv:.13, eko:.9},
  trench:{bpm:50, root:38, sc:'frig', ch:[0,1,0,0, 3,1,0,1], mel:'0------- ........ 1------- ........ 4---3--- 1------- 0------- ........', bas:'0-------', tr:'t.......', tr2:'k..t.k.s', lead:'horn', pad:'choir', lv:.07, pv:.09, bv:.18, eko:.95},
  core: {bpm:100, root:45, sc:'moll', ch:[0,0,5,5, 3,3,4,4], mel:'0.4.7.4. 0.4.9.4. 0.4.7.4. 2.4.6.4. 0.3.7.3. 0.3.8.3. 1.4.6.4. 1.4.8.6.', bas:'0.00.0.0', tr:'h.......', tr2:'k.h.s.h.', lead:'synth', pad:'glass', lv:.08, pv:.05, bv:.15, eko:.45},
  trial:{bpm:112, root:47, sc:'dor', ch:[0,0,3,4, 0,5,3,4], mel:'0.0.4... 3.2.0... 5.5.7... 6.4.2... 0.0.4... 7.6.4... 5.3.5.7. 4-------', bas:'0.0.4.0.', tr:'k..ks.k.', tr2:'k.tks.kt', lead:'horn', pad:'dark', lv:.1, pv:.05, bv:.17, eko:.3},
  night:{bpm:56, root:45, sc:'moll', ch:[0,0,5,4, 0,3,1,4], mel:'....7--. 6--4---. ........ ....2--. ....7--. 8--5---. ....4--. ........', bas:'0-------', tr:'........', tr2:'k..k.s.t', lead:'flute', pad:'choir', lv:.08, pv:.06, bv:.15, eko:.85},
  deep: {bpm:58, root:41, sc:'frig', ch:[0,0,1,0, 3,1,0,0], mel:'....7--- ....8--- 5------- ........ ....7--- ....3--- 1------- ........', bas:'0-------', tr:'........', tr2:'k..t.k.s', lead:'flute', pad:'choir', lv:.08, pv:.08, bv:.17, eko:.9},
  boss: {bpm:132, root:45, sc:'moll', ch:[0,0,5,6, 0,3,4,4], mel:'0.0.4.3. 2.0.2.4. 5.5.7.5. 6.4.6.8. 7.7.4.7. 7.5.3.5. 4.6.8.6. 4.6.8.9.', bas:'00.00.00', tr:'k.hks.hk', tr2:'k.hks.hk', lead:'horn', pad:'dark', lv:.11, pv:.05, bv:.18, eko:.3},
};
const M_ROW = s => { const o = []; for (const bar of s.split(' ')) { const l = []; for (let i = 0; i < bar.length;) { const two = bar[i] === '1' && /[01]/.test(bar[i + 1] || '') && bar.length > 8 ; if (two) { l.push(+bar.slice(i, i + 2)); i += 2; } else { const c = bar[i++]; l.push(c === '.' ? null : c === '-' ? '-' : +c); } } while (l.length < 8) l.push(null); o.push(...l.slice(0, 8)); } return o; };
for (const s of Object.values(SONGS)) s.m = M_ROW(s.mel);
const Music = {
  vol:1,
  on:true, cur:null, bus:null, fight:0,
  hz(s, deg) { const sc = M_SC[s.sc], n = sc.length; return 440 * Math.pow(2, (s.root + sc[((deg % n) + n) % n] + 12 * Math.floor(deg / n) - 69) / 12); },
  // Vilket stycke passar där hjälten är just nu?
  pick() {
    if (!G.on && UI.win !== 'dead') return 'town'; const M = G.map, p = G.p; if (!M || !p) return 'town'; if (G.mons.some(m => m.d.boss && m.aggro && cheb(m, p) < 13)) return 'boss'; if (M.depth) return 'deep'; if (G.nightOut() && !G.safe(p.x, p.y)) return 'night'; if (SONGS[M.song || M.id]) return M.song || M.id;
    const z = zoneAt(M, p.x, p.y), n = z.n; return z.safe ? 'town' : /Orc/.test(n) ? 'orcs' : /Troll/.test(n) ? 'cave' : /Grave/.test(n) ? 'crypt' : /wood/i.test(n) ? 'wood' : 'wild';
  },
  setup(c, out) { // rummet: ett eko av avklingande brus
    this.c = c; this.dst = c.createGain(); this.dst.gain.value = .42 * this.vol; this.dst.connect(out); const n = c.sampleRate * 2.6 | 0, b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); } this.room = c.createConvolver(); this.room.buffer = b; const g = c.createGain(); g.gain.value = .5; this.room.connect(g).connect(this.dst); this.cur = null; this.bus = null;
  },
  start(k, t) { const c = this.c; if (this.bus) { const g = this.bus.g.gain, o = this.bus; g.cancelScheduledValues(t); g.setTargetAtTime(0, t, k === 'boss' ? .15 : .7); setTimeout(() => { o.g.disconnect(); o.w.disconnect(); }, 6000); } const g = c.createGain(), w = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + (k === 'boss' ? .2 : 2.2)); w.gain.value = SONGS[k].eko; g.connect(this.dst); g.connect(w).connect(this.room); this.bus = {g, w}; this.cur = k; this.step = 0; this.next = t + .1; },
  // Ett anslag. typ väljer klang, d = längd i sekunder
  note(typ, f, t, d, v) {
    const c = this.c, g = c.createGain(), l = c.createBiquadFilter(); l.type = 'lowpass'; l.Q.value = .5; g.connect(l).connect(this.bus.g); const osc = (type, mul, vol, det = 0) => { const o = c.createOscillator(), q = c.createGain(); o.type = type; o.frequency.value = f * mul; o.detune.value = det; q.gain.value = vol; o.connect(q).connect(g); o.start(t); o.stop(t + d + .1); return o; }, env = (a, hold, r) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); if (hold) g.gain.setValueAtTime(v, t + Math.max(a, d - r)); g.gain.exponentialRampToValueAtTime(.0001, t + d); };
    if (typ === 'pluck') { d = Math.max(d, 1.1); l.frequency.setValueAtTime(f * 7, t); l.frequency.exponentialRampToValueAtTime(f * 1.5, t + .5); osc('triangle', 1, .8); osc('sawtooth', 1, .22, 4); osc('sine', 2, .15); env(.004, 0); }
    else if (typ === 'bell') { d = Math.max(d, 2.6); l.frequency.value = 9000; osc('sine', 1, .7); osc('sine', 2.76, .22); osc('sine', 5.4, .08); env(.003, 0); }
    else if (typ === 'drop') { d = Math.max(d, .9); l.frequency.value = 5000; const o = osc('sine', 1, 1); o.frequency.setValueAtTime(f * 1.5, t); o.frequency.exponentialRampToValueAtTime(f, t + .06); env(.003, 0); }
    else if (typ === 'flute') { d += .25; l.frequency.value = f * 4; osc('sine', 1, .8); osc('triangle', 1, .3, 5); osc('sine', 2, .1); const o = osc('sine', 1, .25), m = c.createOscillator(), mg = c.createGain(); m.frequency.value = 4.6; mg.gain.value = 9; m.connect(mg).connect(o.detune); m.start(t); m.stop(t + d + .1); env(.09, 1, .3); }
    else if (typ === 'horn') { d += .12; l.frequency.setValueAtTime(f * 1.5, t); l.frequency.linearRampToValueAtTime(f * 5, t + .1); l.frequency.linearRampToValueAtTime(f * 2.4, t + d); osc('sawtooth', 1, .5, -6); osc('sawtooth', 1, .5, 6); osc('sine', .5, .4); env(.05, 1, .15); }
    else if (typ === 'organ') { d += .1; l.frequency.value = 2600; osc('sine', 1, .6); osc('sine', 2, .35); osc('sine', 3, .18); osc('sine', .5, .4); env(.05, 1, .14); }
    else if (typ === 'synth') { d = Math.max(d, .28); l.Q.value = 5; l.frequency.setValueAtTime(f * 6, t); l.frequency.exponentialRampToValueAtTime(f * 1.2, t + .22); osc('square', 1, .5); osc('sawtooth', 1, .3, 8); env(.004, 0); }
    else if (typ === 'bas') { l.frequency.value = 420; osc('triangle', 1, .9); osc('sine', .5, .5); osc('sawtooth', 1, .15); env(.012, 1, .12); }
    else { // mattor
      const P = {warm:['triangle', 1400, .8], dark:['sawtooth', 520, .7], choir:['sawtooth', 900, .55], glass:['triangle', 3200, .7]}[typ]; l.frequency.setValueAtTime(P[1] * .6, t); l.frequency.linearRampToValueAtTime(P[1], t + d * .5); l.frequency.linearRampToValueAtTime(P[1] * .6, t + d); osc(P[0], 1, P[2], -7); osc(P[0], 1, P[2], 7); if (typ === 'glass') osc('sine', 2, .3, 3); if (typ === 'choir') { l.type = 'bandpass'; l.Q.value = .8; osc('triangle', 1, .4); } env(d * .3, 1, d * .4);
    }
  },
  drum(k, t, v) {
    const c = this.c, g = c.createGain(); g.connect(this.bus.g); const sweep = (a, b, d, vol) => { const o = c.createOscillator(); o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + d * .6); g.gain.setValueAtTime(vol * v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); o.start(t); o.stop(t + d); }, hiss = (type, f, d, vol) => { const s = c.createBufferSource(), l = c.createBiquadFilter(), q = c.createGain(); s.buffer = SFX.noise; l.type = type; l.frequency.value = f; q.gain.setValueAtTime(vol * v, t); q.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(l).connect(q).connect(this.bus.g); s.start(t, Math.random() * .5); s.stop(t + d); };
    if (k === 'k') sweep(130, 42, .3, .5); if (k === 't') { sweep(150, 78, .42, .34); hiss('lowpass', 500, .08, .15); } if (k === 's') { sweep(200, 120, .12, .14); hiss('bandpass', 1500, .16, .3); } if (k === 'h') hiss('highpass', 7000, .05, .1);
  },
  play(i, t) { // en åttondel
    const s = SONGS[this.cur], e = 30 / s.bpm, bar = Math.floor(i / 8) % s.ch.length, q = i % 8, ch = s.ch[bar], F = d => this.hz(s, d), hum = () => t + Math.random() * .008;
    if (!q) for (const d of [0, 2, 4]) this.note(s.pad, F(ch + d) * (s.root > 50 ? .5 : 1), t, e * 8 * 1.12, s.pv);
    const len = (row, n) => { let k = 1; while (n + k < row.length && row[n + k] === '-') k++; return k * e; }, m = s.m[(bar * 8 + q)], var2 = Math.floor(i / (8 * s.ch.length)) % 3 === 2; // var tredje varv vilar melodin, så att det inte tjatar
    if (typeof m === 'number' && (!var2 || this.cur === 'boss' || this.cur === 'core')) this.note(s.lead, F(m) * (s.root < 47 ? 2 : 1), hum(), len(s.m, bar * 8 + q) * .95, s.lv * (q ? .85 : 1));
    const b = s.bas[q]; if (/\d/.test(b)) { let k = 1; while (q + k < 8 && s.bas[q + k] === '-') k++; this.note('bas', F(ch + +b) * (s.root > 50 ? .25 : .5), t, k * e * .95, s.bv); }
    const tr = s.tr[q], t2 = s.tr2[q]; if (tr !== '.') this.drum(tr, hum(), .5); if (this.fight > .05 && t2 !== '.' && this.cur !== 'boss') this.drum(t2, hum(), .75 * this.fight); if (this.cur === 'boss' && t2 !== '.') this.drum(t2, hum(), .4);
  },
  tick() { // tio gånger i sekunden, lägger ut noterna en liten bit i förväg
    const c = SFX.ctx; if (!c || c.state !== 'running') return; if (this.c !== c) this.setup(c, SFX.master); const t = c.currentTime; if (!this.on) { if (this.bus) { this.bus.g.gain.setTargetAtTime(0, t, .2); this.bus = null; this.cur = null; } return; }
    const k = this.pick(); if (k !== this.want) { this.want = k; this.since = t; } if (this.cur !== k && (!this.cur || k === 'boss' || t - this.since > (this.cur === 'boss' ? 3 : 1.5))) this.start(k, t); if (!this.bus) return;
    const f = G.on && G.p && G.p.combat > 0 && G.mons.some(m => m.aggro) ? 1 : 0; this.fight += (f - this.fight) * (f ? .12 : .03); if (this.next < t - .3) this.next = t + .05; // efter paus
    while (this.next < t + .35) { this.play(this.step++, this.next); this.next += 30 / SONGS[this.cur].bpm; }
  },
};
