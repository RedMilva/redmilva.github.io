// Ashen Coast: den utbrända kusten efter The Architect, skeppsvraken, Saltmere som sjönk och det som väntar under. Tidvattnet styr stranden.
'use strict';
Object.assign(GROUND, {A:{s:'x/shore#', c:'#8d8278'}, W:{s:'x/wet#', c:'#59646b'}, D:{s:'x/deck#', c:'#6b4f39'}, R:{s:'x/reef#', c:'#4c7f84'}, Z:{s:'x/silt#', c:'#2f5862'}});
const COAST_LVL = 25, TIDE = {low:62, up:7, high:30, down:7}, TIDE_T = TIDE.low + TIDE.up + TIDE.high + TIDE.down;
Object.assign(MONSTERS, {
  cindercrab:{n:'Cinder Crab', lvl:25, s:'mon/animals/fire_crab', hp:620, dmg:[50,76], int:1.7, spd:2.6, sight:6, elem:'eld', res:{fysisk:.75,eld:.1,is:1.4}, breath:{len:3,cd:7,wind:1,dmg:140}, loot:[['hp3',.12]]},
  corsair:   {n:'Charred Corsair', lvl:25, s:'mon/undead/wight', hp:480, dmg:[46,70], int:1.7, spd:2.9, sight:8, rng:5, keep:4, proj:'arrow', res:{gift:0,eld:.6}, say:['Forty ships. Forty!','No passengers.','Is it noon yet?'], loot:[['mp3',.12]]},
  drowned:   {n:'Drowned Sailor', lvl:26, s:'mon/undead/bog_body', hp:560, dmg:[52,78], int:1.6, spd:2.7, sight:7, pack:1, elem:'gift', res:{gift:0,energi:1.35}, say:['The water is warmer.','You walk so loudly.'], loot:[['hp3',.1]]},
  harpy:     {n:'Gale Harpy', lvl:26, s:'mon/harpy', hp:400, dmg:[48,72], int:1.1, spd:4.2, sight:8, res:{energi:.5,fysisk:1.15}, loot:[['gem',.12]]},
  cinderbeard:{n:'Captain Cinderbeard', lvl:27, boss:1, big:1.9, s:'mon/unique/sigmund', hp:8800, dmg:[68,102], int:1.6, spd:3.1, sight:10, elem:'eld', res:{eld:.2,is:1.25,gift:0}, slam:{r:2,cd:7,wind:1.2,dmg:180}, summon:{m:'corsair',n:2,cd:24}, phases:[{at:.7, do:'rain', n:'Burning tar', t:'Barrels of tar burst where you stand, and the deck burns. Keep moving!', say:'STILL ON FIRE, LADS. STILL SAILING.'}, {at:.4, do:'quake', n:'Broadside', t:'The deck splits in rings. Step through them between the waves!', say:'ALL GUNS!'}, {at:.15, do:'rage', n:'Going down with the ship', t:'Cinderbeard swings faster now. Finish it!', say:'SHE NEVER SANK. I NEVER LET HER.', set:{int:.72}}], say:['She waited for us to turn back.','No one leaves this shore!'], loot:[['bell',1],['hp3',1],['gem',1]]},
  tideguard: {n:'Tideguard', lvl:27, s:'mon/merfolk_impaler_water', hp:600, dmg:[54,82], int:1.6, spd:3, sight:7, res:{is:.6,eld:.8,energi:1.35}, slam:{r:1,cd:7,wind:1,dmg:150}, say:['The surface is closed.','Down here, nobody ages.'], loot:[['hp3',.12]]},
  singer:    {n:'Tide Singer', lvl:27, s:'mon/siren_water', hp:430, dmg:[46,70], int:1.8, spd:2.8, sight:8, rng:5, keep:4, proj:'effect/frost#', elem:'is', healer:170, res:{is:.3,energi:1.3}, say:['Sleep. It sings better than I do.'], loot:[['mp3',.15]]},
  shark:     {n:'Reef Shark', lvl:27, s:'mon/aquatic/shark', hp:520, dmg:[58,88], int:1.3, spd:3.9, sight:7, leech:.2, res:{is:.7,energi:1.3}, loot:[['gem',.12]]},
  eel:       {n:'Storm Eel', lvl:28, s:'mon/aquatic/electric_eel', hp:450, dmg:[50,76], int:1.5, spd:3.3, sight:7, elem:'energi', res:{energi:0,is:1.2,fysisk:1.1}, slam:{r:1,cd:6,wind:1,dmg:150,at:'player',fx:'effect/cloud_neg#'}, loot:[['mp3',.12]]},
  tidewalker:{n:'Living Tide', lvl:28, s:'mon/nonliving/water_elemental', hp:780, dmg:[54,82], int:2, spd:2.3, sight:6, elem:'is', res:{fysisk:.7,gift:0,energi:1.45}, slam:{r:1,cd:6,wind:1.1,dmg:165}, loot:[['hp3',.15]]},
  maren:     {n:'Maren, the Drowned Queen', lvl:28, boss:1, big:1.9, s:'mon/unique/ilsuiw_water', hp:10400, dmg:[70,106], int:1.6, spd:3.2, sight:11, rng:5, proj:'effect/frost#', elem:'is', res:{is:.2,energi:1.25,gift:0}, slam:{r:1,cd:5,wind:1,dmg:175,at:'player',fx:'effect/cloud_cold#'}, summon:{m:'tideguard',n:1,cd:24}, phases:[{at:.75, do:'wards', k:3, n:'The Queen\'s pearls', t:'The Queen is shielded. Break the Soul Wards around her!', say:'I PROMISED THEM ROOM.'}, {at:.45, do:'flood', n:'High tide', t:'The hall fills with water. Stand in a pocket of air!', say:'BREATHE OUT. IT IS EASIER.'}, {at:.2, do:'flood', n:'No surface', t:'Faster now. Find the air, then strike!', say:'YOU WILL WAKE IT!', set:{int:.8, spd:1.15}}], say:['You came all this way to be loud.','My people are safe. They are safe.'], loot:[['hp3',1],['mp3',1],['gem',1]]},
  lurker:    {n:'Lurker', lvl:29, s:'mon/abyss/lurking_horror', hp:520, dmg:[58,86], int:1.6, spd:3, sight:7, elem:'energi', boom:120, res:{gift:0,energi:.3,eld:1.3}, loot:[['mp3',.15]]},
  palecrab:  {n:'Pale Crab', lvl:29, s:'mon/abyss/apocalypse_crab', hp:820, dmg:[58,88], int:1.8, spd:2.5, sight:6, res:{fysisk:.65,is:.5,eld:1.3}, slam:{r:1,cd:7,wind:1.1,dmg:170}, loot:[['gem',.15]]},
  ymmr:      {n:'Ymmr, the Hunger Below', lvl:30, boss:1, big:2.9, s:'x/ymmr', hp:14500, dmg:[74,112], int:1.8, spd:2.1, sight:12, elem:'energi', res:{gift:0,is:.5,energi:.6,eld:1.25}, slam:{r:2,cd:7,wind:1.3,dmg:195}, summon:{m:'lurker',n:2,cd:22}, phases:[{at:.8, do:'arms', n:'Many arms', t:'Arms rise out of the floor. Move between them!', say:'SO MANY LEVELS.'}, {at:.5, do:'flood', n:'The weight of the sea', t:'The sea falls in. Stand in a pocket of air!', say:'THEY BURNED THE WORLD TO KEEP YOU FROM ME.'}, {at:.2, do:'arms', n:'It is awake', t:'It is wide awake and starving. End it!', say:'GROW. GROW. GROW.', set:{int:.75, spd:1.2}}], say:['LITTLE LIGHT.','COME DOWN.'], loot:[['hp3',1],['mp3',1],['gem',1]]},
});
// Kusten är till för hjältar med färdiga set, evolutioner och kanske ett legendariskt vapen. Ändra svårigheten här (mäts med KUST=1 tests/bot.js)
const COAST_X = {hp:2.9, boss:4.3, dmg:1.38};
for (const k of ['cindercrab','corsair','drowned','harpy','cinderbeard','tideguard','singer','shark','eel','tidewalker','maren','lurker','palecrab','ymmr']) { const d = MONSTERS[k], x = COAST_X.dmg; d.hp = Math.round(d.hp * (d.boss ? COAST_X.boss : COAST_X.hp)); d.dmg = d.dmg.map(v => Math.round(v * x)); for (const a of ['slam', 'breath']) if (d[a]) d[a].dmg = Math.round(d[a].dmg * x); if (d.boom) d.boom *= x; if (d.healer) d.healer *= 2; }
for (const [k, l] of Object.entries({hide:['cindercrab','harpy','shark','eel','palecrab','ymmr'], bone:['drowned','corsair','singer','lurker','maren'], iron:['tideguard','tidewalker','cinderbeard']})) for (const m of l) MAT_OF[m] = k;
Object.assign(ITEMS, {
  bell:   {n:'Harbor Bell', slot:'key', price:0, icon:'item/amulet/face1_gold', d:'calls the stair up out of the sea at Saltmere'},
  cwar:   {n:'Undertow', slot:'weapon', type:'melee', atk:64, spd:1.6, rng:1, two:1, leech:.05, price:20000, lvl:26, uniq:1, icon:'item/weapon/artefact/urand_octopus_king', doll:'player/hand1/trident_two2', perk:{khp:3}, perkT:'Each kill restores 3% of your health'},
  cbow:   {n:'The Last Ship\'s Mast', slot:'weapon', type:'bow', atk:50, spd:1.55, rng:7, two:1, crit:5, price:20000, lvl:26, uniq:1, icon:'item/weapon/artefact/urand_sniper', doll:'player/hand1/arbalest_two', perk:{open:35}, perkT:'Deal 35% more damage to enemies at full health'},
  cstaff: {n:'What the Shell Said', slot:'weapon', type:'staff', atk:39, spd:1.35, rng:6, two:1, mag:15, elem:'energi', price:20000, lvl:26, uniq:1, icon:'item/weapon/artefact/spwpn_staff_of_dispater', doll:'player/hand1/artefact/dispater', perk:{cdr:8}, perkT:'Skills are ready 8% sooner'},
  cscythe:{n:'The Tide\'s Harvest', slot:'weapon', type:'staff', atk:39, spd:1.35, rng:6, two:1, mag:15, elem:'mork', price:20000, lvl:26, uniq:1, icon:'item/weapon/scythe3', doll:'player/hand1/scythe_slant', perk:{mdmg:12, khp:2}, perkT:'Your dead hit 12% harder, and each kill restores 2% of your health'},
});
const COAST_W = {warrior:'cwar', hunter:'cbow', mage:'cstaff', necro:'cscythe'}, TIER = s => s.rb ? 9 : s.s7 ? 7 : s.s6 ? 6 : s.far ? 5 : s.ship ? 4 : s.coast ? 3 : s.ruin ? 2 : s.deep ? 1 : 0;
Object.assign(SETS, {
  tide:  {of:'warrior', coast:1, n:'Tidebreaker', b:{2:{def:18, hp:12}, 4:{dmg:38, low:15}}, t:{2:'+18% armor and +12% maximum health', 4:'+38% weapon damage, and take 15% less damage below 35% health'}},
  salt:  {of:'hunter', coast:1, n:'Saltwind', b:{2:{crit:8, dodge:6}, 4:{dmg:38, frenzy:4}}, t:{2:'+8% critical chance, and you dodge 6% more attacks', 4:'+38% weapon damage, and each kill gives 4% attack speed, up to five times'}},
  abyss: {of:'mage', coast:1, n:'Abysscaller', b:{2:{spell:16, hp:8}, 4:{spell:36, kmp:5}}, t:{2:'+16% spell damage and +8% maximum health', 4:'+36% spell damage, and each kill restores 5% of your mana'}},
  wail:  {of:'necro', coast:1, n:'Wreckmourner', b:{2:{spell:14, khp:2}, 4:{spell:34, mcap:1}}, t:{2:'+14% spell damage, and each kill restores 2% of your health', 4:'+34% spell damage, and room for one more servant, meal or soul'}},
});
setItem('tide', 'boots', 'Tidebreaker Greaves', 26, 'item/armour/glove5', 'player/boots/mesh_black', {def:9, move:.17});
setItem('tide', 'helmet', 'Tidebreaker Helm', 26, 'item/armour/headgear/helmet3', 'player/head/art_dragonhelm', {def:17});
setItem('tide', 'amulet', 'Tidebreaker Knot', 26, 'item/amulet/ring_cyan', '', {def:8, crit:6});
setItem('tide', 'armor', 'Tidebreaker Plate', 26, 'item/armour/blue_dragon_scale_mail', 'player/body/dragonarm_blue', {def:43});
setItem('salt', 'boots', 'Saltwind Boots', 26, 'item/armour/glove4', 'player/boots/spider', {def:7, move:.25});
setItem('salt', 'helmet', 'Saltwind Tricorn', 26, 'item/armour/headgear/helmet5', 'player/head/feather_white', {def:13, crit:6});
setItem('salt', 'amulet', 'Saltwind Compass', 26, 'item/amulet/bone_gray', '', {crit:12});
setItem('salt', 'armor', 'Saltwind Coat', 26, 'item/armour/ice_dragon_hide', 'player/body/coat_black', {def:35, move:.06});
setItem('abyss', 'boots', 'Abysscaller Sandals', 26, 'item/armour/glove2', 'player/boots/short_purple', {def:5, mag:8, move:.16});
setItem('abyss', 'helmet', 'Abysscaller Crown', 26, 'item/armour/headgear/hat1', 'player/head/wizard_bluegreen', {def:9, mag:15});
setItem('abyss', 'amulet', 'Abysscaller Pearl', 26, 'item/amulet/stone1_cyan', '', {mag:14});
setItem('abyss', 'armor', 'Abysscaller Robe', 26, 'item/armour/robe2', 'player/body/robe_cyan', {def:25, mag:20});
setItem('wail', 'boots', 'Wreckmourner Boots', 26, 'item/armour/glove5', 'player/boots/middle_gray', {def:6, mag:8, move:.16});
setItem('wail', 'helmet', 'Wreckmourner Cowl', 26, 'item/armour/headgear/helmet4', 'player/head/hood_gray', {def:10, mag:14});
setItem('wail', 'amulet', 'Wreckmourner Bell', 26, 'item/amulet/stone2_green', '', {mag:14});
setItem('wail', 'armor', 'Wreckmourner Robe', 26, 'item/armour/robe_ego2', 'player/body/robe_black_hood', {def:26, mag:19});
Object.assign(SET_DROP, {cinderbeard:['boots', 'helmet'], maren:['amulet', 'helmet'], ymmr:['armor', 'amulet']});
Object.assign(COLLECT, {
  coast: {n:'The Ashen Coast', w:'The Ashen Coast', coast:1, m:['cindercrab','corsair','drowned','harpy','cinderbeard'], b:{def:10}, t:'+#% armor'},
  salt:  {n:'The Sunken City', w:'Saltmere and what lies below', coast:1, m:['tideguard','singer','shark','eel','tidewalker','maren','lurker','palecrab','ymmr'], b:{dmg:8, spell:8}, t:'+#% weapon and spell damage'},
});
QUESTS.push(
  {m:'corsair', n:12, f:.15, gold:8000, item:['hp3',8], t:'The Salt Door', d:'Since the Architect fell silent, the old salt door in the Gate Court smells of the sea. Behind it lies a coast nobody has walked since the fire. Dead sailors guard it, and they are still furious. Find out why.'},
  {m:'drowned', n:14, f:.15, gold:9000, item:['mp3',8], t:'When the Tide Comes In', d:'The drowned walk ashore with every high tide. When the water pulls back, it leaves chests in the wet sand. Put the first ones to rest, and keep the second ones.'},
  {m:'cinderbeard', n:1, f:.25, gold:14000, item:['hp3',8], t:'Forty Ships', d:'The dragon burned the fleet before it burned anything else. One captain never let the ship go down. Board it, and take the bell. Something in the sea answers to it.'},
  {m:'tideguard', n:14, f:.2, gold:12000, item:['hp3',10], t:'Saltmere', d:'Ring the bell on the western shore and a stair rises out of the water. A whole city went down that stair to escape the fire. Its guards do not want visitors. Ask yourself what they are listening for.'},
  {m:'maren', n:1, f:.3, gold:20000, item:['mp3',10], t:'The Drowned Queen', d:'Queen Maren made a bargain with the sea to save her people. The sea kept its half. Free them.'},
  {m:'ymmr', n:1, f:.35, gold:40000, item:null, t:'What the Fire Was For', d:'Under the throne there is a way further down. The Architect did not burn the world because we grew too strong. It burned the world because something else was growing with us.'},
);
TITLES.push(
  {id:'captain', n:'Captain of Nothing', d:'Defeat Captain Cinderbeard', ok:p => p.killed.cinderbeard, at:{vit:6}},
  {id:'queen', n:'Queen\'s Mercy', d:'Defeat the Drowned Queen of Saltmere', ok:p => p.killed.maren, at:{main:8, vit:4}},
  {id:'ymmr', n:'The Light That Came Down', d:'Defeat Ymmr, the Hunger Below', ok:p => p.killed.ymmr, at:{main:14, vit:9}},
  {id:'beach', n:'Beachcomber', d:'Open 25 chests left by the tide', ok:p => (p.wrecks || 0) >= 25, at:{main:5}},
  {id:'logs2', n:'Keeper of the Whole Story', d:'Find all fourteen memories', ok:p => (p.notes || []).filter(i => i < 14).length >= 14, at:{main:8}},
);
NOTES.push(
  {t:'Memory 9: Harbor Master', d:'Forty ships, children first. The dragon came at noon. She flew over the town and the granary and the temple and touched none of them. Only the ships. As if somebody wanted us to stay on land.'},
  {t:'Memory 10: The Captain\'s Log', d:'She circled three times before she breathed. I have hunted whales. I know what it looks like when an animal is begging you to turn around.'},
  {t:'Memory 11: A Royal Notice', d:'The land is burning and the sea is listening. I have spoken with it, and it has offered us room. Saltmere goes down tomorrow at high tide. Bring a coat. Maren R.'},
  {t:'Memory 12: Somebody Small', d:'It is nice down here. We do not get any older. The big one sings at night, and Mother says not to listen. In the morning there is always one less at breakfast.'},
  {t:'Memory 13: The Pearl Diver', d:'I went under the palace and saw it turn over in its sleep. It grows when we grow. Every level, every battle won, anywhere in the world. We have been feeding it by getting better.'},
  {t:'Memory 14: The Rest of the Order', d:'ADDENDUM. THE CORRECTION IS NOT A PUNISHMENT. SUBJECT BELOW THE SHELF WAKES WHEN THE WORLD EXCEEDS ITS LIMIT. BURN THE SHIPS FIRST. LET NOTHING REACH IT. IF ANYONE EVER READS THIS: WE COULD NOT THINK OF ANOTHER WAY.'},
);
Object.assign(ZONES, {coast:['The Ashen Coast', ''], sunk:['Saltmere', ''], trench:['The Hunger Below', '']});

