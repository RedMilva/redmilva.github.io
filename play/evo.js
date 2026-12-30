// Evolutioner: på nivå 12 och 20 utvecklas klassen. Vad hjälten har gjort hittills (bedrifter) avgör vilka val som är öppna.
'use strict';
const EVO_LVL = [12, 20, 40, 60, 80], EVO_AT = [{main:6, vit:4}, {main:10, vit:6}, {main:16, vit:10}, {main:24, vit:16}, {main:36, vit:24}], EVO_PURE = [null, {main:6}, null, {main:12}, {main:20}]; // steg 3 till 5 finns i ascend.js
PERKS.push('eb'); // skada mot elit och bossar
// need = vad som krävs för första och andra evolutionen. k = fasta bonusar. col, cape, wing = utseende
const DEEDS = {
  hunt:  {n:'Slayer', icon:'gui/spells/transmutation/blade_hands', do:'Defeat elites, and bosses count as three', need:[14, 30], col:'#ff5a3c', cape:'player/cloak/red', wing:'player/drcwing/drcwing_red',
    k:[{eb:12, critd:15}, {eb:15, exec:25}], p:['+12% damage to elites and bosses, +15% critical damage', '+15% damage to elites and bosses, +25% damage to enemies below 35% health']},
  deep:  {n:'Delver', icon:'gui/spells/enchantment/darkness', do:'Defeat monsters underground', need:[40, 70], col:'#b06cff', cape:'player/cloak/magenta', wing:'player/drcwing/drcwing_purple',
    k:[{def:12, cdr:6}, {hp:10, cdr:10}], p:['+12% armor, skill cooldowns 6% shorter', '+10% maximum health, skill cooldowns 10% shorter']},
  reap:  {n:'Reaper', icon:'gui/spells/enchantment/haste', do:'Defeat a monster within 3 seconds of the last one', need:[120, 210], col:'#ffc93d', cape:'player/cloak/yellow', wing:'player/drcwing/drcwing_yellow',
    k:[{frenzy:4, kmp:3}, {dmg:12, spell:12, khp:2}], p:['Each kill grants +4% attack speed for 6 seconds, up to five times, and 3% of your mana', '+12% weapon and spell damage, each kill restores 2% of your health']},
  endure:{n:'Survivor', icon:'gui/spells/earth/statue_form', do:'Lose health equal to your whole health bar', need:[20, 32], col:'#7fd0ff', cape:'player/cloak/cyan', wing:'player/drcwing/drcwing_pale',
    k:[{hp:12, low:12}, {hp:10, def:15, refl:20}], p:['+12% maximum health, 12% less damage taken below 35% health', '+10% maximum health, +15% armor, 20% of melee damage is thrown back']},
  town:  {n:'Protector', icon:'gui/invocations/zin_donate', do:'Finish bounties, and each building level counts as two', need:[10, 18], col:'#8fe07b', cape:'player/cloak/dragonskin', wing:'player/drcwing/drcwing_green',
    k:[{main:3, gold:15, xp:8}, {main:8, gold:15, xp:8}], p:['+3 main stat, +15% gold and +8% XP from monsters', '+8 main stat, +15% gold and +8% XP from monsters']},
};
// Varje klass har egna namn: [första, andra] evolutionen som [namn, beskrivning]
const EVO = {
  warrior:{
    hunt:[['Giantsbane', 'The bigger they are, the more there is to cut.'], ['Godsbane', 'Even the old powers bleed when you find the seam.']],
    deep:[['Gravebound', 'You have walked so long under the earth that it walks with you.'], ['Abyss Knight', 'The dark no longer looks into you. It asks permission.']],
    reap:[['Reaver', 'One falls, then the next, then the next.'], ['Warlord of Ash', 'Armies break on you like rain.']],
    endure:[['Ironblood', 'Every scar grew back harder.'], ['The Undying', 'Death came twice. The second time it apologized.']],
    town:[['Hearthguard', 'There is a light behind you worth standing in front of.'], ['Lord of Emberhold', 'No crown. Only people who would follow you anywhere.']]},
  hunter:{
    hunt:[['Trophy Hunter', 'You only aim at things with a name.'], ['Apex Hunter', 'There is nothing above you on the food chain.']],
    deep:[['Tunnel Ghost', 'You learned to shoot by sound.'], ['Voidstalker', 'Your arrows fly through the dark between places.']],
    reap:[['Swarmbreaker', 'The quiver empties. So does the field.'], ['Hailstorm', 'They hear one bowstring and see a hundred arrows.']],
    endure:[['Scarred Ranger', 'You have been bitten by everything at least once.'], ['The Last Hunter', 'The rest of the pack is gone. You are still here.']],
    town:[['Warden of the Road', 'Travelers sleep well when they see your fire.'], ['Eyes of Emberhold', 'Nothing comes near the village that you have not already seen.']]},
  mage:{
    hunt:[['Spellbreaker', 'Every monster is a knot. You know where to pull.'], ['Star Slayer', 'You aim higher every year.']],
    deep:[['Hollow Scholar', 'You read what was carved where no one should read.'], ['Abyss Speaker', 'It answers now, in your own voice.']],
    reap:[['Pyre Dancer', 'The fire leaps, and you leap with it.'], ['Cataclyst', 'You are what happens after the warning signs.']],
    endure:[['Cinderborn', 'You burned once. It did not take.'], ['Phoenix', 'Ash is only the beginning.']],
    town:[['Lantern Mage', 'A small light, carried far.'], ['Sun of Emberhold', 'For the first time since the fire, the village casts shadows.']]},
  necro:{
    hunt:[['Headhunter', 'Big things make good servants. You have started a list.'], ['Kingraiser', 'They ruled once. Now they carry your bags.']],
    deep:[['Crypt Heir', 'Every tomb down here has your name on it, and you wrote it there.'], ['Lord of the Hollow', 'Below the last stair there is a throne. It was empty.']],
    reap:[['Gravetide', 'They come in waves. So do yours.'], ['Harbinger', 'Crows follow you now. They are never hungry.']],
    endure:[['Half Buried', 'One foot in the grave, and the other on somebody else.'], ['Deathless', 'Death came for you twice. It works for you now.']],
    town:[['Keeper of Names', 'You ask the fallen of Emberhold before you wake them. They always say yes.'], ['Shepherd of the Lost', 'Children wave at your skeletons. The skeletons wave back.']]},
};
// Förmågorna: samma idé för alla klasser men med eget namn, egen bild och egen form. [namn, bild, beskrivning]
const near_ = {warrior:'around you', hunter:'around the target', mage:'around the target', necro:'around the target'}, dm = (c, a, b) => c === 'necro' ? b.replace(/energy|fire|magic/, 'shadow') : c === 'mage' ? b : a + '% weapon damage';
const EVO_SP = {
  hunt1:{mana:[26, 24, 42], cd:14, tgt:1, sp:{warrior:['Giant\'s Fall', 'gui/spells/enchantment/spectral_weapon'], hunter:['Heartseeker', 'gui/spells/earth/stone_arrow'], mage:['Unmaking', 'gui/spells/necromancy/bolt_of_draining'], necro:['Dead Reckoning', 'gui/spells/necromancy/dispel_undead']}, d:c => `A finishing blow for ${dm(c, 260, 'massive energy damage')}. Deals double damage below 35% health, and is ready again at once if it kills.`},
  deep1:{mana:[24, 24, 40], cd:14, aoe:1, tgt:1, sp:{warrior:['Undertow', 'gui/spells/translocation/gravitas'], hunter:['Grasping Roots', 'gui/spells/summoning/summon_forest'], mage:['Singularity', 'gui/spells/translocation/disjunction'], necro:['Open Grave', 'gui/spells/earth/dig']}, d:c => `Drags every enemy within four tiles together ${near_[c]}, deals ${dm(c, 120, 'energy damage')} and slows them.`},
  reap1:{mana:[24, 26, 42], cd:12, aoe:1, tgt:1, sp:{warrior:['Red Harvest', 'gui/spells/necromancy/excruciating_wounds'], hunter:['Harvest of Arrows', 'gui/spells/poison/poison_arrow'], mage:['Soul Harvest', 'gui/spells/necromancy/vampiric_draining'], necro:['Reaping', 'gui/spells/necromancy/borgnjors_revivification']}, d:c => `Hits every enemy within two tiles ${near_[c]} for ${dm(c, 150, 'fire damage')}. Each one hit restores 4% of your health, up to 20%.`},
  endure1:{mana:[18, 18, 30], cd:30, sp:{warrior:['Last Stand', 'gui/spells/earth/statue_form'], hunter:['Thick Hide', 'gui/spells/transmutation/beastly_appendage'], mage:['Cinder Shell', 'gui/spells/fire/ring_of_flames'], necro:['Bone Armor', 'gui/spells/earth/petrify']}, d:() => 'Restores 20% of your health. For 6 seconds you take half damage.'},
  town1:{mana:[26, 26, 42], cd:26, aoe:1, tgt:1, sp:{warrior:['Call the Watch', 'gui/spells/enchantment/tukimas_dance'], hunter:['Emberhold Volley', 'gui/spells/translocation/portal_projectile'], mage:['Lantern Swarm', 'gui/spells/conjuration/battlesphere'], necro:['Ancestors of Emberhold', 'gui/spells/monster/summon_undead']}, d:c => `For 8 seconds the people of Emberhold fight with you, striking up to two nearby enemies again and again for ${dm(c, 55, 'magic damage')}.`},
  hunt2:{mana:[24, 24, 40], cd:22, tgt:1, sp:{warrior:['Death Warrant', 'gui/spells/necromancy/symbol_of_torment'], hunter:['Marked Prey', 'gui/spells/enchantment/confuse'], mage:['Doom Sigil', 'gui/spells/necromancy/agony'], necro:['Name on a Stone', 'gui/spells/necromancy/symbol_of_torment']}, d:c => `Deals ${dm(c, 150, 'energy damage')} and marks the target. For 10 seconds it takes 35% more damage from you.`},
  deep2:{mana:[36, 36, 58], cd:28, aoe:1, tgt:1, sp:{warrior:['Open the Abyss', 'gui/spells/summoning/summon_shadow_creatures'], hunter:['Pitfall to Nowhere', 'gui/spells/translocation/dispersal'], mage:['Black Sun', 'gui/spells/necromancy/deaths_door'], necro:['Mass Grave', 'gui/spells/summoning/summon_shadow_creatures']}, d:c => `Tears a hole in the world under the target. For 5 seconds everything within two tiles is slowed and takes ${dm(c, 45, 'energy damage')} twice a second.`},
  reap2:{mana:[30, 30, 50], cd:32, sp:{warrior:['Massacre', 'gui/invocations/qazlal_upheaval'], hunter:['Endless Quiver', 'gui/spells/enchantment/haste'], mage:['Wildfire Heart', 'gui/spells/fire/inner_flame'], necro:['Wake', 'gui/invocations/kiku_necronomicon']}, d:() => 'For 8 seconds you attack 40% faster, and every enemy you kill bursts and hurts those next to it.'},
  endure2:{mana:[30, 30, 50], cd:50, sp:{warrior:['Refuse to Die', 'gui/spells/necromancy/borgnjors_revivification'], hunter:['One More Dawn', 'gui/spells/necromancy/animate_dead'], mage:['Rebirth', 'gui/spells/transmutation/dragon_form'], necro:['Not Today', 'gui/invocations/dithmenos_shadow_form']}, d:() => 'For 4 seconds nothing can kill you. When it ends you regain 35% of your health.'},
  town2:{mana:[32, 32, 52], cd:40, sp:{warrior:['Banner of Emberhold', 'gui/invocations/tso_bless_weapon'], hunter:['Hearthfire Oath', 'gui/invocations/zin_donate'], mage:['Second Sunrise', 'gui/invocations/qazlal_elemental_force'], necro:['Vigil', 'gui/invocations/kiku_bless_weapon']}, d:() => 'For 10 seconds you deal 25% more damage and recover 3% of your health every second.'},
};
const EVO_K = {}; // alla sorters förmågor, så att en senare klass kan få sina egna namn på dem (evoClass i paladin.js)
const evoSpells = (SP, only) => { for (const [kind, q] of Object.entries(SP)) { EVO_K[kind] = q; for (const c of only || Object.keys(EVO)) { const st = +kind.slice(-1), [n, icon] = q.sp[c], mel = WTYPE[c] === 'melee', self = mel && ['deep1', 'reap1'].includes(kind) || q.me === 1; SPELLS.push({id:kind + '_' + c, kind, evo:st, arch:kind.slice(0, -1), cls:c, n, icon, lvl:EVO_LVL[st - 1], mana:q.mana[CASTER(c) ? 2 : mel ? 0 : 1], cd:q.cd, d:q.d(c), ...(q.aoe ? {aoe:1} : {}), ...(q.tgt && !self ? {tgt:1, ...(q.rng && !(c === 'hunter') ? {rng:q.rng} : CASTER(c) || kind === 'town1' ? {rng:6} : kind === 'deep2' && mel ? {rng:3} : {})} : {})}); } } };
const evoClass = (c, names) => { for (const k in names) EVO_K[k].sp[c] = names[k]; evoSpells(EVO_K, [c]); };
evoSpells(EVO_SP);

