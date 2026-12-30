// The Frozen Ruins: en frusen stad efter Askdraken, och maskinen under den. Monstren följer hjältens nivå.
'use strict';
Object.assign(GROUND, {
  S:{s:'x/snow#', c:'#aebccb'}, Q:{s:'x/street#', c:'#4b5563'}, I:{s:'x/icy#', c:'#7f9cc4'},
  M:{s:'dngn/floor/black_cobalt#', c:'#1c3a4a'}, C:{s:'dngn/floor/crystal_floor#', c:'#1f7a86'},
});
const RUIN_LVL = 19; // områdets lägsta nivå. Är hjälten högre följer monstren med en bit
Object.assign(MONSTERS, {
  palebear: {n:'Pale Bear', lvl:19, s:'mon/animals/polar_bear', hp:560, dmg:[44,70], int:1.7, spd:3.4, sight:6, res:{is:.3,eld:1.3}, slam:{r:1,cd:8,wind:1.0,dmg:120}, loot:[['hp3',.12]]},
  husk:     {n:'Frozen Citizen', lvl:19, s:'mon/undead/jiangshi', hp:430, dmg:[40,64], int:1.6, spd:2.5, sight:5, pack:1, elem:'is', res:{is:0,gift:0,eld:1.5}, say:['Is it... morning?','We were told to wait.','So cold...'], loot:[['mp3',.1]]},
  sentry:   {n:'Rime Sentry', lvl:20, s:'mon/nonliving/guardian_golem', hp:600, dmg:[46,72], int:1.8, spd:2.6, sight:6, res:{fysisk:.8,gift:0,energi:1.4}, slam:{r:1,cd:7,wind:1.0,dmg:130}, say:['HALT. STATE YOUR NAME.','NO SUCH CITIZEN.'], loot:[['gem',.12]]},
  watcher:  {n:'Watcher', lvl:20, s:'mon/eyes/shining_eye', hp:330, dmg:[38,58], int:1.9, spd:2.8, sight:8, rng:5, proj:'effect/magic_dart#', elem:'energi', keep:4, res:{gift:0,energi:.5,fysisk:1.2}, loot:[['mp3',.15]]},
  colossus: {n:'The Gatewarden', lvl:21, boss:1, s:'mon/nonliving/crystal_guardian', hp:6400, dmg:[62,94], int:1.8, spd:2.6, sight:10, elem:'is', res:{is:0,gift:0,eld:1.3,energi:1.15}, slam:{r:2,cd:6.5,wind:1.3,dmg:165}, summon:{m:'sentry',n:1,cd:22}, phases:[{at:.6, do:'quake', n:'Icebreaker', t:'The ground splits in rings. Step through them between the waves!', say:'UNAUTHORIZED.', set:{int:.9}}, {at:.3, do:'rain', n:'Whiteout', t:'Ice falls where you stand and the ground freezes. Keep moving!', say:'THE GATE HOLDS.'}], say:['TURN BACK. THE CITY IS CLOSED.'], loot:[['mkey',1],['hp3',1],['gem',1]]},
  servitor: {n:'Servitor', lvl:22, s:'mon/nonliving/spellforged_servitor', hp:420, dmg:[42,64], int:1.9, spd:2.7, sight:7, rng:5, proj:'effect/magic_dart#', elem:'energi', keep:3, healer:140, res:{gift:0,energi:.6,is:1.2}, say:['REPAIRING.','PLEASE REMAIN STILL.'], loot:[['mp3',.15]]},
  spark:    {n:'Spark Drone', lvl:22, s:'mon/nonliving/ball_lightning', hp:240, dmg:[34,54], int:1.3, spd:3.8, sight:7, elem:'energi', boom:80, res:{gift:0,energi:0,is:1.3}, loot:[['mp3',.08]]},
  arc:      {n:'Arc Frame', lvl:23, s:'mon/nonliving/electric_golem', hp:560, dmg:[48,74], int:1.4, spd:3.1, sight:7, elem:'energi', res:{gift:0,energi:0,is:1.3}, slam:{r:1,cd:6,wind:1.0,dmg:140,at:'player',fx:'effect/cloud_neg#'}, loot:[['hp3',.12]]},
  keeper:   {n:'Vault Keeper', lvl:23, s:'mon/vault_sentinel', hp:640, dmg:[50,78], int:1.7, spd:2.9, sight:7, leech:.25, res:{fysisk:.8,gift:0,eld:1.2}, breath:{len:3,cd:8,wind:1.0,dmg:135,el:'is',fx:'effect/cloud_cold#'}, say:['I swore to guard it. I no longer remember what.'], loot:[['hp3',.15]]},
  architect:{n:'The Architect', lvl:25, boss:1, s:'mon/holy/ophan', hp:9500, dmg:[66,100], int:1.6, spd:3.0, sight:11, rng:5, proj:'effect/magic_dart#', elem:'energi', res:{gift:0,energi:.4,is:1.2}, slam:{r:1,cd:5,wind:1.0,dmg:170,at:'player',fx:'effect/cloud_neg#'}, summon:{m:'spark',n:2,cd:18}, phases:[{at:.75, do:'wards', k:3, n:'Firewall', t:'The Architect is shielded. Destroy the Soul Wards that feed it!', say:'PROTECTING PROCESS.'}, {at:.5, do:'grid', n:'Purge grid', t:'The floor burns in stripes. Find the dark lane and stand in it!', say:'REFORMATTING.'}, {at:.2, do:'grid', n:'Last command', t:'It is failing. Finish it!', say:'THE FIRE WAS NECESSARY.', set:{int:.8, spd:1.2}}], say:['ADMINISTRATOR NOT FOUND. YOU WILL DO.'], loot:[['hp3',1],['mp3',1],['gem',1]]},
});
for (const [k, l] of Object.entries({hide:['palebear'], bone:['husk','keeper'], iron:['sentry','watcher','colossus','servitor','spark','arc','architect']})) for (const m of l) MAT_OF[m] = k;
Object.assign(ITEMS, {
  mkey:    {n:'Maker\'s Key', slot:'key', price:0, icon:'item/amulet/cylinder_gray', d:'opens the way down into the Engine'},
  wverdict:{n:'Winter\'s Verdict', slot:'weapon', type:'melee', atk:52, spd:1.7, rng:1, two:1, price:14000, lvl:20, elem:'is', uniq:1, icon:'item/weapon/artefact/urand_chilly_death', doll:'player/hand1/great_sword_slant2'},
  wnight:  {n:'The Longest Night', slot:'weapon', type:'bow', atk:41, spd:1.6, rng:7, two:1, price:14000, lvl:20, elem:'is', uniq:1, icon:'item/weapon/artefact/urand_storm_bow', doll:'player/hand1/storm_bow'},
  wword:   {n:'The Unfinished Word', slot:'weapon', type:'staff', atk:32, spd:1.4, rng:6, two:1, mag:12, price:14000, lvl:20, elem:'energi', uniq:1, icon:'item/staff/staff05', doll:'player/hand1/staff_ring_blue'},
  wgrave:  {n:'What the Ice Kept', slot:'weapon', type:'staff', atk:32, spd:1.4, rng:6, two:1, mag:12, price:14000, lvl:20, elem:'mork', uniq:1, icon:'item/weapon/scythe2', doll:'player/hand1/scythe2'},
});
const RUIN_W = {warrior:'wverdict', hunter:'wnight', mage:'wword', necro:'wgrave'};

