// Skeppet som bas: däcket där stjärnkartan, Med Bay, Armory, Garden och Crew Quarters ligger, och de strandsatta som följer med hem.
'use strict';
const ROOMS = {
  star:{n:'Star Map', icon:'x/starmap', d:'Finds worlds that are still there.', l:['+10% Star Shards', '+20% Star Shards, and a fourth world to choose from', '+30% Star Shards', '+40% Star Shards, and a fifth world to choose from', '+50% Star Shards']},
  med: {n:'Med Bay', icon:'item/potion/ruby', d:'Everything in here is a thousand years past its date.', l:['+3% maximum health', '+6% maximum health', '+9% maximum health. If you fall, you get up again, once per world', '+12% maximum health', '+15% maximum health']},
  arm: {n:'Armory', icon:'item/weapon/long_sword1', d:'Somebody labeled every shelf.', l:['+3% weapon and spell damage', '+6% weapon and spell damage', '+9% weapon and spell damage. World bosses drop one more piece of gear', '+12% weapon and spell damage', '+15% weapon and spell damage']},
  gar: {n:'Garden', icon:'mon/fungi_plants/bush3', d:'Seeds from home, planted again.', l:['Potions heal 6% more, and every cleared world gives 1 health and 1 mana potion', 'Potions heal 12% more, and 2 of each', 'Potions heal 18% more, and 3 of each', 'Potions heal 24% more, and 4 of each', 'Potions heal 30% more, and 5 of each']},
  crew:{n:'Crew Quarters', icon:'item/misc/misc_lantern', d:'Beds that somebody can sleep in again.', l:['Two on duty at the same time', 'Three on duty', 'Four on duty', 'Five on duty', 'Six on duty']},
};
const ROOM_SH = [5, 12, 24, 42, 70], ROOM_G = [20000, 45000, 90000, 160000, 260000];
const CREW = {
  tam:  {n:'Tamsin, Cartographer', s:'mon/unique/kirke', k:{xp:12}, t:'+12% XP', hi:'You have a ship? With a map? I would like to stop being lost now, please.', q:'I have started drawing the sky from memory. It keeps moving.'},
  bo:   {n:'Bo, Cook', s:'mon/unique/jorgrun', k:{hp:8}, t:'+8% maximum health', hi:'Three years on this rock with one pot and nothing to put in it. Tell me you have salt.', q:'Do not ask what is in the stew. Ask for more stew.'},
  ruk:  {n:'Ruk, Smith', s:'mon/unique/robin', k:{dmg:7, spell:7}, t:'+7% weapon and spell damage', hi:'I heard you coming a mile off. That blade is singing the wrong note.', q:'Everything is a hammer, if it is brave enough.'},
  ixi:  {n:'Ixi, Tinkerer', s:'mon/unique/agnes', k:{cdr:6}, t:'Skill cooldowns are 6% shorter', hi:'Oh good, a door! I took mine apart. I was sure I could put it back.', q:'I fixed the lights. And the other lights. Do not go into the third corridor.'},
  maud: {n:'Old Maud, Medic', s:'mon/unique/nergalle', k:{khp:2}, t:'Each kill restores 2% of your health', hi:'You are bleeding on my campfire, dear. Sit. Then we leave.', q:'I have buried four captains. You eat your greens.'},
  sable:{n:'Sable, Scout', s:'mon/unique/sonja', k:{dodge:5, move:4}, t:'Dodge 5% more attacks, and move 4% faster', hi:'I have been following you since you landed. You are very loud.', q:'I checked the vents. Something was living there. It is not any more.'},
  quill:{n:'Quill, Gem Cutter', s:'mon/tengu', k:{critd:18}, t:'Critical hits deal 18% more damage', hi:'Careful! You are standing on eleven perfectly good sapphires.', q:'Every stone has one right place to hit it. So does everything else.'},
  nim:  {n:'Nim, Collector', s:'mon/unique/harold', k:{gold:40}, t:'+40% gold from monsters', hi:'I am not stealing this. The owner has been dead for six hundred years. I asked.', q:'I counted your gold for you. You are welcome. It is all there.'},
};
const CREW_K = Object.keys(CREW), CREW_AT = [[8, 27], [11, 29], [14, 27], [17, 29], [27, 27], [30, 29], [33, 27], [36, 29]];
for (const k of CREW_K) NPCS['c_' + k] = {n:CREW[k].n, s:CREW[k].s, win:'crewm', hi:CREW[k].hi};
Object.assign(NPCS, {lamp:{n:'Lamp', s:'mon/nonliving/fulminant_prism1', win:'ship', hi:'Hello again. I am the ship. You may call me Lamp.'}, starmap:{n:'Star Map', s:'x/starmap', win:'stars'}});
ZONES.base = ['The Lantern', 'safe haven'];
function buildBase() {
  const m = new GMap('base', 'The Lantern', 45, 34, 'P', true); Object.assign(m, {lit:1, safe:1, notes:[]}); for (let i = 0; i < m.g.length; i++) { m.o[i] = 'x/bulk#'; m.b[i] = 2; }
  const R = (x, y, w, h, g) => m.rect(x, y, w, h, (a, b) => m.set(a, b, g)); R(16, 14, 13, 11, 'P'); m.rect(12, 2, 21, 12, (x, y) => { const d = Math.hypot((x - 22) * .8, y - 12); if (d < 9.5) m.set(x, y, d < 6.8 ? 'N' : 'V'); if (y > 10 && Math.abs(x - 22) < 3) m.set(x, y, 'N'); });
  R(3, 9, 11, 7, 'P'); R(3, 18, 11, 6, 'O'); R(31, 9, 11, 15, 'G'); R(5, 26, 35, 6, 'P'); R(13, 12, 4, 2, 'P'); R(13, 20, 4, 2, 'P'); R(28, 16, 4, 3, 'P'); R(21, 24, 3, 3, 'P');
  m.start = {x:22, y:19}; m.portals.push({x:19, y:23, to:'surface', tx:COURT.p[5][0], ty:COURT.p[5][1] - 2, s:'dngn/gateways/portal_rotated', n:'Emberhold'}, {x:26, y:23, to:'hull', s:'dngn/gateways/enter_vaults_open', if:'ymmr', n:'The old decks'}); m.npcs = [{id:'lamp', x:22, y:17}, {id:'starmap', x:22, y:9}]; m.o0 = [...m.o]; m.b0 = [...m.b]; return m;
}
Object.assign(G, {
  dressBase() { // rummen fylls på när de byggs ut, och besättningen rör sig ombord
    const m = this.maps.base, s = this.p.sw; m.o = [...m.o0]; m.b.set(m.b0); const L = {
      star:[[17, 10, 'x/panel'], [27, 10, 'x/panel'], [18, 7, 'x/console_on'], [26, 7, 'x/console_on'], [22, 6, 'dngn/statues/statue_orb']], med:[[4, 9, 'x/locker'], [7, 9, 'item/potion/ruby'], [9, 9, 'x/panel'], [11, 9, 'item/potion/cyan'], [4, 13, 'dngn/blue_fountain']], arm:[[4, 18, 'item/armour/plate1'], [6, 18, 'item/weapon/greatsword1'], [8, 18, 'item/weapon/ranged/longbow2'], [10, 18, 'item/armour/shields/large_shield1'], [4, 22, 'dngn/altars/okawaru']],
      gar:[[33, 10, 'mon/fungi_plants/bush2'], [36, 11, 'x/green1'], [39, 10, 'mon/fungi_plants/bush3'], [34, 20, 'x/green2'], [39, 20, 'x/glowcap2']], crew:[[6, 26, 'x/bunk'], [9, 26, 'x/bunk'], [12, 26, 'x/bunk'], [31, 26, 'x/bunk'], [34, 26, 'x/bunk']]};
    for (const [k, l] of Object.entries(L)) l.forEach(([x, y, o], i) => { if (i < this.rm(k)) m.put(x, y, o, 1); else if (i < 2) m.put(x, y, 'x/crate', 1); }); m.npcs = [...m.npcs.filter(n => !n.id.startsWith('c_')), ...s.cr.map((c, i) => ({id:'c_' + c, x:CREW_AT[CREW_K.indexOf(c)][0], y:CREW_AT[CREW_K.indexOf(c)][1]}))]; m.big = m.img = null; m.ver++;
  },
  roomCost(k) { const l = this.rm(k); return l >= 5 ? null : {sh:ROOM_SH[l], gold:ROOM_G[l]}; },
  roomUp(k) { const p = this.p, s = p.sw, c = ROOMS[k] && this.roomCost(k); if (!s || !c || s.sh < c.sh || p.gold < c.gold) return false; s.sh -= c.sh; p.gold -= c.gold; s.rm[k] = this.rm(k) + 1; const h = p.mhp; this.recalc(); p.hp += Math.max(0, p.mhp - h); if (this.map.id === 'base') this.dressBase(); snd('level'); this.dirty = true; this.save(); return true; },
  crewMax() { return 1 + this.rm('crew'); },
  crewJoin(c) { const s = this.swInit(), M = this.map; if (!CREW[c] || s.cr.includes(c)) return false; s.cr.push(c); if (s.on.length < this.crewMax()) s.on.push(c); M.npcs = M.npcs.filter(n => n.id !== 'c_' + c); if (M.world) delete M.world.c; this.addFx('misc/halo', this.p.x, this.p.y, .6); snd('quest'); this.recalc(); this.sys(CREW[c].n + ' has joined the crew', [CREW[c].t + ' while on duty.', 'You find everybody in the Crew Quarters on the Lantern.']); this.titles(null); this.save(); return true; },
  crewDuty(c) { const s = this.p.sw; if (!s || !s.cr.includes(c)) return false; if (s.on.includes(c)) s.on = s.on.filter(x => x !== c); else { if (s.on.length >= this.crewMax()) s.on.shift(); s.on.push(c); } const p = this.p; this.recalc(); p.hp = Math.min(p.hp, p.mhp); this.dirty = true; this.save(); return true; },
});