Object.assign(G, {
  // ---------- Bedrifter ----------
  underground() { return !!(this.map.dark || this.map.depth); },
  deed(k) {
    const p = this.p, D = p.deeds; if (k === 'hunt') return p.elites + 3 * Object.entries(p.kills).reduce((n, [m, c]) => n + (MONSTERS[m]?.boss ? c : 0), 0);
    if (k === 'town') return (p.bdone || 0) + 2 * this.townTotal(); return Math.floor(D[k] || 0);
  },
  oldDeeds() { // sparningar från före evolutionerna: uppskatta ur det som redan är dödat
    const p = this.p, up = new Set(['rat','adder','goblin','slinger','wolf','spider','bear','orc','orcwar','shaman','chief','palebear','husk','sentry','watcher','colossus']); let u = 0, n = 0; for (const [k, c] of Object.entries(p.kills)) { n += c; if (!up.has(k)) u += c; } p.deeds = {deep:u, reap:Math.round(n * .3), endure:Math.round(n * .25 + p.deaths * 3)};
  },
  // Vilka evolutioner som är öppna. Alltid minst två, så att ingen fastnar
  evoKeys(st) { return Object.keys(DEEDS).filter(k => DEEDS[k].k[st - 1]); },
  evoOpts(st) {
    const l = this.evoKeys(st).map(k => { const n = this.deed(k), need = DEEDS[k].need[st - 1] * (k === 'endure' && WTYPE[this.p.cls] === 'melee' ? 2 : 1); return {k, n, need, q:n / need, ok:n >= need}; }).sort((a, b) => b.q - a.q); l.slice(0, 2).forEach(o => o.ok = true); return l;
  },
  evoStage() { return [1, 2, 3, 4, 5].find(n => !this.p['evo' + n]) || 0; }, // nästa steg, 0 när allt är valt
  evoLast() { return (this.evoStage() || 6) - 1; },
  evoLvl(st) { return EVO_LVL[st - 1]; },
  evoName() { const p = this.p, st = this.evoLast(); return st ? EVO[p.cls][p['evo' + st]][st - 1][0] : p.way ? PATHS[p.way].n : CLASSES[p.cls].n; },
  evolve(st, k) {
    const p = this.p; if (this.evoStage() !== st || p.lvl < this.evoLvl(st) || !this.evoOpts(st).some(o => o.k === k && o.ok)) return false;
    p['evo' + st] = k; const pure = !!EVO_PURE[st - 1] && p['evo' + (st - 1)] === k, add = this.real(EVO_AT[st - 1]); for (const a in add) p.at[a] += add[a]; if (pure) for (const [a, v] of Object.entries(this.real(EVO_PURE[st - 1]))) p.at[a] += v;
    this.recalc(); p.hp = p.mhp; p.mp = p.mmp; snd('level'); snd('boss'); this.shake = .5; this.evoT = this.time; for (let i = 0; i < 8; i++) this.addFx('effect/cloud_magic_trail#', p.x, p.y, .7, i * .12); for (const [x, y] of DIR8) this.addFx('effect/cloud_magic_trail#', p.x + x, p.y + y, .6, .3);
    const s = SPELLS.find(s => s.evo === st && s.cls === p.cls && s.arch === k); this.sys('Evolution: ' + EVO[p.cls][k][st - 1][0], [this.bonus({at:EVO_AT[st - 1]}), DEEDS[k].p[st - 1], ...(pure ? ['True to your path: ' + this.bonus({at:EVO_PURE[st - 1]})] : []), 'New skill: ' + s.n]); this.save(); return true;
  },
  evoPerks(K) { const p = this.p; for (const st of [1, 2, 3, 4, 5]) { const k = p['evo' + st]; if (k) for (const [a, v] of Object.entries(DEEDS[k].k[st - 1])) K[a] += v; } },
  evoKill(m) { // räknar bedrifter
    const p = this.p, D = p.deeds; if (!m.minion) { if (this.underground()) D.deep = (D.deep || 0) + 1; if (this.time - (this.lastK ?? -9) < 3) D.reap = (D.reap || 0) + 1; this.lastK = this.time; }
    if (p.reap > 0 && !this.bursting) { this.bursting = true; this.addFx(p.cls === 'mage' ? 'effect/cloud_fire#' : p.cls === 'necro' ? 'effect/cloud_neg#' : 'effect/cloud_calc_dust#', m.x, m.y, .4); for (const o of this.mons.filter(o => o.hp > 0 && cheb(o, m) <= 1)) this.evoHit(o, .8, 'eld'); this.bursting = false; }
  },
  // ---------- Förmågorna ----------
  evoHit(m, mult, el) {
    if (!m || m.hp <= 0) return; const p = this.p; if (CASTER(p.cls)) return this.hurt(m, this.spellPow(14) * mult, p.cls === 'necro' ? 'mork' : el, {}); const r = this.roll(mult * (1 + p.k.skill / 100)), e = p.cls === 'paladin' ? 'ljus' : p.wp.elem || 'fysisk'; r.mix = p.cls !== 'paladin' && !!p.wp.elem; this.hurt(m, r.a, e, r);
  },
  drag(m, c) { // flyttar ett monster till den lediga ruta närmast c som det kan nå
    if (m.d.boss || m.d.still || this.untouchable(m)) return; const b = this.around(c.x, c.y, 2).filter(([x, y]) => this.free(x, y) && this.map.los(c.x, c.y, x, y)).sort((a, b) => Math.hypot(a[0] - c.x, a[1] - c.y) - Math.hypot(b[0] - c.x, b[1] - c.y))[0];
    if (!b || Math.hypot(b[0] - c.x, b[1] - c.y) >= Math.hypot(m.x - c.x, m.y - c.y)) return; this.fx.push({line:1, x:m.px, y:m.py, x2:b[0], y2:b[1], dur:.3, t:0}); this.occ.delete(this.map.i(m.x, m.y)); Object.assign(m, {x:b[0], y:b[1], px:b[0], py:b[1], mv:null, home:null}); this.occ.set(this.map.i(m.x, m.y), m);
  },
  evoCast(s, t) {
    const p = this.p, k = s.kind, mage = CASTER(p.cls), c = s.tgt ? {x:t.x, y:t.y} : {x:p.x, y:p.y}, all = r => this.mons.filter(m => m.hp > 0 && cheb(m, c) <= r && this.map.los(c.x, c.y, m.x, m.y)), puff = (r, fx) => { for (const [a, b] of this.around(c.x, c.y, r, true)) if (!this.map.opaque(a, b)) this.addFx(fx, a, b, .45, cheb({x:a, y:b}, c) * .07); };
    const send = f => p.wp.type === 'melee' ? (this.lungeTo(p, t), f()) : this.shoot(p.cls === 'necro' ? 'effect/drain#' : mage ? 'effect/magic_dart#' : 'arrow', p, t, f); // slaget landar när skottet är framme
    if (k === 'hunt1') { snd(mage ? 'zap' : 'swing'); send(() => { snd('boom'); this.shake = .25; this.addFx('misc/halo', t.x, t.y, .35); this.evoHit(t, 2.6 * (t.hp < t.mhp * .35 ? 2 : 1), 'energi'); if (t.hp <= 0) { p.cds[s.id] = 0; this.text('Ready', p.x, p.y - .3, DEEDS.hunt.col); } }); }
    if (k === 'hunt2') { snd('warn'); send(() => { t.mark = this.time + 10; this.text('marked', t.x, t.y - .5, DEEDS.hunt.col); this.evoHit(t, 1.5, 'energi'); }); }
    if (k === 'deep1') { snd('zap'); this.shake = .2; puff(1, 'effect/cloud_neg#'); for (const m of all(4).sort((a, b) => cheb(a, c) - cheb(b, c))) { m.aggro = true; m.seen = 6; if (!s.tgt || m !== t) this.drag(m, c); m.slow = 3; this.evoHit(m, 1.2, 'energi'); } }
    if (k === 'deep2') { snd('boss'); this.shake = .4; this.rifts.push({...c, t:5, n:0}); }
    if (k === 'reap1') { snd(mage ? 'fire' : 'swing'); puff(2, p.cls === 'necro' ? 'effect/cloud_neg#' : mage ? 'effect/cloud_fire#' : p.cls === 'hunter' ? 'effect/arrow4' : 'effect/cloud_grey_smoke'); if (WTYPE[p.cls] === 'melee') p.spin = .3; const l = all(2); for (const m of l) this.evoHit(m, 1.5, 'eld'); const h = Math.round(p.mhp * Math.min(.2, l.length * .04)); if (h) { p.hp = Math.min(p.mhp, p.hp + h); this.text('+' + h, p.x, p.y, '#7dff8a', true); } }
    if (k === 'endure1') { p.stand = 6; const h = Math.round(p.mhp * .2); p.hp = Math.min(p.mhp, p.hp + h); this.text('+' + h, p.x, p.y, '#7dff8a', true); snd('heal'); }
    if (k === 'endure2') { p.undy = 4; snd('boss'); snd('heal'); }
    if (k === 'reap2') { p.reap = 8; snd('boss'); for (let i = 0; i < 5; i++) this.addFx('effect/cloud_fire#', p.x, p.y, .5, i * .1); }
    if (k === 'town1') { p.watch = 8; p.watchT = 0; snd('quest'); }
    if (k === 'town2') { p.hearth = 10; snd('quest'); snd('heal'); this.addFx('misc/halo', p.x, p.y, .8); }
  },
  evoTick(dt) {
    const p = this.p; for (const k of ['stand', 'reap', 'hearth', 'watch']) if (p[k] > 0) p[k] -= dt;
    if (p.undy > 0 && (p.undy -= dt) <= 0) { const h = Math.round(p.mhp * .35); p.hp = Math.min(p.mhp, p.hp + h); this.text('+' + h, p.x, p.y, '#7dff8a', true); snd('heal'); }
    if (p.hearth > 0) p.hp = Math.min(p.mhp, p.hp + p.mhp * .03 * dt);
    if (p.watch > 0 && (p.watchT -= dt) <= 0) { p.watchT = .75; const l = this.mons.filter(m => m.hp > 0 && m.aggro && !this.untouchable(m) && cheb(m, p) <= 6 && this.map.los(p.x, p.y, m.x, m.y)).sort((a, b) => cheb(a, p) - cheb(b, p)).slice(0, 2); l.forEach((m, i) => this.shoot(p.cls === 'necro' ? 'effect/drain#' : p.cls === 'mage' ? 'effect/magic_dart#' : 'arrow', {x:p.x, y:p.y, px:p.px + (i ? 1 : -1), py:p.py - .6}, m, () => this.evoHit(m, .55, 'energi'))); if (l.length) snd('bow'); }
    for (let i = this.rifts.length - 1; i >= 0; i--) { const q = this.rifts[i]; if ((q.n -= dt) <= 0) { q.n = .5; for (const m of this.mons.filter(m => m.hp > 0 && cheb(m, q) <= 2)) { m.slow = Math.max(m.slow, 1); this.evoHit(m, .45, 'energi'); } } if ((q.t -= dt) <= 0) this.rifts.splice(i, 1); }
  },
});
const evoOf = s => { const st = [5, 4, 3, 2, 1].find(n => s['evo' + n]), e = EVO[s.cls][s['evo' + st]]; return e && e[st - 1] ? e[st - 1][0] : CLASSES[s.cls].n; }; // namnet i listan över hjältar
