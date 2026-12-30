// The Lantern: stjärnskeppet under havet. Fyra däck, konsoler som väcker skeppet (och larmet), och det som följde med från rymden.
'use strict';
Object.assign(GROUND, {
  P:{s:'x/plate#', c:'#4a5563'}, O:{s:'x/hotplate#', c:'#5d4638'}, G:{s:'x/greenplate#', c:'#3f6a3a'}, V:{s:'x/stars#', c:'#0a0d22', block:1}, X:{s:'x/plasma#', c:'#39c7e8', block:1}, N:{s:'x/navplate#', c:'#39406b'},
});
const SHIP_LVL = 30;
Object.assign(MONSTERS, {
  loader:   {n:'Cargo Loader', lvl:30, s:'mon/nonliving/iron_golem', hp:900, dmg:[60,90], int:1.9, spd:2.4, sight:6, res:{fysisk:.75,gift:0,energi:1.35}, slam:{r:1,cd:7,wind:1.1,dmg:170}, say:['THIS SIDE UP.','CARGO DOES NOT WALK.'], loot:[['hp3',.12]]},
  crewman:  {n:'Changed Crewman', lvl:30, s:'mon/vault/deformed_human', hp:600, dmg:[58,86], int:1.5, spd:3, sight:7, pack:1, res:{gift:.5,eld:1.2}, say:['Level forty. Level forty-one.','I had a name before the number.','Is it still behind us?'], loot:[['hp3',.1]]},
  crawler:  {n:'Hull Crawler', lvl:30, s:'mon/animals/orb_spider', hp:480, dmg:[50,76], int:1.1, spd:4.1, sight:8, elem:'gift', res:{gift:0,is:1.25}, loot:[['mp3',.1]]},
  drifter:  {n:'Star Drifter', lvl:31, s:'mon/abyss/starcursed_mass', hp:560, dmg:[54,80], int:1.8, spd:2.5, sight:8, rng:5, keep:4, proj:'effect/magic_dart#', elem:'energi', boom:130, res:{gift:0,energi:.3,fysisk:1.2}, loot:[['gem',.12]]},
  tender:   {n:'Garden Tender', lvl:31, s:'mon/fungi_plants/vine_stalker', hp:680, dmg:[60,90], int:1.4, spd:3.4, sight:7, leech:.25, res:{gift:0,eld:1.4}, say:['Do not step on the seedlings.','You would make good soil.'], loot:[['hp3',.12]]},
  puffcap:  {n:'Choking Cap', lvl:31, s:'mon/fungi_plants/deathcap', hp:520, dmg:[52,78], int:1.7, spd:2.8, sight:6, elem:'gift', boom:140, res:{gift:0,eld:1.4}, loot:[['mp3',.12]]},
  botanist: {n:'Changed Botanist', lvl:32, s:'mon/vault/deformed_elf', hp:540, dmg:[56,84], int:1.8, spd:2.8, sight:8, rng:5, keep:4, proj:'effect/sting#', elem:'gift', healer:210, res:{gift:0,eld:1.3}, say:['It grew a hand\'s width in an hour.','Everything here is doing so well.'], loot:[['mp3',.15]]},
  creeper:  {n:'Night Creeper', lvl:32, s:'mon/fungi_plants/plant_demonic', hp:760, dmg:[62,92], int:1.8, spd:2.5, sight:7, elem:'mork', res:{gift:0,eld:1.35,is:.8}, slam:{r:1,cd:6,wind:1,dmg:175,at:'player',fx:'effect/cloud_black_smoke'}, loot:[['gem',.12]]},
  oriel:    {n:'Oriel, the Last Gardener', lvl:32, boss:1, big:2.5, s:'mon/fungi_plants/treant', hp:12500, dmg:[78,116], int:1.7, spd:2.4, sight:11, elem:'gift', res:{gift:0,eld:1.3}, slam:{r:2,cd:7,wind:1.2,dmg:200}, summon:{m:'puffcap',n:2,cd:22}, phases:[{at:.75, do:'bloom', n:'Seeds from home', t:'Seeds land all around you and burst, one after another. Move between them!', say:'LOOK HOW QUICKLY THEY GROW.'}, {at:.5, do:'wards', k:3, n:'Heartwood', t:'Oriel is shielded. Break the Soul Wards at the roots!', say:'I ONLY WANTED ONE GREEN THING.'}, {at:.25, do:'roots', n:'Roots', t:'Roots split the deck in lines. Stand between them!', say:'STAY. STAY AND GROW.', set:{int:.8}}], say:['You are standing in the lettuce.','Everything I plant wants to live.'], loot:[['pass',1],['hp3',1],['gem',1]]},
  welder:   {n:'Welding Drone', lvl:32, s:'mon/nonliving/battlesphere', hp:460, dmg:[52,78], int:1.4, spd:3.8, sight:8, rng:4, keep:3, proj:'effect/magic_dart#', elem:'energi', res:{gift:0,energi:0,is:1.3}, loot:[['mp3',.12]]},
  stoker:   {n:'Furnace Frame', lvl:33, s:'mon/nonliving/iron_elemental', hp:920, dmg:[64,96], int:1.8, spd:2.5, sight:6, elem:'eld', res:{fysisk:.8,eld:.1,gift:0,is:1.4}, breath:{len:3,cd:7,wind:1,dmg:180}, say:['PRESSURE: HIGH.','STAND CLEAR OF THE DOORS.'], loot:[['hp3',.12]]},
  engineer: {n:'Changed Engineer', lvl:33, s:'mon/vault/deformed_orc', hp:720, dmg:[62,94], int:1.6, spd:3, sight:7, res:{eld:.6,gift:.5,is:1.2}, slam:{r:1,cd:6,wind:1,dmg:180}, say:['She will fly again. She has to.','Hand me the... no. Give me the arm.'], loot:[['hp3',.12]]},
  flare:    {n:'Loose Flare', lvl:33, s:'mon/nonliving/fire_elemental', hp:500, dmg:[58,88], int:1.2, spd:3.9, sight:7, elem:'eld', boom:140, res:{eld:0,gift:0,is:1.45}, loot:[['gem',.12]]},
  foreman:  {n:'Foreman Nine', lvl:33, boss:1, big:2.3, s:'x/foreman', hp:13800, dmg:[82,122], int:1.7, spd:2.7, sight:11, elem:'eld', res:{eld:.2,gift:0,energi:.8,is:1.25}, slam:{r:2,cd:7,wind:1.2,dmg:205}, summon:{m:'welder',n:2,cd:22}, phases:[{at:.75, do:'sweep', n:'Cutting beam', t:'A beam turns around the Foreman like a clock hand. Step across behind it!', say:'SHIFT NINE BEGINS.'}, {at:.5, do:'grid', n:'Vent the core', t:'The floor burns in stripes. Find the dark lane and stand in it!', say:'VENTING.'}, {at:.25, do:'sweep', n:'Overtime', t:'Two beams now. Keep turning with them!', say:'NO ONE GOES HOME UNTIL SHE FLIES.', set:{int:.85, arms:2}}], say:['YOU ARE LATE FOR YOUR SHIFT.','ONE THOUSAND AND NINE YEARS WITHOUT AN ACCIDENT.'], loot:[['hp3',1],['mp3',1],['gem',1]]},
  officer:  {n:'Changed Officer', lvl:34, s:'mon/demonspawn/torturous', hp:660, dmg:[62,94], int:1.7, spd:3, sight:9, rng:6, keep:4, proj:'effect/frost#', elem:'is', res:{is:.3,eld:1.25}, say:['Course unchanged.','The Captain is not to be disturbed.'], loot:[['mp3',.12]]},
  guard9:   {n:'Bridge Guard', lvl:34, s:'mon/vault_guard', hp:980, dmg:[68,102], int:1.7, spd:2.8, sight:7, res:{fysisk:.75,gift:0,energi:1.3}, slam:{r:1,cd:7,wind:1,dmg:190}, say:['Your level is insufficient.','No passengers beyond this point.'], loot:[['hp3',.15]]},
  stowaway: {n:'Stowaway', lvl:34, s:'mon/aberr/unseen_horror', hp:600, dmg:[64,98], int:1.1, spd:4.2, sight:8, leech:.2, elem:'mork', res:{gift:0,energi:1.25}, loot:[['gem',.12]]},
  reacher:  {n:'Reaching Dark', lvl:34, s:'mon/abyss/tentacled_starspawn', hp:820, dmg:[64,96], int:1.9, spd:2.3, sight:7, elem:'mork', res:{gift:0,is:.6,eld:1.3}, slam:{r:1,cd:6,wind:1,dmg:190,at:'player',fx:'effect/cloud_black_smoke'}, loot:[['gem',.12]]},
  captain:  {n:'Captain Ilva', lvl:35, boss:1, big:2, s:'mon/entropy_weaver', hp:16500, dmg:[86,128], int:1.6, spd:2.9, sight:12, rng:5, proj:'effect/magic_dart#', elem:'energi', res:{gift:0,energi:.6,mork:.8}, slam:{r:1,cd:5,wind:1,dmg:205,at:'player',fx:'effect/cloud_neg#'}, summon:{m:'stowaway',n:1,cd:22}, phases:[{at:.8, do:'breathe', n:'It breathes', t:'When it breathes in, run away. When it breathes out, stand close!', say:'DO YOU HEAR IT? IT HAS BEEN SO PATIENT.'}, {at:.5, do:'wards', k:4, n:'The night watch', t:'The crew still protects the Captain. Break the Soul Wards!', say:'ALL HANDS. ONE LAST WATCH.'}, {at:.3, do:'breathe', n:'What Followed', t:'That was never the Captain. In: run away. Out: stand close!', say:'LITTLE LIGHT. THERE YOU ARE.', set:{int:.8, spd:1.1, s:'mon/abyss/wretched_star', n:'What Followed', big:2.7}}], say:['We are still on course.','I should have asked who turns it on.'], loot:[['hp3',1],['mp3',1],['gem',1]]},
});
// Svårigheten på skeppet ändras här (mäts med SKEPP=1 tests/bot.js)
const SHIP_X = {hp:3.6, boss:5.2, dmg:1.5}, SHIP_M = ['loader','crewman','crawler','drifter','tender','puffcap','botanist','creeper','oriel','welder','stoker','engineer','flare','foreman','officer','guard9','stowaway','reacher','captain'];
for (const k of SHIP_M) { const d = MONSTERS[k], x = SHIP_X.dmg; d.ship = 1; d.hp = Math.round(d.hp * (d.boss ? SHIP_X.boss : SHIP_X.hp)); d.dmg = d.dmg.map(v => Math.round(v * x)); for (const a of ['slam', 'breath']) if (d[a]) d[a].dmg = Math.round(d[a].dmg * x); if (d.boom) d.boom *= x; if (d.healer) d.healer *= 2; }
for (const [k, l] of Object.entries({hide:['crawler','tender','puffcap','creeper','oriel','stowaway','reacher'], bone:['crewman','botanist','engineer','officer','captain','drifter'], iron:['loader','welder','stoker','flare','foreman','guard9']})) for (const m of l) MAT_OF[m] = k;
Object.assign(ITEMS, {
  pass:   {n:'Gardener\'s Pass', slot:'key', price:0, icon:'item/misc/misc_stone', d:'opens the lift down to the Engine Room of the Lantern'},
  lwar:   {n:'Keel of the Lantern', slot:'weapon', type:'melee', atk:78, spd:1.6, rng:1, two:1, leech:.05, price:28000, lvl:32, uniq:1, icon:'item/weapon/triple_sword2', doll:'player/hand1/triple_sword2', perk:{khp:3, low:8}, perkT:'Each kill restores 3% of your health, and you take 8% less damage below 35% health'},
  lbow:   {n:'First Light', slot:'weapon', type:'bow', atk:61, spd:1.5, rng:7, two:1, crit:7, price:28000, lvl:32, uniq:1, icon:'item/weapon/artefact/urand_punk', doll:'player/hand1/arbalest_four', perk:{open:30, critd:15}, perkT:'Deal 30% more damage to enemies at full health, and critical hits deal 15% more'},
  lstaff: {n:'The Captain\'s Last Order', slot:'weapon', type:'staff', atk:47, spd:1.35, rng:6, two:1, mag:19, elem:'energi', price:28000, lvl:32, uniq:1, icon:'item/staff/staff08', doll:'player/hand1/staff_fancy', perk:{cdr:8, critd:15}, perkT:'Skills are ready 8% sooner, and critical hits deal 15% more'},
  lscythe:{n:'Garden Shears', slot:'weapon', type:'staff', atk:47, spd:1.35, rng:6, two:1, mag:19, elem:'mork', price:28000, lvl:32, uniq:1, icon:'item/weapon/artefact/spwpn_scythe_of_curses', doll:'player/hand1/scythe', perk:{mdmg:15, khp:2}, perkT:'Your dead hit 15% harder, and each kill restores 2% of your health'},
});
const SHIP_W = {warrior:'lwar', hunter:'lbow', mage:'lstaff', necro:'lscythe'};
Object.assign(SETS, {
  keel:  {of:'warrior', ship:1, n:'Keelforged', b:{2:{def:20, hp:14}, 4:{dmg:46, low:18}}, t:{2:'+20% armor and +14% maximum health', 4:'+46% weapon damage, and take 18% less damage below 35% health'}},
  voyage:{of:'hunter', ship:1, n:'Voidrunner', b:{2:{crit:9, dodge:7}, 4:{dmg:46, frenzy:5}}, t:{2:'+9% critical chance, and you dodge 7% more attacks', 4:'+46% weapon damage, and each kill gives 5% attack speed, up to five times'}},
  orbit: {of:'mage', ship:1, n:'Starwoven', b:{2:{spell:19, hp:10}, 4:{spell:44, cdr:10}}, t:{2:'+19% spell damage and +10% maximum health', 4:'+44% spell damage, and skill cooldowns are 10% shorter'}},
  sleep: {of:'necro', ship:1, n:'Ninth Watch', b:{2:{spell:17, khp:2}, 4:{spell:42, mcap:1}}, t:{2:'+17% spell damage, and each kill restores 2% of your health', 4:'+42% spell damage, and room for one more servant, meal or soul'}},
});
setItem('keel', 'boots', 'Keelforged Treads', 31, 'item/armour/boots2_jackboots', 'player/boots/middle_gold', {def:11, move:.18});
setItem('keel', 'helmet', 'Keelforged Visor', 31, 'item/armour/headgear/helmet_art1', 'player/head/full_gold', {def:21});
setItem('keel', 'amulet', 'Keelforged Bolt', 31, 'item/amulet/cameo_orange', '', {def:10, crit:7});
setItem('keel', 'armor', 'Keelforged Plate', 31, 'item/armour/quicksilver_dragon_scale_mail', 'player/body/dragonarm_quicksilver', {def:52});
setItem('voyage', 'boots', 'Voidrunner Boots', 31, 'item/armour/boots3_stripe', 'player/boots/pj', {def:9, move:.26});
setItem('voyage', 'helmet', 'Voidrunner Mask', 31, 'item/armour/headgear/helmet_ego2', 'player/head/ninja_black', {def:16, crit:7});
setItem('voyage', 'amulet', 'Voidrunner Lens', 31, 'item/amulet/stone3_magenta', '', {crit:14});
setItem('voyage', 'armor', 'Voidrunner Suit', 31, 'item/armour/shadow_dragon_scale_mail', 'player/body/dragonarm_shadow', {def:43, move:.07});
setItem('orbit', 'boots', 'Starwoven Slippers', 31, 'item/armour/glove2', 'player/boots/blue_gold', {def:6, mag:10, move:.17});
setItem('orbit', 'helmet', 'Starwoven Halo', 31, 'item/armour/headgear/helmet_ego4', 'player/head/etheric_cage', {def:11, mag:18});
setItem('orbit', 'amulet', 'Starwoven Comet', 31, 'item/amulet/crystal_green', '', {mag:17});
setItem('orbit', 'armor', 'Starwoven Robe', 31, 'item/armour/robe_ego1', 'player/body/robe_white_blue', {def:31, mag:24});
setItem('sleep', 'boots', 'Ninth Watch Boots', 31, 'item/armour/glove5', 'player/boots/middle_ybrown', {def:7, mag:10, move:.17});
setItem('sleep', 'helmet', 'Ninth Watch Hood', 31, 'item/armour/headgear/hat3', 'player/head/hood_black2', {def:12, mag:17});
setItem('sleep', 'amulet', 'Ninth Watch Timepiece', 31, 'item/amulet/stone1_pink', '', {mag:17});
setItem('sleep', 'armor', 'Ninth Watch Coat', 31, 'item/armour/robe_art2', 'player/body/robe_black_gold', {def:32, mag:23});
Object.assign(SET_DROP, {oriel:['boots', 'helmet'], foreman:['amulet', 'boots'], captain:['armor', 'amulet']});
Object.assign(COLLECT, {
  lantern: {n:'The Lantern', w:'The Broken Hull and the Garden', ship:1, m:['loader','crewman','crawler','drifter','tender','puffcap','botanist','creeper','oriel'], b:{hp:8}, t:'+#% maximum health'},
  bridge:  {n:'The Ninth Watch', w:'The Engine Room and the Bridge', ship:1, m:['welder','stoker','engineer','flare','foreman','officer','guard9','stowaway','reacher','captain'], b:{dmg:10, spell:10}, t:'+#% weapon and spell damage'},
});
QUESTS.push(
  {m:'loader', n:12, f:.15, gold:18000, item:['hp3',10], t:'A Light That Answers', d:'With the Hunger dead, the seabed has settled, and there is a ship under it. Not one of the forty. This one never touched water until it fell. A lamp inside has started to blink, and a door of light stands in the Gate Court. Step through it.'},
  {m:'crewman', n:16, f:.15, gold:20000, item:['mp3',10], t:'Forty Awake', d:'The ship is called the Lantern. Its crew is still aboard, and still leveling. Switch on the consoles if you find them. The ship will take you for a burglar, but every deck you wake makes you stronger.'},
  {m:'oriel', n:1, f:.25, gold:30000, item:['hp3',10], t:'One Green Thing', d:'Somebody brought seeds from home and planted them where the System could see. Now the whole deck is a forest, and the gardener is in the middle of it. Oriel carries the pass to the lift.'},
  {m:'stoker', n:14, f:.2, gold:26000, item:['hp3',10], t:'Below Decks', d:'The engines have been running for a thousand years with nowhere to go. Machines feed them, and burn whoever tries to stop it. Cool them down.'},
  {m:'foreman', n:1, f:.3, gold:42000, item:['mp3',10], t:'Shift Nine', d:'Foreman Nine was told to keep the ship ready until the Captain gives the word. The word never came. Relieve the Foreman of duty, and the way to the bridge opens.'},
  {m:'captain', n:1, f:.35, gold:80000, item:null, t:'Who Turns It On', d:'Captain Ilva has stood on the bridge since the night the ship fell. Something is standing there too. It followed the ship across the dark, and Ymmr was only the part of it that fell in the sea.'},
);
TITLES.push(
  {id:'oriel', n:'Green Thumb', d:'Defeat Oriel, the Last Gardener', ok:p => p.killed.oriel, at:{vit:8}},
  {id:'foreman', n:'Union Representative', d:'Defeat Foreman Nine', ok:p => p.killed.foreman, at:{main:10, vit:5}},
  {id:'lantern', n:'The Light That Went Up', d:'Defeat what stood on the bridge of the Lantern', ok:p => p.killed.captain, at:{main:18, vit:12}},
  {id:'power', n:'Chief Engineer', d:'Switch on all nine consoles on the Lantern', ok:p => (p.cons || []).length >= 9, at:{main:8}},
  {id:'logs3', n:'The Tenth Watch', d:'Read all seven logs on the Lantern', ok:p => (p.notes || []).filter(i => i >= 14 && i < 21).length >= 7, at:{main:10}},
);
NOTES.push(
  {t:'Log 1: The Lantern, Day 1', d:'Nine thousand asleep, forty awake. We left with the windows dark so that nobody would see us go. We do not talk about what we are leaving. The children call it the Quiet.'},
  {t:'Log 2: Quartermaster', d:'Hold four: the machine from the broken world. It is on no list. The Captain says it taught its people to be strong, and that it can teach us too. I asked where those people are now. The Captain said that was a good question.'},
  {t:'Log 3: The Gardener', d:'Planted the first seed from home today. It grew a hand\'s width in an hour, and a small number appeared above it. Level 1. I laughed. I should not have laughed.'},
  {t:'Log 4: The Ship\'s Doctor', d:'The crew grows stronger every week, and stranger. They tell me their numbers before they tell me their names. Two of them have stopped telling me their names.'},
  {t:'Log 5: Second Engineer', d:'There is something in our wake. It only comes closer when somebody levels. I checked it eleven times before I went to the Captain. The Captain already knew.'},
  {t:'Log 6: Navigator', d:'We are going down. There is a city on the coast below us, with lamps in every window. If we hit the sea, maybe it follows us into the deep and leaves them be. Somebody there will find the machine. I hope they are kinder with it than we were.'},
  {t:'Log 7: Captain Ilva', d:'We never built the System. We found it, still running, on a world with nobody left on it. There are maps inside. So many worlds, all broken the same way. If you can read this, you are strong enough to ask what we never dared to ask. Who turns it on?'},
);
Object.assign(ZONES, {hull:['The Broken Hull', ''], garden:['The Overgrown Garden', ''], engine:['The Engine Room', ''], bridge:['The Bridge', '']});
Object.assign(PARENT, {hull:'surface', garden:'hull', engine:'garden', bridge:'engine'});
if (typeof SONGS !== 'undefined') { Object.assign(SONGS, {
  hull:  {bpm:54, root:48, sc:'moll', ch:[0,0,5,3, 0,6,5,4], mel:'4------- ....7--- 5------- ....3--- 4------- ....9--- 7---5--- 4-------', bas:'0-------', tr:'t...t...', tr2:'k..t.k.s', lead:'bell', pad:'dark', lv:.1, pv:.08, bv:.14, eko:.95},
  garden:{bpm:72, root:55, sc:'lyd', ch:[0,1,4,0, 5,1,4,0], mel:'0.2.4-7- 6-4-.... 0.2.4-9- 8-6-.... 7-6-4-2- 1-2-.... 4.2.1.0- ........', bas:'0---4---', tr:'........', tr2:'k..h.ks.', lead:'flute', pad:'warm', lv:.1, pv:.06, bv:.11, eko:.75},
  engine:{bpm:108, root:43, sc:'frig', ch:[0,0,1,1, 0,0,3,1], mel:'0.0.4.0. 5.4.0... 1.1.5.1. 6.5.1... 0.0.4.0. 7.5.4... 3.5.7.5. 4.1.0...', bas:'0.0.0.00', tr:'k..t.k.t', tr2:'k.tks.kt', lead:'synth', pad:'dark', lv:.08, pv:.06, bv:.18, eko:.4},
  bridge:{bpm:60, root:45, sc:'moll', ch:[0,5,3,4, 0,5,1,4], mel:'7------- 9---7--- 5------- 4-----.. 7------- 11---9--- 8------- 4-------', bas:'0-------', tr:'........', tr2:'k...k.s.', lead:'organ', pad:'choir', lv:.07, pv:.09, bv:.15, eko:.95},
}); for (const k of ['hull', 'garden', 'engine', 'bridge']) SONGS[k].m = M_ROW(SONGS[k].mel); }

