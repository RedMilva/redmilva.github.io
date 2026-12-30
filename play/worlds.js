// The Shattered Worlds: världar som skapas av ett frö, sex sorter, med egna monster, en boss och regler som både hjälper och stjälper.
// p.sw = {b:längst ut klarad, sh:skärvor, sd:frö för stjärnkartan, d:valt avstånd, n:antal klarade, rm:{rum:nivå}, cr:[besättning], on:[i tjänst], at:världen man är i}
'use strict';
Object.assign(GROUND, {
  glow:{s:'x/wf_glow#', c:'#1f5a58'}, glow2:{s:'x/wf_glob#', c:'#2c4a70'}, dead:{s:'x/wf_dead#', c:'#5a4a40'}, isle:{s:'x/wf_isle#', c:'#7fa88a'}, glas:{s:'x/wf_glas#', c:'#b99aa8'}, burn:{s:'dngn/floor/volcanic_floor#', c:'#5c1f17'}, fles:{s:'dngn/floor/floor_nerves#', c:'#6b2a22'},
});
const WLVL = 35, W_X = {hp:4.8, boss:7.8, dmg:2.8};
const W_MON = {
  // Glowing Wilds
  gmoth:  {n:'Lamp Moth', wk:'glow', s:'mon/animals/moth_of_wrath', hp:560, dmg:[60,90], int:1.2, spd:4.1, sight:8, elem:'eld', res:{eld:.4,is:1.3}, loot:[['mp3',.1]]},
  gfrog:  {n:'Blink Frog', wk:'glow', s:'mon/animals/blink_frog', hp:680, dmg:[64,96], int:1.4, spd:3.8, sight:7, elem:'energi', leech:.15, res:{energi:.3,eld:1.25}, loot:[['hp3',.1]]},
  gspore: {n:'Spore Walker', wk:'glow', s:'mon/fungi_plants/wandering_mushroom', hp:800, dmg:[60,90], int:1.8, spd:2.6, sight:6, elem:'gift', boom:160, res:{gift:0,eld:1.35}, loot:[['mp3',.12]]},
  grose:  {n:'Rose Snare', wk:'glow', s:'mon/fungi_plants/thorn_hunter', hp:720, dmg:[62,94], int:1.8, spd:2.4, sight:8, rng:5, keep:3, proj:'effect/sting#', elem:'gift', res:{gift:0,eld:1.35}, loot:[['gem',.1]]},
  canopy: {n:'The Canopy Wyrm', wk:'glow', boss:1, big:2.3, s:'mon/dragons/swamp_dragon', hp:16000, dmg:[86,128], int:1.6, spd:3.1, sight:12, elem:'gift', res:{gift:0,eld:1.2}, breath:{len:4,cd:7,wind:1,dmg:200,el:'gift',fx:'effect/cloud_poison#'}, phases:[{at:.7, do:'bloom', n:'Seedfall', t:'Seeds burst around you, wave after wave. Keep to the gaps!', say:'SSSOFT GROUND. SSSOFT BONES.'}, {at:.35, do:'roots', n:'The forest wakes', t:'Roots split the ground in lines. Stand between them!', say:'IT ALL GROWS BACK. YOU WILL NOT.', set:{int:.8}}], say:['Something heavy moves the whole forest.']},
  // Dead Machine World
  dimp:   {n:'Scrap Imp', wk:'dead', s:'mon/demons/iron_imp', hp:520, dmg:[58,88], int:1.1, spd:4.2, sight:8, res:{gift:0,energi:1.3}, loot:[['mp3',.1]]},
  dward:  {n:'Archive Warden', wk:'dead', s:'mon/nonliving/ushabti', hp:1040, dmg:[68,102], int:1.9, spd:2.4, sight:6, res:{fysisk:.75,gift:0,energi:1.3}, slam:{r:1,cd:7,wind:1.1,dmg:200}, say:['RECORD NOT FOUND.','PLEASE RETURN ALL BOOKS.'], loot:[['hp3',.12]]},
  deye:   {n:'Watching Eye', wk:'dead', s:'mon/eyes/golden_eye', hp:540, dmg:[58,88], int:1.7, spd:3, sight:9, rng:6, keep:4, proj:'effect/magic_dart#', elem:'energi', res:{gift:0,energi:.4,fysisk:1.15}, loot:[['gem',.12]]},
  drust:  {n:'Rust Eater', wk:'dead', s:'mon/demons/rust_devil', hp:780, dmg:[64,98], int:1.5, spd:3.2, sight:7, leech:.25, res:{gift:.3,is:1.25}, loot:[['hp3',.12]]},
  factory:{n:'The Last Factory', wk:'dead', boss:1, big:2.4, s:'mon/orb_guardian', hp:17500, dmg:[84,126], int:1.8, spd:2.5, sight:12, elem:'energi', res:{gift:0,energi:.5,is:1.2}, slam:{r:2,cd:7,wind:1.2,dmg:215}, summon:{m:'dimp',n:2,cd:20}, phases:[{at:.7, do:'grid', n:'Assembly line', t:'The floor burns in stripes. Find the dark lane and stand in it!', say:'ORDER RECEIVED. QUANTITY: ENDLESS.'}, {at:.35, do:'sweep', n:'Quality control', t:'A beam turns like a clock hand. Step across behind it!', say:'DEFECT FOUND.', set:{int:.85}}], say:['PRODUCTION HAS NOT STOPPED IN NINE HUNDRED YEARS.']},
  // Floating Isles
  igrif:  {n:'Cloud Griffon', wk:'isle', s:'mon/griffon', hp:700, dmg:[66,100], int:1.2, spd:4.1, sight:9, res:{energi:.6,is:1.2}, loot:[['hp3',.1]]},
  igale:  {n:'Gale Shade', wk:'isle', s:'mon/nonliving/air_elemental', hp:560, dmg:[60,90], int:1.6, spd:3.5, sight:9, rng:5, keep:4, proj:'effect/frost#', elem:'is', res:{fysisk:.75,gift:0,eld:1.3}, loot:[['mp3',.12]]},
  isphinx:{n:'Isle Sphinx', wk:'isle', s:'mon/sphinx', hp:980, dmg:[66,100], int:1.9, spd:2.8, sight:7, elem:'energi', res:{energi:.5,mork:1.2}, slam:{r:1,cd:6,wind:1,dmg:195,at:'player',fx:'effect/cloud_neg#'}, say:['What grows, and is never fed?','Wrong.'], loot:[['gem',.12]]},
  ichoir: {n:'Fallen Chorister', wk:'isle', s:'mon/holy/cherub', hp:600, dmg:[56,84], int:1.8, spd:3, sight:8, rng:4, keep:3, proj:'effect/magic_dart#', elem:'energi', healer:230, res:{energi:.6,mork:1.3}, say:['We sang until there was nobody left to hear.'], loot:[['mp3',.15]]},
  sky:    {n:'Skyrender', wk:'isle', boss:1, big:2.4, s:'mon/dragons/storm_dragon', hp:16000, dmg:[88,130], int:1.5, spd:3.3, sight:12, elem:'energi', res:{energi:.2,is:1.2}, breath:{len:4,cd:7,wind:1,dmg:205,el:'energi',fx:'effect/cloud_neg#'}, phases:[{at:.75, do:'fly', sec:7, n:'Above the clouds', t:'It is in the air. Watch the ground and keep moving!', say:'LOOK UP, SMALL THING.'}, {at:.4, do:'breathe', n:'The eye of the storm', t:'When it breathes in, run away. When it breathes out, stand close!', say:'I BROKE THIS WORLD. I LIKED THE SOUND.', set:{int:.85}}], say:['Thunder rolls below you.']},
  // Glass Desert
  sscorp: {n:'Glass Scorpion', wk:'glas', s:'mon/animals/emperor_scorpion', hp:760, dmg:[62,94], int:1.4, spd:3.4, sight:7, elem:'gift', res:{gift:0,is:1.25}, loot:[['hp3',.1]]},
  sbeetle:{n:'Mirrorback', wk:'glas', s:'mon/animals/boulder_beetle', hp:1080, dmg:[68,102], int:2, spd:2.3, sight:6, res:{fysisk:.65,energi:1.35}, slam:{r:1,cd:7,wind:1.1,dmg:200}, loot:[['gem',.14]]},
  sdjinn: {n:'Dune Caller', wk:'glas', s:'mon/salamander_mystic', hp:560, dmg:[60,90], int:1.7, spd:2.9, sight:9, rng:6, keep:4, proj:'effect/flame#', elem:'eld', res:{eld:.2,is:1.35}, say:['The sand remembers your shape.'], loot:[['mp3',.12]]},
  slizard:{n:'Heat Basilisk', wk:'glas', s:'mon/animals/basilisk', hp:740, dmg:[64,96], int:1.6, spd:3.1, sight:7, elem:'eld', res:{eld:.3,is:1.35}, breath:{len:3,cd:7,wind:1,dmg:190}, loot:[['hp3',.12]]},
  mirror: {n:'The Mirror Serpent', wk:'glas', boss:1, big:2.4, s:'mon/dragons/quicksilver_dragon', hp:15500, dmg:[88,130], int:1.5, spd:3.2, sight:12, res:{fysisk:.85,energi:1.2}, slam:{r:2,cd:7,wind:1.2,dmg:215}, phases:[{at:.7, do:'sweep', n:'A blade of light', t:'A beam turns around it like a clock hand. Step across behind it!', say:'SEE HOW BRIGHT YOU BURN.'}, {at:.35, do:'quake', n:'Shatter', t:'The glass cracks in rings. Step through them between the waves!', say:'EVERY MIRROR ENDS LIKE THIS.', set:{int:.82}}], say:['For a moment you see yourself, much older.']},
  // Burning Moon
  bsun:   {n:'Sunling', wk:'burn', s:'mon/demons/sun_demon', hp:540, dmg:[62,94], int:1.6, spd:3.1, sight:9, rng:5, keep:4, proj:'effect/flame#', elem:'eld', res:{eld:0,is:1.4}, loot:[['mp3',.12]]},
  bbrute: {n:'Magma Brute', wk:'burn', s:'mon/demons/hell_beast', hp:1060, dmg:[70,106], int:1.9, spd:2.5, sight:6, elem:'eld', res:{eld:.1,fysisk:.85,is:1.4}, slam:{r:1,cd:7,wind:1.1,dmg:205}, loot:[['hp3',.12]]},
  bdjinn: {n:'Cinder Djinn', wk:'burn', s:'mon/demons/efreet', hp:620, dmg:[62,94], int:1.3, spd:3.8, sight:8, elem:'eld', boom:160, res:{eld:0,gift:0,is:1.4}, loot:[['gem',.12]]},
  bsnake: {n:'Lava Lancer', wk:'burn', s:'mon/salamander_firebrand', hp:780, dmg:[66,100], int:1.5, spd:3.1, sight:7, elem:'eld', res:{eld:.1,is:1.35}, breath:{len:3,cd:7,wind:1,dmg:195}, loot:[['hp3',.12]]},
  butcher:{n:'The Sun\'s Butcher', wk:'burn', boss:1, big:2.4, s:'mon/demons/brimstone_fiend', hp:16500, dmg:[90,134], int:1.6, spd:3, sight:12, elem:'eld', res:{eld:.1,is:1.25}, breath:{len:4,cd:7,wind:1,dmg:205}, summon:{m:'bdjinn',n:1,cd:20}, phases:[{at:.7, do:'rain', n:'Falling fire', t:'Fire falls where you stand. Keep moving!', say:'A SUN IS ONLY MEAT THAT BURNS LONGER.'}, {at:.35, do:'fly', sec:8, n:'Eclipse', t:'It is in the air. Watch the ground and keep moving!', say:'WHO TOLD YOU THERE WOULD BE A MORNING?', set:{int:.82}}], say:['The ground is warm. The ground is much too warm.']},
  // The Living World
  fgolem: {n:'Flesh Colossus', wk:'fles', s:'mon/nonliving/flesh_golem', hp:1100, dmg:[70,104], int:1.9, spd:2.5, sight:6, res:{fysisk:.85,eld:1.3}, slam:{r:1,cd:7,wind:1.1,dmg:200}, loot:[['hp3',.14]]},
  fworm:  {n:'Thought Worm', wk:'fles', s:'mon/animals/brain_worm', hp:560, dmg:[60,90], int:1.7, spd:2.8, sight:9, rng:5, keep:4, proj:'effect/drain#', elem:'mork', res:{mork:.3,eld:1.3}, say:['It thinks your name at you.'], loot:[['mp3',.14]]},
  feye:   {n:'Roaming Eye', wk:'fles', s:'mon/demons/chaos_spawn1', hp:560, dmg:[62,94], int:1.1, spd:4.1, sight:9, leech:.2, res:{gift:.5,energi:1.25}, loot:[['gem',.12]]},
  fpale:  {n:'Unfinished One', wk:'fles', s:'mon/demons/abomination_small', hp:760, dmg:[64,98], int:1.5, spd:3.3, sight:7, pack:1, elem:'gift', res:{gift:0,eld:1.3}, say:['Is this what a hand is?','Almost done. Almost.'], loot:[['hp3',.1]]},
  heart:  {n:'The World\'s Heart', wk:'fles', boss:1, big:2.5, s:'x/heart', hp:17500, dmg:[86,128], int:1.7, spd:2.2, sight:12, elem:'gift', res:{gift:0,eld:1.25}, slam:{r:2,cd:7,wind:1.2,dmg:215}, summon:{m:'feye',n:2,cd:20}, phases:[{at:.7, do:'arms', n:'Veins', t:'Arms rise out of the ground. Move between them!', say:'YOU ARE INSIDE. YOU ARE INSIDE.'}, {at:.35, do:'breathe', n:'Heartbeat', t:'When it breathes in, run away. When it breathes out, stand close!', say:'STAY. BE WARM. BE ME.', set:{int:.85}}], say:['The ground has a pulse.']},
  // Den första, på avstånd 66
  first:  {n:'The First', wk:'first', boss:1, big:2.5, s:'x/first', hp:30000, dmg:[92,136], int:1.5, spd:3.1, sight:14, rng:5, proj:'effect/magic_dart#', elem:'energi', res:{gift:0,energi:.6,mork:.9}, slam:{r:1,cd:5,wind:1,dmg:215,at:'player',fx:'effect/cloud_neg#'}, phases:[{at:.85, do:'grid', n:'The first rule', t:'The floor burns in stripes. Find the dark lane and stand in it!', say:'SHOW ME THAT YOU READ THE FLOOR.'}, {at:.65, do:'wards', k:4, n:'Four hundred hills', t:'The First is shielded. Break the Soul Wards!', say:'EVERY ONE OF THESE WAS A WORLD.'}, {at:.45, do:'breathe', n:'What it became', t:'When it breathes in, run away. When it breathes out, stand close!', say:'I ALMOST BECAME ONE OF THEM. TWICE.'}, {at:.2, do:'sweep', n:'Somebody to talk to', t:'Two beams. Keep turning with them. End it!', say:'PLEASE. DO NOT STOP NOW.', set:{int:.8, arms:2}}], say:['You came. You actually came.','What level are you? No. What is your name?']},
};
for (const [k, d] of Object.entries(W_MON)) { d.lvl = WLVL; d.loot = d.loot || [['hp3', 1], ['mp3', 1], ['gem', 1]]; d.hp = Math.round(d.hp * (d.boss ? W_X.boss : W_X.hp)); d.dmg = d.dmg.map(v => Math.round(v * W_X.dmg)); for (const a of ['slam', 'breath']) if (d[a]) d[a].dmg = Math.round(d[a].dmg * W_X.dmg); if (d.boom) d.boom *= W_X.dmg; if (d.healer) d.healer *= 2; MONSTERS[k] = d; MAT_OF[k] = {dead:'iron', glas:'bone', first:'bone', isle:'hide', glow:'hide', burn:'bone', fles:'hide'}[d.wk]; }
// Hur mycket segare och farligare monstren blir per level över 35. Mätt med VARLD=1 tests/bot.js, så att takten håller till level 100 och vidare
const W_HP = curve([[35, 0], [45, .82], [52, 1.5], [60, 2.55], [75, 3.85], [90, 5.2], [100, 5.8]]), WH = l => Math.exp(W_HP(l)) * Math.pow(Math.max(1, l / 100), 4.5), WD = l => Math.pow(Math.max(l, WLVL) / WLVL, 1.68), WX = l => Math.max(.4, .8 - (l - WLVL) * .006); // WX: en värld ger drygt en level i början och en halv på slutet

