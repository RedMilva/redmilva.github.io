// The Trials: en arena med vågor. Mellan vågorna väljs en tillfällig kraft. Allt man hittar är ens eget även om man faller, bara krafterna försvinner.
'use strict';
const TR = {lvl:10, hp:.5, hpUp:1.15, dmg:.55, dmgUp:1.1, boss:.62, bossDmg:.7, n:w => 3 + Math.min(6, w * .6 | 0), heal:.4, xp:.45, gear:.03, gearEl:.3, again:.25, gates:[[13, 2], [24, 11], [13, 20], [2, 11]]};
Object.assign(MONSTERS, { // mästarna, en var femte våg. hp och dmg är andelar av NREF, som för nattens monster
  toll:   {n:'Big Toll, the Gatebreaker', lvl:10, boss:1, trial:1, big:1.8, s:'mon/unique/chuck', hp:8, dmg:[.95,1.4], int:1.9, spd:2.6, xp:800, gold:[0,0], sight:14, res:{}, slam:{r:2,cd:6.5,wind:1.2,dmg:2.1}, phases:[{at:.6, do:'quake', n:'Ground and pound', t:'The sand splits in rings. Step through them between the waves!', say:'TOLL PAYS WITH FISTS!'}, {at:.25, do:'rage', n:'No more toll', t:'Toll swings faster now. Back away from the red!', say:'NOBODY PASSES!', set:{int:.75}}], say:['You pay toll?','Gate is closed.'], loot:[]},
  kentar: {n:'Kentar, Who Never Missed', lvl:10, boss:1, trial:1, big:1.8, s:'mon/unique/nessos', hp:6.5, dmg:[.85,1.25], int:1.5, spd:3.4, xp:800, gold:[0,0], sight:14, rng:6, keep:4, proj:'arrow', res:{}, slam:{r:1,cd:6,wind:1,dmg:1.9,at:'player',fx:'effect/cloud_calc_dust#'}, phases:[{at:.65, do:'grid', n:'Hail of arrows', t:'Arrows fall in rows, then in columns. Find the safe line!', say:'Dance for them.'}, {at:.3, do:'rain', n:'The last quiver', t:'Burning arrows land where you stand. Never stop moving!', say:'I have more arrows than you have breath.'}], say:['They paid to see you fall.','Hold still.'], loot:[]},
  maw:    {n:'Embermaw, the Caged', lvl:10, boss:1, trial:1, big:1.9, s:'mon/unique/tiamat_red', hp:8, dmg:[.9,1.35], int:1.5, spd:3, xp:800, gold:[0,0], sight:14, res:{eld:0,is:1.35}, breath:{len:5,cd:6,wind:1.1,dmg:2.1}, phases:[{at:.65, do:'fly', n:'Off the chain', t:'Embermaw takes to the air. Keep moving and stay off the burning sand!', say:'NO MORE CAGE!', sec:8}, {at:.3, do:'quake', n:'Chains crack', t:'Rings of force roll across the arena. Step through them!', say:'BURN WITH ME!'}], say:['They feed me the losers.'], loot:[]},
  oldiron:{n:'Old Iron, the Undefeated', lvl:10, boss:1, trial:1, big:2, s:'mon/juggernaut', hp:9.5, dmg:[1,1.5], int:1.7, spd:2.8, xp:800, gold:[0,0], sight:14, res:{fysisk:.85,gift:0,energi:1.3}, slam:{r:2,cd:7,wind:1.2,dmg:2.2}, phases:[{at:.7, do:'mist', n:'A thousand victories', t:'Old Iron steps behind you. Leave the red before the blade lands!', say:'I have seen that move before.'}, {at:.4, do:'grid', n:'The final lesson', t:'Blades rise in rows, then in columns. Find the safe line!', say:'Now I am awake.'}, {at:.15, do:'rage', n:'Finally', t:'Every blow could end it. Finish the fight!', say:'YES. FINALLY.', set:{int:.7, spd:1.15}}], say:['Make it interesting.','I have not lost since the fire.'], loot:[]},
});
Object.assign(ITEMS, {
  trboots: {n:'Sandrunner Boots', slot:'boots', def:5, move:.12, price:2800, lvl:10, uniq:1, icon:'item/armour/boots2_jackboots', doll:'player/boots/spider', perk:{dodge:7}, perkT:'You dodge 7% more attacks'},
  trvoice: {n:'Voice of the Crowd', slot:'amulet', crit:5, leech:.04, price:3400, lvl:12, uniq:1, icon:'item/amulet/celtic_yellow', perk:{xp:10}, perkT:'You gain 10% more XP'},
  trmantle:{n:'Mantle of the Undefeated', slot:'armor', def:23, price:5200, lvl:14, uniq:1, icon:'item/armour/ring_mail3', doll:'player/body/half_plate3', perk:{low:15}, perkT:'Take 15% less damage below 35% health'},
  trblade: {n:'Crowd\'s Favorite', slot:'weapon', type:'melee', atk:46, spd:1.6, rng:1, two:1, crit:5, price:12000, lvl:18, uniq:1, icon:'item/weapon/triple_sword3', doll:'player/hand1/triple_sword', perk:{eb:20}, perkT:'Deal 20% more damage to elites and bosses'},
  trbow:   {n:'Kentar\'s One Miss', slot:'weapon', type:'bow', atk:37, spd:1.55, rng:7, two:1, crit:5, price:12000, lvl:18, uniq:1, icon:'item/weapon/ranged/arbalest3', doll:'player/hand1/arbalest_four', perk:{eb:20}, perkT:'Deal 20% more damage to elites and bosses'},
  trscythe:{n:'The Crowd Below', slot:'weapon', type:'staff', atk:28, spd:1.4, rng:6, two:1, mag:11, crit:5, elem:'mork', price:12000, lvl:18, uniq:1, icon:'item/weapon/scythe1', doll:'player/hand1/scythe', perk:{eb:20}, perkT:'Deal 20% more damage to elites and bosses'},
  trstaff: {n:'Conductor of the Storm', slot:'weapon', type:'staff', atk:28, spd:1.4, rng:6, two:1, mag:11, crit:5, price:12000, lvl:18, uniq:1, icon:'item/staff/staff06', doll:'player/hand1/staff_skull', perk:{eb:20}, perkT:'Deal 20% more damage to elites and bosses'},
});
const TR_BOSS = ['toll', 'kentar', 'maw', 'oldiron'], TR_IT = {10:() => 'trboots', 15:() => 'trvoice', 20:() => 'trmantle', 25:c => ({warrior:'trblade', hunter:'trbow', mage:'trstaff', necro:'trscythe', paladin:'trhammer'})[c]};
const TR_POOL = [['wolf', 'spider', 'adder', 'bear'], ['goblin', 'slinger', 'orc', 'orcwar', 'shaman'], ['skel', 'ghoul', 'ghost'], ['troll', 'cyclops', 'orcwar', 'shaman'], ['husk', 'sentry', 'arc'], ['irontroll', 'firegiant', 'hellknight', 'gravemage'], ['frostgiant', 'icebeast', 'silent', 'knight']];
// Tillfälliga krafter. k = egenskaper som i PERKS, per steg. rare kommer alltid efter en mästare, annars sällan
const POWERS = {
  might: {n:'Might', d:'+18% damage with weapons and spells', icon:'gui/spells/enchantment/berserker_rage', max:9, k:{dmg:18, spell:18}},
  vigor: {n:'Vigor', d:'+20% maximum health', icon:'gui/spells/necromancy/regeneration', max:9, k:{hp:20}},
  hide:  {n:'Iron Hide', d:'+35% armor', icon:'gui/spells/earth/stoneskin', max:9, k:{def:35}},
  frenzy:{n:'Quick Hands', d:'Attack 18% faster', icon:'gui/spells/enchantment/haste', max:5, k:{haste:18}},
  keen:  {n:'Keen Eye', d:'+10% critical chance', icon:'gui/spells/enchantment/sure_blade', max:4, k:{crit:10}},
  cruel: {n:'Cruelty', d:'Critical hits deal 40% more damage', icon:'gui/spells/necromancy/excruciating_wounds', max:5, k:{critd:40}},
  feast: {n:'Feast', d:'Each kill restores 5% of your health', icon:'gui/spells/necromancy/vampiric_draining', max:4, k:{khp:5}},
  mind:  {n:'Clear Mind', d:'Skills are ready 12% sooner, and each kill restores 4% mana', icon:'gui/spells/enchantment/slow', max:4, k:{cdr:12, kmp:4}},
  wind:  {n:'Tailwind', d:'Move 12% faster and dodge 8% more attacks', icon:'gui/spells/air/swiftness', max:3, k:{move:12, dodge:8}},
  reaper:{n:'Finisher', d:'+35% damage to enemies below 35% health', icon:'gui/spells/necromancy/symbol_of_torment', max:3, k:{exec:35}},
  giant: {n:'Giant Slayer', d:'+30% damage to elites and champions', icon:'gui/spells/enchantment/spectral_weapon', max:4, k:{eb:30}},
  thorns:{n:'Thorns', d:'Enemies next to you take 40% of the damage they deal', icon:'gui/spells/earth/petrify', max:3, k:{refl:40}},
  storm: {n:'Storm Caller', d:'Lightning strikes the nearest enemy every 2 seconds', up:'Lightning strikes one more enemy', icon:'gui/spells/air/conjure_ball_lightning', max:4, rare:1},
  flame: {n:'Cloak of Flames', d:'Everything next to you burns', up:'The flames burn hotter', icon:'gui/spells/fire/ring_of_flames', max:4, rare:1},
  frost: {n:'Frost Heart', d:'Every 7 seconds, a burst of cold freezes everything within 2 tiles', up:'The cold bursts more often', icon:'gui/spells/ice/ozocubus_refrigeration', max:3, rare:1},
  bomb:  {n:'Volatile', d:'Enemies explode when they die', up:'The explosions are stronger', icon:'gui/spells/fire/conjure_flame', max:4, rare:1},
  second:{n:'Second Wind', d:'The next time you would fall, you rise again with half your health', icon:'gui/spells/necromancy/borgnjors_revivification', max:9, rare:1},
  pact:  {n:'Blood Pact', d:'+45% damage, but 15% less maximum health', icon:'gui/spells/necromancy/sublimation_of_blood', max:3, rare:1, k:{dmg:45, spell:45, hp:-15}},
};
ZONES.trial = ['The Trials', 'monsters match your level'];
Object.assign(MAT_OF, {toll:'iron', kentar:'hide', maw:'hide', oldiron:'iron'});
COLLECT.trials = {n:'Champions of the Trials', w:'The Trials in Emberhold', m:TR_BOSS, b:{eb:4}, t:'Deal #% more damage to elites and bosses'};
TITLES.push({id:'tr10', n:'Crowd Pleaser', d:'Clear 10 waves in The Trials', ok:p => p.tr && p.tr.best >= 10, at:{main:4, vit:2}}, {id:'tr20', n:'Undefeated', d:'Clear 20 waves in The Trials', ok:p => p.tr && p.tr.best >= 20, at:{main:7, vit:4}}, {id:'tr30', n:'Legend of the Sand', d:'Clear 30 waves in The Trials', ok:p => p.tr && p.tr.best >= 30, at:{main:12, vit:8}});
function buildTrial() {
  const m = new GMap('trial', 'The Trials', 27, 23, 's', false), fans = ['mon/human', 'mon/elf', 'mon/dwarf', 'mon/halfling', 'mon/goblin', 'mon/kobold', 'mon/unique/erica', 'mon/unique/terence', 'mon/unique/donald', 'mon/unique/norris', 'mon/unique/edmund', 'mon/unique/frederick'];
  const r = (x, y) => Math.hypot((x - 13) / 11.6, (y - 11) / 9.6);
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const q = r(x, y); if (q <= 1) continue; const rim = DIR8.some(([a, b]) => r(x + a, y + b) <= 1); m.put(x, y, rim ? 'dngn/wall/brick_brown#' : fans[hv(x, y) % fans.length], 2); if (!rim) m.set(x, y, 'f'), m.b[m.i(x, y)] = 2, m.o[m.i(x, y)] = hv(x + 5, y) % 5 ? fans[hv(x, y) % fans.length] : ''; }
  for (const [x, y] of [[8, 7], [18, 7], [8, 15], [18, 15]]) m.put(x, y, 'dngn/statues/crumbled_column_1', 1);
  for (const [x, y] of TR.gates) { m.set(x, y, 'm'); }
  m.start = {x:13, y:11}; return m;
}
Object.assign(G, {
  // ---------- Öppning och läge ----------
  trOpen() { return this.p.lvl >= TR.lvl || !!this.p.tr; },
  trRun() { const t = this.p.tr; return t && t.run && this.map && this.map.id === 'trial' ? t.run : null; },
  trSlow() { const p = this.p; if (p.tr || p.lvl < TR.lvl || this.mons.some(m => m.aggro)) return; p.tr = {best:0, n:0, got:[]}; snd('quest'); this.sys('The Trials are open', ['A gate has opened in the Gate Court, outside the south gate of Emberhold.', 'Fight wave after wave, and keep everything you find.']); this.save(); },
  trStart() { const p = this.p; if (!this.trOpen() || !this.home()) return false; const t = p.tr || (p.tr = {best:0, n:0, got:[]}); t.n++; t.run = {w:1, lvl:p.lvl, pw:{}, st:'fight', xp:0, gold:0, it:[], l0:p.lvl, was:t.best}; this.trEnter(); return true; },
  trEnter() { const M = this.maps.trial, p = this.p; for (const k of [...this.loot.keys()]) if (k.startsWith('trial:')) this.loot.delete(k); this.enter('trial', M.start.x, M.start.y); this.recalc(); p.hp = p.mhp; p.mp = p.mmp; snd('door'); if (p.tr.run.st === 'fight') this.trWave(); else this.trAsk = .4; },
  // ---------- Vågor ----------
  trTune(k, w, el, L = this.p.tr.run.lvl) { // vanliga monster räknas om så att de passar nivån, men behåller sitt sätt att slåss
    const b = MONSTERS[k], ref = {}, up = w - 1, H = TR.hp * Math.pow(TR.hpUp, up), D = TR.dmg * Math.pow(TR.dmgUp, up); let d; this.nightTune({hp:1, dmg:[1, 1]}, ref, L);
    if (b.trial) { d = {...b, lvl:L}; this.nightTune(b, d, L); const h = H / TR.hp * TR.boss, a = D / TR.dmg * TR.bossDmg; d.hp *= h; d.dmg = d.dmg.map(v => v * a); for (const q of ['slam', 'breath']) if (d[q]) d[q] = {...d[q], dmg:d[q].dmg * a}; }
    else { const o = this.tune(k), l = Math.max(5, b.lvl), lh = 1 + RB.hp * this.laps(), ld = 1 + RB.dmg * this.laps(), av = (o.dmg[0] + o.dmg[1]) / 2, mid = (a, lo, hi) => Math.min(hi, Math.max(lo, a)), s = ref.dmg[0] * mid(av / ld / NREF.dmg(l), .65, 1.4) / av * D; d = {...o, lvl:L, hp:ref.hp * mid(o.hp / lh / NREF.hp(l), .5, 1.5) * H, dmg:o.dmg.map(v => v * s)}; for (const q of ['slam', 'breath', 'call']) if (o[q]) d[q] = {...o[q], dmg:o[q].dmg * s}; if (o.healer) d.healer = Math.round(d.hp * .2); if (o.regen) d.regen = d.hp * .01; delete d.summon; }
    this.rbTune(d); d.sight = 30; d.gold = b.trial ? [0, 0] : [Math.ceil(L * .4), L]; d.xp = Math.round(xpNeed(L) / (b.trial ? 6 : 30 / TR.xp)); d.loot = [];
    if (el) { d.el = el; d.n = ELITES[el].n + ' ' + b.n; d.hp *= 1.8; d.dmg = d.dmg.map(v => v * 1.15); d.xp = Math.round(d.xp * 2.5); d.gold = d.gold.map(v => v * 3); ELITES[el].f(d); } d.hp = Math.round(d.hp); return d;
  },
  trWave() {
    const r = this.p.tr.run, w = r.w, champ = w % 5 === 0, q = this.trQ = [], pool = TR_POOL[((w - 1) / 5 | 0) % TR_POOL.length], es = Object.keys(ELITES); r.st = 'fight'; this.trT = 0; this.trEnd = null; this.trC = {};
    if (champ) q.push({t:1.6, k:TR_BOSS[(w / 5 - 1) % TR_BOSS.length], c:1}); const n = champ ? Math.min(5, 1 + w / 10 | 0) : TR.n(w), el = champ || w < 4 ? 0 : 1 + (w / 9 | 0);
    for (let i = 0; i < n; i++) q.push({t:champ ? 14 + i * 5 : i < Math.ceil(n * .6) ? 1.6 + i * .35 : 10 + i * .5, k:pool[rint(0, pool.length - 1)], el:i < el ? es[rint(0, es.length - 1)] : null}); q.sort((a, b) => a.t - b.t);
    this.text('WAVE ' + w, this.p.x, this.p.y - 1, champ ? '#ff9a4a' : '#ffe14d', true); snd(champ ? 'boss' : 'warn'); this.say(champ ? 'Wave ' + w + '. A champion enters the arena!' : 'Wave ' + w + '.', '#ffe08a'); this.dirty = true; this.save();
  },
  trLeft() { return (this.trQ || []).length + this.mons.filter(m => m.hp > 0 && !m.minion).length; },
  trTick(dt) {
    const r = this.trRun(), p = this.p; if (!r) return;
    if (r.st === 'pick') { if ((this.trAsk = (this.trAsk ?? .8) - dt) < 0) { this.trAsk = .8; this.event && this.event('power'); } return; }
    this.trT += dt; const q = this.trQ; if (q.length && q[0].t > this.trT && !this.mons.length && this.trT > 1.6) this.trT = q[0].t;
    while (q.length && q[0].t <= this.trT) { const s = q.shift(), d = this.trTune(s.k, r.w, s.el), g = TR.gates.map(g => [g, cheb({x:g[0], y:g[1]}, p)]).filter(g => g[1] > 3), [x, y] = s.c ? TR.gates[0] : g[rint(0, g.length - 1)][0], m = this.spawnAt({m:s.k, x, y, d}); if (m) { m.aggro = true; if (s.c) { this.yell(m); snd('boss'); } this.addFx('effect/cloud_calc_dust#', x, y, .6); this.dirty = true; } }
    for (const m of this.mons) { m.aggro = true; m.seen = 9; } this.trPower(dt);
    if (!q.length && !this.mons.length && p.hp > 0) { if ((this.trEnd = (this.trEnd ?? 1.1) - dt) < 0) this.trClear(); }
  },
  trClear() {
    const p = this.p, t = p.tr, r = t.run, w = r.w, rec = w > t.best; this.trGrab(); r.chest = null; if (rec) t.best = w; if (w % 5 === 0) this.trChest(w, rec); p.hp = Math.min(p.mhp, p.hp + p.mhp * TR.heal); p.mp = Math.min(p.mmp, p.mp + p.mmp * TR.heal); p.poison = 0; for (const k in p.cds) p.cds[k] = 0; this.hazards = []; this.ground.clear();
    this.legCount(q => q.k === 'trial' ? w : 0); r.opts = this.trOpts(w % 5 === 0); r.w++; r.st = 'pick'; this.trAsk = .7; snd('quest'); this.titles(null); this.save();
  },
  trGrab() { for (const l of [...this.loot.values()]) if (l.map === 'trial') { this.pickup(l, true); for (const it of l.items) this.trStore(it); this.loot.delete('trial:' + this.maps.trial.i(l.x, l.y)); } }, // inget lämnas kvar på sanden
  trStore(it) { const p = this.p; if (this.give(it)) return; (p.vault = p.vault || []).push(it); if (p.tr.run) this.trNote(it); this.say('Your bag is full. ' + this.itemName(it) + ' was sent to your chest in Emberhold.', '#ffe08a'); },
  trNote(it) { const r = this.trRun(); if (!r) return; if (it.id === 'gold') r.gold += it.n; else if (this.bulky(it)) r.it.push({n:this.itemName(it), i:ITEMS[it.id].icon, r:ITEMS[it.id].set ? 'set' : it.r || 0}); },
  // Kistan efter en mästare. Större för varje mästare, och större igen vid ett nytt rekord
  trChest(w, rec) {
    const p = this.p, t = p.tr, r = t.run, k = w / 5, L = r.lvl, own = i => p.inv.some(o => o.id === i) || Object.values(p.eq).some(o => o && o.id === i) || (p.vault || []).some(o => o.id === i), out = [];
    const gold = Math.round(L * 28 * k * (rec ? 1.5 : 1) * (1 + p.k.gold / 100)), em = k * 2 + (rec ? k : 0), its = []; this.trStore({id:'gold', n:gold}); this.addMat('ember', em); for (const m of ['hide', 'bone', 'iron']) this.addMat(m, 2 + k * 2); out.push(gold + ' gold', em + ' Ember Shards');
    for (let i = 0; i < Math.min(4, (k + 1 >> 1) + (rec ? 1 : 0)); i++) { const g = this.randomGear({lvl:L}); if (g) its.push(this.forgeLoot(g, 'boss', L)); }
    if (k >= 3 && L >= 16) { const s = this.setPiece(SET_SLOTS, this.p.killed.dragon ? 1 : 0, L, .4); if (s && Math.random() < .25 * (k - 1)) its.push(s); }
    for (const [at, f] of Object.entries(TR_IT)) { const id = f(p.cls); if (w < +at || w % 5) continue; const first = !t.got.includes(id); if (first ? w >= +at : +at === Math.min(25, w) && Math.random() < TR.again || w >= +at && !own(id) && Math.random() < .5) { const it = this.forgeLoot(id, 'set', L), m = MAIN[p.cls]; it.af = [[m, Math.max(1, Math.round(AFFIX[m].v(it.il || 12) * rnd(1, 1.3)))], ...it.af.filter(a => a[0] !== m).slice(0, 2)]; its.push(it); if (first) t.got.push(id); } }
    for (const it of its) this.trStore(it); r.chest = {rec:rec ? 1 : 0, l:out, it:its.map(it => ({n:this.itemName(it), i:ITEMS[it.id].icon, r:ITEMS[it.id].set ? 'set' : it.r || 0, u:ITEMS[it.id].uniq}))}; for (let i = 0; i < 6; i++) this.addFx('effect/cloud_magic_trail#', p.x, p.y, .7, i * .12); this.recalc();
  },
  // ---------- Tillfälliga krafter ----------
  trOpts(rare) { const pw = this.p.tr.run.pw, l = Object.keys(POWERS).filter(k => (pw[k] || 0) < POWERS[k].max), o = []; while (o.length < 3 && l.length) { const c = l.filter(k => !o.includes(k)); if (!c.length) break; const W = c.map(k => POWERS[k].rare ? rare ? 9 : .45 : rare ? .15 : 1); let x = Math.random() * W.reduce((a, b) => a + b); let i = 0; while (i < c.length - 1 && (x -= W[i]) >= 0) i++; o.push(c[i]); } return o; },
  trPick(id) { const r = this.trRun(), p = this.p; if (!r || r.st !== 'pick' || !r.opts.includes(id)) return false; const h = p.mhp; r.pw[id] = (r.pw[id] || 0) + 1; r.opts = []; r.chest = null; this.recalc(); p.hp = Math.min(p.mhp, p.hp + Math.max(0, p.mhp - h)); snd('level'); this.trWave(); return true; },
  trPerks(K) { const r = this.trRun(); if (r) for (const [k, n] of Object.entries(r.pw)) for (const [a, v] of Object.entries(POWERS[k].k || {})) K[a] += v * n; K.cdr = Math.min(80, K.cdr); },
  trB() { return Math.max(this.p.atk, this.spellPow(12)); }, // grunden för krafternas skada
  trPower(dt) {
    const p = this.p, pw = this.trRun().pw, c = this.trC, due = (k, s) => pw[k] && (c[k] = (c[k] ?? s) - dt) < 0 && (c[k] = s), near = r => this.mons.filter(m => m.hp > 0 && !this.untouchable(m) && cheb(m, p) <= r);
    if (due('storm', 2)) { const l = near(8).sort((a, b) => cheb(a, p) - cheb(b, p)).slice(0, pw.storm); if (l.length) snd('zap'); for (const m of l) { this.fx.push({line:1, x:m.px, y:m.py - 5, x2:m.px, y2:m.py, dur:.3, t:0}); this.hurt(m, this.trB() * 1.1, 'energi', {boom:1}); } }
    if (due('flame', 1)) for (const [x, y] of DIR8) if (!this.map.opaque(p.x + x, p.y + y)) this.addFx('effect/cloud_fire#', p.x + x, p.y + y, .35, Math.random() * .2); if (c.flame === 1) for (const m of near(1)) this.hurt(m, this.trB() * (.2 + .2 * pw.flame), 'eld', {dot:1});
    if (due('frost', 8 - (pw.frost || 1))) { const l = near(2); if (!l.length) c.frost = .5; else { snd('ice'); for (const [a, b] of this.around(p.x, p.y, 2)) if (!this.map.opaque(a, b)) this.addFx('effect/cloud_cold#', a, b, .4); for (const m of l) { m.frozen = Math.max(m.frozen, m.d.boss ? .5 : 1.6); m.slow = 3; this.hurt(m, this.trB() * .4, 'is', {boom:1}); } } }
  },
  trKill(m) { const r = this.trRun(); if (!r) return; this.dirty = true; if (r.pw.bomb) { const {x, y} = m; for (const [a, b] of this.around(x, y, 1, true)) if (!this.map.opaque(a, b)) this.addFx('effect/cloud_fire#', a, b, .4); this.later.push({t:.12, f:() => { snd('boom'); for (const o of this.mons.filter(o => cheb(o, {x, y}) <= 1)) if (o.hp > 0) this.hurt(o, this.trB() * (.4 + .5 * r.pw.bomb), 'eld', {boom:1}); }}); } },
  trSave() { const r = this.trRun(), p = this.p; if (!r || !r.pw.second) return false; if (!--r.pw.second) delete r.pw.second; p.hp = Math.round(p.mhp * .5); p.poison = 0; for (const m of this.mons) if (cheb(m, p) <= 3) m.frozen = Math.max(m.frozen, 1.5); this.addFx('misc/halo', p.x, p.y, 1); snd('level'); this.text('Second Wind', p.x, p.y - .6, '#8fe88f', true); return true; },
  // ---------- Slutet ----------
  trStop(by) { // summerar rundan. Inget går förlorat
    const p = this.p, t = p.tr, r = t.run; if (!r) return; this.trGrab(); const w = r.w - 1; this.trRes = {w, best:t.best, was:r.was, rec:t.best > r.was, xp:r.xp, gold:r.gold, it:r.it, l0:r.l0, l1:p.lvl, by}; t.run = null; this.recalc();
  },
  trLeave() { if (!this.trRun()) return false; this.trStop(null); this.trHome(); this.event && this.event('tend'); return true; },
  trFall(m) { this.on = false; this.p.hp = 0; snd('dead'); this.trStop(m ? m.d.n : 'poison'); this.save(); this.event && this.event('tend'); },
  trHome() { if (this.map.id !== 'trial') return; const s = this.maps.surface.start, p = this.p; p.hp = p.mhp; p.mp = p.mmp; p.poison = 0; p.slow = 0; p.combat = 0; this.enter('surface', s.x, s.y); this.on = true; this.save(); },
});
