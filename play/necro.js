// Nekromantikern: fjärde klassen. Fällda monster lämnar lik som kan resas och slåss åt hjälten.
// Tre vägar: legion (många svaga), flesh (en stor best som växer) och night (inga tjänare, själar som stärker den egna magin).
// G.dead = de som tjänar just nu, G.corpses = lik på kartan. p.ud = [{k,q,b?}] och p.soul sparas.
'use strict';
const DEAD = {cap:2, more:[10, 20], legion:2, t:35, reach:7, pow:{one:3.1, legion:2.8, flesh:10, temp:2.5}, hp:{one:.26, legion:.21, flesh:.75, temp:.18}, int:1.3, spd:4.7, grow:5, eat:.09, take:.04, takeMax:.2, beast:.3, soul:5, soulP:.06, c:'#8fb0ff'};
const BEAST = [['Stitched Hulk', 'mon/undead/zombies/zombie_ogre', 1.1], ['Grave Brute', 'mon/undead/necrophage', 1.25], ['Bone Dragon', 'mon/undead/bone_dragon', 1.45]];
// Odöda och maskiner har mindre liv att ta
for (const k of ['skel', 'ghoul', 'vampire', 'lich', 'bonelord', 'knight', 'regent', 'silent', 'drowned', 'husk']) if (MONSTERS[k]) MONSTERS[k].res.mork = .75;
MONSTERS.ghost.res.mork = .6;
TITLES.push({id:'dead1', n:'Good Company', d:'Raise 100 of the fallen as a Necromancer', ok:p => (p.raised || 0) >= 100, at:{main:3, vit:2}}, {id:'dead2', n:'Never Alone Again', d:'Raise 1,000 of the fallen as a Necromancer', ok:p => (p.raised || 0) >= 1000, at:{main:8, vit:4}});
Object.assign(G, {
  dead:[], corpses:[],
  isNecro() { return this.p.cls === 'necro'; },
  // ---------- Hur många och hur starka ----------
  deadCap() { const p = this.p; return p.way === 'flesh' ? 1 : p.way === 'night' ? 0 : DEAD.cap + DEAD.more.filter(l => p.lvl >= l).length + (p.way === 'legion' ? DEAD.legion : 0) + p.k.mcap; },
  growCap() { return DEAD.grow + this.p.k.mcap; },
  soulCap() { return DEAD.soul + this.p.k.mcap; },
  beast() { return this.dead.find(a => a.beast) || null; },
  serving() { return this.dead.filter(a => !a.ttl); },
  deadLabel() { const p = this.p, b = this.beast(); return p.way === 'night' ? p.soul || 0 : p.way === 'flesh' ? b ? '+' + b.grow : 0 : this.serving().length; },
  deadStats(a) {
    const p = this.p, kind = a.beast ? 'flesh' : a.ttl ? 'temp' : p.way === 'legion' ? 'legion' : 'one', g = a.beast ? 1 + DEAD.eat * a.grow : 1;
    return {dps:this.spellPow(DEAD.pow[kind]) * Math.min(1, .55 + p.lvl * .05) * a.q * g * (1 + p.k.mdmg / 100), mhp:Math.round(p.mhp * DEAD.hp[kind] * (.6 + .4 * a.q) * g * (1 + p.k.mhp / 100)), int:DEAD.int / (1 + p.k.mspd / 100) / (p.march > 0 ? 1.6 : 1)};
  },
  deadLook(a) { if (a.beast) { const st = a.grow >= DEAD.grow ? 2 : a.grow >= 2 ? 1 : 0; return {d:{n:BEAST[st][0], s:BEAST[st][1]}, big:BEAST[st][2], right:false}; } return {d:{n:MONSTERS[a.k].n, s:MONSTERS[a.k].s}, big:a.q > 1.4 ? 1.3 : a.q > 1.1 ? 1.1 : .92, right:false}; },
  deadFresh(a) { const s = this.deadStats(a), q = a.mhp ? a.hp / a.mhp : 1; Object.assign(a, {st:s, mhp:s.mhp, hp:s.mhp * q}, this.deadLook(a)); },
  // ---------- Resa, mata och samla ----------
  deadMake(o, x, y) {
    const p = this.p, f = this.map.solid(x, y) ? this.freeNear(p.x, p.y) || [p.x, p.y] : [x, y], a = {isPet:1, raised:1, k:MONSTERS[o.k] ? o.k : 'skel', q:o.q || 1, beast:!!o.beast, grow:o.grow || 0, ttl:o.ttl || 0, x:f[0], y:f[1], px:f[0], py:f[1], mv:null, face:1, cd:rnd(.2, .8), down:0, flash:0, lunge:0, slow:0, frozen:0, c:DEAD.c, id:'dead', ab:{}, t:null};
    this.deadFresh(a); a.hp = a.mhp * (o.hp || 1); this.dead.push(a); return a;
  },
  rise(a) { this.addFx('effect/cloud_neg#', a.x, a.y, .5); this.addFx('effect/cloud_spectral#', a.x, a.y, .5, .15); this.text('rise', a.x, a.y - .3, DEAD.c); },
  corpseNear(c, r) { return this.corpses.filter(q => cheb(q, c) <= r && (r < 3 || this.map.los(c.x, c.y, q.x, q.y))).sort((a, b) => b.q - a.q || cheb(a, c) - cheb(b, c))[0] || null; },
  useCorpse(q) { this.corpses.splice(this.corpses.indexOf(q), 1); },
  mendDead(f) { for (const a of this.dead) a.hp = Math.min(a.mhp, a.hp + a.mhp * f); },
  addSoul(n, c) { const p = this.p, was = p.soul || 0; p.soul = Math.min(this.soulCap(), was + n); if (c) this.shoot('mon/undead/lost_soul', {x:c.x, y:c.y, px:c.x, py:c.y}, p, () => {}); this.dirty = true; return p.soul > was; },
  raiseDead(q, quiet) { // q = lik eller null
    const p = this.p; if (q) this.useCorpse(q); p.raised = (p.raised || 0) + 1; this.dirty = true; if (!quiet) snd('boss');
    if (p.way === 'night') { this.addSoul(1, q || {x:p.x + p.face * 2, y:p.y - 1}); return; }
    const at = q || (([x, y]) => ({x, y}))(this.freeNear(p.x + p.face, p.y) || [p.x, p.y]), o = q ? {k:q.k, q:q.q} : {k:'skel', q:.75};
    if (p.way === 'flesh') { const b = this.beast(); if (!b) { this.rise(this.deadMake({k:'troll', beast:1, q:1, grow:q ? 1 : 0}, at.x, at.y)); return; } if (q) { this.addFx('effect/cloud_neg#', q.x, q.y, .4); const was = this.deadLook(b).d.n; b.grow = Math.min(this.growCap(), b.grow + (q.q > 1.4 ? 3 : q.q > 1.1 ? 2 : 1)); this.deadFresh(b); if (b.d.n !== was) { this.say('Your beast has grown into a ' + b.d.n + '.', DEAD.c); this.shake = .25; for (const [x, y] of DIR8) this.addFx('effect/cloud_neg#', b.x + x, b.y + y, .5); } } b.hp = Math.min(b.mhp, b.hp + b.mhp * (q ? .35 : .2)); this.text('+', b.x, b.y - .4, '#7dff8a', true); return; }
    const l = this.serving(); if (l.length >= this.deadCap()) { const w = l.sort((a, b) => a.q - b.q || a.hp / a.mhp - b.hp / b.mhp)[0]; if (q && w && o.q > w.q) this.dead.splice(this.dead.indexOf(w), 1); else { this.mendDead(.35); for (const a of this.dead) this.text('+', a.x, a.y - .3, '#7dff8a'); return; } }
    this.rise(this.deadMake(o, at.x, at.y));
  },
  // ---------- Lik ----------
  corpseAdd(m) {
    const p = this.p; if (!this.isNecro() || m.d.still || m.k === 'ward' || p.hp <= 0) return; const c = {x:m.x, y:m.y, k:m.k, q:m.d.boss ? 1.5 : m.d.el ? 1.25 : 1, t:DEAD.t}; if (this.map.solid(c.x, c.y)) return;
    if (p.k.mburst && (p.bn = (p.bn || 0) + 1) % 5 === 0) this.later.push({t:.15, f:() => this.boomAt(c, 1, 12)});
    const near = cheb(m, p) <= DEAD.reach; if (p.way === 'night') { if (near) this.addSoul(1, c); this.corpses.push(c); } else if (p.way === 'legion' && near && this.serving().length < this.deadCap()) { p.raised = (p.raised || 0) + 1; this.later.push({t:.45, f:() => { if (this.on && this.serving().length < this.deadCap()) this.rise(this.deadMake(c, c.x, c.y)); }}); } else this.corpses.push(c); if (this.corpses.length > 24) this.corpses.shift();
  },
  boomAt(c, r, pow) { snd('boom'); this.shake = Math.max(this.shake, .15); for (const [x, y] of this.around(c.x, c.y, r, true)) if (!this.map.opaque(x, y)) this.addFx(Math.random() < .5 ? 'effect/cloud_neg#' : 'effect/cloud_calc_dust#', x, y, .45, cheb({x, y}, c) * .07); for (const m of this.mons.filter(m => cheb(m, c) <= r)) this.hurt(m, this.spellPow(pow), 'mork', {boom:1}); },
  // ---------- Strid ----------
  deadHit(a, m, k = 1) { if (!m || m.hp <= 0) return; this.hurt(m, a.st.dps * DEAD.int * k, 'mork', {dot:1, pet:1, from:a, c:DEAD.c}); m.flash = .12; if (m.hp > 0) m.foe = a; },
  deadHurt(a, d) { if (!this.dead.includes(a) || d <= 0) return; a.hp -= d; a.flash = .15; this.text(Math.round(d), a.x, a.y, '#ffb0a0'); if (a.hp <= 0) this.deadFall(a); },
  deadFall(a) {
    const i = this.dead.indexOf(a); if (i < 0) return; this.dead.splice(i, 1); this.dirty = true; this.addFx('effect/cloud_grey_smoke', a.x, a.y, .4); snd('die'); for (const m of this.mons) if (m.foe === a) m.foe = null; if (this.p.k.mburst) this.boomAt(a, 1, a.beast ? 30 : 14);
    if (a.beast) { this.say('Your beast has fallen apart. Raise it again when you can.', '#ff9a8a'); this.p.scrap = Math.floor(a.grow / 2); }
  },
  deadTick(dt) {
    const p = this.p; for (let i = this.corpses.length - 1; i >= 0; i--) if ((this.corpses[i].t -= dt) <= 0) this.corpses.splice(i, 1); if (p.march > 0) p.march -= dt; if (!this.dead.length) return;
    if ((this.deadF = (this.deadF || 0) - dt) < 0) { this.deadF = 1; for (const a of this.dead) this.deadFresh(a); }
    for (const a of [...this.dead]) {
      if (a.ttl && (a.ttl -= dt) <= 0) { this.addFx('effect/cloud_grey_smoke', a.x, a.y, .4); this.dead.splice(this.dead.indexOf(a), 1); continue; }
      a.hp = Math.min(a.mhp, a.hp + a.mhp * (p.combat > 0 ? .01 : .08) * dt); a.cd -= dt; for (const k in a.ab) a.ab[k] -= dt; if (!this.glide(a, dt)) continue;
      const sp = Math.max(DEAD.spd, this.playerSpeed() * 1.1) * (p.march > 0 ? 1.35 : 1), d = cheb(a, p); if (d > 11) { const f = this.freeNear(p.x, p.y); if (f) Object.assign(a, {x:f[0], y:f[1], px:f[0], py:f[1], mv:null, t:null}); continue; }
      // Som följeslagaren: slåss bara mot det som redan är vaket
      const ok = m => m && m.hp > 0 && m.aggro && !this.untouchable(m) && cheb(m, p) <= 8 && this.mons.includes(m); if (!ok(a.t) || (a.pick = (a.pick || 0) - dt) < 0) { a.pick = rnd(.7, 1.1); const l = this.mons.filter(ok); a.t = l.length ? l.sort((x, y) => cheb(x, a) - (x === p.tgt ? 2 : 0) - cheb(y, a) + (y === p.tgt ? 2 : 0))[0] : null; }
      const m = a.t; if (m) { if (cheb(a, m) <= 1) { if (a.cd <= 0) { a.cd = a.st.int * rnd(.92, 1.08); this.lungeTo(a, m); this.deadHit(a, m); if (a.beast) this.mons.filter(o => o !== m && o.hp > 0 && o.aggro && cheb(o, a) <= 1).slice(0, 2).forEach(o => this.deadHit(a, o, .5)); if (!this.on) return; } if (a.x === p.x && a.y === p.y) this.petAside(a, sp); } else this.petGo(a, m, 1, sp); continue; }
      if (a.x === p.x && a.y === p.y || this.dead.some(o => o !== a && o.x === a.x && o.y === a.y)) this.petAside(a, sp); else if (d > 2) this.petGo(a, p, 1, sp);
    }
  },
  // ---------- Förmågorna ----------
  necroCast(s, t) {
    const p = this.p, K = p.k, id = s.id, sk = (r, c) => this.mons.filter(m => m.hp > 0 && cheb(m, c) <= r && this.map.los(c.x, c.y, m.x, m.y)), cloud = (c, r, fx, dur = .5) => { for (const [x, y] of this.around(c.x, c.y, r, true)) if (!this.map.opaque(x, y)) this.addFx(fx, x, y, dur, cheb({x, y}, c) * .08); };
    if (id === 'knit') this.mendDead(.35);
    if (id === 'raise') this.raiseDead(this.corpseNear(p, DEAD.reach));
    if (id === 'dbolt') { snd('zap'); this.shoot('effect/drain#', p, t, () => { this.addFx('effect/cloud_neg#', t.x, t.y, .3); this.hurt(t, this.spellPow(13), 'mork'); }); }
    if (id === 'hex') { snd('warn'); const c = {x:t.x, y:t.y}, r = 1 + K.hexr; cloud(c, r, 'effect/cloud_gloom', .6); for (const m of sk(r, c)) { m.crs = this.time + 8; m.weak = Math.max(m.weak || 0, this.time + 8); this.text('cursed', m.x, m.y - .4, '#b79cff'); this.hurt(m, this.spellPow(4), 'mork'); } }
    if (id === 'drain') { snd('zap'); for (let i = 0; i < 2; i++) this.fx.push({line:1, x:t.px, y:t.py, x2:p.px, y2:p.py, dur:.45, t:-i * .08}); const d = this.hurt(t, this.spellPow(19), 'mork'), h = Math.round(Math.min(p.mhp * .3, d * .5 * (1 + K.sip / 100))); if (h > 0) { p.hp = Math.min(p.mhp, p.hp + h); this.text('+' + h, p.x, p.y, '#7dff8a', true); } }
    if (id === 'burst') { const q = this.corpseNear(t, 2), c = q || {x:t.x, y:t.y}; if (q) { this.useCorpse(q); this.later.push({t:.12, f:() => this.boomAt(q, 1 + (cheb(q, t) > 1), 27)}); } else this.boomAt(c, 1, 14); }
    if (id === 'plague') { snd('boss'); const c = {x:t.x, y:t.y}; cloud(c, 2, 'effect/cloud_miasma', .8); for (const m of sk(2, c)) this.infect(m); }
    if (id === 'army') { snd('boss'); snd('boom'); this.shake = .5; const l = this.corpses.filter(q => cheb(q, p) <= DEAD.reach).slice(0, 6); for (const q of l) this.useCorpse(q); const spots = this.around(p.x, p.y, 2).filter(([x, y]) => !this.map.solid(x, y) && this.map.los(p.x, p.y, x, y)).sort(() => Math.random() - .5); for (let i = 0; i < 6; i++) { const q = l[i], f = q ? [q.x, q.y] : spots[i % Math.max(1, spots.length)] || [p.x, p.y]; this.rise(this.deadMake({k:q ? q.k : 'skel', q:q ? q.q : 1, ttl:20}, ...f)); } }
    if (id === 'march') { p.march = 8; snd('howl'); this.mendDead(.3); for (const a of this.dead) this.addFx('effect/cloud_spectral#', a.x, a.y, .5); }
    if (id === 'feast') { let b = this.beast(); if (!b) { this.raiseDead(null, true); b = this.beast(); } const f = this.around(t.x, t.y, 1).filter(([x, y]) => this.free(x, y)).sort((x, y) => Math.hypot(x[0] - b.x, x[1] - b.y) - Math.hypot(y[0] - b.x, y[1] - b.y))[0]; if (f) { b.mv = {fx:b.x, fy:b.y, t:0, dur:.2}; b.x = f[0]; b.y = f[1]; } b.hp = Math.min(b.mhp, b.hp + b.mhp * .25); b.cd = .6; this.later.push({t:.2, f:() => { snd('boom'); snd('boss'); this.shake = .3; cloud(b, 1, 'effect/cloud_calc_dust#'); for (const m of this.mons.filter(m => m.hp > 0 && cheb(m, b) <= 1)) { this.deadHit(b, m, 2.2); m.hold = this.time + 5; m.foe = b; m.aggro = true; m.seen = 6; } }}); }
    if (id === 'souls') { const n = Math.max(1, p.soul || 0), l = sk(3, t).sort((a, b) => cheb(a, t) - cheb(b, t)), pow = this.spellPow(17); p.soul = 0; this.dirty = true; snd('howl'); for (let i = 0; i < n; i++) { const o = l[i % l.length] || t, A = i / n * 6.28; this.later.push({t:i * .09, f:() => { const m = o.hp > 0 ? o : this.mons.filter(m => m.hp > 0 && m.aggro && this.canHit(m, 8))[0]; if (m) this.shoot('mon/undead/lost_soul', {x:p.x, y:p.y, px:p.px + Math.cos(A), py:p.py + Math.sin(A) * .7 - .4}, m, () => { this.addFx('effect/cloud_neg#', m.x, m.y, .3); this.hurt(m, pow, 'mork'); }); }}); } }
  },
  infect(m) { m.plg = this.time + 6.5; m.dot = {n:7, t:.5, el:'mork', a:Math.max(m.dot?.a || 0, this.spellPow(7) * (1 + this.p.k.dark / 100) * (this.p.way === 'night' ? 1.25 : 1))}; this.text('plague', m.x, m.y - .4, '#a8d06a'); m.aggro = true; m.seen = 6; },
  plagueLeap(m) { if (!(m.plg > this.time) || !this.p.k.plg) return; for (const o of this.mons.filter(o => o.hp > 0 && !(o.plg > this.time) && !this.untouchable(o) && cheb(o, m) <= 4 && this.map.los(m.x, m.y, o.x, o.y)).sort((a, b) => cheb(a, m) - cheb(b, m)).slice(0, 2)) { this.shoot('effect/cloud_miasma', {x:m.x, y:m.y, px:m.x, py:m.y}, o, () => { if (o.hp > 0) this.infect(o); }); } },
  // ---------- Monstren slåss tillbaka ----------
  // Ett monster som inte når hjälten slår på den odöda som står bredvid. Bossar, och elitmonster till största delen, håller sig till hjälten, om inte besten håller dem.
  deadHeld(m, dt) {
    const p = this.p, d = m.d; if (!this.dead.length || !m.aggro || m.wind > 0 || (d.rng || 1) > 1 && !(m.hold > this.time)) return false; for (const k of ['breath', 'call', 'slam', 'summon']) if (d[k] && m.ab[k] - dt < 0) return false;
    if (!(m.hold > this.time) && cheb(m, p) <= 1) return false; let a = m.foe && this.dead.includes(m.foe) && cheb(m.foe, m) <= 1 ? m.foe : this.dead.find(a => cheb(a, m) <= 1); if (!a || d.boss && !a.beast) return false; if (d.el && !(m.hold > this.time) && (this.time + m.sp.x) % 7 > (a.beast ? 4.5 : 2.5)) return false; m.foe = a; // elitmonster låter sig bara uppehållas en stund
    m.atkCd -= dt; m.frozen -= dt; m.slow -= dt; for (const k in m.ab) m.ab[k] -= dt; m.seen = 6; const still = this.glide(m, dt); if (m.frozen > 0 || !still || m.atkCd > 0) return true;
    m.atkCd = d.int * rnd(.9, 1.1) * (m.slow > 0 ? 1.4 : 1); this.lungeTo(m, a); this.deadHurt(a, rnd(...d.dmg) * (m.weak > this.time ? .75 : 1) * 45 / (45 + p.def)); return true;
  },
});
{
  const o = {}; for (const k of ['ai', 'kill', 'cast', 'spellPow', 'petTake', 'petStep', 'enter', 'start', 'snap', 'die', 'choose', 'manaOf']) o[k] = G[k];
  Object.assign(G, {
    ai(m, dt) { if (this.deadHeld(m, dt)) return; return o.ai.call(this, m, dt); },
    kill(m) { if (this.isNecro()) { this.corpseAdd(m); this.plagueLeap(m); } return o.kill.call(this, m); },
    cast(id) { const s = SPELLS.find(s => s.id === id), p = this.p; if (!o.cast.call(this, id)) return false; if (p.cls === 'necro' && !s.evo) { let t = p.tgt; if (s.tgt && !(t && this.canHit(t, s.rng || p.rng))) t = this.mons.filter(m => this.canHit(m, s.rng || p.rng)).sort((a, b) => cheb(a, p) - cheb(b, p))[0]; if (!s.tgt || t) this.necroCast(s, t); } return true; },
    spellPow(k) { const p = this.p; return o.spellPow.call(this, k) * (p.way === 'night' ? 1 + DEAD.soulP * (p.soul || 0) : 1); },
    petTake(d, m) {
      const t = o.petTake.call(this, d, m); if (!this.dead.length || !m) return t; const b = this.beast(), l = this.dead.filter(a => cheb(a, this.p) <= 5); if (!l.length) return t; const a = b && l.includes(b) ? b : l.sort((x, y) => cheb(x, m) - cheb(y, m))[0], s = Math.min(Math.round((d - t) * (a.beast ? DEAD.beast : Math.min(DEAD.takeMax, DEAD.take * l.length))), d - t - 1); if (s > 0) { this.deadHurt(a, s); return t + s; } return t;
    },
    petStep(a, x, y, spd) { if (a.raised && a.t && this.dead.some(q => q !== a && q.x === x && q.y === y)) return false; return o.petStep.call(this, a, x, y, spd); }, // de står inte i varandra i strid
    enter(id, x, y) { this.corpses = []; o.enter.call(this, id, x, y); const p = this.p; for (const a of this.dead) { const f = this.freeNear(p.x, p.y) || [p.x, p.y]; Object.assign(a, {x:f[0], y:f[1], px:f[0], py:f[1], mv:null, t:null}); this.petAside(a, 5); } },
    start(d) {
      this.dead = []; this.corpses = []; o.start.call(this, d); const p = this.p; p.march = 0; p.soul = p.way === 'night' ? Math.min(this.soulCap(), p.soul || 0) : 0; if (!this.isNecro()) { p.ud = null; return; }
      const flesh = p.way === 'flesh'; for (const q of (Array.isArray(p.ud) ? p.ud : []).filter(q => q && !!q.b === flesh).slice(0, this.deadCap())) { const a = this.deadMake({k:q.k, q:Math.max(.5, Math.min(1.5, +q.q || 1)), beast:flesh, grow:Math.max(0, Math.min(this.growCap(), +q.b - 1 || 0))}, p.x, p.y); this.petAside(a, 5); }
    },
    snap() { this.p.ud = this.isNecro() ? this.serving().map(a => ({k:a.k, q:a.q, ...(a.beast ? {b:a.grow + 1} : {})})) : null; return o.snap.call(this); },
    die(m) { this.dead = []; this.corpses = []; this.p.soul = 0; return o.die.call(this, m); },
    choose(id) {
      const way = this.offer() === 'way', r = o.choose.call(this, id); if (r && way && this.isNecro()) { const n = this.dead.length; if (id === 'flesh') { this.dead = []; this.deadMake({k:'troll', beast:1, grow:Math.min(2, n)}, this.p.x, this.p.y); this.petAside(this.dead[0], 5); } if (id === 'night') { this.dead = []; this.p.soul = Math.min(DEAD.soul, n + 1); } this.dirty = true; this.save(); } return r;
    },
  });
}
