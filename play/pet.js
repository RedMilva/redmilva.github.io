// Följeslagare: vargen från Wolfwood och draken ur det sista ägget. En i taget följer med och slåss.
// Den står inte i occ, så den kan aldrig stänga in hjälten, och monster siktar aldrig på den. I stället tar den en del av skadan.
'use strict';
const PET = {lvl:6, share:.082, dps:l => NREF.hp(Math.min(l, 60)) * Math.pow(1.12, Math.max(0, l - 60)) / 13 * Math.min(1, .3 + l * .14), int:1.3, spd:4.8, hp:.6, take:.15, down:20, ahead:3, egg:60, grow:[120, 400], feed:.12, path:12, master:20, pounce:8};
const PET_Q = {vapen:curve([[8, 3.6], [16, 3.8], [20, 4.7], [35, 6], [50, 9], [65, 10.5], [80, 16], [100, 19]]), magi:curve([[20, 6.3], [35, 11.3], [50, 36], [65, 62], [80, 75], [100, 128]])};
// Vargens vägar. t = vad den gör från level 12, m = vad som läggs till på level 20
const WOLF = {
  guard:{n:'Warden', s:'pet/guard/mon/animals/wolf', c:'#8fb8ff', d:'Stands between you and the teeth.', t:'Takes 35% of the damage meant for you instead of 15%, and has 50% more health', m:'Growls every 12 seconds. Enemies close by deal 25% less damage for 5 seconds'},
  rip:  {n:'Stalker', s:'pet/rip/mon/animals/wolf', c:'#ff7a5a', d:'Smells blood, and wants more of it.', t:'Deals 35% more damage, and its bites make enemies bleed', m:'Bites a second enemy at the same time, and pounces twice as often'},
  spirit:{n:'Spirit Wolf', s:'pet/spirit/mon/animals/wolf', c:'#9ff5e6', d:'Half of it walks somewhere else.', t:'Howls every 14 seconds when you are hurt, and heals 12% of your health', m:'The howl heals 20% of your health instead, and restores 15% of your mana'},
};
const DRAKE = {
  ember:{n:'Ember Dragon', el:'eld', c:'#ff8a4a', s:['pet/ember/UNUSED/monsters/forest_drake', 'player/transform/dragon_form_red'], bolt:'effect/flame#', fx:'effect/cloud_fire#', d:'Warm to the touch. Do not leave it near curtains.', a:['Ember Spit', 'Fire Breath', 'Inferno'], t:['Spits fire from a distance', 'Breathes fire over a group of enemies and leaves them burning', 'Sets the ground around its target ablaze for heavy damage']},
  frost:{n:'Frost Dragon', el:'is', c:'#9fdcff', s:['pet/frost/UNUSED/monsters/forest_drake', 'player/transform/dragon_form_white'], bolt:'effect/frost#', fx:'effect/cloud_cold#', d:'Its shell never melted the snow it lay in.', a:['Frost Spit', 'Frost Breath', 'Deep Winter'], t:['Spits ice from a distance', 'Breathes cold over a group of enemies and slows them', 'Freezes everything around its target for heavy damage']},
  storm:{n:'Storm Dragon', el:'energi', c:'#d6a8ff', s:['pet/storm/UNUSED/monsters/forest_drake', 'player/transform/dragon_form_purple'], bolt:'effect/magic_dart#', fx:'effect/cloud_magic_trail#', d:'The hair on your arms stands up when it dreams.', a:['Spark', 'Chain Breath', 'Thunderhead'], t:['Spits lightning from a distance', 'Lightning jumps between up to four enemies', 'Calls down lightning around its target for heavy damage']},
};
const STAGE = ['Hatchling', 'Young Dragon', 'Dragon'], EGG = 'x/egg', PET_FOOD = {wolf:['hide', 10], drake:['ember', 2]};
NPCS.pup = {n:'Trapped Pup', s:'pet/ash/mon/animals/wolf', win:'pup'};
TITLES.push({id:'pack', n:'No Longer Alone', d:'Raise your wolf to level 10', ok:p => p.pets && p.pets.wolf && p.pets.wolf.l >= 10, at:{main:2, vit:1}}, {id:'keeper', n:'Dragonkeeper', d:'Raise a dragon until it is fully grown', ok:p => p.pets && p.pets.drake && p.pets.drake.k >= PET.grow[1], at:{main:6, vit:4}});
Object.assign(G, {
  pet:null,
  // ---------- Vem som följer med ----------
  petCur() { const P = this.p.pets; return P && P.act && P[P.act] || null; },
  petEff(o) { return Math.max(1, Math.min(o.l, this.p.lvl + PET.ahead)); }, // en gammal följeslagare drar inte en ny hjälte genom hela spelet
  petStage(o = this.p.pets.drake) { return PET.grow.filter(n => o.k >= n).length; },
  petLook(id, o = this.p.pets[id]) { if (id === 'wolf') { const w = WOLF[o.path]; return {s:w ? w.s : NPCS.pup.s, big:w && o.l >= PET.master ? 1.15 : .95, c:w ? w.c : '#8fe6ff', kind:w ? w.n : 'Ash Wolf'}; } const D = DRAKE[o.el], st = this.petStage(o); return {s:D.s[st > 1 ? 1 : 0], big:[.68, 1, 1.4][st], right:st > 1, c:D.c, kind:st < 2 ? D.n + ' ' + (st ? 'Youngling' : STAGE[0]) : D.n}; },
  // Följeslagarens grundskada. Hjälten ska alltid göra mest själv, så den hålls till en andel av hjältens egen skada per sekund.
  // PET_Q = hur mycket mer än vapnet (eller en enkel trollformel) hjälten gör med allt inräknat, mätt med träningsdockorna
  petOwn() { const p = this.p; return CASTER(p.cls) ? this.spellPow(13) * PET_Q.magi(p.lvl) : p.atk / p.spd * PET_Q.vapen(p.lvl); },
  petDps(l) { return Math.min(PET.dps(l), this.petOwn() * PET.share); },
  petStats(id = this.p.pets.act, o = this.p.pets[id]) {
    const p = this.p, l = this.petEff(o), wolf = id === 'wolf', st = wolf ? 0 : this.petStage(o), g = wolf && o.path === 'guard', r = wolf && o.path === 'rip';
    return {l, st, dps:this.petDps(l) * (wolf ? r ? 1.35 : 1 : [.75, .95, 1.25][st]), mhp:Math.round(p.mhp * PET.hp * (.6 + .4 * Math.min(1, l / p.lvl)) * (g ? 1.5 : 1)), take:g ? .35 : PET.take, rng:wolf ? 1 : 3 + (st > 0)};
  },
  petCall(id) { const P = this.p.pets; if (!P || !P[id] || P.act === id) return false; P.act = id; this.petSpawn(); snd(id === 'drake' ? 'boss' : 'howl'); this.save(); return true; },
  petSpawn() {
    this.pet = null; const o = this.petCur(), p = this.p; if (!o || !this.map) return; const id = p.pets.act, L = this.petLook(id), s = this.petStats(), f = this.freeNear(p.x, p.y) || [p.x, p.y];
    this.pet = {isPet:1, id, o, d:{n:o.n, s:L.s}, big:L.big, right:L.right, c:L.c, x:f[0], y:f[1], px:f[0], py:f[1], mv:null, face:1, hp:s.mhp, mhp:s.mhp, st:s, cd:.5, ab:{a:3, b:6}, down:0, flash:0, lunge:0, slow:0, frozen:0};
  },
  petFresh() { const a = this.pet, o = this.petCur(); if (!a || !o) return; const L = this.petLook(a.id), s = this.petStats(), q = a.hp / a.mhp; Object.assign(a, {st:s, mhp:s.mhp, hp:Math.min(s.mhp, s.mhp * q), big:L.big, right:L.right, c:L.c, d:{n:o.n, s:L.s}}); },
  // ---------- Valpen i Wolfwood ----------
  pupReady() { const P = this.p.pets; return this.p.lvl >= PET.lvl && !(P && P.wolf); },
  pupPlace() {
    const m = this.maps.surface; m.npcs = m.npcs.filter(n => n.id !== 'pup'); if (!this.pupReady()) return; if (!this.pupAt) { const seen = m.reach(m.start.x, m.start.y); let b = null, bs = 1e9; for (let y = 52; y < 70; y++) for (let x = 24; x < 35; x++) { if (!seen[m.i(x, y)] || m.solid(x, y) || DIR8.some(([a, c]) => m.solid(x + a, y + c) && (a === 0 || c === 0))) continue; const s = Math.hypot(x - 30, y - 61); if (s < bs) { bs = s; b = {x, y}; } } this.pupAt = b; }
    if (this.pupAt) m.npcs.push({id:'pup', ...this.pupAt}); if (this.map === m && this.p.x === this.pupAt.x && this.p.y === this.pupAt.y) { const f = this.freeNear(this.p.x, this.p.y); if (f) this.jump(...f); }
  },
  petName(s, d) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, 12) || d; },
  petJoin(name) {
    const p = this.p; if (!this.pupReady()) return false; const P = p.pets = p.pets || {}; P.wolf = {n:this.petName(name, 'Ash'), l:Math.max(1, p.lvl - 2), xp:0, path:null}; P.act = 'wolf'; this.pupPlace(); this.petSpawn(); snd('howl');
    this.sys(P.wolf.n + ' joins you', ['Your wolf fights beside you and takes part of the damage meant for you.', 'It gains XP when you do. See Companion for more.']); this.save(); return true;
  },
  petRename(id, name) { const o = this.p.pets[id]; if (!o) return; o.n = this.petName(name, o.n); this.petFresh(); this.save(); },
  petPath(k) { const o = this.p.pets && this.p.pets.wolf; if (!o || o.l < PET.path || !WOLF[k] || o.path === k) return false; if (o.path) { const c = this.petCost(); if (this.p.gold < c) { this.say('You cannot afford that.', '#ff9a8a'); return false; } this.p.gold -= c; } o.path = k; snd('level'); this.petFresh(); if (this.pet && this.pet.id === 'wolf') for (let i = 0; i < 4; i++) this.addFx('effect/cloud_magic_trail#', this.pet.x, this.pet.y, .6, i * .1); this.save(); return true; },
  petCost() { return 30 * this.p.lvl; },
  // ---------- Ägget ----------
  eggReady() { const e = this.p.pets && this.p.pets.egg; return !!e && e.k >= PET.egg; },
  hatch(el, name) {
    const p = this.p, P = p.pets; if (!this.eggReady() || !DRAKE[el]) return false; P.egg = null; P.drake = {n:this.petName(name, 'Cinder'), l:Math.max(1, p.lvl - 5), xp:0, el, k:0}; P.act = 'drake'; this.petSpawn(); snd('level'); snd('boss'); this.shake = .4;
    for (const [x, y] of DIR8) this.addFx(DRAKE[el].fx, this.pet.x + x, this.pet.y + y, .6, .1); this.sys(P.drake.n + ' has hatched', ['A dragon, and it has decided that you are its mother.', `It grows up as you fight together: ${PET.grow[0]} kills to a youngling, ${PET.grow[1]} to a full-grown dragon.`]); this.save(); return true;
  },
  // ---------- XP och mat ----------
  petXp(id, n) { // aldrig högre level än hjälten
    const o = this.p.pets[id]; if (!o || o.l >= this.p.lvl) return; o.xp += n; let up = 0; while (o.l < this.p.lvl && o.xp >= xpNeed(o.l)) { o.xp -= xpNeed(o.l); o.l++; up++; } if (o.l >= this.p.lvl) o.xp = 0; if (!up) return; this.petFresh(); const a = this.pet; if (a && a.id === id) { a.hp = a.mhp; this.text('LEVEL ' + o.l, a.x, a.y - .5, a.c, true); this.addFx('effect/cloud_magic_trail#', a.x, a.y, .7); } snd('quest');
    this.say(`${o.n} is now level ${o.l}.`, '#8fe6ff'); const at = k => o.l >= k && o.l - up < k; if (id === 'wolf') { if (at(PET.pounce)) this.say(o.n + ' has learned to pounce.', '#8fe6ff'); if (at(PET.path)) this.sys(o.n + ' is ready to choose a path', ['Warden, Stalker or Spirit Wolf.', 'Open Companion to decide.']); if (at(PET.master) && o.path) this.sys(`${o.n} has mastered its path`, [WOLF[o.path].m + '.']); } this.titles(null);
  },
  petKill(m, xp) {
    const p = this.p, P = p.pets; if (!P) return; if (P.egg && !m.minion && P.egg.k < PET.egg && ++P.egg.k === PET.egg) { snd('quest'); this.sys('The egg is moving', ['Something inside is knocking.', 'Open Companion to decide what hatches.']); }
    if (P.act && P[P.act]) { const o = P[P.act]; this.petXp(P.act, xp); if (P.act === 'drake' && !m.minion) { o.k++; if (PET.grow.includes(o.k)) { this.petFresh(); const D = DRAKE[o.el], st = this.petStage(o); snd('level'); snd('boss'); this.shake = .4; if (this.pet) for (const [x, y] of DIR8) this.addFx(D.fx, this.pet.x + x, this.pet.y + y, .6); this.sys(st > 1 ? o.n + ' is fully grown' : o.n + ' has grown', ['New ability: ' + D.a[st], D.t[st] + '.']); this.titles(null); } } }
  },
  petFeed(id) { const o = this.p.pets && this.p.pets[id], [k, n] = PET_FOOD[id]; if (!o || o.l >= this.p.lvl || (this.p.mat[k] || 0) < n) return false; this.p.mat[k] -= n; snd('drink'); this.petXp(id, Math.round(xpNeed(o.l) * PET.feed)); this.dirty = true; this.save(); return true; },
  // ---------- Strid ----------
  petTake(d, m) { // följeslagaren kliver emellan
    const a = this.pet; if (!a || a.down > 0 || !m || cheb(a, this.p) > 4) return 0; const t = Math.min(Math.round(d * a.st.take), d - 1); if (t <= 0) return 0; a.hp -= t; a.flash = .15; this.text(t, a.x, a.y, '#ffb0a0');
    if (a.hp <= 0) { a.hp = 0; a.down = PET.down; a.mv = null; a.px = a.x; a.py = a.y; this.say(a.o.n + ' is down, but will get up again.', '#ff9a8a'); snd('die'); } return t;
  },
  petHit(m, k, f) { const a = this.pet; if (!a || !m || m.hp <= 0) return; const el = a.id === 'wolf' ? 'fysisk' : a.id === 'drake' ? DRAKE[a.o.el].el : BEASTS[a.id].el, d = a.st.dps * PET.int * k; m.flash = .12; this.hurt(m, d, el, {dot:1, pet:1, c:a.c}); if (m.hp > 0 && f) f(m); },
  petStep(a, x, y, spd) { // som step(), men utan att ta upp rutan
    const M = this.map, dx = x - a.x, dy = y - a.y, o = this.occ.get(M.i(x, y)); if (M.solid(x, y) || o && !o.isP || M.npcs.some(n => n.x === x && n.y === y) || dx && dy && M.solid(a.x + dx, a.y) && M.solid(a.x, a.y + dy)) return false; a.mv = {fx:a.x, fy:a.y, t:0, dur:(dx && dy ? 1.35 : 1) / spd}; a.x = x; a.y = y; if (dx) a.face = dx; return true;
  },
  petGo(a, t, stop, spd) {
    const c = Math.hypot(a.x - t.x, a.y - t.y), l = DIR8.map(([x, y]) => [a.x + x, a.y + y, Math.hypot(a.x + x - t.x, a.y + y - t.y)]).sort((p, q) => p[2] - q[2]); if (this.map.los(a.x, a.y, t.x, t.y)) for (const [x, y, d] of l.slice(0, 3)) if (d < c && !(x === this.p.x && y === this.p.y) && this.petStep(a, x, y, spd)) return true;
    if (a.think > this.time) return false; const r = this.findPath({x:a.x, y:a.y, isP:true}, t.x, t.y, stop, 500); if (r && r.length) return this.petStep(a, r[0][0], r[0][1], spd); a.think = this.time + .5; return false;
  },
  petTick(dt) {
    const a = this.pet, p = this.p; if (!a) return; if (a.down > 0) { if (this.safe(p.x, p.y)) a.down = 0; if ((a.down -= dt) <= 0) { a.down = 0; a.hp = a.mhp * .5; const f = cheb(a, p) > 6 && this.freeNear(p.x, p.y); if (f) Object.assign(a, {x:f[0], y:f[1], px:f[0], py:f[1]}); this.say(a.o.n + ' is back on its feet.', '#8fe6ff'); } return; }
    if (a.st.l !== this.petEff(a.o) || (a.fT = (a.fT || 0) - dt) < 0) { a.fT = 2; this.petFresh(); } a.hp = Math.min(a.mhp, a.hp + a.mhp * (p.combat > 0 ? .012 : .08) * dt); a.cd -= dt; for (const k in a.ab) a.ab[k] -= dt;
    if (!this.glide(a, dt)) return; const d = cheb(a, p), sp = Math.max(PET.spd, this.playerSpeed() * 1.12); if (d > 11) { const f = this.freeNear(p.x, p.y); if (f) { this.addFx('effect/cloud_grey_smoke', ...f, .3); Object.assign(a, {x:f[0], y:f[1], px:f[0], py:f[1], mv:null, t:null}); } return; }
    // Slåss bara mot det som redan är vaket, så att följeslagaren aldrig startar en strid på egen hand
    const ok = m => m && m.hp > 0 && m.aggro && !this.untouchable(m) && cheb(m, p) <= 8 && this.mons.includes(m); if (!ok(a.t) || (a.pick = (a.pick || 0) - dt) < 0) { a.pick = 1; a.t = ok(p.tgt) ? p.tgt : this.mons.filter(ok).sort((x, y) => cheb(x, a) - cheb(y, a))[0] || null; }
    const m = a.t; if (m) { if (cheb(a, m) <= a.st.rng && (a.st.rng < 2 || this.map.los(a.x, a.y, m.x, m.y))) { this.petAct(a, m); if (a.x === p.x && a.y === p.y) this.petAside(a, sp); } else if (!(a.id === 'wolf' && this.petLeap(a, m))) this.petGo(a, m, a.st.rng, sp); return; }
    if (a.x === p.x && a.y === p.y) return this.petAside(a, sp); if (d > 2) this.petGo(a, p, 1, sp);
  },
  petAside(a, sp) { for (const [x, y] of [...DIR8].sort(() => Math.random() - .5)) if (this.free(a.x + x, a.y + y) && this.petStep(a, a.x + x, a.y + y, sp)) return; },
  petLeap(a, m) { // vargens språng: långt, hårt och bedövar en kort stund
    if (a.st.l < PET.pounce || a.ab.a > 0 || cheb(a, m) > 5 || !this.map.los(a.x, a.y, m.x, m.y)) return false; const f = this.around(m.x, m.y, 1).filter(([x, y]) => this.free(x, y)).sort((x, y) => Math.hypot(x[0] - a.x, x[1] - a.y) - Math.hypot(y[0] - a.x, y[1] - a.y))[0]; if (!f) return false;
    a.ab.a = a.o.path === 'rip' && a.o.l >= PET.master ? 4.5 : 9; this.addFx('effect/cloud_grey_smoke', a.x, a.y, .3); a.mv = {fx:a.x, fy:a.y, t:0, dur:.18}; a.x = f[0]; a.y = f[1]; a.cd = .5; this.later.push({t:.18, f:() => { if (m.hp > 0) { snd('hit', 'melee', true); this.petHit(m, 2, m => { m.frozen = Math.max(m.frozen, m.d.boss ? .2 : .8); }); } }}); return true;
  },
  petAct(a, m) {
    const p = this.p, o = a.o, st = a.st.st, near = (c, r) => this.mons.filter(x => x.hp > 0 && x.aggro && cheb(x, c) <= r);
    if (a.id === 'wolf') {
      const M = o.l >= PET.master; if (o.path === 'guard' && M && a.ab.b <= 0 && near(a, 2).length) { a.ab.b = 12; snd('boss'); a.yell = {t:'Grrrrr!', a:0}; for (const x of near(a, 2)) { x.weak = this.time + 5; this.text('weakened', x.x, x.y, '#ffb469'); } }
      if (o.path === 'spirit' && a.ab.b <= 0 && p.hp < p.mhp * .7) { a.ab.b = 14; snd('howl'); a.yell = {t:'Awoooo!', a:0}; const h = Math.round(p.mhp * (M ? .2 : .12)); p.hp = Math.min(p.mhp, p.hp + h); this.text('+' + h, p.x, p.y, '#7dff8a', true); this.addFx('misc/halo', p.x, p.y, .5); if (M) p.mp = Math.min(p.mmp, p.mp + p.mmp * .15); }
      if (a.cd > 0) return; a.cd = PET.int; this.lungeTo(a, m); this.petHit(m, 1, x => { if (o.path === 'rip') x.dot = {n:3, t:1, el:'fysisk', a:Math.max(x.dot?.a || 0, a.st.dps * .12)}; }); if (o.path === 'rip' && M) this.petHit(near(a, 1).find(x => x !== m), .6); return;
    }
    const D = DRAKE[o.el], after = x => { if (o.el === 'ember') x.dot = {n:4, t:1, el:'eld', a:Math.max(x.dot?.a || 0, a.st.dps * .15)}; if (o.el === 'frost') x.slow = 4; };
    if (st > 1 && a.ab.b <= 0) { a.ab.b = 13; snd(o.el === 'frost' ? 'ice' : 'boom'); this.shake = .25; const {x, y} = m; for (const [i, j] of this.around(x, y, 2, true)) if (!this.map.opaque(i, j)) this.addFx(D.fx, i, j, .6, cheb({x:i, y:j}, {x, y}) * .08); for (const q of near(m, 2)) this.petHit(q, 2.6, z => { after(z); if (o.el === 'frost') z.frozen = Math.max(z.frozen, z.d.boss ? .4 : 1.5); if (o.el === 'storm') z.weak = this.time + 4; }); a.cd = .8; return; }
    if (st > 0 && a.ab.a <= 0) { a.ab.a = 7; this.lungeTo(a, m); if (o.el === 'storm') { snd('zap'); let c = a; for (const q of [m, ...near(m, 3).filter(x => x !== m)].slice(0, 4)) { this.fx.push({line:1, x:c.px, y:c.py, x2:q.px, y2:q.py, dur:.35, t:0}); c = q; this.petHit(q, 1.5); } } else { snd(o.el === 'frost' ? 'ice' : 'fire'); for (const [i, j] of this.around(m.x, m.y, 1, true)) if (!this.map.opaque(i, j)) this.addFx(D.fx, i, j, .45, Math.hypot(i - a.x, j - a.y) * .05); for (const q of near(m, 1)) this.petHit(q, 1.5, after); } a.cd = .8; return; }
    if (a.cd > 0) return; a.cd = PET.int; this.lungeTo(a, m); this.shoot(D.bolt, a, m, () => this.petHit(m, 1, o.el === 'frost' ? after : null), D.el);
  },
  // ---------- En gång i sekunden: nya följeslagare dyker upp ----------
  petSlow() {
    const p = this.p; if (this.pupReady() && !this.maps.surface.npcs.some(n => n.id === 'pup')) { this.pupPlace(); if (this.pupAt) { snd('howl'); this.sys('A faint howl', ['A wolf pup is trapped in the Wolfwood, west of Emberhold.', 'The blue arrow on your map shows the way.']); } }
    if (p.killed.dragon && !(p.pets && (p.pets.egg || p.pets.drake || p.pets.egg === null)) && !this.mons.some(m => m.aggro)) { p.pets = p.pets || {}; p.pets.egg = {k:0}; snd('quest'); this.sys('The last egg', ['Among the ashes of her lair, the dragon had hidden an egg.', `It feeds on battle. Defeat ${PET.egg} monsters while you carry it.`]); this.save(); }
  },
});