// ---------- Däcken ----------
const DECKS = ['hull', 'garden', 'engine'], DECK_B = {hull:{hp:4}, garden:{def:6}, engine:{dmg:4, spell:4}}, DECK_T = {hull:'+4% maximum health', garden:'+6% armor', engine:'+4% weapon and spell damage'}, LOCK_T = 300; // sekunder tills skåpen fyllts på
const deckMap = (id, n, w, h, wall) => { const m = new GMap(id, n, w, h, 'P', true); Object.assign(m, {ruin:1, ship:1, lit:1, base:SHIP_LVL, notes:[], chests:[], cons:[]}); for (let i = 0; i < m.g.length; i++) { m.o[i] = wall; m.b[i] = 2; } return m; };
const hall = (m, x1, y1, x2, y2, g, r = 1) => { let x = x1, y = y1; const d = () => { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (x + i > 0 && y + j > 0 && x + i < m.w - 1 && y + j < m.h - 1 && m.b[m.i(x + i, y + j)]) m.set(x + i, y + j, g); }; d(); while (x !== x2) { x += Math.sign(x2 - x); d(); } while (y !== y2) { y += Math.sign(y2 - y); d(); } };
const place = (m, seen, notes, cons, deck) => { for (const [x, y, i] of notes) { const f = nearFree(m, seen, x, y); m.notes.push({x:f[0], y:f[1], i}); } cons.forEach(([x, y], i) => { const f = nearFree(m, seen, x, y); m.cons.push({x:f[0], y:f[1], i:DECKS.indexOf(deck) * 3 + i}); }); };
const lockers = (m, R, seen, n) => { for (let g = 0; m.chests.length < n && g < 6000; g++) { const x = R() * m.w | 0, y = R() * m.h | 0; if (seen[m.i(x, y)] && !m.o[m.i(x, y)] && y > 0 && m.solid(x, y - 1) && !m.solid(x, y + 1) && !m.chests.some(c => Math.hypot(c.x - x, c.y - y) < 9) && !m.portals.some(c => cheb(c, {x, y}) < 3) && !m.cons.some(c => cheb(c, {x, y}) < 2) && !m.notes.some(c => cheb(c, {x, y}) < 2)) m.chests.push({x, y}); } };
const roomy = (m, x, y) => !m.solid(x, y) && [-1, 0, 1].every(i => [-1, 0, 1].every(j => !m.solid(x + i, y + j))) && !m.portals.some(p => cheb(p, {x, y}) < 3);
const clutter = (m, R, n, l, ok) => { for (let g = 0; n > 0 && g < 4000; g++) { const x = R() * m.w | 0, y = R() * m.h | 0; if (roomy(m, x, y) && (!ok || ok(x, y))) { m.put(x, y, l[R() * l.length | 0], 1); n--; } } };
const crowd = (m, R, seen, l, ok) => { for (const [k, n] of l) ruinPut(m, R, seen, k, n, (x, y) => ok(x, y) && !m.chests.some(c => c.x === x && c.y === y) && !m.cons.some(c => c.x === x && c.y === y)); for (const s of m.spawns) s.b = MONSTERS[s.m].lvl; return m; };

