// Emberhold byggs upp: smedja, torn och värdshus växer med guld och material. Här bor också värdshusets uppdrag.
'use strict';
const MATS = {
  hide:  {n:'Hide', icon:'item/armour/animal_skin3', c:'#d9a066', from:'beasts and trolls'},
  bone:  {n:'Bone', icon:'mon/unique/murray', c:'#e6e0cf', from:'the undead'},
  iron:  {n:'Iron', icon:'item/misc/misc_stone', c:'#b4c0cc', from:'goblins, orcs and giants'},
  ember: {n:'Ember Shard', icon:'item/misc/misc_orb2', c:'#ff9a4a', from:'elites and bosses'},
};
const MAT_OF = {}; for (const [k, l] of Object.entries({
  hide:['rat','adder','wolf','spider','bear','drake','dragon','troll','irontroll','rootshaman','salamander','icebeast','icewyrm'],
  bone:['skel','ghoul','ghost','vampire','lich','bonelord','knight','gravemage','regent','silent'],
  iron:['goblin','slinger','orc','orcwar','shaman','chief','cyclops','ettin','firegiant','hellknight','frostgiant','titan','fiend'],
})) for (const m of l) MAT_OF[m] = k;
const MAT_DROP = {c:.35, elite:4, boss:12, eEmber:1, bEmber:4};

const TOWN_MAX = 5, TOWN_GOLD = [200, 800, 2500, 9000, 30000], TOWN_M1 = [12, 30, 60, 120, 240], TOWN_M2 = [0, 15, 35, 70, 140], TOWN_E = [0, 3, 8, 20, 45];
// l = vad varje nivå ger, i ordning
const BUILDINGS = {
  smith: {n:'Smithy', who:'Blacksmith Hjalma', icon:'item/weapon/mace1', m:['iron','bone'], d:'Reforges and improves what you wear.', l:[
    'Reforge gear one step further. Masterwork: raise worn gear to Uncommon', 'Reforge one step further. Masterwork up to Rare. Salvage simple gear for iron', 'Reforge one step further. Masterwork up to Epic', 'Reforge one step further. Reforging costs 25% less', 'Reforge one step further. Masterwork up to Legendary, even set pieces']},
  tower: {n:'Alchemist\'s Tower', who:'Herbalist Ragna', icon:'item/potion/bubbly', m:['bone','hide'], d:'Brews stronger potions, and elixirs.', l:[
    'Potions restore 10% more. Ragna sells the Elixir of Insight', 'Potions restore 20% more. Ragna sells the Elixir of Stone', 'Potions restore 30% more and are ready one second sooner', 'Potions restore 40% more. Ragna sells the Elixir of Might', 'Potions restore 50% more. Elixirs last twice as long']},
  inn:   {n:'The Last Hearth', who:'Innkeeper Signe', icon:'item/food/bread_ration', m:['hide','iron'], d:'An inn that draws new people to Emberhold.', l:[
    'Innkeeper Signe moves in and pays for bounties', 'Huntmaster Torvald moves in with elite bounties', 'Peddler Orm moves in with rare gear that changes often', 'Delver Rurik moves in with dangerous bounties and the finest rewards', 'Scholar Linnea moves in. Her teaching gives +10% XP from monsters']},
};
// Folk som flyttar in. need = värdshusets nivå, tot = byns samlade nivå
const FOLK = [
  {id:'signe', need:1, x:43, y:68}, {id:'torvald', need:2, x:46, y:68}, {id:'orm', need:3, x:41, y:56}, {id:'rurik', need:4, x:48, y:64}, {id:'linnea', need:5, x:60, y:52},
  {id:'v1', tot:3, x:50, y:55}, {id:'v2', tot:6, x:64, y:62}, {id:'v3', tot:9, x:60, y:55}, {id:'v4', tot:12, x:48, y:67},
];
Object.assign(NPCS, {
  signe:   {n:'Innkeeper Signe', s:'mon/unique/josephine', win:'bounty', hi:'Travelers leave notes on my wall. Some of them come with coin.'},
  torvald: {n:'Huntmaster Torvald', s:'mon/unique/maurice', win:'bounty', hi:'Anyone can kill a wolf. I pay for the ones with a name.'},
  rurik:   {n:'Delver Rurik', s:'mon/unique/joseph', win:'bounty', hi:'If your hands are not shaking, you are not deep enough.'},
  orm:     {n:'Peddler Orm', s:'mon/unique/wiglaf', win:'peddler', hi:'Everything here fell off a cart. Do not ask whose.'},
  linnea:  {n:'Scholar Linnea', s:'mon/unique/jessica', win:'chat', lines:['The fire did not begin with the dragon. She woke because something else did.','I have found the same symbol in the crypt, in the caves and on your System panels. Nobody carved it.','Old maps show a city in the far north. Then every map stops, in the same year.','You listen better than most. Kill thoughtfully, and you will learn from it.']},
  v1:      {n:'Farmer Ivar', s:'mon/human', win:'chat', lines:['They said there was a village here again. I did not believe it until I smelled bread.','My field was ash last spring. Look at it now. Still ash, but tidier.']},
  v2:      {n:'Weaver Nils', s:'mon/halfling', win:'chat', lines:['You smell of troll. That is not a complaint. It is just an observation.','I slept through the night. First time since the fire.']},
  v3:      {n:'Singer Alva', s:'mon/unique/psyche', win:'chat', lines:['I am writing a song about you. Nothing rhymes with your boots.','Sing quietly here. The mountain listens.']},
  v4:      {n:'Old Mitten', s:'mon/unique/natasha', win:'chat', lines:['The cat looks at you as if you owe it money.','The cat has decided that you may stay.']},
});
const ELX_T = 600;
const elixir = (id, n, tw, price, lvl, icon, el, d) => { ITEMS[id] = {n, slot:'use', elx:el, tw, price, lvl, stack:1, icon, d}; };
elixir('elxi', 'Elixir of Insight', 1, 180, 1, 'item/potion/magenta', {xp:15}, '+15% XP from monsters');
elixir('elxs', 'Elixir of Stone', 2, 320, 1, 'item/potion/brown', {def:15, hp:10}, '+15% armor and +10% maximum health');
elixir('elxm', 'Elixir of Might', 4, 650, 1, 'item/potion/orange', {dmg:12, spell:12}, '+12% weapon and spell damage');
const MASTER = {gold:[250, 900, 3500, 14000], iron:[10, 25, 60, 150], ember:[1, 4, 10, 30]}, MASTER_MAX = [0, 1, 2, 3, 3, 4];
// Uppdrag från värdshuset: vem som ger dem, vad som ska göras och hur bra lönen är
const BOUNTY = {signe:{pay:28, xp:.1}, torvald:{pay:24, xp:.12, gear:'elite'}, rurik:{pay:45, xp:.2, gear:'boss'}};
const PED_T = 600;