const nearFree = (m, seen, x, y) => { for (let r = 0; r < 9; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.max(Math.abs(i), Math.abs(j)) === r && m.in(x + i, y + j) && seen[m.i(x + i, y + j)] && !m.o[m.i(x + i, y + j)] && !m.portals.some(p => p.x === x + i && p.y === y + j) && !m.notes.some(p => p.x === x + i && p.y === y + j)) return [x + i, y + j]; return [x, y]; };
// Ett skepp på strand: skrov runt om, däck inuti, hål i sidan där det brast
const wreck = (m, x0, y0, len, half, holes) => { for (let i = 0; i <= len; i++) { const u = i / len, w = Math.max(0, Math.round(half * Math.min(1, Math.sqrt(Math.max(0, 1 - Math.pow((u - .42) / .62, 2))) * 1.08))); for (let j = -w; j <= w; j++) { const x = x0 + i, y = y0 + j, e = Math.abs(j) === w || i === 0 || i === len; m.set(x, y, 'D'); if (e && !holes.some(([a, b, r]) => Math.hypot(a - x, b - y) < r)) m.put(x, y, 'x/hull#', 2); } } };
function buildCoast() {
  const W = 100, H = 66, m = new GMap('coast', 'The Ashen Coast', W, H, 'A', false), R = rngFrom(1207), pick = a => a[R() * a.length | 0]; Object.assign(m, {ruin:1, base:COAST_LVL, notes:[], chests:[]});
  const sea = x => 45 + Math.sin(x / 11) * 3.4 + Math.sin(x / 4.7) * 1.2, grass = x => 27 + Math.sin(x / 7 + 2) * 3;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = sea(x); m.set(x, y, y > s + 6 ? 'w' : y > s ? 'W' : y < grass(x) ? 'a' : 'A'); const e = Math.min(x, W - 1 - x), t = m.gr(x, y); if (t !== 'w' && t !== 'W' && (y < 3 + (hv(x, 3) % 3) || e < 2 + hv(y, x < 9 ? 1 : 2) % 3)) m.put(x, y, 'x/cliff#', 2); else if (t === 'w' || t === 'W') { if (e < 2) m.set(x, y, 'w'); } else if (R() < (t === 'a' ? .1 : .022)) m.put(x, y, t === 'a' ? pick(BURNT) : pick(['dngn/statues/crumbled_column_4', 'dngn/statues/crumbled_column_6', 'x/burnt1']), t === 'a' ? 2 : 1); }
  // Klippor som bryter upp stranden, och den brända fiskebyn
  for (const [cx, cy, r] of [[30, 34, 3.4], [58, 37, 3], [44, 14, 5], [82, 24, 4], [13, 33, 3]]) m.rect(cx - 6, cy - 6, 13, 13, (x, y) => { if (m.in(x, y) && Math.hypot(x - cx, (y - cy) * 1.2) + hv(x, y) % 10 / 8 < r) m.put(x, y, 'x/cliff#', 2); });
  for (const [x, y, w, h, dx] of [[20, 18, 7, 5, 3], [32, 20, 6, 5, 2], [52, 21, 8, 6, 4], [66, 17, 6, 5, 3]]) { m.rect(x - 1, y - 1, w + 2, h + 2, (a, b) => m.set(a, b, 'a')); m.rect(x, y, w, h, (a, b, e) => { m.set(a, b, 'D'); if (e && hv(a, b) % 4 && !(a === x + dx && b === y + h - 1)) m.put(a, b, 'x/hull#', 2); }); }
  // Vraken. Det största är kaptenens
  wreck(m, 16, 41, 17, 3, [[24, 38, 2.2], [27, 44, 1.8]]); wreck(m, 42, 47, 15, 3, [[50, 44, 2.3], [45, 50, 1.6]]); wreck(m, 66, 42, 27, 7, [[72, 35, 2.8], [79, 49, 2.4], [66, 42, 1.6]]);
  for (const [x, y] of [[21, 41], [48, 47], [74, 42], [87, 42]]) m.put(x, y, 'dngn/statues/crumbled_column_1', 1);
  // Den gamla piren i väster, där trappan stiger ur havet
  m.rect(7, 40, 3, 17, (x, y) => { m.set(x, y, 'D'); }); m.rect(5, 55, 7, 5, (x, y) => m.set(x, y, 'D'));
  m.rect(47, 4, 7, 24, (x, y) => { if (x > 48 && x < 52) m.set(x, y, 'a'); else if (m.b[m.i(x, y)] > 1 && hv(x, y) % 2) m.set(x, y, 'a'); }); m.start = {x:50, y:8};
  m.portals.push({x:50, y:5, to:'surface', tx:COURT.p[4][0], ty:COURT.p[4][1] - 2, s:'dngn/gateways/stone_arch', n:'Back to Emberhold'}, {x:8, y:57, to:'sunk', s:'dngn/gateways/abyssal_stair', need:'bell', no:'The pier ends in dark water. Something down there is waiting for a bell.', n:'Saltmere'});
  const seen = m.reach(m.start.x, m.start.y); [[36, 38], [84, 42]].forEach(([x, y], i) => { const f = nearFree(m, seen, x, y); m.notes.push({x:f[0], y:f[1], i:8 + i}); });
  for (let g = 0; m.chests.length < 9 && g < 4000; g++) { const x = 4 + (R() * (W - 8) | 0), y = 40 + (R() * 18 | 0); if (seen[m.i(x, y)] && m.gr(x, y) === 'W' && !m.o[m.i(x, y)] && !m.chests.some(c => Math.hypot(c.x - x, c.y - y) < 8)) m.chests.push({x, y}); }
  m.spawn('cinderbeard', 80, 42); const free = (x, y) => Math.hypot(x - 80, y - 42) > 13 && Math.hypot(x - 50, y - 8) > 9 && !m.chests.some(c => c.x === x && c.y === y), beach = (x, y) => 'AWD'.includes(m.gr(x, y)) && y > 26;
  ruinPut(m, R, seen, 'corsair', 17, (x, y) => free(x, y)); ruinPut(m, R, seen, 'cindercrab', 14, (x, y) => free(x, y) && beach(x, y)); ruinPut(m, R, seen, 'drowned', 14, (x, y) => free(x, y) && y > 36); ruinPut(m, R, seen, 'harpy', 11, (x, y) => free(x, y) && y < 34);
  for (const s of m.spawns) s.b = MONSTERS[s.m].lvl; return m;
}
function buildSunk() {
  const m = new GMap('sunk', 'Saltmere', 72, 66, 'Z', true), R = rngFrom(88), pick = a => a[R() * a.length | 0]; Object.assign(m, {ruin:1, lit:1, sea:1, base:COAST_LVL, notes:[]});
  for (let i = 0; i < m.g.length; i++) { m.o[i] = 'x/abyss#'; m.b[i] = 2; }
  // Torg och kvarter: runda torg med mosaik, raka gator av sten och husen i marmor där taken fallit in
  const sq = [[36, 57, 7], [15, 48, 8], [57, 47, 8], [36, 38, 8], [13, 27, 8], [59, 26, 8], [36, 14, 11]]; const dig = (x, y, g) => { if (x > 0 && y > 0 && x < m.w - 1 && y < m.h - 1) m.set(x, y, g); };
  const street = (a, b) => { let [x, y] = sq[a]; const [tx, ty] = sq[b]; const s = g => { for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (m.b[m.i(x + i, y + j)]) dig(x + i, y + j, Math.max(Math.abs(i), Math.abs(j)) < 2 ? 'R' : 'Z'); }; while (y !== ty && Math.abs(y - ty) > Math.abs(x - tx) / 3) { s(); y += Math.sign(ty - y); } while (x !== tx) { s(); x += Math.sign(tx - x); } while (y !== ty) { s(); y += Math.sign(ty - y); } };
  for (const [cx, cy, r] of sq) m.rect(cx - r - 2, cy - r - 2, r * 2 + 5, r * 2 + 5, (x, y) => { const d = Math.hypot(x - cx, (y - cy) * 1.12) + hv(x, y) % 10 / 9; if (d < r + 1) dig(x, y, d < r - 1.6 ? 'R' : 'Z'); });
  for (const [a, b] of [[0, 1], [0, 2], [0, 3], [1, 4], [2, 5], [3, 1], [3, 2], [4, 6], [5, 6], [4, 3], [5, 3]]) street(a, b);
  for (const [x, y, w, h, dx, dy] of [[9, 44, 6, 6, 5, 3], [56, 43, 7, 6, 0, 3], [8, 22, 6, 6, 5, 3], [59, 21, 6, 6, 0, 3]]) m.rect(x, y, w, h, (a, b, e) => { m.set(a, b, 'R'); if (e && (hv(a, b) % 6 || a === x || b === y) && !(a === x + dx && b === y + dy)) m.put(a, b, 'dngn/wall/marble_wall#', 2); });
  for (const [cx, cy, r] of sq.slice(1)) for (let k = 0; k < 6; k++) { const a = k * 1.047 + .5, x = Math.round(cx + Math.cos(a) * (r - 2)), y = Math.round(cy + Math.sin(a) * (r - 2.4)); if (!m.solid(x, y) && [-1, 0, 1].every(i => [-1, 0, 1].every(j => !m.solid(x + i, y + j)))) m.put(x, y, pick(['dngn/statues/crumbled_column_1', 'dngn/statues/crumbled_column_2', 'dngn/statues/statue_mermaid', 'dngn/wall/crystal_wall_cyan', 'dngn/statues/statue_snail']), 1); }
  m.put(36, 38, 'dngn/sparkling_fountain', 1); m.put(33, 6, 'dngn/statues/statue_mermaid', 1); m.put(39, 6, 'dngn/statues/statue_mermaid', 1); m.start = {x:36, y:58};
  m.portals.push({x:36, y:61, to:'coast', tx:8, ty:54, s:'dngn/gateways/return_depths', n:'Up to the pier'}, {x:36, y:5, to:'trench', if:'maren', s:'dngn/gateways/enter_abyss1', n:'The way further down'}); m.rect(34, 59, 5, 4, (x, y) => { if (m.solid(x, y)) m.set(x, y, 'R'); }); m.rect(35, 4, 3, 3, (x, y) => m.set(x, y, 'R'));
  const seen = m.reach(36, 58); [[15, 52], [12, 30], [62, 30]].forEach(([x, y], i) => { const f = nearFree(m, seen, x, y); m.notes.push({x:f[0], y:f[1], i:10 + i}); });
  m.spawn('maren', 36, 13); const free = (x, y) => Math.hypot(x - 36, y - 13) > 14 && Math.hypot(x - 36, y - 58) > 8;
  for (const [k, n] of [['tideguard', 19], ['singer', 10], ['shark', 13], ['eel', 10], ['tidewalker', 9]]) ruinPut(m, R, seen, k, n, free); for (const s of m.spawns) s.b = MONSTERS[s.m].lvl; return m;
}
function buildTrench() {
  const m = new GMap('trench', 'The Hunger Below', 44, 56, 'Z', true), R = rngFrom(9); Object.assign(m, {ruin:1, lit:1, sea:1, base:COAST_LVL, notes:[]}); for (let i = 0; i < m.g.length; i++) { m.o[i] = 'x/abyss#'; m.b[i] = 2; }
  for (let y = 52; y > 20; y--) { const cx = Math.round(22 + Math.sin(y / 5) * 7), r = 3 + hv(y, 5) % 3; for (let x = cx - r; x <= cx + r; x++) m.set(x, y, 'Z'); } m.rect(6, 1, 33, 27, (x, y) => { if (Math.hypot(x - 22, (y - 14) * 1.12) + hv(x, y) % 10 / 9 < 13) m.set(x, y, Math.hypot(x - 22, y - 14) < 7 ? 'R' : 'Z'); });
  m.start = {x:Math.round(22 + Math.sin(50 / 5) * 7), y:50}; m.portals.push({x:Math.round(22 + Math.sin(52 / 5) * 7), y:52, to:'sunk', tx:36, ty:8, s:'dngn/gateways/exit_abyss', n:'Up to Saltmere'}, {x:22, y:5, to:'hull', if:'ymmr', s:'dngn/gateways/portal_rotated', n:'The Lantern'}); const seen = m.reach(m.start.x, m.start.y), f = nearFree(m, seen, 22, 30); m.notes.push({x:f[0], y:f[1], i:13});
  m.spawn('ymmr', 22, 12); const free = (x, y) => y > 28 && y < 47; ruinPut(m, R, seen, 'lurker', 7, free); ruinPut(m, R, seen, 'palecrab', 6, free); for (const s of m.spawns) s.b = MONSTERS[s.m].lvl; return m;
}