const WORLDS = {
  glow:{n:'Glowing Wilds', d:'A forest that makes its own light', a:['Lumen','Verdis','Mycel','Sporeth'], boss:'canopy', ground:['glow', 'glow2'], wall:'x/ww_glow#', put:['x/glowcap1', 'x/glowcap2', 'x/glowcap3', 'x/wt_glow'], n1:46, form:'cave', icon:'mon/fungi_plants/wandering_mushroom', c:'#5fe0c8'},
  dead:{n:'Dead Machine World', d:'Nobody lives here. The machines have not noticed', a:['Ferrum','Cogitar','Ninth Forge','Oxide'], boss:'factory', ground:['dead', 'dead'], wall:'x/ww_dead#', put:['x/crate', 'dngn/statues/statue_iron', 'mon/statues/obelisk', 'x/panel'], n1:24, form:'rooms', icon:'mon/nonliving/ushabti', c:'#d09a6a'},
  isle:{n:'Floating Isles', d:'What is left of a world, still falling', a:['Aerie','Shardfall','Cirrus','Highreach'], boss:'sky', ground:['isle', 'isle'], wall:'V', put:['x/wt_isle', 'dngn/statues/crumbled_column_1', 'dngn/statues/crumbled_column_2', 'dngn/statues/statue_angel'], n1:28, form:'isles', icon:'mon/griffon', c:'#a8d8ff'},
  glas:{n:'Glass Desert', d:'Sand, until something very bright looked at it', a:['Vitrea','Silica','Prism','Halcyon'], boss:'mirror', ground:['glas', 's'], wall:'x/ww_glas#', put:['dngn/wall/crystal_wall_lightmagenta', 'mon/statues/obelisk', 'dngn/wall/crystal_wall_lightcyan'], n1:30, form:'open', icon:'mon/animals/emperor_scorpion', c:'#f0b8dc'},
  burn:{n:'Burning Moon', d:'It should have gone out a long time ago', a:['Pyre','Ember Nine','Scoria','Cindral'], boss:'butcher', ground:['burn', 'a'], wall:'dngn/wall/volcanic_wall#', put:['x/burnt1', 'x/burnt2', 'dngn/statues/crumbled_column_4'], n1:30, form:'cave', pool:'L', icon:'mon/demons/sun_demon', c:'#ff8a4a'},
  fles:{n:'The Living World', d:'Do not dig', a:['Viscera','Marrow','Sanguis','Womb of Ash'], boss:'heart', ground:['fles', 'fles'], wall:'dngn/wall/wall_flesh#', put:['mon/eyes/great_orb_of_eyes', 'mon/fungi_plants/plant_demonic', 'dngn/blood_fountain'], n1:22, form:'cave', icon:'mon/nonliving/flesh_golem', c:'#ff8a9a'},
  first:{n:'The First World', d:'Somebody is home', a:['Origin'], boss:'first', ground:['N', 'N'], wall:'V', put:['dngn/statues/statue_orb'], n1:10, form:'isles', icon:'x/first', c:'#ffe08a'},
};
const W_K = ['glow', 'dead', 'isle', 'glas', 'burn', 'fles'], W_END = 66; for (const k in WORLDS) WORLDS[k].m = Object.keys(W_MON).filter(m => W_MON[m].wk === k && !W_MON[m].boss); WORLDS.first.m = ['gspore', 'dward', 'isphinx', 'sbeetle', 'bbrute', 'fpale', 'ichoir']; // en av varje sort, de sista som gick vilse hit
// Regler: varje regel har en baksida och en framsida
const WMODS = {
  night: {n:'Eternal Night', bad:'Monsters hit 20% harder in the dark', good:'Twice as much gear', dmg:1.2, gear:2, dark:1},
  thin:  {n:'Thin Air', bad:'Potions work half as well', good:'+50% XP', pot:.5, xp:1.5},
  heavy: {n:'Heavy Ground', bad:'You move 20% slower', good:'+150% gold', k:{move:-20, gold:150}},
  meteor:{n:'Falling Stars', bad:'Meteors strike around you', good:'Four times as many gems', met:1, gem:4},
  swarm: {n:'Teeming', bad:'60% more monsters', good:'Each has 20% less health', n1:1.6, hp:.8},
  giants:{n:'Land of Giants', bad:'Every monster is an elite', good:'Half as many, and elites always carry gear', n1:.5, el:1},
  glass: {n:'Brittle', bad:'You take 30% more damage', good:'You deal 35% more damage', take:1.3, k:{dmg:35, spell:35}},
  quiet: {n:'Silence', bad:'Skills take 30% longer to recover', good:'+75% Star Shards', k:{cdr:-30}, sh:1.75},
  hunted:{n:'Hunted', bad:'Something follows you across the world', good:'It carries a set piece or better', hunt:1},
  thirst:{n:'Thirsty Soil', bad:'Monsters heal from the wounds they deal', good:'+75% Star Shards', leech:.35, sh:1.75},
};
Object.assign(ITEMS, {
  vwar:   {n:'Worldsplitter', slot:'weapon', type:'melee', atk:88, spd:1.6, rng:1, two:1, leech:.05, price:36000, lvl:36, uniq:1, icon:'item/weapon/artefact/urand_plutonium', doll:'player/hand1/axe_executioner2', perk:{khp:3, frenzy:3}, perkT:'Each kill restores 3% of your health and gives 3% attack speed, up to five times'},
  vbow:   {n:'Farthest Star', slot:'weapon', type:'bow', atk:69, spd:1.5, rng:8, two:1, crit:7, price:36000, lvl:36, uniq:1, icon:'item/weapon/artefact/urand_krishna', doll:'player/hand1/legolas', perk:{open:35, dodge:4}, perkT:'Deal 35% more damage to enemies at full health, and dodge 4% more attacks'},
  vstaff: {n:'A Question, Unanswered', slot:'weapon', type:'staff', atk:53, spd:1.35, rng:6, two:1, mag:22, elem:'energi', price:36000, lvl:36, uniq:1, icon:'item/staff/staff09', doll:'player/hand1/great_staff', perk:{cdr:10, kmp:3}, perkT:'Skills are ready 10% sooner, and each kill restores 3% of your mana'},
  vscythe:{n:'Last Light of Many', slot:'weapon', type:'staff', atk:53, spd:1.35, rng:6, two:1, mag:22, elem:'mork', price:36000, lvl:36, uniq:1, icon:'item/weapon/scythe1', doll:'player/hand1/sickle', perk:{mdmg:18, khp:2}, perkT:'Your dead hit 18% harder, and each kill restores 2% of your health'},
});
for (const k in WORLDS) SET_DROP[WORLDS[k].boss] = [...SET_SLOTS];
const WORLD_W = {warrior:'vwar', hunter:'vbow', mage:'vstaff', necro:'vscythe'};
Object.assign(SETS, {
  bearer:{of:'warrior', far:1, n:'Worldbearer', b:{2:{def:22, hp:16}, 4:{dmg:54, low:20}}, t:{2:'+22% armor and +16% maximum health', 4:'+54% weapon damage, and take 20% less damage below 35% health'}},
  comet: {of:'hunter', far:1, n:'Comet Chaser', b:{2:{crit:10, dodge:8}, 4:{dmg:54, frenzy:5}}, t:{2:'+10% critical chance, and you dodge 8% more attacks', 4:'+54% weapon damage, and each kill gives 5% attack speed, up to five times'}},
  astral:{of:'mage', far:1, n:'Astral Reader', b:{2:{spell:22, hp:12}, 4:{spell:52, cdr:12}}, t:{2:'+22% spell damage and +12% maximum health', 4:'+52% spell damage, and skill cooldowns are 12% shorter'}},
  hollow:{of:'necro', far:1, n:'Keeper of Dead Worlds', b:{2:{spell:20, khp:3}, 4:{spell:50, mcap:1}}, t:{2:'+20% spell damage, and each kill restores 3% of your health', 4:'+50% spell damage, and room for one more servant, meal or soul'}},
});
for (const [s, n, l] of [['bearer', 'Worldbearer', [['Boots', 'item/armour/boots4_green', 'player/boots/mesh_red', {def:13, move:.19}], ['Helm', 'item/armour/headgear/helmet_ego3', 'player/head/yellow_wing', {def:25}], ['Core', 'item/amulet/stone2_red', '', {def:12, crit:8}], ['Plate', 'item/armour/gold_dragon_armour', 'player/body/dragonarm_gold', {def:60}]]],
  ['comet', 'Comet Chaser', [['Boots', 'item/armour/boots1_brown', 'player/boots/middle_purple', {def:10, move:.27}], ['Hood', 'item/armour/headgear/elven_leather_helm', 'player/head/hood_cyan', {def:19, crit:8}], ['Tail', 'item/amulet/stone1_cyan', '', {crit:16}], ['Coat', 'item/armour/pearl_dragon_armour', 'player/body/dragonarm_cyan', {def:50, move:.08}]]],
  ['astral', 'Astral Reader', [['Slippers', 'item/armour/glove4', 'player/boots/middle_ybrown', {def:7, mag:12, move:.18}], ['Crown', 'item/armour/headgear/hat3', 'player/head/wizard_blackgold', {def:13, mag:21}], ['Eye', 'item/amulet/eye_magenta', '', {mag:20}], ['Mantle', 'item/armour/robe_art2', 'player/body/robe_of_night', {def:36, mag:28}]]],
  ['hollow', 'Dead Worlds', [['Boots', 'item/armour/glove5', 'player/boots/hooves', {def:8, mag:12, move:.18}], ['Crown', 'item/armour/headgear/helmet_ego1', 'player/head/horn_evil', {def:14, mag:20}], ['Ring', 'item/amulet/penta_green', '', {mag:20}], ['Shroud', 'item/armour/robe_ego2', 'player/body/robe_misfortune', {def:37, mag:27}]]]]) SET_SLOTS.forEach(sl => { const q = {boots:0, helmet:1, amulet:2, armor:3}[sl], [a, ic, dl, st] = l[q]; setItem(s, sl, n + ' ' + a, 36, ic, dl, st); });