function buildHull() { // ett långt skepp på sidan av havsbotten: sanden har kommit in där skrovet brast
  const m = deckMap('hull', 'The Broken Hull', 88, 54, 'x/bulk#'), R = rngFrom(4040);
  const holds = [[14, 8, 15, 11], [33, 6, 17, 12], [55, 8, 15, 11], [14, 35, 15, 11], [33, 36, 17, 12], [55, 35, 15, 11], [74, 18, 9, 18]];
  m.rect(6, 24, 72, 6, (x, y) => m.set(x, y, 'P')); for (const r of holds) m.rect(...r, (x, y) => m.set(x, y, 'P'));
  for (const [x, y] of [[21, 19], [41, 18], [62, 19]]) hall(m, x, 24, x, y - 2, 'P'); for (const [x, y] of [[21, 34], [41, 35], [62, 34]]) hall(m, x, 29, x, y + 2, 'P'); hall(m, 28, 13, 34, 13, 'P'); hall(m, 49, 41, 56, 41, 'P');
  // Brottet i skrovet: sand och sten har trängt in
  for (const [cx, cy, r] of [[8, 27, 8], [38, 9, 5], [60, 43, 5], [30, 45, 4]]) m.rect(cx - r - 1, cy - r - 1, r * 2 + 3, r * 2 + 3, (x, y) => { if (x > 1 && y > 1 && x < m.w - 2 && y < m.h - 2 && Math.hypot(x - cx, y - cy) + hv(x, y) % 10 / 7 < r) m.set(x, y, 'Z'); });
  for (let y = 0; y < m.h; y++) for (let x = 0; x < 5 + hv(3, y) % 4; x++) if (m.b[m.i(x, y)]) m.put(x, y, 'x/abyss#', 2);
  m.start = {x:8, y:27}; m.portals.push({x:5, y:27, to:'surface', tx:COURT.p[5][0], ty:COURT.p[5][1] - 2, s:'dngn/gateways/portal_rotated', n:'Back to Emberhold'}, {x:81, y:27, to:'garden', s:'dngn/gateways/enter_vaults_open', pow:2, no:'The door has no power. Switch on two of the consoles on this deck.', n:'The Garden'});
  clutter(m, R, 34, ['item/misc/misc_box', 'x/crate', 'x/crate', 'dngn/statues/statue_orb'], (x, y) => (y < 22 || y > 31) && m.gr(x, y) === 'P');
  const seen = m.reach(8, 27); place(m, seen, [[24, 11, 14], [44, 44, 15]], [[41, 8], [18, 42], [66, 11]], 'hull'); lockers(m, R, seen, 7); const free = (x, y) => Math.hypot(x - 8, y - 27) > 10;
  return crowd(m, R, seen, [['loader', 14], ['crewman', 18], ['crawler', 13], ['drifter', 10]], free);
}
function buildGarden() { // runda växthus som vuxit ihop till en skog
  const m = deckMap('garden', 'The Overgrown Garden', 76, 70, 'dngn/wall/wall_vines#'), R = rngFrom(515), D = [[10, 58, 8], [30, 56, 9], [54, 57, 10], [66, 38, 8], [44, 38, 10], [16, 36, 10], [14, 15, 8], [62, 16, 9], [38, 14, 11]];
  for (const [cx, cy, r] of D) m.rect(cx - r - 1, cy - r - 1, r * 2 + 3, r * 2 + 3, (x, y) => { if (x > 1 && y > 1 && x < m.w - 2 && y < m.h - 2 && Math.hypot(x - cx, y - cy) + hv(x, y) % 10 / 9 < r) m.set(x, y, vnoise2(x, y) > .42 ? 'G' : 'y'); });
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [1, 4], [0, 5], [4, 5], [4, 3], [5, 6], [3, 7], [6, 8], [7, 8]]) hall(m, D[a][0], D[a][1], D[b][0], D[b][1], 'P');
  for (const [cx, cy] of [[54, 60], [16, 32], [62, 12]]) m.rect(cx - 3, cy - 2, 7, 5, (x, y) => { if (Math.hypot(x - cx, (y - cy) * 1.4) < 3) m.set(x, y, 'w'); });
  m.start = {x:8, y:59}; m.portals.push({x:5, y:59, to:'hull', tx:79, ty:27, s:'dngn/gateways/enter_vaults_open', n:'Back to the Hull'}, {x:38, y:6, to:'engine', s:'dngn/gateways/enter_vaults_open', need:'pass', no:'A lift. It wants to see a pass before it goes anywhere.', n:'The Engine Room'}); m.rect(36, 5, 5, 3, (x, y) => m.set(x, y, 'P'));
  const glade = (x, y) => Math.hypot(x - 38, y - 14) < 9; clutter(m, R, 95, ['x/green1', 'x/green2', 'dngn/trees/mangrove1', 'mon/fungi_plants/bush2', 'mon/fungi_plants/bush3', 'mon/fungi_plants/bush4'], (x, y) => 'Gy'.includes(m.gr(x, y)) && !glade(x, y));
  const seen = m.reach(8, 59); place(m, seen, [[34, 50, 16], [62, 44, 17]], [[58, 52], [10, 40], [66, 22]], 'garden'); lockers(m, R, seen, 7); m.spawn('oriel', 38, 14);
  return crowd(m, R, seen, [['tender', 18], ['puffcap', 14], ['botanist', 10], ['creeper', 13]], (x, y) => Math.hypot(x - 38, y - 14) > 13 && Math.hypot(x - 8, y - 59) > 9);
}
function buildEngine() { // reaktorn i mitten med plasma runt om, verkstäder i en ring
  const m = deckMap('engine', 'The Engine Room', 74, 66, 'x/hotwall#'), R = rngFrom(909), S = [[31, 54, 13, 9], [8, 48, 15, 12], [52, 48, 15, 12], [4, 26, 13, 15], [58, 26, 13, 15], [8, 6, 15, 13], [52, 6, 15, 13]], mid = r => [r[0] + (r[2] >> 1), r[1] + (r[3] >> 1)];
  for (const r of S) m.rect(...r, (x, y) => m.set(x, y, 'O')); for (const [a, b] of [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6]]) hall(m, ...mid(S[a]), ...mid(S[b]), 'O'); hall(m, 22, 12, 52, 12, 'O', 2);
  m.rect(19, 13, 37, 37, (x, y) => { const d = Math.hypot(x - 37, y - 31); if (d < 16.5) m.set(x, y, d > 11 && d < 14 ? 'X' : 'O'); }); for (const [x1, y1, x2, y2] of [[36, 12, 38, 24], [36, 38, 38, 54], [16, 30, 27, 32], [47, 30, 59, 32]]) m.rect(x1, y1, x2 - x1 + 1, y2 - y1 + 1, (x, y) => { if (m.gr(x, y) === 'X' || m.solid(x, y)) m.set(x, y, 'P'); });
  for (const [x, y, w, h] of [[11, 52, 2, 5], [60, 52, 2, 5], [12, 10, 7, 2], [56, 10, 7, 2]]) m.rect(x, y, w, h, (a, b) => m.set(a, b, 'X'));
  m.start = {x:37, y:58}; m.portals.push({x:37, y:61, to:'garden', tx:38, ty:9, s:'dngn/gateways/enter_vaults_open', n:'Up to the Garden'}, {x:37, y:31, to:'bridge', if:'foreman', s:'dngn/gateways/portal_rotated', n:'The Bridge'});
  clutter(m, R, 22, ['x/crate', 'x/crate', 'mon/statues/obelisk'], (x, y) => Math.hypot(x - 37, y - 31) > 18 && m.gr(x, y) === 'O');
  const seen = m.reach(37, 58); place(m, seen, [[15, 56, 18], [62, 14, 19]], [[10, 30], [64, 34], [12, 16]], 'engine'); lockers(m, R, seen, 7); m.spawn('foreman', 37, 28);
  return crowd(m, R, seen, [['welder', 14], ['stoker', 16], ['engineer', 13], ['flare', 11]], (x, y) => Math.hypot(x - 37, y - 31) > 15 && Math.hypot(x - 37, y - 58) > 7);
}
function buildBridge() { // officersgången upp till bryggan, med hela himlen utanför fönstren
  const m = deckMap('bridge', 'The Bridge', 58, 64, 'x/bulk#'), R = rngFrom(35);
  m.rect(25, 52, 9, 8, (x, y) => m.set(x, y, 'N')); hall(m, 29, 54, 29, 30, 'N', 2); for (const [x, y] of [[8, 44], [38, 44], [8, 33], [38, 33]]) { m.rect(x, y, 13, 8, (a, b) => m.set(a, b, 'P')); hall(m, x > 29 ? x : x + 12, y + 4, 29, y + 4, 'N'); }
  m.rect(3, 2, 53, 30, (x, y) => { const d = Math.hypot((x - 29) * .8, y - 18); if (d < 17.5 && y < 30) m.set(x, y, d < 13 ? 'N' : 'V'); if (d >= 13 && d < 17.5 && y > 26 && Math.abs(x - 29) < 4) m.set(x, y, 'N'); }); m.rect(27, 27, 5, 6, (x, y) => m.set(x, y, 'N'));
  for (const [x, y] of [[18, 13], [40, 13], [18, 23], [40, 23]]) m.put(x, y, 'x/panel', 1);
  m.start = {x:29, y:56}; m.portals.push({x:29, y:58, to:'engine', tx:37, ty:34, s:'dngn/gateways/portal_rotated', n:'Down to the Engine Room'});
  const seen = m.reach(29, 56); place(m, seen, [[44, 36, 20]], [], 'bridge'); m.spawn('captain', 29, 14);
  return crowd(m, R, seen, [['officer', 10], ['guard9', 10], ['stowaway', 11], ['reacher', 8]], (x, y) => y > 30 && Math.hypot(x - 29, y - 56) > 7);
}
const vnoise2 = (x, y) => (Math.sin(x * .55 + Math.sin(y * .4) * 2) + Math.sin(y * .5 + Math.cos(x * .35) * 2)) / 4 + .5;