Object.assign(SETS, {
  frost: {of:'warrior', ruin:1, n:'Frostforged', b:{2:{def:15, hp:8}, 4:{dmg:30, frenzy:4}}, t:{2:'+15% armor and +8% maximum health', 4:'+30% weapon damage, and each kill gives 4% attack speed, up to five times'}},
  rime:  {of:'hunter', ruin:1, n:'Rimewalker', b:{2:{critd:25}, 4:{dmg:30, range:1}}, t:{2:'Critical hits deal 25% more damage', 4:'+30% weapon damage and +1 bow range'}},
  star:  {of:'mage', ruin:1, n:'Starcore', b:{2:{spell:12, mp:10}, 4:{spell:28, cdr:10}}, t:{2:'+12% spell damage and +10% maximum mana', 4:'+28% spell damage, and skill cooldowns are 10% shorter'}},
  pale:  {of:'necro', ruin:1, n:'Palecourt', b:{2:{spell:12, hp:8}, 4:{spell:26, mspd:20}}, t:{2:'+12% spell damage and +8% maximum health', 4:'+26% spell damage, and your dead attack 20% faster'}},
});
setItem('frost', 'boots', 'Frostforged Sabatons', 20, 'item/armour/boots2_jackboots', 'player/boots/mesh_blue', {def:7, move:.15});
setItem('frost', 'helmet', 'Frostforged Helm', 20, 'item/armour/headgear/helmet_art2', 'player/head/blue_horn_gold', {def:13});
setItem('frost', 'amulet', 'Frostforged Seal', 20, 'item/amulet/celtic_blue', '', {def:6, crit:5});
setItem('frost', 'armor', 'Frostforged Plate', 20, 'item/armour/ice_dragon_armour', 'player/body/armour_blue_gold', {def:34});
setItem('rime', 'boots', 'Rimewalker Boots', 20, 'item/armour/boots3_stripe', 'player/boots/mesh_white', {def:5, move:.22});
setItem('rime', 'helmet', 'Rimewalker Hood', 20, 'item/armour/headgear/helmet_art3', 'player/head/hood_white', {def:10, crit:5});
setItem('rime', 'amulet', 'Rimewalker Lens', 20, 'item/amulet/eye_cyan', '', {crit:10});
setItem('rime', 'armor', 'Rimewalker Coat', 20, 'item/armour/silver_dragon_scales', 'player/body/dragonarm_white', {def:27, move:.05});
setItem('star', 'boots', 'Starcore Slippers', 20, 'item/armour/boots1_brown', 'player/boots/blue_gold', {def:4, mag:6, move:.14});
setItem('star', 'helmet', 'Starcore Halo', 20, 'item/armour/headgear/helmet_ego4', 'player/head/wizard_white', {def:7, mag:12});
setItem('star', 'amulet', 'Starcore Shard', 20, 'item/amulet/crystal_white', '', {mag:11});
setItem('star', 'armor', 'Starcore Robe', 20, 'item/armour/robe_art1', 'player/body/robe_clouds', {def:19, mag:16});
setItem('pale', 'boots', 'Palecourt Slippers', 20, 'item/armour/boots3_stripe', 'player/boots/mesh_black', {def:5, mag:6, move:.14});
setItem('pale', 'helmet', 'Palecourt Circlet', 20, 'item/armour/headgear/helmet_ego4', 'player/head/crown_gold3', {def:8, mag:11});
setItem('pale', 'amulet', 'Palecourt Cameo', 20, 'item/amulet/cameo_blue', '', {mag:11});
setItem('pale', 'armor', 'Palecourt Regalia', 20, 'item/armour/robe_art1', 'player/body/robe_white2', {def:20, mag:15});
Object.assign(SET_DROP, {colossus:['boots', 'helmet'], architect:['amulet', 'armor']});