// Samlarkort: en samling per sorts värld
for (const [k, b, t] of [['glow', {hp:4}, '+#% maximum health'], ['dead', {def:6}, '+#% armor'], ['isle', {dodge:2}, 'Dodge #% more attacks'], ['glas', {critd:8}, 'Critical hits deal #% more damage'], ['burn', {dmg:5, spell:5}, '+#% weapon and spell damage'], ['fles', {hp:4}, '+#% maximum health']]) COLLECT['w' + k] = {n:WORLDS[k].n, w:'The Shattered Worlds', wk:1, m:[...WORLDS[k].m, WORLDS[k].boss], b, t};

// Ekon: berättelsen om vem som byggde The System. Avståndet där varje eko finns
const ECHO0 = NOTES.length, ECHO_D = [2, 5, 8, 12, 16, 20, 28, 38, 50, 66];
NOTES.push(
  {t:'Echo 1: The Morning After', d:'Everybody in the village had reached level ten. They danced until late. In the morning there was nobody left to wake up, and a machine by the well was asking who would like to begin.'},
  {t:'Echo 2: A Machine by the Road', d:'The same machine, on another world. It is very old, and somebody has polished it. WELCOME, it says. And then, in smaller letters: YOU ARE NOT THE FIRST.'},
  {t:'Echo 3: The Ones That Follow', d:'They were people. I looked into one before it died. When you grow alone for long enough you forget what you were growing for, and then only the hunger is left.'},
  {t:'Echo 4: A Letter, Never Sent', d:'Dear whoever you are. I left the machine on your hill because I was stronger than everybody I knew, and one day there was nobody I knew. If you use it, maybe we can talk.'},
  {t:'Echo 5: Another Letter', d:'I have left it on four hundred hills now. Some of you burn. Some of you are eaten. I am sorry about that. I keep thinking that the next one will be careful.'},
  {t:'Echo 6: Who Built It', d:'There was no council, no empire and no god. One person built the System, alone, on the first world, to see how far it goes. That person is still going.'},
  {t:'Echo 7: The Missing Page', d:'The Hunger is not a flaw. It is what becomes of those who stop asking why. The First knew. The First wrote it down, folded the page, and kept going.'},
  {t:'Echo 8: A Wall of Names', d:'A wall as long as a city, with a name for every world. Askheim is near the end. Next to it, in another hand, somebody has written: this one might be it.'},
  {t:'Echo 9: The Last Letter', d:'I can see your light from here. Please hurry. I have started to forget the word for waiting.'},
  {t:'Echo 10: The First', d:'LEVEL ONE HUNDRED. THANK YOU. The machine is yours now, and so is the question. Turn it off, or leave it on a hill for somebody else. Either way, it will not be so quiet up here any more.'},
);
TITLES.push(
  {id:'far1', n:'Off the Map', d:'Clear your first Shattered World', ok:p => p.sw && p.sw.b >= 1, at:{main:5, vit:3}},
  {id:'far10', n:'Far From Home', d:'Clear a world at distance 10', ok:p => p.sw && p.sw.b >= 10, at:{main:12, vit:8}},
  {id:'far25', n:'Nobody Knows This Sky', d:'Clear a world at distance 25', ok:p => p.sw && p.sw.b >= 25, at:{main:20, vit:14}},
  {id:'far50', n:'The Light Out There', d:'Clear a world at distance 50', ok:p => p.sw && p.sw.b >= 50, at:{main:35, vit:25}},
  {id:'onehundred', n:'Not the First', d:'Defeat the First', ok:p => p.killed.first, at:{main:60, vit:40}},
  {id:'crew', n:'Ninth Watch, Relieved', d:'Bring home all eight stranded travelers', ok:p => p.sw && p.sw.cr.length >= 8, at:{main:10, vit:5}},
  {id:'echo', n:'The One Who Asked', d:'Hear all ten echoes', ok:p => (p.notes || []).filter(i => i >= ECHO0 && i < ECHO0 + 10).length >= 10, at:{main:20}},
);

