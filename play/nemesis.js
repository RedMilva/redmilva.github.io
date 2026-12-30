// Nemesis: ett monster som dödar hjälten får ett namn av Systemet, växer, minns och jagar tills någon av dem faller. Högst en åt gången.
// p.nem = {a:den som lever eller null, n:antal hämnade, next:när nästa får uppstå, log:[de senaste]}. Belöningen växer inte med rangen och XP från dödsfall kommer aldrig tillbaka, så det lönar sig inte att dö med flit.
'use strict';
const NEM_C = '#ff5f7a', NEM = {lvl:4, rest:1800, rank:5, hunt:[360, 600], first:[240, 420], flee:.25, fled:.5, hp:l => 2.4 + Math.min(1.8, Math.max(0, l - 6) * .2), hpR:.4, ref:[1, 1.02, 1.3], dmg:.05, xp:.24, gold:[12, 18], ember:3, home:26}; // rest = lugn efter en hämnd. flee = så hårt en elit måste ha slagit innan en flykt räknas, fled = chansen då
const NEM_A = ['Grim', 'Skar', 'Mor', 'Vrag', 'Hollow', 'Rust', 'Gore', 'Bleak', 'Cinder', 'Dusk', 'Gnarl', 'Thorn'], NEM_B = ['jaw', 'maw', 'claw', 'fang', 'hide', 'eye', 'tooth', 'scar', 'howl', 'bane'], NEM_E = {slain:['the Slayer', 'Gravemaker', 'the Triumphant', 'the Risen', 'Heartstopper'], fled:['the Patient', 'the Unfinished', 'the Tireless', 'Who Followed']};
const RANKN = ['', 'Marked', 'Feared', 'Dreaded', 'Infamous', 'Unforgiven'];
Object.defineProperty(ELITES, 'nem', {value:{n:'Nemesis', d:'It remembers you', f() {}}}); // syns inte när egenskaper lottas
TITLES.push({id:'nem1', n:'Grudge Settled', d:'Take revenge on your Nemesis', ok:p => p.nem && p.nem.n >= 1, at:{main:2, vit:2}}, {id:'nem5', n:'Never Forgets', d:'Take revenge on 5 Nemeses', ok:p => p.nem && p.nem.n >= 5, at:{main:4, vit:4}}, {id:'nem15', n:'The One They Fear', d:'Take revenge on 15 Nemeses', ok:p => p.nem && p.nem.n >= 15, at:{main:8, vit:6}});
// Permanent life steal för dödade elitmonster. Räknas i p.elites och följer med genom Rebirth
const THIRST = [50, 200, 500];
Object.assign(G, {
  thirst() { return THIRST.filter(n => (this.p.elites || 0) >= n).length; },
  // Svaga sorter som räknas upp många level blir för veka. Lyfter dem till en andel av vad ett vanligt monster tål och slår på den nivån
  refUp(d, k, L, h, a) {
    const n = this.tune(k, L), r = this.laps(), H = Math.max(1, h * NREF.hp(L) * (1 + RB.hp * r) / n.hp), A = Math.max(1, a * NREF.dmg(L) * (1 + RB.dmg * r) * n.int / 1.6 * ((n.rng || 1) > 1 ? .75 : 1) * 2 / (n.dmg[0] + n.dmg[1]));
    d.hp = Math.round(d.hp * H); if (d.regen) d.regen *= H; d.dmg = d.dmg.map(v => v * A); if (d.boom) d.boom *= A; for (const k of ['slam', 'breath', 'call']) if (d[k]) d[k] = {...d[k], dmg:d[k].dmg * A}; return d;
  },
  // ---------- Vem den är ----------
  nem() { return this.p.nem && this.p.nem.a || null; },
  nemFit(m) { return !!m && !!MONSTERS[m.k] && !m.minion && !m.d.boss && !m.d.still && !m.world && !m.nb; },
  nemLvl(a) { return Math.max(MONSTERS[a.k].lvl, this.p.lvl) + 1 + Math.floor(a.r / 2); },
  nemReady() { const a = this.nem(); return !!a && this.p.lvl >= Math.max(NEM.lvl, MONSTERS[a.k].lvl - 2); }, // efter Rebirth väntar den tills hjälten är i närheten av dess styrka
  nemTraits(a) { const l = a.tr.map(k => [ELITES[k].n, ELITES[k].d]); if (a.el) l.push(['Hardened', 'Takes less ' + ELEM[a.el].n.toLowerCase() + ' damage, because you taught it how']); return l; },
  nemGrow(a, m) { // en ny egenskap vid rang 1, 3 och 5, och från rang 2 har den lärt sig hur hjälten slår
    if (a.tr.length < (a.r >= 5 ? 3 : a.r >= 3 ? 2 : 1)) { const l = ['swift', 'savage', 'stone', 'blood', 'mend', 'storm'].filter(k => !a.tr.includes(k) && !(k === 'mend' && a.tr.includes('stone')) && !(k === 'stone' && a.tr.includes('mend'))); a.tr.push(m && l.includes(m.d.el) ? m.d.el : l[rint(0, l.length - 1)]); }
    const h = m && m.hitE && Object.entries(m.hitE).sort((a, b) => b[1] - a[1])[0]; if (a.r >= 2 && !a.el && h) a.el = h[0];
  },
  nemBorn(m, how) {
    const p = this.p, N = p.nem || (p.nem = {a:null, n:0, next:0, log:[]}), e = NEM_E[how], q = this.nemSpot(); if (!q) return null; const used = N.log.map(o => o.n.split(' ')[0]); let n; do n = NEM_A[rint(0, NEM_A.length - 1)] + NEM_B[rint(0, NEM_B.length - 1)]; while (used.includes(n));
    const a = N.a = {k:m.k, n:n + ' ' + e[rint(0, e.length - 1)], how, r:1, kills:how === 'slain' ? 1 : 0, tr:[], el:null, z:zoneAt(this.map, p.x, p.y).n, gold:0, x:q[0], y:q[1], next:p.played + rint(...NEM.first)}; this.nemGrow(a, m); return a;
  },
  nemSpot() { const m = this.maps.surface, s = m.start, seen = this.wbSeen || (this.wbSeen = m.reach(s.x, s.y)); for (let i = 0; i < 900; i++) { const x = rint(2, m.w - 3), y = rint(2, m.h - 3); if (seen[m.i(x, y)] && !m.solid(x, y) && !zoneAt(m, x, y).safe && cheb({x, y}, s) > NEM.home && !(this.map === m && cheb({x, y}, this.p) < 14)) return [x, y]; } return null; },
  nemSay(a) {
    const l = ['The System gave me a name. It is written on you.', 'I know your scent.']; if (a.kills) l.push(`You fell in ${a.z}. You will fall again.`, 'Dead things should stay dead.'); if (a.gold) l.push('I still have your gold. Come and take it.'); if (a.how === 'fled') l.push('You ran. I did not.', 'We were not finished.'); if (a.kills > 1) l.push(`${a.kills} times I have buried you.`); if (a.el) l.push({fysisk:'Your blows are nothing new.', eld:'Your fire no longer burns.', is:'I have learned to like the cold.', gift:'I drink your poison.', energi:'Your lightning only tickles.'}[a.el]); return l;
  },
  nemDef(a) {
    const L = this.nemLvl(a), d = {...this.tune(a.k, L)}, up = 1 + NEM.dmg * a.r; this.refUp(d, a.k, L, NEM.ref[0], L < 14 ? NEM.ref[1] : NEM.ref[2]); d.n = a.n; d.el = 'nem'; d.nem = 1; d.hp *= NEM.hp(this.p.lvl) + NEM.hpR * a.r; d.dmg = d.dmg.map(v => v * up); d.sight += 3; d.big = 1.4; d.res = {...d.res}; if (a.el) d.res[a.el] = (d.res[a.el] ?? 1) * .8; d.xp = Math.round(xpNeed(this.p.lvl) * NEM.xp); d.gold = NEM.gold.map(v => v * this.p.lvl); /* efter hjältens level, inte rangen */ d.say = this.nemSay(a);
    for (const k of a.tr) ELITES[k].f(d); if (a.tr.includes('mend')) d.regen *= .5; d.hp = Math.round(d.hp); return d;
  },
  // ---------- Var den är ----------
  nemPlace() { if (this.nemOn()) return; this.nemM = null; if (this.map.id === 'surface' && this.nemReady() && this.nem()) { const a = this.nem(); this.nemPut(a.x, a.y); } },
  nemPut(x, y) { const a = this.nem(), m = this.spawnAt({m:a.k, d:this.nemDef(a), x, y, once:1}, true); if (m) { m.nem = 1; this.nemM = m; } return m; },
  nemOn() { const m = this.nemM; return !!m && m.hp > 0 && this.mons.includes(m); },
  nemHere() { return this.nemOn() && this.nemM.aggro; }, // jagar den just nu?
  nemTick() { // en gång i sekunden
    const p = this.p, a = this.nem(); if (this.foe && this.time - this.foe.t > 8) this.foe = null; if (!a || !this.nemReady()) return; const m = this.nemM;
    if (this.nemOn()) { if (this.map.id === 'surface') { a.x = m.sp.x; a.y = m.sp.y; } } else if (this.map.id === 'surface' && !this.nemC) this.nemPlace();
    if (this.nemC) { if (--this.nemC <= 0) this.nemCome(); return; }
    if (p.played < a.next || !this.outdoors() || this.safe(p.x, p.y) || p.hp < p.mhp * .6 || p.cast || p.talk || this.nemHere() || this.mons.some(o => o.aggro && (o.d.boss || o.d.el))) return;
    this.nemC = 4; snd('howl'); this.sys(a.n + ' has found you', [this.nemSay(a)[rint(0, this.nemSay(a).length - 1)], 'Stand your ground, or run for Emberhold.']);
  },
  nemCome() { // den dyker upp utom synhåll och springer rakt mot hjälten
    this.nemC = 0; const p = this.p, a = this.nem(); if (!a || !this.outdoors() || this.safe(p.x, p.y)) { if (a) a.next = p.played + 60; return; } let q = null; for (let i = 0; i < 120 && !q; i++) { const x = p.x + rint(-10, 10), y = p.y + rint(-10, 10); if (cheb({x, y}, p) >= 7 && this.map.in(x, y) && this.free(x, y) && !this.safe(x, y) && this.findPath(p, x, y, 1, 900)) q = [x, y]; } a.next = p.played + (q ? rint(...NEM.hunt) : 30); if (!q) return;
    if (this.nemOn()) this.nemOff(); const m = this.nemPut(...q); if (!m) return; m.aggro = true; m.seen = 20; for (let i = 0; i < 3; i++) this.addFx('effect/cloud_black_smoke', m.x, m.y, .7, i * .1); this.yell(m); snd('boss');
  },
  nemOff() { const m = this.nemM; this.nemM = null; if (m) this.nightGone(m); },
  // ---------- Hur det går ----------
  nemWin(m) { // hjälten har fallit
    const p = this.p, N = p.nem, a = this.nem(); this.nemNews = null; if (!m || !m.k) m = this.foe && this.foe.m; this.foe = null; if (!m) return;
    if (a && m.nem) { a.kills++; a.r = Math.min(NEM.rank, a.r + 1); a.z = zoneAt(this.map, p.x, p.y).n; this.nemGrow(a, m); a.next = p.played + rint(...NEM.first); this.nemNews = {up:1}; return a; }
    if (!a && p.lvl >= NEM.lvl && this.nemFit(m) && !(N && p.played < N.next)) { this.nemNews = {born:1}; return this.nemBorn(m, 'slain'); }
  },
  nemFlee(m) { // en elit som hjälten sprang ifrån kan ta det personligt
    const p = this.p; if (this.nem() || p.hp <= 0 || this.trRun() || !m.d.el || m.d.nem || !this.nemFit(m) || (m.dealt || 0) < NEM.flee || p.lvl < NEM.lvl || p.nem && p.played < p.nem.next || m.asked) return false; m.asked = 1; if (Math.random() > NEM.fled) return false;
    const a = this.nemBorn(m, 'fled'); if (!a) return false; if (this.mons.includes(m)) { if (m.sp) { m.sp.a = null; m.sp.at = this.time + 60; m.sp.el = undefined; } this.nightGone(m); } snd('boss'); this.sys('You have a Nemesis', [`The ${MONSTERS[a.k].n} you ran from calls itself ${a.n} now.`, 'It will come for you. See Nemesis in the menu.']); this.save(); return true;
  },
  nemLoot(m) { // alltid minst ett sällsynt föremål med klassens main stat, ofta en del ur ett set
    const p = this.p, l = [], k = MAIN[p.cls], own = WTYPE[p.cls]; let g; for (let i = 0; i < 20 && (!g || ITEMS[g].type && ITEMS[g].type !== own); i++) g = this.randomGear(m.d); if (g) { const it = this.forgeLoot(g, 'set', m.d.lvl); it.af = [[k, Math.max(1, Math.round(AFFIX[k].v(it.il || ITEMS[g].lvl) * rnd(1.05, 1.35)))], ...it.af.filter(a => a[0] !== k).slice(0, 2)]; it.from = m.d.n; l.push(it); }
    if (m.d.lvl >= 9 && Math.random() < .4) { const s = this.setPiece(SET_SLOTS, p.killed.captain ? 4 : p.killed.ymmr ? 3 : p.ended ? 2 : p.deepW ? 1 : 0, m.d.lvl); if (s) l.push(s); } return l;
  },
  nemEnd(m) {
    const p = this.p, N = p.nem, a = N.a; if (!a) return; N.a = null; this.nemM = null; N.n++; N.next = p.played + NEM.rest; N.log.unshift({n:a.n, k:a.k, r:a.r, l:m.d.lvl, kills:a.kills}); N.log.length = Math.min(N.log.length, 12);
    const e = NEM.ember + (p.lvl / 8 | 0); this.addMat('ember', e, m, .65); if (a.gold) p.gold += a.gold; snd('quest'); this.shake = .5; for (let i = 0; i < 5; i++) this.addFx('effect/cloud_fire#', m.x + rnd(-1, 1), m.y + rnd(-1, 1), .6, i * .1);
    this.sys('Revenge', [a.n + ' is dead, and so is its name.', a.gold ? `You took back ${a.gold} gold and found ${e} Ember Shards.` : `You found ${e} Ember Shards.`]); this.save();
  },
});
// Inkopplingen i resten av spelet
{ const o = {}; for (const k of ['die', 'hurtP', 'hurt', 'enter', 'wbTick', 'wbPlace', 'ai', 'kill', 'start', 'recalc']) o[k] = G[k];
  Object.assign(G, {
    start(d) { this.mons = []; this.nemM = this.foe = this.nemNews = null; this.nemC = 0; return o.start.call(this, d); },
    recalc() { o.recalc.call(this); this.p.leech += this.thirst() / 100; },
    die(m) { if (this.trRun()) return o.die.call(this, m); const p = this.p, g = p.gold, a = this.nemWin(m), lost = Math.round(g * .1); if (a) a.gold += lost; this.nemC = 0; return o.die.call(this, m); },
    hurtP(amt, el, m) { const p = this.p, h = p.hp; if (m && m.k && m.mhp) this.foe = {m, t:this.time}; const r = o.hurtP.call(this, amt, el, m); if (m && m.k && m.d.el) m.dealt = (m.dealt || 0) + Math.max(0, h - p.hp) / p.mhp; return r; },
    hurt(m, amt, el, opt) { if (m && (m.d.el || m.aggro)) { const h = m.hitE || (m.hitE = {}); h[el] = (h[el] || 0) + amt; } return o.hurt.call(this, m, amt, el, opt); },
    ai(m, dt) { const was = m.aggro; o.ai.call(this, m, dt); if (was && !m.aggro && m.d.el) this.nemFlee(m); },
    enter(id, x, y) { const e = this.map && this.on && this.mons.find(m => m.aggro && m.d.el && m.hp > 0 && m.dealt); if (e) this.nemFlee(e); this.nemC = 0; return o.enter.call(this, id, x, y); },
    wbPlace() { o.wbPlace.call(this); this.nemPlace(); },
    wbTick() { o.wbTick.call(this); this.nemTick(); },
    kill(m) { const t = this.thirst(); if (m.nem) m.sp.once = 1; o.kill.call(this, m); if (m.nem) { this.nemEnd(m); this.titles(null); } const n = this.thirst(); if (n > t) { this.recalc(); snd('quest'); this.sys('Taste of the strong', [`${this.p.elites} elite monsters slain.`, `Forever: ${n}% life steal${n < THIRST.length ? `. The next comes at ${THIRST[n]}` : ''}.`]); } },
  });
}