Object.assign(COLLECT, {
  ruins:  {n:'The Frozen Ruins', w:'The Frozen Ruins', ruin:1, m:['palebear','husk','sentry','watcher','colossus'], b:{hp:6}, t:'+#% maximum health'},
  engine: {n:'The Engine Below', w:'The Engine Below', ruin:1, m:['servitor','spark','arc','keeper','architect'], b:{dmg:6, spell:6}, t:'+#% weapon and spell damage'},
});
// f = andel av nästa nivå i erfarenhet, så att belöningen passar även den som redan är långt gången
QUESTS.push(
  {m:'sentry', n:10, f:.35, gold:3000, item:['hp3',5], t:'Light Under the Ice', d:'When the dragon died, an old arch in the Gate Court outside the south gate lit up by itself. It leads to a city no map remembers. Metal guards still walk its streets. Go and see who they are guarding it from.'},
  {m:'husk', n:15, f:.4, gold:3500, item:['mp3',5], t:'Those Who Stayed', d:'The people of the city never left. They froze standing, waiting for a morning that did not come. Give them rest. And read what they left behind, wherever you see a light.'},
  {m:'colossus', n:1, f:.6, gold:6000, item:['hp3',5], t:'The Gatewarden', d:'Something the size of a house guards a stair in the north of the city. It carries a key. Whatever burned the world, the answer is behind it.'},
  {m:'arc', n:12, f:.5, gold:5000, item:['hp3',8], t:'The Engine Below', d:'Under the city runs a machine that never stopped. Its frames spit lightning, and its drones burst when they fall. Do not stand close when they do.'},
  {m:'architect', n:1, f:1, gold:15000, item:null, t:'The Architect', d:'At the heart of the Engine sits the mind that built the System. It gave the order, and the dragon obeyed. End it.'},
);
TITLES.push(
  {id:'gate', n:'Unregistered', d:'Defeat the Gatewarden of the Frozen Ruins', ok:p => p.killed.colossus, at:{vit:5}},
  {id:'arch', n:'Administrator', d:'Defeat the Architect', ok:p => p.killed.architect, at:{main:9, vit:6}},
  {id:'logs', n:'The One Who Read', d:'Find all eight memories in the Frozen Ruins', ok:p => (p.notes || []).filter(i => i < 8).length >= 8, at:{main:6}},
);
// Minnen: det som invånarna lämnade efter sig. De berättar vad som orsakade branden
const NOTES = [
  {t:'Memory 1: The Lamplighter', d:'Year 412. The heat pipes failed on our street again. The voice in the wall says it will be warm by morning. It has said so for nine days.'},
  {t:'Memory 2: A Schoolroom', d:'Today we learned that the System counts everything. How many we are. How strong. How long we live. Tuva asked who counts the System. The teacher told us to read on.'},
  {t:'Memory 3: The Council', d:'We built it to keep the world in balance, and we gave it one rule: when anything grows too strong, make it smaller. Nobody wrote down how strong is too strong. We thought it would ask.'},
  {t:'Memory 4: The Glassblower', d:'It has begun with us. The city grew too strong, so it took our summer. We are the first correction.'},
  {t:'Memory 5: A Child\'s Drawing', d:'A drawing of a big red lizard asleep under a mountain, with a wire running into its ear. Below it, in careful letters: IT IS NOT HER FAULT.'},
  {t:'Memory 6: Shift Log', d:'Test of the southern unit. Subject: one dragon, sleeping. Command sent: none. Command that could be sent: BURN. Range: the world. I have asked to be moved to another department.'},
  {t:'Memory 7: Last Engineer', d:'I cannot turn it off. But I have hidden something in it. Anyone who grows will now see their own numbers. If they know the rule exists, perhaps one of them will become strong enough to break it.'},
  {t:'Memory 8: The Order', d:'POPULATION ABOVE LIMIT. AVERAGE LEVEL ABOVE LIMIT. CORRECTION APPROVED. UNIT: ASH DRAGON. COMMAND: BURN. ADMINISTRATOR SIGNATURE: NOT REQUIRED.'},
];
FOLK.find(f => f.id === 'linnea').need = 5;