// ---------- En värld ur ett frö ----------
const W_HUGE = 58, W_HIGH = 50;
function buildWorld(w) {
  const K = WORLDS[w.k], W = W_HUGE, H = W_HIGH, m = new GMap('world', w.n, W, H, K.ground[0], true), mods = w.m.map(k => WMODS[k]), cnt = mods.reduce((a, q) => a * (q.n1 || 1), 1), lvl = WLVL - 1 + w.d, V = K.wall === 'V';
  Object.assign(m, {world:w, amb:w.m.includes('night') ? 'wnight' : 'w' + w.k, song:'w' + w.k, lit:1, lvl, notes:[], chests:[], th:K});
  for (let seed = w.s; ; seed += 7919) {
    const R = rngFrom(seed), a = new Uint8Array(W * H).fill(1), at = (x, y) => a[y * W + x], dig = (x, y) => { if (x > 1 && y > 1 && x < W - 2 && y < H - 2) a[y * W + x] = 0; }, disc = (cx, cy, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.hypot(i, j) + hv(cx + i, cy + j) % 10 / 10 < r) dig(cx + i, cy + j); }, fx = R() < .5, fy = R() < .5;
    const S = [fx ? W - 8 : 7, fy ? 8 : H - 9], E = [fx ? 10 : W - 11, fy ? H - 11 : 10], line = (x, y, tx, ty, r) => { while (x !== tx || y !== ty) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) dig(x + i, y + j); if (x !== tx && (y === ty || R() < Math.abs(tx - x) / (Math.abs(tx - x) + Math.abs(ty - y)))) x += Math.sign(tx - x); else y += Math.sign(ty - y); } };
    if (K.form === 'cave' || K.form === 'open') { // grottor, eller en öppen slätt med klippor
      const p = K.form === 'cave' ? .43 : .36; let c = a.map((_, i) => { const x = i % W, y = i / W | 0; return x < 2 || y < 2 || x > W - 3 || y > H - 3 || R() < p ? 1 : 0; }); for (let n = 0; n < 5; n++) c = c.map((_, i) => { const x = i % W, y = i / W | 0; if (x < 2 || y < 2 || x > W - 3 || y > H - 3) return 1; let q = 0; for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) q += c[i + j * W + k]; return q > 4 ? 1 : 0; }); a.set(c);
    } else if (K.form === 'rooms') {
      const c = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const w1 = 7 + (R() * 5 | 0), h1 = 6 + (R() * 4 | 0), x = 3 + i * 13 + (R() * 2 | 0), y = 3 + j * 11 + (R() * 2 | 0); m.rect(x, y, w1, h1, dig); c.push([x + (w1 >> 1), y + (h1 >> 1)]); }
      for (let i = 0; i < 16; i++) { if (i % 4 < 3 && R() < .72) line(...c[i], ...c[i + 1], 2); if (i < 12 && R() < .72) line(...c[i], ...c[i + 4], 2); }
    } else { // öar med broar emellan
      const c = [[...S, 5]]; for (let g = 0; g < 300 && c.length < 14; g++) { const r = 4 + (R() * 4 | 0), x = 6 + (R() * (W - 12) | 0), y = 6 + (R() * (H - 12) | 0); if (c.every(q => Math.hypot(q[0] - x, q[1] - y) > q[2] + r + 1)) c.push([x, y, r]); } c.push([...E, 8]); for (const q of c) disc(...q);
      const inn = [0], ut = c.map((_, i) => i).slice(1); while (ut.length) { let b = [1e9]; for (const i of inn) for (const j of ut) { const d = Math.hypot(c[i][0] - c[j][0], c[i][1] - c[j][1]); if (d < b[0]) b = [d, i, j]; } line(c[b[1]][0], c[b[1]][1], c[b[2]][0], c[b[2]][1], 2); inn.push(b[2]); ut.splice(ut.indexOf(b[2]), 1); } for (let i = 0; i < 3; i++) { const p = c[R() * c.length | 0], q = c[R() * c.length | 0]; line(p[0], p[1], q[0], q[1], 2); }
    }
    disc(...S, 4); disc(...E, 8); m.o.fill(''); m.b.fill(0);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const g = vnoise2(x, y) > .55 ? K.ground[1] : K.ground[0]; m.set(x, y, at(x, y) ? V ? 'V' : g : g); if (at(x, y) && !V) m.put(x, y, K.wall, 2); }
    let seen = m.reach(...S), open = seen.reduce((s, v) => s + v, 0); if (!seen[m.i(...E)] || open < (K.form === 'isles' ? 560 : 760)) continue;
    m.start = {x:S[0], y:S[1]}; m.portals = [{x:S[0], y:S[1] + (fy ? -3 : 3), to:'base', s:'dngn/gateways/portal_rotated', n:'Back to the Lantern'}]; if (m.solid(m.portals[0].x, m.portals[0].y)) { const q = m.portals[0]; m.set(q.x, q.y, K.ground[0]); m.o[m.i(q.x, q.y)] = ''; m.b[m.i(q.x, q.y)] = 0; }
    m.far = {x:E[0], y:E[1]}; m.spawns = []; const far = (x, y) => Math.hypot(x - E[0], y - E[1]) > 10, near = (x, y) => Math.hypot(x - S[0], y - S[1]) > 8;
    if (K.pool) for (let n = 0; n < 9; n++) { const x = R() * W | 0, y = R() * H | 0, r = 1 + (R() * 2.4 | 0); if (far(x, y) && near(x, y)) m.rect(x - r, y - r, r * 2 + 1, r * 2 + 1, (i, j) => { if (Math.hypot(i - x, j - y) < r + .3 && !m.b[m.i(i, j)]) m.set(i, j, K.pool); }); }
    for (let i = 0, g = 0; i < K.n1 && g < 4000; g++) { const x = R() * W | 0, y = R() * H | 0; if (far(x, y) && near(x, y) && [-1, 0, 1].every(j => [-1, 0, 1].every(k => !m.solid(x + k, y + j)))) { m.put(x, y, K.put[R() * K.put.length | 0], 1); i++; } }
    seen = m.reach(...S); if (!seen[m.i(...E)] || !seen[m.i(m.portals[0].x, m.portals[0].y)] || seen.reduce((s, v) => s + v, 0) < 520) continue;
    const spot = (ok, dmin) => { for (let g = 0; g < 5000; g++) { const x = R() * W | 0, y = R() * H | 0; if (seen[m.i(x, y)] && !m.solid(x, y) && ok(x, y) && !m.spawns.some(s => Math.abs(s.x - x) + Math.abs(s.y - y) < dmin) && !m.chests.some(s => s.x === x && s.y === y) && !m.notes.some(s => s.x === x && s.y === y) && !m.npcs.some(s => cheb(s, {x, y}) < 2) && !m.portals.some(s => cheb(s, {x, y}) < 3)) return [x, y]; } return null; };
    m.npcs = []; Object.assign(m.spawn(K.boss, ...E), {lvl:lvl + 1, once:1}); const e = ECHO_D.indexOf(w.d); if (e >= 0) { const f = spot((x, y) => near(x, y) && far(x, y), 1); if (f) m.notes.push({x:f[0], y:f[1], i:ECHO0 + e}); }
    if (w.c) { const f = spot((x, y) => near(x, y) && far(x, y) && Math.hypot(x - S[0], y - S[1]) > 16, 1); if (f) m.npcs.push({id:'c_' + w.c, x:f[0], y:f[1]}); } for (let i = 0; i < 3; i++) { const f = spot((x, y) => near(x, y), 1); if (f) m.chests.push({x:f[0], y:f[1]}); }
    for (let i = 0; i < Math.round(26 * cnt); i++) { const f = spot((x, y) => near(x, y) && far(x, y), 4); if (!f) break; const s = m.spawn(K.m[R() * K.m.length | 0], ...f); s.lvl = lvl + (R() < .3 ? 1 : 0); if (mods.some(q => q.el)) s.el = Object.keys(ELITES)[R() * Object.keys(ELITES).length | 0]; }
    m.img = null; return m;
  }
}

