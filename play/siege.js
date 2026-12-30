// Emberhold anfalls: vissa nätter lägger sig en här utanför muren. Den väntar tills hjälten blåser i hornet hos kapten Solvei, och går sedan mot portarna i vågor.
// p.sg = {n:segrar, l:förluster, at:speltid då nästa här får komma, on:1 när en här väntar, k:vilken här, g:[vakter, torn, portar], th:sekunder kvar av byns tacksamhet, w:otur med vapnet, best:bästa kistan, s:sett förklaringen}
// this.sgR är striden just nu och sparas aldrig: den som stänger spelet mitt i har hären kvar utanför. Inget i byn går sönder för gott.
'use strict';
const SG = {lvl:10, first:0, gap:[1800, 2700], waves:5, bonus:3, rest:10, hp:.92, dmg:.85, upHp:.05, maxHp:2, upDmg:.02, maxDmg:1.4, upWall:.015, maxWall:1.45, n:[6, 8, 10, 12, 8, 11, 12, 13], gates:[1, 2, 2, 3, 3, 3, 4, 4],
  hit:{m:.15, r:.11, ram:.72, boss:.65, sap:2.5}, fall:10, thank:{t:900, price:.15, xp:10}, main:5, every:5, cap:8, wave:.018, win:.07, xp:270};