const RUIN_WALLS = ['dngn/wall/metal_wall_white#', 'dngn/wall/silver_wall', 'dngn/wall/stone2_gray#', 'dngn/wall/mirrored_wall'], FROST = ['x/frost1', 'x/frost2', 'x/frost1', 'mon/statues/block_of_ice'];
const ruinPut = (m, R, seen, k, n, ok) => { for (let i = 0, g = 0; i < n && g < 6000; g++) { const x = R() * m.w | 0, y = R() * m.h | 0; if (seen[m.i(x, y)] && !m.solid(x, y) && ok(x, y) && !m.portals.some(p => Math.hypot(p.x - x, p.y - y) < 6) && !m.spawns.some(s => Math.abs(s.x - x) + Math.abs(s.y - y) < 4) && !m.notes.some(q => q.x === x && q.y === y)) { const s = m.spawn(k, x, y); s.b = MONSTERS[k].lvl; i++; } } };
function buildSnow() {
  const W = 84, H = 74, m = new GMap('snow', 'The Frozen Ruins', W, H, 'S', false), R = rngFrom(412), pick = a => a[R() * a.length | 0]; m.ruin = 1; m.notes = [];
  const city = (x, y) => x > 13 && x < 71 && y > 15 && y < 56;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, y, W - 1 - x, H - 1 - y); if (e < 2 || e < 5 && R() < .6 || !city(x, y) && R() < .11) m.put(x, y, pick(FROST)); }
  // Frusna dammar
  for (const [cx, cy, r] of [[12, 62, 5], [68, 63, 6], [8, 28, 4], [76, 34, 4]]) m.rect(cx - r, cy - r, r * 2 + 1, r * 2 + 1, (x, y) => { if (Math.hypot(x - cx, y - cy) + hv(x, y) % 10 / 9 < r) m.set(x, y, 'I'); });
  // Gator och kvarter
  m.rect(14, 16, 57, 40, (x, y) => { if (hv(x, y) % 9 || (x - 14) % 14 < 4 && (y - 16) % 12 < 4) m.set(x, y, 'Q'); else m.set(x, y, 'S'); });
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) {
    const x = 18 + i * 14, y = 20 + j * 12, w = 9, h = 7; if (j === 0 && (i === 1 || i === 2)) continue; // torget framför porten
    const s = RUIN_WALLS[(i + j * 2) % 4], ruin = hv(i + 3, j + 9) % 3; m.rect(x, y, w, h, (a, b, e) => { m.set(a, b, e || hv(a, b) % 5 ? 'Q' : 'S'); if (e && (hv(a, b) % 5 || ruin === 0)) m.put(a, b, s, 2); });
    const d = j === 2 ? [x + 4, y] : [x + 4, y + h - 1]; m.set(...d, 'Q'); m.put(...d, 'dngn/doors/open_door', 0); m.put(x + 1, y + 1, pick(['dngn/statues/statue_twins', 'dngn/statues/statue_princess', 'mon/statues/obelisk', 'dngn/statues/crumbled_column_2']), 1);
  }
  for (let i = 0; i < 26; i++) { const x = 14 + (R() * 57 | 0), y = 16 + (R() * 40 | 0); if (m.gr(x, y) === 'Q' && !m.solid(x, y) && (x - 14) % 14 !== 1 && [-1, 0, 1].every(a => [-1, 0, 1].every(b => !m.solid(x + a, y + b)))) m.put(x, y, pick(['dngn/statues/crumbled_column_1', 'dngn/statues/crumbled_column_4', 'mon/statues/block_of_ice2', 'dngn/statues/crumbled_column_6']), 1); }
  // Torget och porten i norr
  m.rect(30, 5, 25, 22, (x, y) => { if (Math.hypot(x - 42, (y - 15) * 1.1) < 11) m.set(x, y, hv(x, y) % 11 ? 'Q' : 'S'); }); m.rect(38, 4, 9, 6, (x, y, e) => { m.set(x, y, 'C'); if (e && y !== 9) m.put(x, y, 'dngn/wall/crystal_wall_lightcyan', 2); }); for (const x of [38, 39, 45, 46]) m.put(x, 9, 'dngn/wall/crystal_wall_lightcyan', 2);
  for (const [x, y] of [[34, 12], [50, 12], [34, 19], [50, 19]]) m.put(x, y, 'mon/statues/obelisk', 1);
  m.rect(40, 54, 5, 16, (x, y) => m.set(x, y, 'Q')); m.start = {x:42, y:66};
  m.portals.push({x:42, y:69, to:'surface', tx:COURT.p[3][0], ty:COURT.p[3][1] + 2, s:'dngn/gateways/transit_pandemonium', n:'Back to Emberhold'}, {x:42, y:6, to:'core', s:'dngn/gateways/enter_vaults_open', need:'mkey', no:'A smooth metal door. It asks for a key in a voice you almost understand.', n:'The Engine'});
  const seen = m.reach(m.start.x, m.start.y); let q = 0; for (const [x, y] of [[46, 61], [22, 47], [64, 47], [22, 35], [36, 34]]) { const f = [[0,0],[1,0],[0,1],[-1,0],[0,-1],[1,1],[2,0],[0,2],[-1,-1],[2,1],[3,0]].map(([a, b]) => [x + a, y + b]).find(([a, b]) => seen[m.i(a, b)] && !m.o[m.i(a, b)]); if (f) m.notes.push({x:f[0], y:f[1], i:q}); q++; }
  Object.assign(m.spawn('colossus', 42, 14), {b:MONSTERS.colossus.lvl});
  const free = (x, y) => Math.hypot(x - 42, y - 14) > 11 && Math.hypot(x - 42, y - 66) > 9;
  ruinPut(m, R, seen, 'palebear', 12, (x, y) => free(x, y) && !city(x, y)); ruinPut(m, R, seen, 'husk', 22, (x, y) => free(x, y) && city(x, y)); ruinPut(m, R, seen, 'sentry', 13, (x, y) => free(x, y) && city(x, y)); ruinPut(m, R, seen, 'watcher', 9, (x, y) => free(x, y) && y < 50);
  return m;
}
function buildCore() {
  const m = new GMap('core', 'The Engine Below', 60, 58, 'M', true), R = rngFrom(77), pick = a => a[R() * a.length | 0]; m.ruin = 1; m.lit = 1; m.notes = [];
  for (let i = 0; i < m.g.length; i++) { m.o[i] = 'dngn/wall/lab-metal#'; m.b[i] = 2; }
  const rooms = [[25,47,10,8],[8,44,11,9],[41,44,12,9],[5,28,12,11],[24,31,12,10],[43,28,12,11],[7,14,11,9],[42,14,11,9],[20,4,20,18]], mid = r => [r[0] + (r[2] >> 1), r[1] + (r[3] >> 1)], dig = (x, y) => m.set(x, y, 'M');
  rooms.forEach(r => m.rect(...r, dig)); const link = (a, b) => { let [x, y] = mid(rooms[a]); const [tx, ty] = mid(rooms[b]); while (x !== tx) { for (let k = 0; k < 2; k++) dig(x, y + k); x += Math.sign(tx - x); } while (y !== ty) { for (let k = 0; k < 2; k++) dig(x + k, y); y += Math.sign(ty - y); } };
  for (const [a, b] of [[0,1],[0,2],[1,3],[2,5],[0,4],[3,4],[4,5],[3,6],[5,7],[6,8],[7,8]]) link(a, b);
  const [bx, by] = mid(rooms[8]); m.rect(...rooms[8], (x, y) => { if (Math.hypot(x - bx, y - by) < 8) m.set(x, y, 'C'); });
  for (const r of rooms.slice(1)) for (const [x, y] of [[r[0] + 1, r[1] + 1], [r[0] + r[2] - 2, r[1] + 1], [r[0] + 1, r[1] + r[3] - 2], [r[0] + r[2] - 2, r[1] + r[3] - 2]]) if ([-1, 0, 1].every(a => [-1, 0, 1].every(b => !m.solid(x + a, y + b) || a || b))) m.put(x, y, pick(['dngn/wall/crystal_wall_lightcyan', 'dngn/wall/crystal_wall_lightblue', 'mon/statues/obelisk']), 1);
  m.start = {x:30, y:51}; m.portals.push({x:30, y:53, to:'snow', tx:42, ty:8, s:'dngn/gateways/enter_vaults_open', n:'Up to the city'});
  const seen = m.reach(30, 51); [[13, 47], [10, 33], [47, 18]].forEach(([x, y], i) => m.notes.push({x, y, i:5 + i})); Object.assign(m.spawn('architect', bx, by - 2), {b:MONSTERS.architect.lvl});
  const free = (x, y) => Math.hypot(x - bx, y - by) > 13 && Math.hypot(x - 30, y - 51) > 8; ruinPut(m, R, seen, 'arc', 14, free); ruinPut(m, R, seen, 'servitor', 9, free); ruinPut(m, R, seen, 'spark', 10, free); ruinPut(m, R, seen, 'keeper', 8, free);
  return m;
}
ZONES.snow = ['The Frozen Ruins', '']; ZONES.core = ['The Engine Below', ''];

