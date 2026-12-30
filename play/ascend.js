// Evolutionerna på level 40, 60 och 80. Tre vägar som öppnas av det hjälten gör bland The Shattered Worlds:
// star (klara världar, stora utbrott), void (elitmonster, ett mål i taget) och root (rum och besättning på skeppet, uthållighet).
// p.evo3 till p.evo5 = valen, p.asc = högsta steget i något liv. Efter en Rebirth minns System steget och öppnar det tidigare.
'use strict';
const ASC = {early:[30, 45, 60], echo:5, form:12, shine:1.35}; // echo: bonus i procent per steg man har nått i ett tidigare liv
ELEM.tom = {n:'Void', c:'#e0b0ff'};
Object.assign(DEEDS, {
  star:{n:'Starborn', icon:'gui/spells/conjuration/orb_of_destruction', do:'Clear Shattered Worlds', need:[, , 4, 16, 32], col:'#ffd76a', cape:'player/cloak/yellow', wing:'player/drcwing/drcwing_yellow',
    k:[, , {dmg:12, spell:12, critd:15}, {dmg:14, spell:14, haste:8}, {dmg:18, spell:18, cdr:10}], p:[, , '+12% weapon and spell damage, +15% critical damage', '+14% weapon and spell damage, +8% attack speed', '+18% weapon and spell damage, skill cooldowns 10% shorter']},
  void:{n:'Voidtouched', icon:'gui/spells/necromancy/deaths_door', do:'Defeat elites in the Shattered Worlds, bosses count as three', need:[, , 20, 80, 170], col:'#c07bff', cape:'player/cloak/black', wing:'player/drcwing/drcwing_black',
    k:[, , {crit:8, eb:15}, {critd:30, exec:20}, {eb:25, critd:30, cdr:8}], p:[, , '+8% critical chance, +15% damage to elites and bosses', '+30% critical damage, +20% damage to enemies below 35% health', '+25% damage to elites and bosses, +30% critical damage, skill cooldowns 8% shorter']},
  root:{n:'Worldrooted', icon:'gui/spells/summoning/summon_forest', do:'Improve the rooms of the Lantern and bring travelers home, who count as two', need:[, , 5, 14, 22], col:'#63e6a4', cape:'player/cloak/dragonskin', wing:'player/drcwing/drcwing_green',
    k:[, , {hp:16, def:16}, {hp:14, khp:2, dmg:6, spell:6}, {hp:20, def:20, low:20}], p:[, , '+16% maximum health, +16% armor', '+14% maximum health, each kill restores 2% of your health, +6% weapon and spell damage', '+20% maximum health, +20% armor, 20% less damage taken below 35% health']},
});
{ const N = {
  warrior:{
    star:[['Comet Knight', 'You no longer charge. You arrive.'], ['Sunforged', 'You came out of the forge as the hammer.'], ['The Dawnbreaker', 'Night falls. You get back up.']],
    void:[['Nullblade', 'Your sword leaves a gap in the air, and the gap stays open.'], ['Reaver of Skies', 'There used to be more stars on this side.'], ['The Final Argument', 'Nobody has ever answered it.']],
    root:[['Mountainborn', 'They pushed. The mountain waited.'], ['Warden of Nine Skies', 'Nine worlds sleep behind your shield, and none of them snores.'], ['The Living Fortress', 'Birds nest on you. You let them.']]},
  hunter:{
    star:[['Skychaser', 'You ran out of ground and kept running.'], ['Constellation Archer', 'You aim between the stars. They move over.'], ['The Falling Sky', 'Look up. Too late.']],
    void:[['Eclipse Stalker', 'You hunt from the side of things that nobody looks at.'], ['The Missing Hour', 'They remember seeing you. They do not remember the rest.'], ['The Last Thing They See', 'And they see it very briefly.']],
    root:[['Wildheart', 'Every forest you have slept in still knows your name.'], ['Pack of One', 'The wolves asked if they could join you.'], ['Heart of the Hunt', 'Where you walk, it is always the first morning.']]},
  mage:{
    star:[['Astromancer', 'You stopped studying the stars and started giving them orders.'], ['Solar Magister', 'Class is in session. Do not look directly at the teacher.'], ['The Second Sun', 'The first one has asked for some time off.']],
    void:[['Paradox', 'This sentence about you is not true.'], ['The Unwriter', 'You do not cast spells any more. You cross things out.'], ['The Blank Page', 'Before the word, there was you.']],
    root:[['Leyweaver', 'You found the threads that hold the world together, and you are good at knots.'], ['Gardener of Worlds', 'Plant a spell. Water it. Stand back.'], ['The World Soul', 'You breathe in, and somewhere it is spring.']]},
  necro:{
    star:[['Pallbearer of Suns', 'Even stars die. Somebody has to carry them.'], ['Prophet of Dead Stars', 'Their light is still on the way. You have already read it.'], ['Undertaker of Heaven', 'You brought a very large shovel.']],
    void:[['The Emptied', 'You gave the dark everything you had. It gave back more.'], ['King of Nothing', 'It is a large kingdom, and it is growing.'], ['The Silence After', 'The song ends. You are what comes next.']],
    root:[['Bone Orchard', 'You planted them in rows. They came up smiling.'], ['Keeper of the Long Sleep', 'You tuck them in yourself.'], ['The First Grave', 'Every grave since has been a copy.']]},
}; for (const c in N) for (const b in N[c]) EVO[c][b] = [, , ...N[c][b]]; }
const who_ = (c, w, h, m, n) => ({warrior:w, hunter:h, mage:m, necro:n})[c] || w;
evoSpells({
  star3:{mana:[34, 34, 60], cd:14, aoe:1, tgt:1, rng:6, sp:{warrior:['Comet Leap', 'gui/invocations/ru_power_leap'], hunter:['Fallen Star Arrow', 'gui/spells/conjuration/searing_ray'], mage:['Supernova', 'gui/spells/conjuration/fulminant_prism'], necro:['Dying Sun', 'gui/spells/fire/conjure_flame']},
    d:c => `${who_(c, 'Leap up to six tiles and land like a comet', 'Shoot a star out of the sky', 'Fold a star together and let go of it', 'Drop the last of a sun on somebody')}. Everything within two tiles takes ${dm(c, 300, 'massive fire damage')}, and the ground keeps burning for 4 seconds.`},
  void3:{mana:[30, 30, 52], cd:11, tgt:1, sp:{warrior:['Severance', 'gui/spells/transmutation/blade_hands'], hunter:['Three Unseen Arrows', 'gui/spells/translocation/portal_projectile'], mage:['Strike Out', 'gui/spells/necromancy/agony'], necro:['Unmake Soul', 'gui/spells/necromancy/deaths_door']},
    d:c => `Three strikes for ${dm(c, 140, 'void damage')} each. Nothing resists them. Anything but a boss that is left below 20% health is simply gone.`},
  root3:{mana:[32, 32, 56], cd:24, aoe:1, me:1, sp:{warrior:['Mountain Skin', 'gui/spells/earth/stoneskin'], hunter:['Briar Ring', 'gui/spells/summoning/summon_forest'], mage:['Overgrowth', 'gui/spells/poison/olgrebs_toxic_radiance'], necro:['Bone Garden', 'gui/spells/necromancy/animate_skeleton']},
    d:c => `Roots burst out of the ground. Enemies within two tiles are held for 2 seconds and take ${dm(c, 150, 'magic damage')}. You get a shield worth 25% of your health for 8 seconds.`},
  star4:{mana:[44, 44, 80], cd:26, aoe:1, me:1, sp:{warrior:['Ring of Embers', 'gui/spells/fire/ring_of_flames'], hunter:['Constellation', 'gui/spells/conjuration/battlesphere'], mage:['Orrery', 'gui/spells/conjuration/iskenderuns_mystic_blast'], necro:['Funeral Lights', 'gui/spells/necromancy/haunt']},
    d:c => `Six stars circle you for 10 seconds. Twice a second one of them strikes an enemy within six tiles for ${dm(c, 75, 'fire damage')}, and half of that to everything next to it.`},
  void4:{mana:[40, 40, 72], cd:24, tgt:1, rng:6, sp:{warrior:['Hold That Thought', 'gui/spells/translocation/gravitas'], hunter:['Stopped Heart', 'gui/spells/translocation/disjunction'], mage:['Margin Note', 'gui/spells/enchantment/slow'], necro:['Wait Your Turn', 'gui/spells/necromancy/control_undead']},
    d:() => 'Takes the target out of time for 3 seconds, and bosses for a moment. After 5 seconds it all catches up: the target takes half of the damage you dealt to it once more.'},
  root4:{mana:[42, 42, 74], cd:32, aoe:1, me:1, sp:{warrior:['Here I Stand', 'gui/spells/earth/statue_form'], hunter:['Safe Clearing', 'gui/invocations/zin_donate'], mage:['World Garden', 'gui/invocations/gozag_potion_petition'], necro:['Hallowed Ground', 'gui/spells/earth/dig']},
    d:c => `For 8 seconds a circle three tiles wide belongs to you. Inside it you take 35% less damage and recover 3% of your health every second, and enemies are slowed and take ${dm(c, 60, 'magic damage')} every second.`},
  star5:{mana:[60, 60, 110], cd:70, me:1, sp:{warrior:['Daybreak', 'gui/invocations/tso_bless_weapon'], hunter:['Meteor Season', 'gui/invocations/ru_apocalypse'], mage:['Become the Sun', 'gui/invocations/qazlal_elemental_force'], necro:['Black Sunrise', 'gui/invocations/kiku_bless_weapon']},
    d:c => `For 12 seconds you are made of light. You deal 35% more damage, and each of your attacks bursts for ${dm(c, 60, 'fire damage')} on the target and everything next to it.`},
  void5:{mana:[60, 60, 110], cd:70, me:1, sp:{warrior:['The Quiet', 'gui/invocations/dithmenos_shadow_form'], hunter:['Nobody Was Here', 'gui/spells/enchantment/invisibility'], mage:['Erase', 'gui/invocations/ru_sacrifice_words'], necro:['End of the Song', 'gui/spells/necromancy/necromutation']},
    d:c => `For 12 seconds you are the dark between the stars. ${CASTER(c) ? 'You deal 50% more damage' : 'Every attack is a critical hit'}, your skills recover twice as fast, and each kill gives one more second, up to six.`},
  root5:{mana:[60, 60, 110], cd:70, me:1, sp:{warrior:['Worldform', 'gui/spells/transmutation/hydra_form'], hunter:['Great Stag', 'gui/spells/transmutation/beastly_appendage'], mage:['World Tree', 'gui/spells/summoning/summon_guardian_golem'], necro:['Colossus of Bone', 'gui/spells/transmutation/dragon_form']},
    d:c => `For 12 seconds you grow into something the size of a legend. You take 40% less damage, recover 4% of your health every second, and every other second the ground breaks within three tiles for ${dm(c, 130, 'magic damage')}.`},
});
{
  const o = {}; for (const k of ['deed', 'evoLvl', 'evolve', 'evoPerks', 'evoKill', 'evoCast', 'evoTick', 'enter', 'hurt', 'hurtP', 'roll', 'spellPow', 'legHit', 'start']) o[k] = G[k];
  Object.assign(G, {
    ascZ:[],
    deed(k) { const p = this.p, s = p.sw; if (k === 'star') return s ? s.n : 0; if (k === 'root') return s ? Object.values(s.rm).reduce((a, b) => a + b, 0) + 2 * s.cr.length : 0; if (k === 'void') return p.deeds.void || 0; return o.deed.call(this, k); },
    evoLvl(st) { return st > 2 && (this.p.asc || 0) >= st ? ASC.early[st - 3] : o.evoLvl.call(this, st); },
    evolve(st, k) { const r = o.evolve.call(this, st, k), p = this.p; if (r && st > 2) { p.asc = Math.max(p.asc || 0, st); p.cds = {}; this.recalc(); p.hp = p.mhp; p.mp = p.mmp; this.fx.push({ring:DEEDS[k].col, x:p.x, y:p.y, r:4, dur:.9, t:0}, {ring:DEEDS[k].col, x:p.x, y:p.y, r:6, dur:1.3, t:-.2}); this.save(); } return r; },
    ascEcho() { const p = this.p; return p.asc > 2 && this.laps() ? (p.asc - 2) * ASC.echo : 0; }, // styrkan man bär med sig från ett tidigare liv
    evoPerks(K) { o.evoPerks.call(this, K); const e = this.ascEcho(); if (e) { K.dmg += e; K.spell += e; K.hp += e; } },
    evoKill(m) { o.evoKill.call(this, m); const p = this.p; if (this.map.world && !m.minion && (m.d.boss || m.d.el)) p.deeds.void = (p.deeds.void || 0) + (m.d.boss ? 3 : 1); const f = p.form; if (f && f.k === 'void' && f.x < 6 && !m.minion) { f.x++; f.t = Math.min(ASC.form + (p.k.formt || 0), f.t + 1); } },
    start(d) { const n = x => [3, 4, 5].includes(x) ? x : 0; d.asc = n(d.asc); for (const st of [3, 4, 5]) if (d['evo' + st] && !['star', 'void', 'root'].includes(d['evo' + st])) d['evo' + st] = null; this.ascZ = []; o.start.call(this, d); },
    enter(...a) { this.ascZ = []; if (this.p) this.p.ring = null; return o.enter.apply(this, a); },
    inForm(k) { const f = this.p && this.p.form; return !!f && f.k === k; },
    sanct() { const p = this.p; return this.ascZ.some(z => z.k === 'root' && cheb(z, p) <= 3); },
    // ---------- Skada ----------
    roll(m) { if (this.inForm('void')) this.p.sure = true; const r = o.roll.call(this, m); if (this.inForm('star')) r.a *= ASC.shine; return r; },
    spellPow(k) { return o.spellPow.call(this, k) * (this.inForm('star') ? ASC.shine : this.inForm('void') ? 1.5 : 1); },
    hurtP(amt, ...a) { return o.hurtP.call(this, amt * (this.inForm('root') ? .6 : 1) * (this.ascZ.length && this.sanct() ? .65 : 1), ...a); },
    hurt(m, ...a) { const h = m.tstop, was = Math.max(0, m.hp), d = o.hurt.call(this, m, ...a); if (h && d > 0) h.sum += Math.min(d, was); return d; },
    legHit(m) { o.legHit.call(this, m); if (!this.inForm('star') || this.shining) return; this.shining = true; this.addFx('effect/cloud_fire#', m.x, m.y, .3); this.fx.push({ring:'#ffd76a', x:m.x, y:m.y, r:1.6, dur:.3, t:0}); for (const q of this.mons.filter(q => q.hp > 0 && cheb(q, m) <= 1)) this.evoHit(q, .6, 'eld'); this.shining = false; },
    // ---------- Förmågorna ----------
    evoCast(s, t) {
      if (!s.evo || s.evo < 3) return o.evoCast.call(this, s, t); const p = this.p, k = s.kind, col = DEEDS[s.arch].col, cast = CASTER(p.cls), near = (c, r) => this.mons.filter(m => m.hp > 0 && cheb(m, c) <= r && this.map.los(c.x, c.y, m.x, m.y)), ring = (c, r, dur = .5, w = 0) => this.fx.push({ring:col, x:c.x, y:c.y, r, dur, t:-w}), puff = (c, r, fx) => { for (const [a, b] of this.around(c.x, c.y, r, true)) if (!this.map.opaque(a, b)) this.addFx(fx, a, b, .5, cheb({x:a, y:b}, c) * .08); };
      if (k === 'star3') {
        let c = {x:t.x, y:t.y}; const land = () => { snd('boom'); this.shake = .5; puff(c, 2, 'effect/cloud_fire#'); ring(c, 2.8, .45); ring(c, 3.6, .7, .1); for (const m of near(c, 2)) this.evoHit(m, 3, 'eld'); this.ascZ.push({k:'star', x:c.x, y:c.y, r:2, t:4, n:.5}); };
        if (WTYPE[p.cls] === 'melee') { const l = this.around(t.x, t.y, 1).filter(([x, y]) => x === p.x && y === p.y || this.free(x, y) && this.map.los(p.x, p.y, x, y)).sort((a, b) => Math.hypot(a[0] - p.x, a[1] - p.y) - Math.hypot(b[0] - p.x, b[1] - p.y))[0]; if (l) { this.fx.push({beam:col, x:p.px, y:p.py, x2:l[0], y2:l[1], dur:.35, t:0}); this.addFx('effect/cloud_calc_dust#', p.x, p.y, .4); this.jump(l[0], l[1]); this.target(t, true); } land(); }
        else { snd('warn'); this.fx.push({star:1, x:c.x + 3, y:c.y - 6, x2:c.x, y2:c.y, dur:.5, t:0}); this.later.push({t:.5, f:land}); }
      }
      if (k === 'void3') { snd('zap'); for (let i = 0; i < 3; i++) this.later.push({t:.02 + i * .16, f:() => { if (t.hp <= 0) return; const a = i * 2.1 + .5, dx = Math.cos(a) * 1.3, dy = Math.sin(a) * 1.3; this.fx.push({beam:col, x:t.px - dx, y:t.py - dy, x2:t.px + dx, y2:t.py + dy, dur:.3, t:0}); snd('swing'); this.addFx('effect/cloud_neg#', t.x, t.y, .3); this.voidHit(t, 1.4); if (i === 2 && t.hp > 0 && !t.d.boss && t.hp < t.mhp * .2 && !this.untouchable(t)) { this.text('gone', t.x, t.y - .6, col, true); this.hurt(t, t.hp * 3, 'tom', {dot:1}); } }}); }
      if (k === 'root3') { snd('boom'); this.shake = .25; ring(p, 2.8); puff(p, 1, 'effect/cloud_calc_dust#'); this.ascZ.push({k:'thorn', x:p.x, y:p.y, r:2, t:1.6, n:9}); for (const m of near(p, 2)) { m.frozen = Math.max(m.frozen, m.d.boss ? .5 : 2); this.evoHit(m, 1.5, 'gift'); } p.ward = Math.max(p.ward, Math.round(p.mhp * .25)); p.wardT = 8; this.addFx('misc/halo', p.x, p.y, .6); }
      if (k === 'star4') { p.ring = {t:10, n:0, i:0}; snd('quest'); ring(p, 2); }
      if (k === 'void4') { snd('warn'); this.fx.push({beam:col, x:p.px, y:p.py, x2:t.px, y2:t.py, dur:.35, t:0}); t.tstop = {t:5, sum:0}; t.frozen = Math.max(t.frozen, t.d.boss ? .8 : 3); t.slow = Math.max(t.slow, 5); t.aggro = true; this.text('held', t.x, t.y - .5, col, true); }
      if (k === 'root4') { snd('quest'); snd('heal'); ring(p, 3.7, .7); this.ascZ = this.ascZ.filter(z => z.k !== 'root'); this.ascZ.push({k:'root', x:p.x, y:p.y, r:3, t:8, n:0}); }
      if (s.evo === 5) { p.form = {k:s.arch, t:ASC.form + (p.k.formt || 0), max:ASC.form + (p.k.formt || 0), x:0, n:.4}; snd('level'); snd('boss'); this.shake = .6; this.fx.push({ring:col, x:p.x, y:p.y, r:5, dur:.9, t:0}); for (let i = 0; i < 6; i++) this.addFx(s.arch === 'void' ? 'effect/cloud_neg#' : 'effect/cloud_magic_trail#', p.x, p.y, .6, i * .1); for (const m of near(p, 2)) { m.slow = Math.max(m.slow, 3); this.evoHit(m, 1, s.arch === 'star' ? 'eld' : s.arch === 'void' ? 'tom' : 'gift'); } }
    },
    voidHit(m, mult) { mult *= 1 + (this.p.k.asc || 0) / 100; if (CASTER(this.p.cls)) return this.hurt(m, this.spellPow(14) * mult, 'tom', {}); const r = this.roll(mult * (1 + this.p.k.skill / 100)); return this.hurt(m, r.a, 'tom', r); },
    evoTick(dt) {
      o.evoTick.call(this, dt); const p = this.p, near = (c, r) => this.mons.filter(m => m.hp > 0 && cheb(m, c) <= r), heal = q => p.hp = Math.min(p.mhp, p.hp + p.mhp * q * dt);
      for (let i = this.ascZ.length - 1; i >= 0; i--) { const z = this.ascZ[i]; if ((z.n -= dt) <= 0) { if (z.k === 'star') { z.n = .5; for (const m of near(z, 2)) this.evoHit(m, .25, 'eld'); } if (z.k === 'root') { z.n = 1; for (const m of near(z, 3)) { m.slow = Math.max(m.slow, 1.5); this.evoHit(m, .6, 'gift'); } } } if (z.k === 'root' && p.hp > 0 && cheb(z, p) <= 3) heal(.03); if ((z.t -= dt) <= 0) this.ascZ.splice(i, 1); }
      const R = p.ring; if (R) { if ((R.n -= dt) <= 0) { R.n = .5; const m = this.mons.filter(m => m.hp > 0 && m.aggro && !this.untouchable(m) && cheb(m, p) <= 6 && this.map.los(p.x, p.y, m.x, m.y)).sort((a, b) => cheb(a, p) - cheb(b, p))[0]; if (m) { const A = this.time * 2.2 + R.i++ * 1.05; this.fx.push({beam:'#ffd76a', x:p.px + Math.cos(A) * 1.1, y:p.py - .1 + Math.sin(A) * .5, x2:m.px, y2:m.py, dur:.22, t:0}); snd('zap'); this.addFx('effect/cloud_fire#', m.x, m.y, .25); const c = {x:m.x, y:m.y}; this.evoHit(m, .75, 'eld'); for (const q of near(c, 1)) if (q !== m) this.evoHit(q, .375, 'eld'); } } if ((R.t -= dt) <= 0) p.ring = null; }
      for (const m of [...this.mons]) if (m.tstop && (m.tstop.t -= dt) <= 0) { const n = m.tstop.sum * .5; m.tstop = null; if (n > 0 && m.hp > 0) { snd('boom'); this.shake = Math.max(this.shake, .3); this.fx.push({ring:'#c07bff', x:m.x, y:m.y, r:2, dur:.5, t:0}); this.addFx('effect/cloud_neg#', m.x, m.y, .5); this.hurt(m, n, 'tom', {dot:1}); } }
      const f = p.form; if (f) { if (f.k === 'void') for (const k in p.cds) p.cds[k] = Math.max(0, p.cds[k] - dt); if (f.k === 'root') { heal(.04); if ((f.n -= dt) <= 0) { f.n = 2; const l = near(p, 3); if (l.length) { snd('boom'); this.shake = Math.max(this.shake, .25); this.fx.push({ring:'#63e6a4', x:p.x, y:p.y, r:3.7, dur:.5, t:0}); for (const [a, b] of this.around(p.x, p.y, 3)) if (!this.map.opaque(a, b) && Math.random() < .3) this.addFx('effect/cloud_calc_dust#', a, b, .35); for (const m of l) this.evoHit(m, 1.3, 'gift'); } } } if ((f.t -= dt) <= 0) { p.form = null; this.say('You are yourself again.', '#e8d8b0'); } }
    },
  });
}