const SG_G = {n:{n:'North', c:[55, 45], d:[0, -1], a:[[52, 46], [58, 46], [51, 46]], t:[53, 46]}, s:{n:'South', c:[55, 75], d:[0, 1], a:[[52, 74], [58, 74], [59, 74]], t:[57, 74]}, w:{n:'West', c:[35, 60], d:[-1, 0], a:[[36, 57], [36, 63], [36, 56]], t:[36, 58]}, e:{n:'East', c:[75, 60], d:[1, 0], a:[[74, 57], [74, 63], [74, 56]], t:[74, 58]}}, SG_K = Object.keys(SG_G);
// Det man köper av Solvei. v = värdet på varje nivå, 0 är det byn klarar själv
const SG_UP = [
  {k:'guards', n:'Guards on the wall', icon:'item/weapon/ranged/longbow2', gold:[1500, 6000, 25000, 100000, 300000], v:[.02, .045, .07, .095, .12, .15], t:l => l ? `${Math.min(3, 1 + (l >> 1))} ${l > 1 ? 'archers' : 'archer'} at every gate, ${Math.round(SG_UP[0].v[l] / SG_UP[0].v[1] * 100)}% strength` : 'A farmer with a sling at every gate'},
  {k:'towers', n:'Bolt towers', icon:'item/weapon/ranged/arbalest2', gold:[3000, 10000, 40000, 140000, 400000], v:[0, .16, .24, .32, .4, .5], t:l => l ? `A bolt every five seconds that takes ${Math.round(SG_UP[1].v[l] * 100)}% of a soldier's health, and hits everyone next to it` : 'No towers yet'},
  {k:'gates', n:'Stronger gates', icon:'item/armour/shields/large_shield1', gold:[2000, 8000, 30000, 110000, 350000], v:[0, 12, 22, 31, 39, 46], t:l => l ? `The wall takes ${SG_UP[2].v[l]}% less damage` : 'Planks and good intentions'},
];
const SG_T = [{n:'Bronze Chest', c:'#d08a4a', gold:60, em:3, gem:0, it:1, set:.25, w:.05}, {n:'Silver Chest', c:'#cfd8e4', gold:100, em:5, gem:1, it:2, set:.45, w:.1}, {n:'Golden Chest', c:'#ffd35a', gold:160, em:8, gem:2, it:2, set:.75, w:.2}, {n:'Masterwork Chest', c:'#ff9a4a', gold:240, em:12, gem:3, it:3, set:1, w:.35}];
Object.assign(MONSTERS, { // andelar av NREF, som mästarna i The Trials
  sgram: {n:'Gatecrusher', lvl:10, trial:1, ram:1, s:'mon/animals/elephant_dire', hp:1.9, dmg:[1, 1.4], int:2.2, spd:1.7, xp:50, gold:[5, 12], sight:9, res:{fysisk:.85, is:1.25}, loot:[]},
  sgsap: {n:'Fuse Kobold', lvl:10, trial:1, sap:1, s:'mon/big_kobold', hp:.45, dmg:[.5, .8], int:1.4, spd:3.5, xp:50, gold:[5, 12], sight:9, res:{eld:1.5}, say:['It is supposed to smoke.', 'Do not touch the barrel.', 'Short fuse! Short fuse!'], loot:[]},
  skarde:{n:'Skarde Wallbreaker', lvl:10, boss:1, trial:1, big:1.9, s:'mon/unique/saint_roka', hp:7, dmg:[.9, 1.3], int:1.6, spd:2.9, xp:800, gold:[0, 0], sight:14, res:{eld:.85}, slam:{r:2, cd:6.5, wind:1.2, dmg:2}, phases:[{at:.6, do:'quake', n:'Battering ram', t:'The ground splits in rings. Step through them between the waves!', say:'WALLS ARE ONLY SLOW DOORS!'}, {at:.25, do:'rage', n:'No terms', t:'Skarde swings faster now. Back away from the red!', say:'BURN THEIR BREAD!', set:{int:.75}}], say:['I have broken better villages than this.', 'Bring me the one with the horn.'], loot:[]},
  osric: {n:'Marshal Osric, the Hollow', lvl:10, boss:1, trial:1, big:1.9, s:'mon/unique/boris', hp:6, dmg:[.85, 1.2], int:1.6, spd:2.6, xp:800, gold:[0, 0], sight:14, rng:5, keep:3, proj:'effect/magic_dart#', elem:'mork', res:{gift:0, eld:1.25}, slam:{r:1, cd:6, wind:1, dmg:1.9, at:'player', fx:'effect/cloud_neg#'}, phases:[{at:.65, do:'grid', n:'Ranks and files', t:'Graves open in rows, then in columns. Find the safe line!', say:'Form ranks. All of you. Even you.'}, {at:.3, do:'mist', n:'Last inspection', t:'Osric steps behind you. Leave the red before he strikes!', say:'Your posture is terrible.'}], say:['I commanded this wall once.', 'Stand down. It is much quieter.'], loot:[]},
  boulder:{n:'Grandfather Boulder', lvl:10, boss:1, trial:1, big:2.3, s:'mon/hill_giant', hp:8, dmg:[1, 1.45], int:2, spd:2.4, xp:800, gold:[0, 0], sight:14, res:{fysisk:.9, energi:1.25}, slam:{r:2, cd:7, wind:1.3, dmg:2.2}, phases:[{at:.65, do:'rain', n:'Throwing season', t:'Rocks fall where you stand. Never stop moving!', say:'GRANDFATHER HAS ROCKS.'}, {at:.3, do:'quake', n:'Old bones, heavy feet', t:'Every step sends out a ring. Step through between them!', say:'GET OFF MY MOUNTAIN!'}], say:['Small houses. Small people. Big noise.', 'My knees hurt. You will pay for it.'], loot:[]},
});
const SG_A = { // de tre härarna, i tur och ordning
  horde:{n:'The Broken Horde', m:['goblin', 'slinger', 'orc', 'orcwar', 'shaman'], c:'skarde', d:'Goblins and orcs who have heard that Emberhold has bread', x:'#ff9a4a'},
  dead: {n:'The Hollow Host', m:['skel', 'ghoul', 'ghost', 'skel', 'vampire'], c:'osric', d:'Soldiers who were never told that the war is over', x:'#b9b4ff'},
  hills:{n:'The Hill Folk', m:['wolf', 'troll', 'cyclops', 'wolf', 'shaman'], c:'boulder', d:'Trolls and giants who say the noise from Emberhold keeps them awake', x:'#9be04a'},
}, SG_AK = Object.keys(SG_A);
Object.assign(MAT_OF, {sgram:'hide', sgsap:'iron', skarde:'iron', osric:'bone', boulder:'iron'});
COLLECT.siege = {n:'Banners of the Besiegers', w:'The attacks on Emberhold', night:1, m:['skarde', 'osric', 'boulder'], b:{def:5}, t:'+#% armor'};
// Eget set för alla klasser. Bonusen följer hjältens level, så att det aldrig blir för gammalt eller för bra
const sgLvl = () => typeof G !== 'undefined' && G.p ? G.p.lvl : 10, sgSet = () => ({hp:Math.round(8 + Math.min(100, sgLvl()) * .11), dmg:Math.round(9 + Math.min(100, sgLvl()) * .78)});
SETS.wall = {any:1, n:'Wallwarden', get b() { const s = sgSet(); return {2:{hp:s.hp, def:s.hp}, 4:{dmg:s.dmg, spell:s.dmg, flank:1}}; }, get t() { const s = sgSet(); return {2:`+${s.hp}% maximum health and armor`, 4:`+${s.dmg}% weapon and spell damage, and being surrounded no longer weakens your armor. The bonus grows with your level`}; }};
setItem('wall', 'boots', 'Wallwarden Greaves', 10, 'item/armour/boots2_jackboots', 'player/boots/middle_gold', {def:4, mag:3, move:.13});
setItem('wall', 'helmet', 'Wallwarden Helm', 10, 'item/armour/headgear/helmet3', 'player/head/viking_gold', {def:7, mag:6});
setItem('wall', 'amulet', 'Wallwarden Medal', 10, 'item/amulet/face1_gold', '', {def:3, mag:5, crit:4});
setItem('wall', 'armor', 'Wallwarden Coat', 10, 'item/armour/scale_mail3', 'player/body/plate_and_cloth2', {def:20, mag:10});
const SG_P = {perk:{dmg:12, spell:12, flank:1}, perkT:'+12% weapon and spell damage, and being surrounded no longer weakens your armor'};
Object.assign(ITEMS, {
  sgaxe:  {n:'Gatebreaker\'s Regret', slot:'weapon', type:'melee', atk:45, spd:1.6, rng:1, two:1, crit:5, price:12000, lvl:14, uniq:1, icon:'item/weapon/artefact/urand_axe_of_woe', doll:'player/hand1/artefact/axe_of_woe', ...SG_P},
  sgbow:  {n:'The Long Watch', slot:'weapon', type:'bow', atk:36, spd:1.55, rng:7, two:1, crit:5, price:12000, lvl:14, uniq:1, icon:'item/weapon/ranged/arbalest2', doll:'player/hand1/arbalest_three', ...SG_P},
  sgstaff:{n:'Lamp of the Last Wall', slot:'weapon', type:'staff', atk:27, spd:1.4, rng:6, two:1, mag:11, crit:5, elem:'eld', price:12000, lvl:14, uniq:1, icon:'item/staff/staff07', doll:'player/hand1/staff_ruby', ...SG_P},
  sgbone: {n:'Marshal\'s Baton', slot:'weapon', type:'staff', atk:27, spd:1.4, rng:6, two:1, mag:11, crit:5, elem:'mork', price:12000, lvl:14, uniq:1, icon:'item/staff/staff04', doll:'player/hand1/staff_mummy', ...SG_P},
});
const sgWeapon = cls => cls === 'necro' ? 'sgbone' : {melee:'sgaxe', bow:'sgbow', staff:'sgstaff'}[WTYPE[cls]];
NPCS.capt = {n:'Captain Solvei', s:'mon/deep_elf_knight', win:'siege', hi:'This wall has held against wolves, weather and one very determined goat. Something bigger is on its way.'};
FOLK.push({id:'capt', tot:0, x:59, y:66});
TITLES.push({id:'sg1', n:'Defender of Emberhold', d:'Win a battle at the gates of Emberhold', ok:p => !!p.sg && p.sg.n >= 1, at:{main:3, vit:3}}, {id:'sg4', n:'Not a Scratch', d:'Win a Masterwork Chest at the gates of Emberhold', ok:p => !!p.sg && p.sg.best >= 4, at:{main:6, vit:4}}, {id:'sg25', n:'The Wall Itself', d:'Win 25 battles at the gates of Emberhold', ok:p => !!p.sg && p.sg.n >= 25, at:{main:12, vit:10}});
if (typeof TROPHIES !== 'undefined') for (const [n, name, icon, b] of [[5, 'The Horn of Emberhold', 'item/misc/misc_horn', {def:4}], [15, 'A Broken Battering Ram', 'item/weapon/giant_spiked_club3', {hp:3}], [30, 'The Three Banners', 'dngn/statues/statue_sigmund', {dmg:3, spell:3}]]) { const k = 'g_' + n; TROPHIES[k] = {g:'The gates of Emberhold', n:name, icon, b, has:p => !!p.sg && p.sg.n >= n, how:`Win ${n} battles at the gates`}; TRO_K.push(k); }
{
  const o = {}; for (const k of ['start', 'snap', 'townLook', 'safe', 'nightTick', 'nightOut', 'nemFlee', 'nemPlace', 'nemTick', 'enter', 'arrive', 'openPortal', 'travelNo', 'drink', 'die', 'ai', 'hurt', 'kill', 'rbPerks', 'wbTick', 'today', 'rest', 'canRest', 'dmyPut']) o[k] = G[k];
  const inTown = (x, y) => x >= TOWN.x && y >= TOWN.y && x < TOWN.x + TOWN.w && y < TOWN.y + TOWN.h, num = (v, lo, hi) => Number.isFinite(+v) ? Math.max(lo, Math.min(hi, +v)) : lo;
  Object.assign(G, {
    // ---------- När hären kommer ----------
    sgOpen() { return !!this.p && this.p.lvl >= SG.lvl; },
    sgWaits() { return this.sgOpen() && !!this.p.sg && !!this.p.sg.on; },
    sgIn() { return Math.max(0, this.p.sg.at - this.p.played); }, // sekunder kvar innan nästa här får komma. Den kommer sedan i skymningen
    sgArrive() { const s = this.p.sg; if (s.on) return; s.on = 1; snd('horn'); this.sys('An army outside Emberhold', [`${SG_A[s.k].n} has made camp in the hills.`, 'It will wait for you. Speak with Captain Solvei when you are ready to fight.']); this.dirty = true; this.save(); },
    sgSoon() { const s = this.p.sg; s.k = SG_AK[(SG_AK.indexOf(s.k) + 1) % SG_AK.length]; s.at = this.p.played + rint(...SG.gap); s.on = 0; },
    sgNo() { const p = this.p; return !this.sgWaits() ? 'Nobody is attacking right now.' : this.map.id !== 'surface' || !this.home() ? 'Return to Emberhold first.' : this.redMoon() ? 'Not under a Blood Moon. Wait until it has set.' : null; },
    // ---------- Köpen ----------
    sgL(i) { return this.p.sg ? this.p.sg.g[i] : 0; },
    sgCost(i) { return SG_UP[i].gold[this.sgL(i)] || null; },
    sgBuy(i) { const p = this.p, c = SG_UP[i] && this.sgCost(i); if (!c || !this.home() || p.gold < c) return false; p.gold -= c; p.sg.g[i]++; snd('forge'); this.say(`${SG_UP[i].n}, level ${p.sg.g[i]}. ${SG_UP[i].t(p.sg.g[i])}.`, '#ffe08a'); this.dirty = true; this.save(); return true; },
    // ---------- Belöningar som stannar ----------
    sgSteps(n = this.p.sg ? this.p.sg.n : 0) { return Math.min(SG.cap, Math.floor(n / SG.every)); },
    sgHp() { return Math.min(SG.maxHp, 1 + SG.upHp * this.p.sg.n) * this.sgHigh(); }, sgHigh() { return Math.pow(.987, Math.max(0, this.p.lvl - 60)); }, sgDmg() { return Math.min(SG.maxDmg, 1 + SG.upDmg * this.p.sg.n); }, sgBite() { return Math.min(SG.maxWall, 1 + SG.upWall * this.p.sg.n) * (1 - SG_UP[2].v[this.sgL(2)] / 100); },
    thanks() { return !!this.p && !!this.p.sg && this.p.sg.th > 0; },
    price(id) { return this.thanks() ? Math.max(1, Math.round(ITEMS[id].price * (1 - SG.thank.price))) : ITEMS[id].price; },
    rbPerks(K) { o.rbPerks.call(this, K); const s = this.p.sg || this.sgNew; if (!s) return; K.main += SG.main * this.sgSteps(s.n); if (s.th > 0) K.xp += SG.thank.xp; },
    // ---------- Striden ----------
    sgFlow() { // hur långt det är till varje port utanför muren, så att hären hittar fram utan att leta väg var för sig
      const M = this.maps.surface, v = this.sgF; if (v && v.ver === M.ver && v.M === M) return v; const F = {ver:M.ver, M}; for (const g of SG_K) { const f = F[g] = new Int16Array(M.w * M.h).fill(-1), [cx, cy] = SG_G[g].c, h = SG_G[g].d[0] ? [0, 1] : [1, 0], Q = []; for (const i of [0, -1, 1]) { const x = cx + h[0] * i, y = cy + h[1] * i; if (!M.solid(x, y)) { f[M.i(x, y)] = 0; Q.push([x, y]); } } for (let n = 0; n < Q.length; n++) { const [x, y] = Q[n], d = f[M.i(x, y)]; if (d > 24) break; for (const [a, b] of DIR8) { const X = x + a, Y = y + b, i = M.i(X, Y); if (!M.in(X, Y) || f[i] >= 0 || M.solid(X, Y) || inTown(X, Y) || inCourt(X, Y) || M.npcs.some(q => q.x === X && q.y === Y) || a && b && M.solid(X, y) && M.solid(x, Y)) continue; f[i] = d + 1; Q.push([X, Y]); } } }
      for (const g of SG_K) { const f = F[g], [cx, cy] = SG_G[g].c, [dx, dy] = SG_G[g].d, l = []; for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) { const d = f[M.i(x, y)]; if (d >= 11 && d <= 16 && (dx ? (x - cx) * dx > Math.abs(y - cy) : (y - cy) * dy > Math.abs(x - cx))) l.push([x, y, d]); } F['s' + g] = l; } return this.sgF = F;
    },
    sgTune(k, el, w) {
      const L = this.p.lvl, d = this.trTune(k, 1, el, L), b = MONSTERS[k], up = w > SG.waves ? 1 + .12 * (w - SG.waves) : 1, H = SG.hp * this.sgHp() * up, D = SG.dmg * this.sgDmg() * up; d.hp = Math.round(d.hp * H); d.dmg = d.dmg.map(v => v * D); for (const q of ['slam', 'breath', 'call']) if (d[q]) d[q] = {...d[q], dmg:d[q].dmg * D}; if (d.healer) d.healer = Math.round(d.healer * H * .6);
      d.xp = Math.round(xpNeed(L) / SG.xp * (b.boss ? 8 : el ? 2.5 : 1)); d.gold = b.boss ? [L * 12, L * 20] : [Math.ceil(L * .5), Math.ceil(L * 1.2)].map(v => v * (el ? 3 : 1)); return d;
    },
    sgStart() {
      const p = this.p, no = this.sgNo(); if (no) { this.say(no, '#ff9a8a'); return false; } const M = this.map, F = this.sgFlow(), s = p.sg; p.cast = null; p.talk = null; for (const m of [...this.mons]) if (m.dum || cheb(m, {x:55, y:60}) < 38 && !m.world) { this.occ.delete(M.i(m.x, m.y)); this.mons.splice(this.mons.indexOf(m), 1); }
      for (const q of M.spawns) if (!q.once && cheb(q, {x:55, y:60}) < 40 && !(q.a && this.mons.includes(q.a))) { q.a = null; q.sg = Math.max(q.at === Infinity ? 0 : q.at || 0, this.time + 1); q.at = this.time + 1800; } // traktens egna djur håller sig undan så länge
      if (p.clk < NIGHT.day + NIGHT.dusk || p.clk > NIGHT.len - NIGHT.dawn) p.clk = NIGHT.day + NIGHT.dusk + 1; if (p.nt) Object.assign(p.nt, {k:0, b:1, hint:0}); this.nbM = null; this.nemM = null; p.tgt = null; p.hp = p.mhp; p.mp = p.mmp; p.poison = 0;
      this.sgR = {w:0, st:'wait', t:6, wall:100, k:s.k, q:[], gt:{}, hit:{}, fell:0, kills:0, xp:0, gold:0, l0:p.lvl, saved:0, end:0}; this.sgPlan(); snd('horn'); snd('howl'); this.shake = .4; this.sys(SG_A[s.k].n + ' attacks', ['Fight at the gates. Monsters that reach them break the wall.', `Hold ${SG.waves} waves with your villagers.`]); this.dirty = true; return true;
    },
    sgPlan() { // vilka portar nästa våg kommer mot, känt i förväg
      const r = this.sgR, w = r.w + 1, n = SG.gates[w - 1], l = SG_K.filter(k => !(r.next || []).includes(k) || n > 2).sort(() => Math.random() - .5), rest = SG_K.filter(k => !l.includes(k)); r.next = [...l, ...rest].slice(0, n);
    },
    sgNames(l) { const a = l.map(k => SG_G[k].n.toLowerCase()); return l.length > 3 ? 'all four gates' : `the ${a.join(', ').replace(/, (\w+)$/, ' and $1')} gate${l.length > 1 ? 's' : ''}`; },
    sgWave() {
      const r = this.sgR, w = ++r.w, A = SG_A[r.k], G4 = r.gates = r.next, q = r.q = [], n = SG.n[w - 1], es = Object.keys(ELITES), nel = w < 2 ? 0 : w > SG.waves ? 2 : 1, ram = w >= 2 ? 1 + (w > 5 ? 1 : 0) : 0, sap = w >= 3 ? 1 + (w > 4 ? 1 : 0) : 0; r.st = 'fight'; r.t = 0; r.hold = 0;
      const ks = []; for (let i = 0; i < n; i++) ks.push(i < ram ? ['sgram'] : i < ram + sap ? ['sgsap'] : [A.m[rint(0, A.m.length - 1)], i < ram + sap + nel ? es[rint(0, es.length - 1)] : null]); ks.sort(() => Math.random() - .5); if (w === SG.waves || w === SG.waves + SG.bonus) ks.unshift([A.c]);
      ks.forEach(([k, el], i) => { const half = i < ks.length / 2; q.push({t:(half ? .4 : 9) + (i % Math.ceil(ks.length / 2)) * .7, k, el, g:G4[MONSTERS[k].boss ? 0 : i % G4.length]}); }); q.sort((a, b) => a.t - b.t);
      const last = w === SG.waves; this.say(`Wave ${w}: they are coming at ${this.sgNames(G4)}!`, '#ffb26b'); this.text('WAVE ' + w, this.p.x, this.p.y - 1, last ? '#ff9a4a' : '#ffe14d', true); snd(last ? 'boss' : 'horn'); if (w < SG.waves + SG.bonus) this.sgPlan(); this.dirty = true;
    },
    sgLeft() { const r = this.sgR; return r.q.length + this.mons.filter(m => m.sg && m.hp > 0).length; },
    sgAt(g) { const n = {}; for (const m of this.mons) if (m.sg && m.hp > 0) n[m.sg] = (n[m.sg] || 0) + 1; for (const q of this.sgR.q) n[q.g] = (n[q.g] || 0) + 1; return g ? n[g] || 0 : n; },
    sgTick(dt) {
      const r = this.sgR, p = this.p; if (!r || r.end) return; r.t += r.st === 'wait' ? -dt : dt; if (r.down > 0) r.down -= dt; if (this.map.id !== 'surface') return this.sgEnd(false, 'left');
      if (r.st === 'wait') { if (r.t <= 0) this.sgWave(); return; } if (r.st === 'pick') { if ((r.ask = (r.ask ?? 1.2) - dt) < 0) { r.ask = 1; this.event && this.event('siegepick'); } return; } if (r.st !== 'fight') return;
      while (r.q.length && r.q[0].t <= r.t) { const s = r.q.shift(), l = this.sgFlow()['s' + s.g].filter(([x, y]) => this.free(x, y) && cheb({x, y}, p) > 2), at = l.length && l[rint(0, l.length - 1)]; if (!at) continue; const m = this.spawnAt({m:s.k, x:at[0], y:at[1], d:this.sgTune(s.k, s.el, r.w)}, true); if (!m) continue; m.sg = s.g; m.aggro = true; m.seen = 9; this.addFx('effect/cloud_black_smoke', at[0], at[1], .5); if (m.d.boss) { this.yell(m); snd('boss'); this.sys(m.d.n, [`The commander is at ${this.sgNames([s.g])}.`]); } this.dirty = true; }
      this.sgGuard(dt); if (!this.sgR || r.end) return; if (!r.q.length && !this.mons.some(m => m.sg && m.hp > 0)) { if ((r.hold += dt) > 1) this.sgClear(); } else r.hold = 0;
    },
    sgN() { const ref = {}; this.nightTune({hp:1, dmg:[1, 1]}, ref, this.p.lvl); return ref.hp * TR.hp * SG.hp * this.sgHigh() * (1 + RB.hp * this.laps()); }, // en vanlig soldats hälsa utan det som segrarna lägger till: vakterna måste byggas ut för att hänga med
    sgHurt(m, a, from) { const p = this.p, c = p.combat; this.sgBy = 1; try { this.hurt(m, a, 'fysisk', {dot:1, boom:1, pet:1, from}); } finally { this.sgBy = 0; p.combat = c; } },
    sgGuard(dt) { // vakterna och tornen skjuter själva
      const r = this.sgR, l = this.sgL(0), tw = this.sgL(1), base = this.sgN(), men = l ? Math.min(3, 1 + (l >> 1)) : 1;
      for (const g of SG_K) {
        const T = r.gt[g] || (r.gt[g] = {a:rnd(0, 1.5), b:rnd(1, 4)}), c = {x:SG_G[g].c[0], y:SG_G[g].c[1]}, foe = this.mons.filter(m => m.sg && m.hp > 0 && !this.untouchable(m) && cheb(m, c) <= 7); T.a -= dt; T.b -= dt; if (!foe.length) continue; foe.sort((a, b) => cheb(a, c) - cheb(b, c));
        if (T.a <= 0) { T.a = 1.5; for (let i = 0; i < men; i++) { const [x, y] = SG_G[g].a[i], m = foe[Math.min(foe.length - 1, i)], from = {x, y, px:x, py:y - .6}; this.shoot(l ? 'arrow' : 'effect/sling_bullet0', from, m, () => m.hp > 0 && this.sgHurt(m, base * SG_UP[0].v[l] * 1.5 / men * rnd(.8, 1.2), from)); } }
        if (tw && T.b <= 0) { T.b = 5; const m = foe.map(m => [m, foe.filter(o => cheb(o, m) <= 1).length]).sort((a, b) => b[1] - a[1])[0][0], [x, y] = SG_G[g].t, from = {x, y, px:x, py:y - 1.2}; snd('swing'); this.shoot('effect/iron_shot0', from, m, () => { const {x, y} = m; for (const [a, b] of this.around(x, y, 1, true)) if (!this.map.opaque(a, b)) this.addFx('effect/cloud_calc_dust#', a, b, .4); for (const q of this.mons.filter(q => q.sg && q.hp > 0 && cheb(q, {x, y}) <= 1)) this.sgHurt(q, base * SG_UP[1].v[tw] * rnd(.9, 1.1), from); }); }
      }
    },
    sgWall(g, v) { const r = this.sgR; if (!r || r.end) return; r.wall = Math.max(0, r.wall - v * this.sgBite()); r.hit[g] = this.time; if (!(r.warn > this.time)) { r.warn = this.time + 12; this.say(`The ${SG_G[g].n.toLowerCase()} gate is under attack!`, '#ff9a8a'); snd('warn'); } this.dirty = true; if (r.wall <= 0) this.sgEnd(r.saved > 0, 'wall'); },
    sgClear() {
      const r = this.sgR, p = this.p, x = Math.round(xpNeed(p.lvl) * SG.wave * (r.w > SG.waves ? 1.6 : 1)); this.gainXp(x); r.xp += x; r.hold = 0; p.hp = Math.min(p.mhp, p.hp + p.mhp * .35); p.mp = Math.min(p.mmp, p.mp + p.mmp * .5); this.hazards = []; this.ground.clear(); snd('quest');
      if (r.w >= SG.waves) r.saved = 1; if (r.w >= SG.waves + SG.bonus) return this.sgEnd(true); if (r.saved) { r.st = 'pick'; r.ask = 1.2; this.say('They are falling back. Emberhold is saved!', '#ffe08a'); } else { r.st = 'wait'; r.t = SG.rest; this.say(`Wave ${r.w} is beaten. The next one is heading for ${this.sgNames(r.next)}.`, '#ffe08a'); } this.dirty = true;
    },
    sgMore() { const r = this.sgR; if (!r || r.st !== 'pick') return false; r.st = 'wait'; r.t = 5; snd('horn'); this.say(`One more. They are heading for ${this.sgNames(r.next)}.`, '#ffb26b'); this.dirty = true; return true; },
    sgTake() { const r = this.sgR; if (!r || r.st !== 'pick') return false; this.sgEnd(true); return true; },
    sgScore(r = this.sgR, more = 0) { const q = r.wall > 75 ? 4 : r.wall > 50 ? 3 : r.wall > 25 ? 2 : r.wall > 0 ? 1 : 0; return r.wall <= 0 ? 0 : q + Math.max(0, r.w - SG.waves) + more; },
    sgTier(s) { return s >= 6 ? 3 : s >= 4 ? 2 : s >= 2 ? 1 : 0; },
    sgDown(m) { // hjälten faller: byborna drar undan den till elden och muren får betala
      const r = this.sgR, p = this.p, s = this.map.start, f = this.freeNear(s.x, s.y) || [s.x, s.y]; r.fell++; p.hp = Math.round(p.mhp * .6); p.mp = Math.max(p.mp, Math.round(p.mmp * .4)); p.poison = 0; p.slow = 0; p.tgt = null; p.chase = false; p.path = null; this.hazards = []; this.jump(...f); this.addFx('misc/halo', p.x, p.y, 1); snd('dead'); this.shake = .5; r.down = 2;
      this.say(`${m && m.d ? m.d.n + ' knocked you down' : 'You went down'}. The villagers pulled you to the fire, but the wall took a beating.`, '#ff9a8a'); r.wall = Math.max(0, r.wall - SG.fall); if (r.wall <= 0) this.sgEnd(r.saved > 0, 'wall'); this.dirty = true;
    },
    sgEnd(win, why) {
      const r = this.sgR, p = this.p, s = p.sg; if (!r || r.end) return; r.end = 1; this.sgR = null; for (const m of [...this.mons]) if (m.sg) this.nightGone(m); for (const q of this.maps.surface.spawns) if (q.sg) { q.at = q.sg; delete q.sg; } this.hazards = []; this.proj = []; this.ground.clear(); const L = p.lvl, name = SG_A[r.k].n, step = this.sgSteps(); p.clk = NIGHT.len - NIGHT.dawn + 1; snd('dawn'); this.sgSoon();
      const R = this.sgRes = {win:win ? 1 : 0, why, name, w:r.w, wall:Math.ceil(r.wall), fell:r.fell, kills:r.kills, gold:r.gold, l:[], it:[]};
      if (win) {
        s.n++; const t = this.sgTier(this.sgScore(r)), T = SG_T[t]; R.t = t; s.best = Math.max(s.best, t + 1); s.th = SG.thank.t; const x = Math.round(xpNeed(L) * SG.win); this.gainXp(x); r.xp += x; this.sgChest(T, L, R); if (this.sgSteps() > step) R.step = this.sgSteps() * SG.main; snd('boss'); snd('level');
        for (let i = 0; i < 14; i++) this.addFx(['effect/cloud_magic_trail#', 'effect/cloud_fire#'][i % 2], p.x + rint(-4, 4), p.y + rint(-3, 3), .8, i * .15);
      } else { s.l++; snd('dead'); } R.xp = r.xp; R.l0 = r.l0; R.l1 = p.lvl; R.n = s.n; p.trip = null; const h = p.mhp; this.recalc(); p.hp = p.mhp; p.mp = p.mmp; p.combat = 0; p.poison = 0; this.titles(null); this.dirty = true; this.save(); if (why !== 'left') this.event && this.event('siegeend'); else this.say('You left the battle. The army moved on.', '#ff9a8a');
    },
    sgChest(T, L, R) { // kistan. Allt går till väskan, eller till kistan när väskan är full
      const p = this.p, s = p.sg, more = 1 + .03 * Math.min(20, s.n), gold = Math.round(L * T.gold * more * (1 + p.k.gold / 100)), em = Math.round((T.em + L / 12) * more), its = [], put = it => { if (this.give(it)) return; (p.vault = p.vault || []).push(it); R.full = 1; };
      put({id:'gold', n:gold}); this.addMat('ember', em); R.l.push(gold.toLocaleString('en-US') + ' gold', em + ' Ember Shards'); if (T.gem && L >= GEM_LVL) { for (let i = 0; i < T.gem; i++) this.addGem(...this.gemRoll(L)); R.l.push(T.gem > 1 ? T.gem + ' gems' : 'a gem'); }
      for (let i = 0; i < T.it; i++) { const g = this.randomGear({lvl:L}); if (g) its.push(this.forgeLoot(g, 'boss', L)); }
      const main = (it, a, b) => { const m = MAIN[p.cls]; it.af = [[m, Math.max(1, Math.round(AFFIX[m].v(it.il || 12) * rnd(a, b)))], ...it.af.filter(q => q[0] !== m).slice(0, 2)]; return it; }, own = i => [...p.inv, ...(p.vault || []), ...Object.values(p.eq)].some(q => q && q.id === i);
      if (Math.random() < T.set || s.n === 1) { const all = SET_SLOTS.map(q => 'wall_' + q), miss = all.filter(i => !this.sbHas(i)), none = all.filter(i => !own(i)), l = miss.length ? miss : none.length ? none : all; its.push(main(this.forgeLoot(l[rint(0, l.length - 1)], 'set', L), .95, 1.25)); }
      const id = sgWeapon(p.cls); if (L >= ITEMS[id].lvl) { if (Math.random() < T.w * (own(id) ? .5 : 1) + (own(id) ? 0 : s.w * .04)) { its.push(main(this.forgeLoot(id, 'set', L), 1, 1.3)); s.w = 0; } else s.w++; }
      for (const it of its) put(it); R.it = its.map(it => ({n:this.itemName(it), i:ITEMS[it.id].icon, r:ITEMS[it.id].set ? 'set' : it.r || 0, u:ITEMS[it.id].uniq}));
    },
    // ---------- Härens sätt att tänka ----------
    ai(m, dt) {
      const r = this.sgR; if (!m.sg || !r) return o.ai.call(this, m, dt); const p = this.p, d = m.d, b = MONSTERS[m.k], dist = cheb(m, p); m.seen = 9; m.aggro = true; m.sp.x = m.x; m.sp.y = m.y; if (m.mad > 0) m.mad -= dt;
      const out = !inTown(p.x, p.y), rng = d.rng || 1, near = !b.ram && !b.sap && !(r.down > 0) && (dist <= 1 || dist <= (m.mad > 0 ? 8 : d.boss ? 6 : 4) && (out || rng > 1 && dist <= rng && this.map.los(m.x, m.y, p.x, p.y)));
      if (near) { m.stk = 0; return o.ai.call(this, m, dt); }
      m.atkCd -= dt; m.frozen -= dt; m.slow -= dt; for (const k in m.ab) m.ab[k] -= dt; if (d.regen && m.hp < m.mhp) m.hp = Math.min(m.mhp, m.hp + d.regen * dt); if (!this.glide(m, dt) || m.frozen > 0) return; if (m.wind > 0) { m.wind -= dt; return; }
      const g = m.sg, f = this.sgFlow()[g], M = this.map, c = SG_G[g].c, at = f[M.i(m.x, m.y)], reach = b.ram || b.sap ? 1 : rng > 1 ? 4 : m.stk > 2 ? 4 : 2; m.stk = (m.stk || 0) + dt;
      if (at >= 0 && at <= reach) { if (m.stk < 2 || rng > 1) m.stk = Math.min(m.stk, 2); if (b.sap) { m.stk = 0; if (!m.fuse) { m.fuse = 1; m.wind = 1.3; this.yell(m); snd('warn'); this.hazard(this.around(m.x, m.y, 1, true), 1.25, d.dmg[1] * 2.2, 'eld', m, 'effect/cloud_fire#'); } else { this.sgWall(g, SG.hit.sap); if (this.sgR && m.hp > 0) this.nightGone(m); this.shake = .4; } return; }
        if (m.atkCd <= 0) { m.atkCd = d.int * rnd(.9, 1.1) * (m.slow > 0 ? 1.4 : 1); const to = {x:c[0] - SG_G[g].d[0], y:c[1] - SG_G[g].d[1]}, v = (b.ram ? SG.hit.ram : d.boss ? SG.hit.boss : rng > 1 ? SG.hit.r : SG.hit.m) * d.int * (d.el ? 1.5 : 1); this.lungeTo(m, to); this.addFx('effect/cloud_calc_dust#', to.x + rnd(-1, 1) * Math.abs(SG_G[g].d[1]), to.y + rnd(-1, 1) * Math.abs(SG_G[g].d[0]), .4); if (rng > 1) this.shoot(d.proj || 'effect/stone_arrow0', m, {...to, px:to.x, py:to.y}, () => {}); if (b.ram) this.shake = Math.max(this.shake, .15); this.sgWall(g, v); } return; }
      const spd = d.spd * (m.slow > 0 ? .5 : 1), l = DIR8.map(([x, y]) => [x, y, M.in(m.x + x, m.y + y) ? f[M.i(m.x + x, m.y + y)] : -1, Math.random()]).filter(q => q[2] >= 0 && (at < 0 || q[2] < at || q[2] === at && m.stk > .6)).sort((a, b) => a[2] - b[2] || a[3] - b[3]); for (const [x, y, v] of l) if (this.step(m, x, y, spd)) { if (v < at) m.stk = 0; return; }
      if (at < 0 || m.stk > 9) { const s = this.sgFlow()['s' + g].filter(([x, y]) => this.free(x, y)), q = s.length && s[rint(0, s.length - 1)]; if (q && at !== 1) { this.occ.delete(M.i(m.x, m.y)); Object.assign(m, {x:q[0], y:q[1], px:q[0], py:q[1], mv:null}); this.occ.set(M.i(m.x, m.y), m); } m.stk = 0; }
    },
    hurt(m, amt, el, opt) { if (m && m.sg && !this.sgBy) m.mad = 4; return o.hurt.call(this, m, amt, el, opt); },
    kill(m) {
      const r = this.sgR, p = this.p; if (!m.sg || !r) return o.kill.call(this, m); r.kills++; const g = p.gold, x = p.xp, l = p.lvl; o.kill.call(this, m); r.gold += Math.max(0, p.gold - g); if (p.lvl === l) r.xp += p.xp - x; else { r.xp += xpNeed(l) - x + p.xp; }
      if (m.k === 'sgsap' && !m.fuse) { const {x, y} = m; for (const [a, b] of this.around(x, y, 1, true)) if (!this.map.opaque(a, b)) this.addFx('effect/cloud_fire#', a, b, .4); snd('boom'); this.later.push({t:.1, f:() => { for (const q of this.mons.filter(q => q.sg && q.hp > 0 && cheb(q, {x, y}) <= 1)) this.sgHurt(q, this.sgN() * .5, {x, y, px:x, py:y}); }}); } this.dirty = true;
    },
    // ---------- Inkoppling i resten av spelet ----------
    safe(x, y) { const p = this.p; return this.sgR && p && x === p.x && y === p.y ? false : o.safe.call(this, x, y); }, // hären kan nå hjälten i porten, och butikerna är stängda
    nightTick(dt) {
      if (this.sgR) return this.sgTick(dt); const p = this.p, s = p.sg, t = p.clk; if (s && s.th > 0 && (s.th -= dt) <= 0) { s.th = 0; this.recalc(); this.say('Prices in Emberhold are back to normal.', '#ffe08a'); } o.nightTick.call(this, dt);
      if (s && this.sgOpen() && !s.on && t != null && t < NIGHT.day && p.clk >= NIGHT.day && p.played >= s.at && !this.redMoon()) this.sgArrive();
    },
    nightOut() { return this.sgR ? false : o.nightOut.call(this); },
    nemFlee(m) { return m.sg || this.sgR ? false : o.nemFlee.call(this, m); }, nemPlace() { if (!this.sgR) o.nemPlace.call(this); }, nemTick() { if (!this.sgR) o.nemTick.call(this); },
    enter(id, ...a) { if (this.sgR && this.on) this.sgEnd(this.sgR.saved > 0, 'left'); else this.sgR = null; return o.enter.call(this, id, ...a); },
    openPortal(t) { return this.sgShut ? false : o.openPortal.call(this, t); },
    arrive() { if (!this.sgR) return o.arrive.call(this); const p = this.p, r = p.ret; this.sgShut = 1; p.ret = null; try { return o.arrive.call(this); } finally { this.sgShut = 0; p.ret = r; } }, // ingen kliver in i en portal av misstag mitt i striden
    travelNo(k) { return this.sgR ? 'Not while Emberhold is under attack.' : o.travelNo.call(this, k); },
    drink(it) { if (this.sgR && it && ITEMS[it.id] && ITEMS[it.id].home) { this.say('Not while Emberhold is under attack.', '#ff9a8a'); return false; } return o.drink.call(this, it); },
    dmyPut() { if (!this.sgR) o.dmyPut.call(this); }, // dockorna ställs undan så att ingen siktar på dem
    die(m) { return this.sgR ? this.sgDown(m) : o.die.call(this, m); },
    canRest() { return !this.sgR && o.canRest.call(this); },
    townLook() { o.townLook.call(this); if (!this.sgOpen()) { const m = this.maps.surface; m.npcs = m.npcs.filter(n => n.id !== 'capt'); } },
    wbTick() {
      o.wbTick.call(this); const p = this.p, s = p.sg; if (!this.sgOpen() || this.sgR || p.hp <= 0) return; if (!this.maps.surface.npcs.some(n => n.id === 'capt')) this.townLook();
      if (!s.s && !this.mons.some(m => m.aggro)) { s.s = 1; s.at = p.played; this.sys('Captain Solvei is in Emberhold', ['She is putting the wall in order. Something is on its way.', 'The first army arrives at nightfall.']); this.save(); }
    },
    start(d) {
      this.sgR = null; const s = d.sg && typeof d.sg === 'object' ? d.sg : {}, g = Array.isArray(s.g) ? s.g : []; d.sg = this.sgNew = {n:num(s.n, 0, 1e6) | 0, l:num(s.l, 0, 1e6) | 0, at:num(s.at, 0, 1e9), on:s.on ? 1 : 0, k:Object.hasOwn(SG_A, s.k) ? s.k : 'horde', g:[0, 1, 2].map(i => num(g[i], 0, 5) | 0), th:num(s.th, 0, SG.thank.t), w:num(s.w, 0, 99) | 0, best:num(s.best, 0, 4) | 0, s:s.s ? 1 : 0};
      o.start.call(this, d); const p = this.p; p.sg = this.sgNew; p.sg.at = Math.min(p.sg.at, p.played + SG.gap[1]); this.townLook(); const f = p.hp >= p.mhp - 1; this.recalc(); if (f) p.hp = p.mhp;
    },
    snap() { const s = o.snap.call(this); s.sg = JSON.parse(JSON.stringify(this.p.sg)); return s; },
    today() {
      const l = o.today.call(this), s = this.p.sg; if (!this.sgOpen() || !s) return l; const home = this.home(), x = home ? {a:['win:siege', 'Open']} : {f:['npc', 'capt']}; if (s.on) l.unshift({g:'now', i:NPCS.capt.s, t:'An army waits outside Emberhold', s:`${SG_A[s.k].n}. ${home ? 'Sound the horn when you are ready' : 'Speak with Captain Solvei'}`, ...x}); else l.push({g:'next', i:NPCS.capt.s, t:'The next attack on Emberhold', s:this.sgIn() > 0 ? `At nightfall, in ${mins(this.sgIn())} or later` : 'The next nightfall'});
      const i = [0, 1, 2].filter(i => this.sgCost(i) && this.p.gold >= this.sgCost(i)).sort((a, b) => this.sgCost(a) - this.sgCost(b))[0]; if (i !== undefined) l.push({g:'do', i:SG_UP[i].icon, t:SG_UP[i].n, s:`Defenses of Emberhold, ${this.sgCost(i).toLocaleString('en-US')} gold`, ...x}); return l;
    },
  });
}