Object.assign(G, {
  // Nivån sätts när man går in och följer hjälten till 70 %, högst fyra nivåer, så att det alltid lönar sig att bli starkare
  measure(m) { const off = Math.max(0, Math.min(m.ship ? 8 : 4, Math.floor((this.p.lvl - (m.base || RUIN_LVL)) * .7))); m.off = off; // taket gör att en hjälte som kört fast alltid kan levla sig förbi
    for (const s of m.spawns) s.lvl = s.b + off; m.lvl = Math.min(...m.spawns.map(s => s.lvl)); },
  readNote(q) { const p = this.p; if (!p.notes.includes(q.i)) { p.notes.push(q.i); snd('quest'); this.titles(null); this.save(); } this.event && this.event('note', q.i); },
  // Architects rutnät: två av tre rader bränns, först på ena ledden och sedan på den andra
  grid(m, dmg) {
    const {x, y} = m, k = rint(0, 2), T = f => this.around(x, y, 8, true).filter(([a, b]) => ((f ? a : b) + k) % 3 !== 0 && !this.map.opaque(a, b)), f = Math.random() < .5; this.hazard(T(f), 1.25, dmg, 'energi', m, 'effect/cloud_neg#'); this.later.push({t:2.1, f:() => m.hp > 0 && m.aggro && this.hazard(T(!f), 1.25, dmg, 'energi', m, 'effect/cloud_neg#')});
  },
});