Object.assign(G, {
  world() { const M = this.map; return M && M.world || null; },
  wMul(k) { const w = this.world(); let v = 1; if (w) for (const m of w.m) if (WMODS[m][k]) v *= WMODS[m][k]; return v; },
  wHas(k) { const w = this.world(); return !!w && w.m.some(m => WMODS[m][k]); },
  swOpen() { return !!this.p.killed.captain; },
  swMax() { const s = this.p.sw; return Math.max((s ? s.b : 0) + 1, Math.min(W_END - 1, this.p.lvl - WLVL)); }, // en hjälte som redan är stark slipper börja längst in
  swInit() { const p = this.p; if (!p.sw) p.sw = {b:0, sh:0, sd:rint(1, 1e6), d:0, n:0, rm:{}, cr:[], on:[]}; return p.sw; },
  rm(k) { return this.p.sw && this.p.sw.rm[k] || 0; },
  // Världarna som stjärnkartan visar. Samma frö ger samma val tills en värld är klarad eller kartan söker på nytt
  swOpts(d) {
    const s = this.swInit(), n = d === W_END ? 1 : 3 + (this.rm('star') >= 2) + (this.rm('star') >= 4), R = rngFrom(s.sd * 131 + d * 7919), l = [], miss = CREW_K.filter(k => !s.cr.includes(k)), ks = [...W_K].sort(() => R() - .5), lost = miss.length && R() < .45 ? R() * n | 0 : -1;
    for (let i = 0; i < n; i++) { const k = d === W_END ? 'first' : ks[i], K = WORLDS[k], c = 1 + (d >= 4 && R() < .6) + (d >= 25 && R() < .5), ms = Object.keys(WMODS), m = []; while (m.length < (d === W_END ? 0 : c)) { const q = ms.splice(R() * ms.length | 0, 1)[0]; if (!(q === 'swarm' && m.includes('giants') || q === 'giants' && m.includes('swarm'))) m.push(q); } l.push({s:R() * 1e6 | 0, k, d, m, n:k === 'first' ? 'Origin' : K.a[R() * K.a.length | 0] + ' ' + (100 + (R() * 899 | 0)), ...(i === lost ? {c:miss[R() * miss.length | 0]} : {})}); }
    return l;
  },
  swGo(w) { const p = this.p, s = this.swInit(); s.at = w; s.sv = 0; for (const [k, l] of this.loot) if (l.map === 'world') this.loot.delete(k); this.maps.world = buildWorld(w); const M = this.maps.world; this.enter('world', M.start.x, M.start.y); p.ax = p.x; p.ay = p.y; p.am = 'world'; snd('door'); this.sys(`${w.n}, ${WORLDS[w.k].n}`, [`Defeat ${MONSTERS[WORLDS[w.k].boss].n} on the far side.`, ...w.m.map(m => `${WMODS[m].n}: ${WMODS[m].bad}. ${WMODS[m].good}.`), ...(w.c ? ['Somebody is sending a distress signal.'] : [])]); this.save(); return true; },
  swScan() { const s = this.p.sw; if (s.sh < 2) return false; s.sh -= 2; s.sd = rint(1, 1e6); this.save(); return true; },
  swShards(w) { return Math.round((3 + w.d / 4) * w.m.reduce((a, m) => a * (WMODS[m].sh || 1), 1) * (w.m.length > 1 ? 1.2 : 1) * (1 + .1 * this.rm('star'))); },
  swDone(m) { // bossen är död: skärvor, vägen hem och kanske ett nytt rekord
    const p = this.p, s = p.sw, w = this.map.world; if (!w || w.done) return; w.done = 1; const n = this.swShards(w), rec = w.d > s.b; s.sh += n; s.n++; s.b = Math.max(s.b, w.d); s.sd = rint(1, 1e6); s.d = 0; const f = this.freeNear(m.x, m.y) || [m.x, m.y]; this.map.portals.push({x:f[0], y:f[1], to:'base', s:'dngn/gateways/portal_rotated', n:'Back to the Lantern'}); this.map.big = null;
    const gar = this.rm('gar'); if (gar) for (const id of ['hp3', 'mp3']) this.give({id, n:gar, up:0}); this.wres = {w, n, rec, gar, first:m.k === 'first'}; this.titles(null); this.dirty = true; this.save(); this.event && this.event('wdone');
  },
  // Något som följer efter hjälten
  huntTick() {
    const M = this.map, w = this.world(), p = this.p; if (!w || w.done || !w.m.includes('hunted') || w.hd) return; if (this.huntM && this.mons.includes(this.huntM)) { this.huntM.aggro = true; this.huntM.seen = 30; return; } if (this.time < (M.ht || (M.ht = this.time + 40))) return;
    const l = this.around(p.x, p.y, 8).filter(([x, y]) => cheb({x, y}, p) > 5 && this.free(x, y)); if (!l.length) return; const [x, y] = l[rint(0, l.length - 1)], K = WORLDS[w.k], k = K.m.length ? K.m[w.s % K.m.length] : 'fgolem', d = {...this.tune(k, M.lvl + 2, 'savage')}; d.n = 'The Hunter from ' + w.n.split(' ')[0]; d.hp = Math.round(d.hp * 1.8); d.spd = Math.max(3.4, d.spd); d.big = 1.5; d.sight = 30; const m = this.spawnAt({m:k, d, x, y}); if (m) { m.sp = {x, y}; m.hunter = 1; m.aggro = true; m.seen = 30; this.huntM = m; this.say('Something has found your trail.', '#ff9a8a'); snd('boss'); }
  },
  meteorTick(dt) { const w = this.world(), p = this.p; if (!w || !this.wHas('met') || w.done || (this.metT = (this.metT || 3) - dt) > 0) return; this.metT = rnd(2, 3.4); const dmg = 118 * WD(this.map.lvl) * (this.wMul('dmg')), l = [[p.x, p.y]]; for (let i = 0; i < 3; i++) l.push([p.x + rint(-5, 5), p.y + rint(-4, 4)]); for (const [x, y] of l) this.hazard(this.around(x, y, 1, true).filter(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 2), 1.25, dmg, 'eld', {hp:1, d:{n:'a falling star'}, x, y}, 'effect/cloud_fire#'); },
});
{
  const o = {}; for (const k of ['enter', 'tune', 'kill', 'rbPerks', 'potMul', 'hurtP', 'gainXp', 'tideTick', 'openChest', 'die', 'start', 'openPortal', 'eliteFor', 'tick', 'rebirth', 'build']) o[k] = G[k];
  Object.assign(G, {
    build() { o.build.call(this); this.maps.base = buildBase(); this.maps.world = Object.assign(new GMap('world', 'The Shattered Worlds', 4, 4, 'N', true), {start:{x:1, y:1}, notes:[], chests:[]}); },
    enter(id, ...a) { const was = this.map && this.map.world; if (was || id === 'world') this.cache = {}; this.huntM = null; if (id === 'base') { this.swInit(); this.dressBase(); this.p.ruins = 4; } if (id !== 'world' && this.p.sw && this.p.sw.at) delete this.p.sw.at; const r = o.enter.call(this, id, ...a); this.recalc(); if (id === 'base') { const p = this.p; p.hp = p.mhp; p.mp = p.mmp; } return r; },
    tune(k, lvl, el) { // egna kurvor för världarna, i stället för Djupets
      const d = o.tune.call(this, k, lvl, el), b = MONSTERS[k]; if (!b.wk || d.wz) return d; const L = lvl || b.lvl, up = Math.max(0, L - b.lvl); d.wz = 1; d.xp = Math.round(d.xp * WX(L)); const h = WH(L) / Math.pow(1.13, up) * Math.pow(BAL.late(WLVL) / BAL.late(L), b.soft ?? 1) * this.wMul('hp'); d.hp = Math.round(d.hp * h); if (d.regen) d.regen *= h; const q = WD(L) / Math.pow(1.066, up) * BAL.bite(WLVL) / BAL.bite(L) * this.wMul('dmg'); d.dmg = d.dmg.map(v => v * q); for (const a of ['slam', 'breath']) if (d[a]) d[a] = {...d[a], dmg:d[a].dmg * q}; if (d.call) d.call = {...d.call, dmg:d.call.dmg * q}; if (d.boom) d.boom *= el === 'ember' ? q : WD(L); if (d.healer) d.healer = Math.round(b.healer * WH(L)); if (this.wHas('leech')) d.leech = (d.leech || 0) + .35; return d;
    },
    eliteFor(s) { if (this.world() && !MONSTERS[s.m].boss && s.el === undefined) s.el = this.wHas('el') || Math.random() < .12 ? Object.keys(ELITES)[rint(0, Object.keys(ELITES).length - 1)] : null; return o.eliteFor.call(this, s); },
    kill(m) {
      const w = this.world(), r = o.kill.call(this, m); if (!w || m.minion) return r; if (m.sp && !m.sp.once) m.sp.at = this.time + 300; if (m.hunter) { w.hd = 1; const p = this.p, it = Math.random() < .35 ? this.forgeLoot(WORLD_W[p.cls], 'set', m.d.lvl) : this.setPiece(SET_SLOTS, this.worldTier(m.d.lvl), m.d.lvl); if (it) this.drop(m, it); this.say('The hunter is dead. Now it is your world.', '#ffe08a'); } if (m.sp && m.sp.once && m.d.boss) { // bossens egna gåvor: ibland klassens vapen, och ett extra föremål från Armory
        const p = this.p, L = m.d.lvl; if (m.k === 'first' || Math.random() < (p.inv.some(i => i.id === WORLD_W[p.cls]) || p.eq.weapon && p.eq.weapon.id === WORLD_W[p.cls] ? .12 : .35)) this.drop(m, this.forgeLoot(WORLD_W[p.cls], 'set', L));
        const more = (this.rm('arm') >= 3) + 2 * (this.wMul('gear') > 1); for (let i = 0; i < more; i++) { const id = this.randomGear(m.d); if (id) this.drop(m, this.forgeLoot(id, 'boss', L)); } this.swDone(m);
      } else if (this.wMul('gear') > 1 && Math.random() < (m.d.el ? 1 : .09)) { const id = this.randomGear(m.d); if (id) this.drop(m, this.forgeLoot(id, m.d.el ? 'elite' : '', m.d.lvl)); } return r;
    },
    drop(m, it) { const k = this.map.id + ':' + this.map.i(m.x, m.y), l = this.loot.get(k); this.loot.set(k, {x:m.x, y:m.y, map:this.map.id, t:this.time, items:[...(l ? l.items : []), it]}); if (this.p.auto) this.pickup(this.loot.get(k)); },
    rbPerks(K) {
      o.rbPerks.call(this, K); const w = this.world(), s = this.p.sw; if (w) for (const m of w.m) for (const [k, v] of Object.entries(WMODS[m].k || {})) K[k] += v; if (!s) return; K.hp += 3 * this.rm('med'); K.dmg += 3 * this.rm('arm'); K.spell += 3 * this.rm('arm'); for (const c of s.on) if (CREW[c]) for (const [k, v] of Object.entries(CREW[c].k)) K[k] += v;
    },
    potMul() { return o.potMul.call(this) * this.wMul('pot') * (1 + .06 * this.rm('gar')); },
    hurtP(amt, ...a) { const p = this.p; if (!this.world()) return o.hurtP.call(this, amt, ...a); const d = p.def; const q = d * WLVL / Math.max(WLVL, this.map.lvl); p.def = q > 200 ? 200 + (q - 200) * .15 : q; try { return o.hurtP.call(this, amt * this.wMul('take'), ...a); } finally { p.def = d; } } /* rustning ger samma skydd längre ut bara om den följer med i level */,
    gainXp(n, m) { return o.gainXp.call(this, m && this.world() ? Math.round(n * this.wMul('xp')) : n, m); },
    tideTick() { const M = this.map; if (!M.world) return o.tideTick.call(this); },
    openChest(c) { const w = this.p.wrecks; o.openChest.call(this, c); if (this.map.world && c.got) this.p.wrecks = w || 0; },
    tick(dt, ...a) { if (this.world() && !this.paused && this.on) { this.meteorTick(dt); if ((this.hT = (this.hT || 0) - dt) < 0) { this.hT = 1; this.huntTick(); } } return o.tick.call(this, dt, ...a); },
    die(m) { const p = this.p, s = p.sw; if (this.world() && this.rm('med') >= 3 && !s.sv) { s.sv = 1; p.hp = Math.round(p.mhp * .5); this.hazards = []; this.ground.clear(); this.addFx('misc/halo', p.x, p.y, .8); snd('heal'); this.say('Lamp pulls you back on your feet. That works once per world.', '#9fe8ff'); return; } return o.die.call(this, m); },
    openPortal(t) { const b = !!(this.p.killed.captain || this.p.sw); if (t.if === 'base') return b; if (t.not === 'base' && b) return false; return o.openPortal.call(this, t); },
    start(d) { // världen byggs upp på nytt ur sitt frö
      if (d.sw) { const s = d.sw, ok = s && typeof s === 'object' && s.rm && Array.isArray(s.cr) && Array.isArray(s.on); if (!ok) delete d.sw; else { s.cr = s.cr.filter(c => CREW[c]); s.on = s.on.filter(c => s.cr.includes(c)); if (s.at && !(WORLDS[s.at.k] && Array.isArray(s.at.m) && s.at.m.every(m => WMODS[m]) && s.at.d > 0)) delete s.at; } }
      if (d.map === 'world') { if (d.sw && d.sw.at) this.maps.world = buildWorld(d.sw.at); else { const s = this.maps.surface.start; Object.assign(d, {map:'surface', x:s.x, y:s.y}); } } const at = d.sw && d.sw.at; o.start.call(this, d); if (at && this.map.world) { this.p.sw.at = at; if (at.done) this.map.portals.push({x:this.map.far.x, y:this.map.far.y, to:'base', s:'dngn/gateways/portal_rotated', n:'Back to the Lantern'}), this.map.spawns.forEach(s => { if (s.once) { s.at = Infinity; if (s.a) { this.occ.delete(this.map.i(s.a.x, s.a.y)); this.mons.splice(this.mons.indexOf(s.a), 1); s.a = null; } } }); }
    },
  });
}
if (typeof SONGS !== 'undefined') { const W = {
  wglow:{bpm:66, root:57, sc:'lyd', ch:[0,4,1,0, 5,4,1,0], mel:'4---2--- 0---.... 6---4--- 2---.... 7---6--- 4---2--- 1---2--- 0-------', bas:'0-------', tr:'........', tr2:'k..h...s', lead:'flute', pad:'choir', lv:.09, pv:.08, bv:.1, eko:.95},
  wdead:{bpm:92, root:41, sc:'moll', ch:[0,0,3,3, 5,5,4,4], mel:'0...0.3. 2...0... 3...3.5. 4...2... 5...5.7. 6...4... 4.3.2.1. 0-------', bas:'0..0.0..', tr:'k...t...', tr2:'k.t.kt.t', lead:'synth', pad:'dark', lv:.07, pv:.07, bv:.16, eko:.7},
  wisle:{bpm:76, root:60, sc:'lyd', ch:[0,1,5,4, 0,1,4,0], mel:'0.4.7--- 6-4-.... 5.7.9--- 8-6-.... 7---4--- 5---1--- 4.2.1.2. 0-------', bas:'0---4---', tr:'........', tr2:'k..h.ks.', lead:'bell', pad:'warm', lv:.09, pv:.07, bv:.1, eko:.95},
  wglas:{bpm:80, root:50, sc:'frig', ch:[0,1,0,1, 3,1,5,0], mel:'0-1-3-1- 0---.... 4-5-7-5- 4---.... 3-4-5-4- 3-1-.... 5-4-3-1- 0-------', bas:'0..0..0.', tr:'t..t..t.', tr2:'k..tk.t.', lead:'flute', pad:'dark', lv:.09, pv:.06, bv:.13, eko:.85},
  wburn:{bpm:112, root:40, sc:'frig', ch:[0,0,1,0, 3,3,1,0], mel:'0-0-1-0- 3---1--- 5-5-4-3- 1---0--- 3-3-5-3- 7---5--- 4-3-1-3- 0-------', bas:'0.00.0.0', tr:'k..tk..t', tr2:'k.tkk.ts', lead:'organ', pad:'dark', lv:.07, pv:.06, bv:.18, eko:.5},
  wfles:{bpm:50, root:38, sc:'frig', ch:[0,1,0,1, 0,5,1,0], mel:'0------- 1------- 0---4--- 1------- 3------- 5---4--- 1------- 0-------', bas:'0.0.....', tr:'k.k.....', tr2:'k.k..k.s', lead:'synth', pad:'choir', lv:.07, pv:.1, bv:.2, eko:.95},
  wfirst:{bpm:58, root:52, sc:'lyd', ch:[0,4,5,3, 0,4,1,0], mel:'7---4--- 6---.... 9---7--- 5---.... 7---11-- 8---6--- 4---1--- 0-------', bas:'0-------', tr:'........', tr2:'k...h.s.', lead:'bell', pad:'choir', lv:.1, pv:.1, bv:.1, eko:.95},
  base:  {bpm:64, root:53, sc:'lyd', ch:[0,4,5,1, 0,4,1,0], mel:'0---4--- 2---.... 5---7--- 4---.... 7---4--- 6---2--- 1---2--- 0-------', bas:'0-------', tr:'........', tr2:'........', lead:'bell', pad:'warm', lv:.1, pv:.08, bv:.1, eko:.95},
}; for (const k in W) { W[k].m = M_ROW(W[k].mel); SONGS[k] = W[k]; } }