// ---------- Bossarnas nya grepp ----------
Object.assign(SPEC, {
  // Frön som slår rot runt hjälten och brister i kors, i tre vågor
  bloom:{cd:6.5, slam:3, f(m, hot) { const p = G.p, wave = () => { const T = new Map(); const add = (x, y) => { for (const [a, b] of [[x, y], [x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) T.set(a + ',' + b, [a, b]); }; add(p.x, p.y); for (let i = 0; i < 5; i++) add(p.x + rint(-5, 5), p.y + rint(-5, 5)); G.hazard([...T.values()], 1.15, hot * 1.15, 'gift', m, 'effect/cloud_poison#'); }; wave(); for (const t of [1.1, 2.2]) G.later.push({t, f:() => m.hp > 0 && m.aggro && wave()}); }},
  // Rötter i åtta raka linjer, först raka och sedan sneda
  roots:{cd:5.5, slam:3, f(m, hot) { const line = o => { const T = []; for (let k = 0; k < 8; k++) { const a = (k + o) * Math.PI / 4 + o * .001; for (let r = 1; r <= 9; r++) T.push([m.x + Math.round(Math.cos(a) * r), m.y + Math.round(Math.sin(a) * r)]); } return [...new Map(T.map(t => [t.join(), t])).values()]; }; G.hazard(line(0), 1.15, hot * 1.25, 'fysisk', m, 'mon/aquatic/swamp_worm'); G.later.push({t:1.4, f:() => m.hp > 0 && m.aggro && G.hazard(line(.5), 1.15, hot * 1.25, 'fysisk', m, 'mon/aquatic/swamp_worm')}); }},
  // En stråle som vrider sig runt bossen som en visare
  sweep:{cd:8.5, slam:5, f(m, hot) { const arms = m.d.arms || 1, dir = Math.random() < .5 ? 1 : -1, a0 = Math.atan2(G.p.y - m.y, G.p.x - m.x) - dir * 1.4, {x, y} = m, n = 14; m.wind = .8; for (let i = 0; i < n; i++) G.later.push({t:i * .3, f:() => { if (m.hp <= 0 || !m.aggro) return; const T = G.around(x, y, 8).filter(([a, b]) => { const r = Math.hypot(a - x, b - y), q = Math.atan2(b - y, a - x); for (let k = 0; k < arms; k++) { let d = Math.abs(q - (a0 + dir * i * .42 + k * Math.PI)) % (Math.PI * 2); if (d > Math.PI) d = Math.PI * 2 - d; if (d < Math.max(.2, .62 / r) && r <= 8.3) return true; } return false; }); G.hazard(T, .8, hot * 1.2, 'eld', m, 'effect/cloud_fire#'); }}); }},
  // Andas in: allt dras mot bossen och ringen närmast slår. Andas ut: bara nära bossen är det tryggt
  breathe:{cd:7, slam:3.4, f(m, hot) {
    const p = G.p, out = m.exh = !m.exh, {x, y} = m; m.wind = 1.6;
    if (out) { for (let i = 0; i < 3; i++) G.later.push({t:i * .16, f:() => { if (m.hp > 0 && m.aggro && p.hp > 0 && cheb(p, m) > 1 && !p.mv) { p.path = null; G.step(p, Math.sign(x - p.x), Math.sign(y - p.y), 9); } }}); G.hazard(G.around(x, y, 3), 2, hot * 1.6, 'energi', m, 'effect/cloud_neg#'); G.text('breathes in', x, y - 1, '#d6a8ff', true); }
    else { G.hazard(G.around(x, y, 10).filter(([a, b]) => cheb({x:a, y:b}, {x, y}) > 2), 2.3, hot * 1.6, 'energi', m, 'effect/cloud_neg#'); G.pockets = [{x, y, r:2.4, t:G.time + 2.4}]; G.text('breathes out', x, y - 1, '#9fe8ff', true); }
  }},
});

{
  const o = {}; for (const k of ['tide', 'tideTick', 'openChest', 'coastKill', 'rbPerks', 'enter']) o[k] = G[k];
  Object.assign(G, {
    deckOn(id) { const i = DECKS.indexOf(id), c = this.p.cons || []; return i < 0 ? 0 : [0, 1, 2].filter(k => c.includes(i * 3 + k)).length; },
    deckLit() { const M = this.map; return M && M.ship && (M.id === 'bridge' || this.deckOn(M.id) > 2); },
    enter(id, ...a) { const r = o.enter.call(this, id, ...a), M = this.map; if (M.ship) for (const c of M.chests) if (c.at && this.time > c.at) c.got = c.at = 0; return r; },
    tide() { return this.map.ship ? 0 : o.tide.call(this); },
    tideTick() { const M = this.map; if (!M.ship) return o.tideTick.call(this); for (const c of M.chests) if (c.got && this.time > c.at) { c.got = c.at = 0; this.dirty = true; } },
    openChest(c) {
      const M = this.map; if (!M.ship) return o.openChest.call(this, c); const n = 3 - this.deckOn(M.id); if (n) return this.say(`The locker has no power. ${n} ${n > 1 ? 'consoles' : 'console'} left to switch on.`, '#9fe8ff');
      const w = this.p.wrecks; o.openChest.call(this, c); if (c.got) { this.p.wrecks = w || 0; c.at = this.time + LOCK_T; }
    },
    conAt(x, y) { return this.map.cons && this.map.cons.find(c => c.x === x && c.y === y && !(this.p.cons || []).includes(c.i)); },
    conOn(c) { // slå på en konsol: ljuset kommer tillbaka, och skeppet tar dig för en inbrottstjuv
      const p = this.p, M = this.map, k = M.id; if (this.conAt(c.x, c.y) !== c) return; p.cons = [...(p.cons || []), c.i]; snd('quest'); this.addFx('misc/halo', c.x, c.y, .6); this.flash && this.flash(c.x, c.y); const n = this.deckOn(k), h = p.mhp;
      if (n > 2) { this.recalc(); p.hp += Math.max(0, p.mhp - h); this.sys('Deck restored: ' + ZONES[k][0], [`Forever: ${DECK_T[k]}.`, 'The lights are on, and the supply lockers are open. They fill up again over time.']); } else this.say(`Console ${n} of 3 is on. The ship has noticed you.`, '#9fe8ff');
      const l = k === 'hull' ? ['loader', 'crawler', 'crawler'] : k === 'garden' ? ['tender', 'puffcap', 'creeper'] : ['stoker', 'welder', 'welder'], at = this.around(p.x, p.y, 7).filter(([x, y]) => cheb({x, y}, p) > 3 && this.free(x, y) && M.los(p.x, p.y, x, y)).sort(() => Math.random() - .5); snd('warn');
      for (const m of l) { const q = at.pop(); if (!q || this.mons.length > 80) break; const a = this.spawnAt({m, lvl:MONSTERS[m].lvl + M.off, x:q[0], y:q[1]}); if (a) { a.aggro = true; a.seen = 9; a.sp = {x:q[0], y:q[1]}; } } this.titles(null); this.dirty = true; this.save();
    },
    rbPerks(K) { o.rbPerks.call(this, K); if (this.p.cons) for (const d of DECKS) if (this.deckOn(d) > 2) for (const [k, v] of Object.entries(DECK_B[d])) K[k] += v; },
    coastKill(m) { o.coastKill.call(this, m); if (m.k === 'captain' && !this.p.shipEnd) { this.p.shipEnd = 1; this.save(); this.event && this.event('shipend'); } },
  });
}