Object.assign(G, {
  // ---------- Tidvattnet ----------
  tide() { const t = this.time % TIDE_T; return t < TIDE.low ? 0 : t < TIDE.low + TIDE.up ? (t - TIDE.low) / TIDE.up : t < TIDE.low + TIDE.up + TIDE.high ? 1 : 1 - (t - TIDE.low - TIDE.up - TIDE.high) / TIDE.down; }, // 0 = ebb, 1 = flod
  wading(a) { return !!this.map.chests && this.tide() > .6 && this.map.gr(a.x, a.y) === 'W'; },
  tideTick() {
    const M = this.map; if (!M.chests) return; const q = this.time % TIDE_T, st = q < TIDE.low ? 0 : q < TIDE.low + TIDE.up ? 1 : q < TIDE_T - TIDE.down ? 2 : 3, was = this.tideS; this.tideS = st; if (was === undefined || was === st || this.tideM !== M) { this.tideM = M; return; } const p = this.p;
    if (st === 1) { this.say('The tide is coming in. The drowned walk with it.', '#9fd8ff'); snd('warn'); }
    if (st === 2) { let n = 0; for (const [x, y] of this.around(p.x, p.y, 8).sort(() => Math.random() - .5)) { if (n >= 3) break; if (M.gr(x, y) !== 'W' || cheb({x, y}, p) < 3 || !this.free(x, y) || this.mons.length > 80) continue; const m = this.spawnAt({m:'drowned', lvl:MONSTERS.drowned.lvl + M.off, x, y}); if (m) { m.aggro = true; m.seen = 8; m.sp = {x, y}; n++; } } }
    if (st === 0) { for (const c of M.chests) c.got = 0; this.say('The tide pulls back. Something glints in the wet sand.', '#ffe08a'); this.dirty = true; }
  },
  chestAt(x, y) { return this.map.chests && this.map.chests.find(c => c.x === x && c.y === y && !c.got); },
  openChest(c) { // det som havet lämnat kvar
    const p = this.p, L = this.map.lvl + 1; if (this.tide() > .6) return this.say('The chest is under water. Wait for the tide.', '#9fd8ff'); c.got = 1; p.wrecks = (p.wrecks || 0) + 1; snd('coin'); snd('quest'); this.addFx('misc/halo', c.x, c.y, .5);
    const items = [{id:'gold', n:Math.round(L * rnd(14, 26) * (1 + p.k.gold / 100))}]; this.addMat(['hide', 'bone', 'iron'][rint(0, 2)], rint(3, 7), c); if (Math.random() < .5) this.addMat('ember', rint(1, 3), c, .65); if (Math.random() < .3) items.push({id:Math.random() < .5 ? 'hp3' : 'gem', n:1, up:0}); if (Math.random() < .3) { const id = this.randomGear({lvl:L}); if (id) items.push(this.forgeLoot(id, 'elite', L)); } if (Math.random() < .04) { const s = this.setPiece(SET_SLOTS, 3, L); if (s) items.push(s); }
    const l = {x:c.x, y:c.y, map:this.map.id, t:this.time, items}; this.loot.set(this.map.id + ':' + this.map.i(c.x, c.y), l); this.pickup(l); this.titles(null); this.dirty = true;
  },
  // ---------- Bossarnas nya grepp ----------
  flood(m, dmg) { // allt fylls utom tre fickor med luft, en av dem alltid nära
    const p = this.p, ok = this.around(p.x, p.y, 6).filter(([x, y]) => !this.map.solid(x, y) && cheb({x, y}, m) > 1 && this.map.los(p.x, p.y, x, y)), pk = []; ok.sort(() => Math.random() - .5); const near = ok.find(([x, y]) => { const d = cheb({x, y}, p); return d >= 2 && d <= 3; }) || [p.x, p.y]; pk.push(near); for (const q of ok) { if (pk.length > 2) break; if (pk.every(a => Math.hypot(a[0] - q[0], a[1] - q[1]) > 4)) pk.push(q); }
    this.hazard(this.around(p.x, p.y, 9, true).filter(([x, y]) => !pk.some(q => cheb({x, y}, {x:q[0], y:q[1]}) <= 1)), 2.1, dmg, 'is', m, 'effect/cloud_blue_smoke'); this.pockets = pk.map(([x, y]) => ({x, y, t:this.time + 2.2}));
  },
  arms(m, dmg) { // armar som slår upp ur golvet, i två omgångar
    const p = this.p, hit = () => { const T = new Map(), add = (x, y) => { for (const [a, b] of [[x, y], [x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) T.set(a + ',' + b, [a, b]); }; add(p.x, p.y); for (let i = 0; i < 7; i++) add(p.x + rint(-6, 6), p.y + rint(-5, 5)); const l = [...T.values()]; this.hazard(l, 1.15, dmg, 'fysisk', m, 'mon/aquatic/swamp_worm'); }; hit(); this.later.push({t:1.5, f:() => m.hp > 0 && m.aggro && hit()});
  },
  coastKill(m) { if (m.k === 'ymmr' && !this.p.deepEnd) { this.p.deepEnd = 1; this.save(); this.event && this.event('deepend'); } },
});