Object.assign(G, {
  // Material hamnar i ett eget förråd och tar ingen plats i väskan
  oldTown() { // sparningar från före byn: räkna fram material ur det som redan är dödat
    const p = this.p, o = {hide:0, bone:0, iron:0, ember:(p.elites || 0) * MAT_DROP.eEmber}; for (const [k, n] of Object.entries(p.kills)) if (MAT_OF[k]) { o[MAT_OF[k]] += Math.round(n * (MONSTERS[k].boss ? MAT_DROP.boss : MAT_DROP.c * 1.5)); if (MONSTERS[k].boss) o.ember += n * MAT_DROP.bEmber; } p.mat = o; p.town = {smith:0, tower:0, inn:0}; p.bty = {}; return o.hide + o.bone + o.iron + o.ember;
  },
  tl(k) { return this.p.town[k] || 0; },
  townTotal() { return Object.keys(BUILDINGS).reduce((n, k) => n + this.tl(k), 0); },
  addMat(k, n, m, dy = .35) { this.p.mat[k] = (this.p.mat[k] || 0) + n; if (m) this.text('+' + n + ' ' + MATS[k].n, m.x, m.y + dy, MATS[k].c); this.dirty = true; },
  spoils(m) {
    const d = m.d, k = MAT_OF[m.k]; if (m.minion || !k) return; const deep = 1 + Math.max(0, (this.map.lvl || 16) - 16) / 10, n = d.boss ? MAT_DROP.boss : d.el ? MAT_DROP.elite : Math.random() < MAT_DROP.c ? rint(1, 2) : 0;
    if (n) this.addMat(k, Math.round(n * deep), m); const e = d.boss ? MAT_DROP.bEmber : d.el ? MAT_DROP.eEmber : 0; if (e) this.addMat('ember', Math.round(e * deep), m, .65);
  },
  buildCost(k) { const l = this.tl(k), b = BUILDINGS[k]; if (l >= TOWN_MAX) return null; const c = {gold:TOWN_GOLD[l], [b.m[0]]:TOWN_M1[l]}; if (TOWN_M2[l]) c[b.m[1]] = TOWN_M2[l]; if (TOWN_E[l]) c.ember = TOWN_E[l]; return c; },
  owns(k) { return k === 'gold' ? this.p.gold : this.p.mat[k] || 0; },
  affords(c) { return !!c && Object.entries(c).every(([k, n]) => this.owns(k) >= n); },
  pay(c) { for (const [k, n] of Object.entries(c)) if (k === 'gold') this.p.gold -= n; else this.p.mat[k] -= n; },
  home() { return this.map.id === 'surface' && this.safe(this.p.x, this.p.y); },
  raise(k) {
    const c = this.buildCost(k); if (!this.home() || !this.affords(c)) return false; const p = this.p; this.pay(c); const before = new Set(this.map.npcs.map(n => n.id)); p.town[k] = this.tl(k) + 1; this.townLook(); this.recalc(); snd('forge'); snd('quest');
    this.sys(BUILDINGS[k].n + (p.town[k] > 1 ? ' improved' : ' rebuilt'), ['Level ' + p.town[k] + ' of ' + TOWN_MAX, BUILDINGS[k].l[p.town[k] - 1]]); for (const n of this.map.npcs) if (!before.has(n.id)) this.say((n.id === 'v4' ? 'A cat' : NPCS[n.id].n) + ' has moved to Emberhold.', '#ffe08a'); this.save(); return true;
  },
  // Husens utseende följer nivåerna. Körs vid start och varje gång något byggs
  townLook() {
    const m = this.maps.surface, W = {smith:[40, 48, 45, 53], tower:[62, 48, 64, 53], inn:[40, 65, 45, 65]}, S = {smith:['dngn/wall/brick_brown#', 'dngn/wall/stone2_gray#', 'dngn/wall/relief_brown#'], tower:['dngn/wall/brick_brown#', 'dngn/wall/stone_gray#', 'dngn/wall/church#'], inn:['dngn/wall/brick_brown#', 'dngn/wall/stone2_brown#', 'dngn/wall/sandstone_wall#']};
    for (const [k, [x, y, dx, dy]] of Object.entries(W)) { const l = this.tl(k), s = S[k][l > 3 ? 2 : l > 1 ? 1 : 0]; m.rect(x, y, 8, 6, (i, j, e) => { if (!e || i === dx && j === dy) return; const gap = k === 'inn' && !l && hv(i, j) % 3 === 0; m.set(i, j, 'f'); if (!gap) m.put(i, j, s, 2); }); }
    const D = [['smith',1,41,51,'x/fire#'],['smith',2,46,51,'item/armour/shields/large_shield1'],['smith',3,44,49,'item/weapon/greatsword3'],['smith',4,41,52,'dngn/statues/statue_dwarf'],['smith',5,43,55,'dngn/statues/statue_iron'],
      ['tower',1,63,51,'item/potion/golden'],['tower',2,68,51,'item/potion/cyan'],['tower',3,63,52,'dngn/altars/sif_muna'],['tower',4,68,52,'item/staff/staff01'],['tower',5,67,55,'dngn/statues/statue_orb'],
      ['inn',1,41,67,'x/table_bread'],['inn',2,42,66,'x/table_meat'],['inn',3,46,66,'x/fire#'],['inn',4,41,66,'x/table_pizza'],['inn',5,43,63,'dngn/statues/statue_princess'],
      ['camp',0,51,71,'x/fire#'],['camp',1,49,68,'item/armour/animal_skin3'],['camp',2,49,70,'item/misc/misc_box'],['camp',3,50,71,'item/gold/25'],['camp',4,49,71,'item/misc/misc_lamp'],['camp',5,52,68,'dngn/statues/statue_archer']];
    for (const [k, l, x, y, s] of D) { const on = this.tl(k) >= l; if (on) m.put(x, y, s, 1); else if (m.o[m.i(x, y)] === s) m.set(x, y, k === 'camp' || y > 53 && y < 65 ? 'c' : 'f'); }
    for (const [x, y] of [[43,67],[45,68]]) if (!this.tl('inn')) m.put(x, y, 'dngn/statues/crumbled_column_1', 1); else m.set(x, y, 'f');
    m.npcs = m.npcs.filter(n => !FOLK.some(f => f.id === n.id)); for (const f of FOLK) if (f.leg ? !!this.p.leg : f.need ? this.tl('inn') >= f.need : this.townTotal() >= f.tot) m.npcs.push({id:f.id, x:f.x, y:f.y});
    m.img = m.big = null;
    const p = this.p; if (this.map === m && m.npcs.some(n => n.x === p.x && n.y === p.y)) { const f = this.freeNear(p.x, p.y); if (f) this.jump(...f); }
  },
  // ---------- Smedjan ----------
  masterCost(it) { const r = it.r || 0; return {gold:Math.round(MASTER.gold[r] * this.ilm(it)), iron:MASTER.iron[r], ember:MASTER.ember[r]}; },
  canMaster(it) { return !!it && (it.r || 0) < MASTER_MAX[this.tl('smith')]; },
  master(slot) {
    const it = this.p.eq[slot]; if (!this.canMaster(it)) return false; const c = this.masterCost(it); if (!this.affords(c)) { this.say('You cannot afford that.', '#ff9a8a'); return false; }
    this.pay(c); it.r = (it.r || 0) + 1; it.af = it.af || []; const d = ITEMS[it.id], own = new Set(it.af.map(a => a[0])), ks = Object.keys(AFFIX).filter(k => !own.has(k) && (k !== 'haste' || d.slot === 'weapon' || d.slot === 'boots')); const m = MAIN[this.p.cls];
    while (it.af.length < RARITY[it.r].k && ks.length) { const k = ks.includes(m) ? m : ks[rint(0, ks.length - 1)]; ks.splice(ks.indexOf(k), 1); it.af.push([k, Math.max(1, Math.round(AFFIX[k].v(it.il || d.lvl) * rnd(.9, 1.25) * (1 + it.r * .08)))]); }
    snd('forge'); this.recalc(); this.say(this.itemName(it) + ' is now ' + RARITY[it.r].n + '.', RARITY[it.r].c); this.save(); return true;
  },
  simple(it) { const d = ITEMS[it.id]; return SLOTS_EQ.includes(d.slot) && !d.set && !it.up && (it.r || 0) < 2; },
  salvageValue() { return this.p.inv.reduce((n, it) => n + (this.simple(it) ? 2 + (it.r || 0) * 2 + Math.floor((it.il || ITEMS[it.id].lvl) / 6) : 0), 0); },
  salvage() { const n = this.salvageValue(); if (!n || this.tl('smith') < 2) return false; this.p.inv = this.p.inv.filter(it => !this.simple(it)); this.addMat('iron', n); snd('forge'); return true; },
  // ---------- Tornet ----------
  potMul() { return 1 + .1 * this.tl('tower'); },
  potCd() { return BAL.potion - (this.tl('tower') >= 3 ? 1 : 0); },
  sells(id) { return id === 'witch' ? [...NPCS.witch.sells.slice(0, 7), ...['elxi', 'elxs', 'elxm'].filter(k => ITEMS[k].tw <= this.tl('tower')), ...NPCS.witch.sells.slice(7)] : NPCS[id].sells; },
  sip(it) { const p = this.p; p.elx = {id:it.id, t:ELX_T * (this.tl('tower') >= 5 ? 2 : 1)}; const h = p.mhp; this.recalc(); p.hp += Math.max(0, p.mhp - h); snd('drink'); this.say(ITEMS[it.id].n + ': ' + ITEMS[it.id].d + '.', '#ffb26b'); this.take(it); return true; },
  // ---------- Värdshuset ----------
  bounty(who) { // det uppdrag som ligger framme hos någon, nytt om inget finns
    const p = this.p; if (p.bty[who]) return p.bty[who]; const L = p.lvl, b = {n:0, need:0, lvl:L}, r = Math.random;
    if (who === 'signe') { const l = Object.values(COLLECT).filter((c, i) => !c.el && !c.night && (c.wk ? false : c.ship ? p.ruins > 2 : c.coast ? p.ruins > 1 : c.ruin ? p.ruins : !c.deep || (p.deep || 0) > (i - 6) * 5)).flatMap(c => c.m).filter(k => !MONSTERS[k].boss), fit = l.filter(k => MONSTERS[k].lvl <= L + 1 && MONSTERS[k].lvl >= Math.min(L, 16) - 4 && k !== p.lastB), k = (fit.length ? fit : l)[r() * (fit.length || l.length) | 0]; p.lastB = k; b.m = k; b.need = rint(8, 14); b.mat = [MAT_OF[k], 6 + (L / 2 | 0)]; }
    if (who === 'torvald') { b.need = 2; b.mat = ['ember', 2 + (L / 6 | 0)]; } if (who === 'rurik') { b.need = 20; b.deep = !!p.killed.dragon; b.min = Math.max(1, L - 2); b.mat = ['ember', 4 + (L / 5 | 0)]; }
    b.gold = Math.round(L * BOUNTY[who].pay * rnd(.9, 1.15)); b.xp = Math.round(xpNeed(L) * BOUNTY[who].xp); return p.bty[who] = b;
  },
  bountyText(who, b) { return who === 'signe' ? `Kill ${b.need} ${b.m === 'wolf' ? 'Wolves' : MONSTERS[b.m].n + (/s$/.test(MONSTERS[b.m].n) ? '' : 's')}` : who === 'torvald' ? `Kill ${b.need} elite monsters` : b.deep ? `Kill ${b.need} monsters in the Deep` : `Kill ${b.need} monsters of level ${b.min} or higher`; },
  acceptBounty(who) { this.bounty(who).on = true; snd('quest'); this.save(); },
  swapBounty(who) { this.p.bty[who] = null; this.bounty(who); snd('click'); },
  bountyKill(m) {
    if (m.minion) return; for (const [who, b] of Object.entries(this.p.bty)) if (b && b.on && b.n < b.need && (who === 'signe' ? m.k === b.m : who === 'torvald' ? m.d.el : b.deep ? this.map.depth : m.d.lvl >= b.min)) { b.n++; if (b.n === b.need) { this.say(`Bounty complete. Return to ${NPCS[who].n}.`, '#ffe08a'); snd('quest'); } }
  },
  claimBounty(who) {
    const p = this.p, b = p.bty[who]; if (!b || !b.on || b.n < b.need) return false; const src = BOUNTY[who].gear; let it = null; if (src) { const id = this.randomGear({lvl:p.lvl}); if (id) it = this.forgeLoot(id, src, p.lvl); }
    if (it && this.bulky(it) && this.bagFull()) { this.say('Make room in your bag first.', '#ff9a8a'); return false; } p.gold += b.gold; this.addMat(...b.mat); if (it) { this.give(it); this.say('You received ' + this.itemName(it) + '.', RARITY[it.r || 0].c); } p.bty[who] = null; p.bdone = (p.bdone || 0) + 1; snd('coin'); this.gainXp(b.xp); this.save(); return true;
  },
  wares() { const p = this.p; if (!p.ped || p.played - p.ped.t > PED_T) { const l = []; for (let i = 0; i < 40 && l.length < 5; i++) { const id = this.randomGear({lvl:p.lvl}); if (!id || l.some(o => o.id === id)) continue; const it = this.forgeLoot(id, 'elite', p.lvl); if (it.r > 1) l.push(it); } p.ped = {t:p.played, l}; } return p.ped.l; },
  warePrice(it) { return this.sellPrice(it) * 5; },
  buyWare(i) { const p = this.p, it = this.wares()[i]; if (!it) return false; const c = this.warePrice(it); if (p.gold < c) { this.say('You cannot afford that.', '#ff9a8a'); return false; } if (!this.give(it)) { this.say('Your bag is full.', '#ff9a8a'); return false; } p.gold -= c; p.ped.l.splice(i, 1); snd('coin'); this.dirty = true; return true; },
});
