// De fem grottorna: långa, slutna grottor med tolv rum, fällor, pussel och tre bossar. En av dem är Dire varje vecka, svårare och med egen loot.
// p.dg = {at:{k, s:frö, l:level, w:veckan om Dire, m:[regler], st:klarade rum, cp:rummet med senaste eld, t:tid, d:dödsfall, ch:[öppnade kistor], done}, n:{grotta:gånger}, b:{grotta:bästa tid}, r:{relik:rank}, on:[burna], wk:senaste belönade veckan, wn:antal veckor}
'use strict';
Object.assign(GROUND, {
  dcist:{s:'x/dg_cist#', c:'#33553f'}, dmine:{s:'x/dg_mine#', c:'#5b5d63'}, dpris:{s:'x/dg_pris#', c:'#5a4644'}, dmush:{s:'x/dg_mush#', c:'#3a5a30'}, dobse:{s:'x/dg_obse#', c:'#232a44'},
});
const DUN = {
  cist:{n:'The Sunken Cistern', lvl:14, c:'#5ac8e8', g:'dcist', wall:'dngn/wall/slime_stone#', icon:'mon/amorphous/azure_jelly', put:['dngn/statues/crumbled_column_1', 'dngn/dry_fountain', 'dngn/statues/crumbled_column_3'], d:'Emberhold drank from it once. Something down there is still thirsty.', m:['csl', 'cleech', 'cfrog', 'cnix'], boss:['cturtle', 'cprince', 'cover'], el:'is',
    r:['start', 'fight', 'jets', 'plates', 'boss', 'fight', 'lights', 'darts', 'boss', 'fight', 'path', 'boss']},
  mine:{n:'The Clockwork Mine', lvl:22, c:'#ffc24a', g:'dmine', wall:'dngn/wall/lab-metal#', icon:'mon/demons/tormentor', put:['dngn/statues/crumbled_column_5', 'item/misc/misc_box', 'mon/statues/training_dummy'], d:'The miners went home a hundred years ago. The shift did not end.', m:['mroach', 'mdwarf', 'mscrap', 'mspark'], boss:['mbrak', 'mnine', 'mspring'], el:'energi',
    r:['start', 'fight', 'roll', 'beam', 'boss', 'fight', 'blades', 'plates', 'boss', 'darts', 'lights', 'boss']},
  pris:{n:'The Hanging Prison', lvl:32, c:'#ff8a8a', g:'dpris', wall:'dngn/wall/stone_dark#', icon:'mon/vault_warden', put:['dngn/statues/crumbled_column_4', 'dngn/statues/crumbled_column_6', 'item/misc/misc_box'], d:'Nobody was ever released. Nobody remembers for what.', m:['phound', 'pchain', 'plifer', 'pold'], boss:['pcook', 'phead', 'pwarden'], el:'mork',
    r:['start', 'fight', 'darts', 'path', 'boss', 'fight', 'lights', 'blades', 'boss', 'fight', 'beam', 'boss']},
  mush:{n:'The Mushroom Court', lvl:45, c:'#b8f07a', g:'dmush', wall:'dngn/wall/wall_vines#', icon:'mon/unique/enchantress', put:['dngn/trees/mangrove1', 'dngn/trees/mangrove3', 'mon/fungi_plants/plant_crypt'], d:'Everyone at court is polite, and nobody has been seen leaving the table.', m:['hmoth', 'hpipe', 'hknight', 'hlady'], boss:['htruff', 'htaste', 'hbelow'], el:'gift',
    r:['start', 'fight', 'path', 'jets', 'boss', 'fight', 'plates', 'roll', 'boss', 'fight', 'lights', 'boss']},
  obse:{n:'The Black Observatory', lvl:62, c:'#c7a0ff', g:'dobse', wall:'dngn/wall/cobalt_rock#', icon:'mon/vault/cigotuvis_monster', put:['dngn/statues/statue_orb', 'dngn/statues/crumbled_column_2', 'dngn/altars/unknown'], d:'They built it underground so that nothing out there could see them looking.', m:['oshade', 'oread', 'onull', 'ofall'], boss:['olens', 'oquiet', 'oeye'], el:'tom',
    r:['start', 'fight', 'beam', 'blades', 'boss', 'fight', 'path', 'jets', 'boss', 'roll', 'lights', 'boss']},
};
const DUN_K = Object.keys(DUN), DG = {W:62, H:58, two:3, best:5, hint:75, hp:1.25, boss:2.4};
// q = [hälsa, skada] mot en vanlig fiende på samma level. Värdena räknas fram i tune, så att de håller från level 14 till 100
const D_MON = {
  // The Sunken Cistern
  csl:   {n:'Sump Slime', dk:'cist', s:'mon/amorphous/ooze', q:[1.35, .85], int:1.7, spd:2.4, sight:6, elem:'gift', res:{gift:0,fysisk:.8,eld:1.3}},
  cleech:{n:'Drain Leech', dk:'cist', s:'mon/animals/giant_leech', q:[.9, .9], int:1.3, spd:3.5, sight:7, leech:.2, res:{is:.7,eld:1.25}},
  cfrog: {n:'Blind Frog', dk:'cist', s:'mon/animals/giant_frog', q:[.75, .95], int:1.2, spd:4.1, sight:7, pack:1, res:{gift:.6}},
  cnix:  {n:'Cold Drip', dk:'cist', s:'mon/sprint/orb_of_ice', q:[.7, .95], int:1.7, spd:2.9, sight:8, rng:5, keep:3, proj:'effect/frost#', elem:'is', res:{is:.4,energi:1.3}},
  cturtle:{n:'Old Stopper', dk:'cist', boss:1, big:1.9, s:'mon/animals/snapping_turtle', q:[.5, .9], int:2, spd:2.2, sight:11, res:{fysisk:.8,energi:1.25}, slam:{r:1,cd:6,wind:1.2}, phases:[{at:.5, do:'quake', n:'Out of the drain', t:'Rings spread from the shell. Step over them between two rings!', say:'IT WAS PLUGGED FOR A REASON.'}], say:['The plug in the drain opens one eye.']},
  cprince:{n:'The Drain Prince', dk:'cist', boss:1, big:1.8, s:'mon/unique/prince_ribbit', q:[.55, .85], int:1.4, spd:3.4, sight:11, elem:'gift', res:{gift:.5,is:1.2}, summon:{m:'cfrog',n:2,cd:22}, phases:[{at:.55, do:'rain', n:'Royal spit', t:'It lands where you stand. Keep moving!', say:'KNEEL. LOWER. LOWER THAN THAT.'}], say:['I was promised a kiss. I was given a pipe.']},
  cover: {n:'The Overflow', dk:'cist', boss:1, big:2.4, s:'mon/amorphous/azure_jelly', q:[1, 1], int:1.6, spd:2.6, sight:12, elem:'is', res:{is:.4,gift:.5,eld:1.2}, slam:{r:1,cd:6,wind:1.1}, phases:[{at:.7, do:'flood', n:'The water rises', t:'Find a pocket of air before the room fills!', say:'EVERYTHING YOU EVER POURED AWAY.'}, {at:.35, do:'arms', n:'It is in the walls', t:'Arms rise out of the ground. Move between them!', say:'I REMEMBER EVERY GLASS.', set:{int:.85}}], say:['The whole cistern takes a breath.']},
  // The Clockwork Mine
  mroach:{n:'Pit Roach', dk:'mine', s:'mon/animals/giant_cockroach', q:[.75, .85], int:1.1, spd:4.2, sight:8, pack:1, res:{gift:.5,eld:1.3}},
  mdwarf:{n:'Night Shift Miner', dk:'mine', s:'mon/deep_dwarf', q:[1.05, 1], int:1.5, spd:3.1, sight:7, res:{gift:.7}, say:['Is it Friday yet?','Do not touch the red lever.']},
  mscrap:{n:'Scrap Golem', dk:'mine', s:'mon/demons/hell_sentinel', q:[1.45, 1], int:2, spd:2.4, sight:6, res:{fysisk:.75,gift:0,energi:1.3}, slam:{r:1,cd:7,wind:1.1}},
  mspark:{n:'Runaway Spark', dk:'mine', s:'mon/sprint/orb_of_electricity', q:[.7, .95], int:1.6, spd:3.4, sight:9, rng:5, keep:3, proj:'effect/zap#', elem:'energi', res:{energi:0,is:1.25}},
  mbrak: {n:'Shift Boss Brakka', dk:'mine', boss:1, big:1.8, s:'mon/ironbrand_convoker', q:[.5, .95], int:1.5, spd:3, sight:11, elem:'eld', res:{eld:.6,is:1.2}, slam:{r:1,cd:5,wind:1,at:'player',fx:'effect/cloud_fire#'}, phases:[{at:.5, do:'wards', k:2, n:'Overtime', t:'Two wards keep Brakka standing. Break them!', say:'NOBODY CLOCKS OUT.'}], say:['You are late. You are all late.']},
  mnine: {n:'Old Number Nine', dk:'mine', boss:1, big:2.1, s:'mon/nonliving/earth_elemental', q:[.6, .95], int:2, spd:2.3, sight:11, res:{fysisk:.8,gift:0,energi:1.2}, slam:{r:2,cd:7,wind:1.3}, phases:[{at:.55, do:'grid', n:'Cave-in', t:'The roof falls in a pattern. Stand where it does not!', say:'NINE. NINE. NINE.'}], say:['The pile of rocks has a brass plate. It says 9.']},
  mspring:{n:'The Mainspring', dk:'mine', boss:1, big:2.3, s:'mon/demons/tormentor', q:[1, 1], int:1.5, spd:3, sight:12, elem:'energi', res:{energi:.5,gift:0,is:1.2}, slam:{r:1,cd:5.5,wind:1}, phases:[{at:.7, do:'sweep', n:'Wound tight', t:'A beam turns like the hand of a clock. Keep turning with it!', say:'TICK.', set:{arms:1}}, {at:.35, do:'sweep', n:'Wound tighter', t:'Two hands now, and they are faster. Keep turning!', say:'TOCK.', set:{arms:2,int:.85}}], say:['Every wheel in the mine stops, and turns to look at you.']},
  // The Hanging Prison
  phound:{n:'Gaol Hound', dk:'pris', s:'mon/undead/zombies/zombie_hound', q:[.8, .9], int:1.1, spd:4.3, sight:8, pack:1, res:{gift:0,eld:1.25}},
  pchain:{n:'Loose Chain', dk:'pris', s:'mon/nonliving/spectral_whip', q:[.8, .95], int:1.4, spd:3.4, sight:8, rng:3, proj:'effect/drain#', elem:'mork', res:{fysisk:.75,gift:0,energi:1.3}},
  plifer:{n:'The Lifer', dk:'pris', s:'mon/undead/shadow_wraith', q:[.95, .95], int:1.5, spd:3.3, sight:8, leech:.2, elem:'mork', res:{mork:.5,gift:0,eld:1.25}, say:['What year is it?','I had a window once.']},
  pold:  {n:'Old Inmate', dk:'pris', s:'mon/undead/skeletons/skeleton_humanoid_large', q:[1.4, 1], int:1.9, spd:2.6, sight:6, res:{gift:0,fysisk:.85,eld:1.2}, slam:{r:1,cd:7,wind:1.1}},
  pcook: {n:'The Cooks', dk:'pris', boss:1, big:2, s:'mon/two_headed_ogre', q:[.55, .95], int:1.7, spd:2.9, sight:11, res:{gift:.6,is:1.2}, slam:{r:1,cd:5,wind:1,at:'player'}, phases:[{at:.5, do:'rain', n:'Soup', t:'It is hot, and it is aimed at you. Keep moving!', say:'TOO MANY COOKS? THERE IS ONLY US.'}], say:['More salt. No. Less salt. No. This one.']},
  phead: {n:'The Headsman', dk:'pris', boss:1, big:2, s:'mon/unique/ignacio', q:[.6, 1], int:1.8, spd:3, sight:11, res:{mork:.6,energi:1.2}, slam:{r:1,cd:6,wind:1.1}, phases:[{at:.55, do:'mist', n:'Behind you', t:'The axe steps out of the smoke next to you. Move when it rises!', say:'HOLD STILL. IT IS ONLY POLITE.'}], say:['Next.']},
  pwarden:{n:'Warden Nettle', dk:'pris', boss:1, big:2.2, s:'mon/vault_warden', q:[1, 1], int:1.5, spd:3.1, sight:12, elem:'mork', res:{mork:.5,eld:1.2}, slam:{r:1,cd:5,wind:1}, summon:{m:'phound',n:2,cd:20}, phases:[{at:.7, do:'wards', k:3, n:'Three locks', t:'Three wards hold the door shut. Break them!', say:'THIS PRISON HAS ONE RULE. NOBODY LEAVES.'}, {at:.35, do:'grid', n:'Lights out', t:'Whole rows go dark. Stand where they do not!', say:'THAT INCLUDES ME.', set:{int:.85}}], say:['You do not have a visitor\'s pass.']},
  // The Mushroom Court
  hmoth: {n:'Moth Page', dk:'mush', s:'mon/animals/butterfly6', q:[.7, .9], int:1.1, spd:4.2, sight:8, pack:1, elem:'gift', res:{gift:.4,eld:1.3}},
  hpipe: {n:'Court Piper', dk:'mush', s:'mon/faun', q:[.75, .95], int:1.6, spd:3.2, sight:9, rng:5, keep:3, proj:'effect/magic_dart#', elem:'gift', res:{gift:.5,is:1.25}, say:['Dance. It is the law.']},
  hknight:{n:'Spore Knight', dk:'mush', s:'mon/spriggan/spriggan_defender', q:[1.4, 1], int:1.8, spd:2.8, sight:7, res:{fysisk:.75,gift:.4,eld:1.3}, slam:{r:1,cd:7,wind:1.1}},
  hlady: {n:'Lady in Waiting', dk:'mush', s:'mon/dryad', q:[.85, .85], int:1.8, spd:2.9, sight:8, rng:4, keep:3, proj:'effect/sting#', elem:'gift', heals:.16, res:{gift:.3,eld:1.35}, say:['She will see you shortly. She sees everyone.']},
  htruff:{n:'Sir Truffle', dk:'mush', boss:1, big:2, s:'mon/animals/hell_hog', q:[.55, .95], int:1.4, spd:3.6, sight:11, elem:'eld', res:{eld:.6,is:1.2}, slam:{r:1,cd:6,wind:1}, phases:[{at:.5, do:'quake', n:'Tally-ho', t:'Rings spread from the hooves. Step between them!', say:'OINK, SIR. OINK.'}], say:['Knighted by accident, and very serious about it.']},
  htaste:{n:'The Royal Taster', dk:'mush', boss:1, big:2, s:'mon/unique/gastronok', q:[.65, .68], int:1.8, spd:2, sight:11, rng:4, proj:'effect/sting#', elem:'gift', res:{gift:0,eld:1.2}, summon:{m:'hmoth',n:2,cd:22}, phases:[{at:.55, do:'bloom', n:'A little of everything', t:'Spores burst where they land. Keep away from the glow!', say:'A HINT OF IRON. A NOTE OF FEAR.'}], say:['Mm. Hero. Local.']},
  hbelow:{n:'The Queen Beneath', dk:'mush', boss:1, big:2.2, s:'mon/unique/enchantress', q:[1, 1], int:1.6, spd:2.9, sight:12, rng:5, proj:'effect/magic_dart#', elem:'gift', res:{gift:.4,eld:1.2}, slam:{r:1,cd:5,wind:1,at:'player'}, phases:[{at:.7, do:'roots', n:'The table is set', t:'Roots split the ground in lines. Stand between them!', say:'YOU MAY SIT. YOU MAY NOT GET UP.'}, {at:.35, do:'light', n:'The last dance', t:'Stay in the light! Everything outside it burns.', say:'NOBODY LEAVES BEFORE THE QUEEN.', set:{int:.85}}], say:['We have been expecting you since before you were born.']},
  // The Black Observatory
  oshade:{n:'Comet Shade', dk:'obse', s:'mon/undead/revenant', q:[.8, .95], int:1.1, spd:4.2, sight:8, elem:'energi', res:{energi:.5,mork:1.25}},
  oread: {n:'Star Reader', dk:'obse', s:'mon/vault/hell_wizard_50', q:[.75, .95], int:1.7, spd:3, sight:9, rng:6, keep:4, proj:'effect/magic_dart#', elem:'tom', res:{mork:.5,eld:1.2}, say:['It blinked. It blinked. It blinked.']},
  onull: {n:'Null Eye', dk:'obse', s:'mon/eyes/eye_of_devastation', q:[.9, .9], int:1.6, spd:2.7, sight:10, rng:5, keep:2, proj:'effect/drain#', elem:'mork', leech:.2, res:{mork:.4,is:1.3}},
  ofall: {n:'Fallen Thing', dk:'obse', s:'mon/demons/ynoxinul', q:[1.45, 1], int:1.9, spd:2.6, sight:7, res:{fysisk:.8,gift:.4,energi:1.25}, slam:{r:1,cd:7,wind:1.1}},
  olens: {n:'The Great Lens', dk:'obse', boss:1, big:2, s:'mon/eyes/giant_eyeball', q:[.55, .95], int:1.7, spd:2.6, sight:12, rng:5, proj:'effect/zap#', elem:'energi', res:{energi:.5,eld:1.2}, slam:{r:1,cd:5,wind:1,at:'player'}, phases:[{at:.5, do:'light', n:'Focus', t:'Stay where the light is gathered. Everything else burns!', say:'HOLD STILL. YOU ARE BLURRY.'}], say:['A lens the size of a house turns until you are upside down in it.']},
  oquiet:{n:'The Quiet Astronomer', dk:'obse', boss:1, big:1.9, s:'mon/unique/fannar', q:[.6, 1], int:1.5, spd:3.2, sight:12, elem:'mork', res:{mork:.4,energi:1.2}, slam:{r:1,cd:6,wind:1.1}, phases:[{at:.55, do:'pages', n:'Star charts', t:'Every other line burns, then the rest. Step onto a line that has just burned!', say:'SHHH.'}], say:['Not one word, not since the night it looked back.']},
  oeye:  {n:'The Thing in the Eyepiece', dk:'obse', boss:1, big:2.5, s:'mon/vault/cigotuvis_monster', q:[1, 1], int:1.5, spd:3, sight:13, elem:'tom', res:{mork:.5,gift:.5,eld:1.15}, slam:{r:2,cd:7,wind:1.2}, phases:[{at:.75, do:'breathe', n:'It leans closer', t:'When it breathes in, run away. When it breathes out, stand close!', say:'I SAW YOU FIRST.'}, {at:.45, do:'sweep', n:'It looks around', t:'Two beams turn like the hands of a clock. Keep turning with them!', say:'YOU LOOKED FOR SO LONG.', set:{arms:2}}, {at:.2, do:'grid', n:'It looks at you', t:'The dark falls in a pattern. Stand where it does not!', say:'DO YOU LIKE WHAT YOU FOUND?', set:{int:.85}}], say:['It was never on the other side of the sky.']},
};
// Det som en vanlig fiende har på varje level innan världarna tar vid: [level, hälsa, skada, slutbossens hälsa, slutbossens skada]
const D_REF = [[10,230,36,1300,48], [14,800,78,5200,88], [18,1650,118,11000,150], [22,2100,145,27000,200], [25,4000,185,50000,235], [28,5800,225,90000,280], [32,7800,260,140000,330], [35,10500,290,190000,360]];
for (const [k, d] of Object.entries(D_MON)) { const D = DUN[d.dk]; d.lvl = D.lvl; d.hp = 100; d.dmg = [10, 14]; if (d.slam) d.slam.dmg = 20; if (d.heals) d.healer = 1; d.loot = d.boss ? [[D.lvl >= 16 ? 'hp3' : 'hp2', 1], [D.lvl >= 16 ? 'mp3' : 'mp2', 1], ['gem', .7]] : [[D.lvl >= 16 ? 'hp3' : 'hp2', .1], [D.lvl >= 16 ? 'mp3' : 'mp2', .07]]; d.xp = 1; d.gold = [1, 2]; MONSTERS[k] = d; MAT_OF[k] = {cist:'hide', mine:'iron', pris:'bone', mush:'hide', obse:'bone'}[d.dk]; }
for (const [k, b, t] of [['cist', {hp:2}, '+#% maximum health'], ['mine', {haste:2}, '+#% attack speed'], ['pris', {def:4}, '+#% armor'], ['mush', {cdr:1}, 'Skill cooldowns are #% shorter'], ['obse', {critd:6}, '+#% critical damage']]) COLLECT['d' + k] = {n:DUN[k].n, w:'The Sunken Stair in Emberhold', m:[...DUN[k].m, ...DUN[k].boss], b, t};
// Veckans regler i Dire. Två åt gången
const DMODS = {
  brisk:{n:'Brisk', d:'Everything attacks 20% faster.'}, burst:{n:'Volatile', d:'Fallen monsters explode. Step back.'}, thirst:{n:'Dry', d:'Potions heal 40% less.'}, iron:{n:'Ironclad', d:'Monsters that are not bosses have 40% more health.'},
  tyrant:{n:'Tyrants', d:'Bosses have 25% more health and hit 10% harder.'}, clock:{n:'Quick Traps', d:'Traps strike a third faster.'}, leech:{n:'Bloodthirst', d:'Every monster heals when it hits you.'},
};
// Relikerna. b = bonus på rank 1, växer med en fjärdedel per rank. fx = egen kraft
const RELICS = {
  drop:  {of:'cist', n:'The Last Drop', icon:'item/misc/misc_phial', b:{hp:6, khp:1}}, valve:{of:'cist', n:'Rusty Valve', icon:'item/amulet/ring_red', b:{cdr:5, mp:12}},
  gear:  {of:'mine', n:'Spare Gear', icon:'item/amulet/celtic_yellow', b:{haste:7}}, jar:{of:'mine', n:'Spark in a Jar', icon:'item/misc/misc_lamp', b:{skill:5}, fx:'zap'},
  chain: {of:'pris', n:'Broken Chain', icon:'item/amulet/cylinder_gray', b:{def:14, hp:4}}, key:{of:'pris', n:'Key to Nothing', icon:'item/amulet/bone_gray', b:{gold:20, crit:4}},
  cap:   {of:'mush', n:'Red Cap', icon:'item/amulet/cameo_orange', b:{hp:5}, fx:'heal'}, spore:{of:'mush', n:'Sleeping Spore', icon:'item/amulet/penta_green', b:{dmg:4, spell:4}, fx:'spore'},
  lens:  {of:'obse', n:'Black Lens', icon:'item/amulet/ring_cyan', b:{crit:5, critd:14}}, star:{of:'obse', n:'Pocket Star', icon:'item/misc/misc_orb', b:{dmg:9, spell:9}},
  xcist: {of:'cist', x:1, n:'The Tide Within', icon:'item/misc/runes/rune_shoals', b:{hp:10, cdr:5}, fx:'ward'}, xmine:{of:'mine', x:1, n:'Heart of the Mainspring', icon:'item/misc/runes/rune_gehenna', b:{haste:9, skill:8}, fx:'zap'},
  xpris: {of:'pris', x:1, n:'The Life Sentence', icon:'item/amulet/celtic_red', b:{def:18, dmg:7, spell:7}, fx:'ward'}, xmush:{of:'mush', x:1, n:'The Queen\'s Invitation', icon:'item/misc/runes/rune_elven', b:{hp:7, dmg:7, spell:7}, fx:'spore'},
  xobse: {of:'obse', x:1, n:'The Eye That Looked Back', icon:'item/amulet/eye_magenta', b:{crit:7, critd:16, dmg:8, spell:8}},
};
const REL_T = {hp:'+#% maximum health', khp:'Kills restore #% of your health', cdr:'Skill cooldowns are #% shorter', mp:'+#% maximum mana', haste:'+#% attack speed', skill:'+#% skill damage', def:'+#% armor', gold:'+#% gold', crit:'+#% critical chance', critd:'+#% critical damage', dmg:'+#% weapon damage', spell:'+#% spell damage'};
const REL_FX = {zap:r => `Every 6 seconds in a fight, lightning strikes the nearest enemy for ${Math.round(120 * r)}% damage`, spore:r => `Every 8 seconds in a fight, spores burst around you for ${Math.round(100 * r)}% damage`, heal:r => `Restores ${(1.2 * r).toFixed(1)}% of your health every second in a fight`, ward:r => `Below 40% health, a shield absorbs ${Math.round(22 * r)}% of your health. Once every 40 seconds`};
TITLES.push(
  {id:'dun1', n:'Below Emberhold', d:'Finish one of the five dungeons', ok:p => dunCount(p) >= 1, at:{main:3, vit:3}},
  {id:'dun5', n:'All the Way Down', d:'Finish all five dungeons', ok:p => dunCount(p) >= 5, at:{main:15, vit:10}},
  {id:'dire1', n:'Dire Company', d:'Finish a Dire dungeon', ok:p => p.dg && p.dg.wn >= 1, at:{main:6, vit:4}},
  {id:'dire5', n:'Same Time Next Week', d:'Finish the Dire dungeon in five different weeks', ok:p => p.dg && p.dg.wn >= 5, at:{main:20, vit:14}},
  {id:'relics', n:'Keeper of Odd Things', d:'Own ten relics', ok:p => p.dg && Object.keys(p.dg.r).length >= 10, at:{main:12, vit:8}},
);
function dunCount(p) { return p.dg ? DUN_K.filter(k => p.dg.n[k]).length : 0; }
PARENT.dun = 'surface';

// ---------- Bygget ----------
// Tolv rum i en slinga nerifrån och upp, tre i bredd. Samma frö ger samma grotta, så att en sparad runda hittar tillbaka
function buildDun(at) {
  const D = DUN[at.k], R = rngFrom(at.s * 31 + 7), m = new GMap('dun', D.n, DG.W, DG.H, D.g, true), pick = a => a[R() * a.length | 0], L = at.l; Object.assign(m, {dun:at, lvl:L, song:'d' + at.k, notes:[], chests:[], rooms:[], th:D});
  if (at.k === 'obse' || at.k === 'mine') m.lit = 1; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) m.put(x, y, D.wall, 2); const dig = (x, y) => m.set(x, y, D.g);
  D.r.forEach((t, i) => { const r = i / 3 | 0, c = r % 2 ? 2 - i % 3 : i % 3, cx = 10 + c * 20, cy = 7 + (3 - r) * 14, big = t === 'boss', w = big ? 17 : t === 'fight' ? 13 + 2 * (R() * 2 | 0) : 15, h = big ? 11 : t === 'fight' ? 7 + 2 * (R() * 3 | 0) : 9, q = {i, t, cx, cy, w, h, x:cx - (w >> 1), y:cy - (h >> 1), door:[], ent:null}; m.rooms.push(q); m.rect(q.x, q.y, w, h, dig); if (R() < .6 && t !== 'path') for (const [a, b] of [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]]) m.put(q.x + a, q.y + b, D.wall, 2); });
  const inR = (q, x, y) => x >= q.x && y >= q.y && x < q.x + q.w && y < q.y + q.h;
  for (let i = 0; i < 11; i++) { // gångar med en port i var
    const a = m.rooms[i], b = m.rooms[i + 1], l = [], dx = Math.sign(b.cx - a.cx), dy = Math.sign(b.cy - a.cy); for (let x = a.cx, y = a.cy; x !== b.cx || y !== b.cy; x += dx, y += dy) for (const [p, q] of dx ? [[x, y], [x, y + 1]] : [[x, y], [x + 1, y]]) if (!inR(a, p, q) && !inR(b, p, q)) { dig(p, q); l.push([p, q]); }
    a.door = l.slice(0, 2); b.ent = l.slice(-2); a.out = a.door.map(([x, y]) => [x - dx, y - dy]); b.in = b.ent.map(([x, y]) => [x + dx, y + dy]);
  }
  for (const q of m.rooms) { // inredning, fiender och pussel
    const past = at.st > q.i, free = (x, y) => !m.solid(x, y) && !m.spawns.some(s => s.x === x && s.y === y), last = q.i === 11;
    if (q.t === 'fight' || q.t === 'boss' || q.t === 'start') for (let n = q.t === 'boss' ? 4 : 5, g = 0; n && g < 90; g++) { const x = q.x + 1 + (R() * (q.w - 2) | 0), y = q.y + 1 + (R() * (q.h - 2) | 0); if (Math.abs(x - q.cx) < 3 || y === q.cy || y === q.cy + 1 || q.t === 'boss' && Math.abs(y - q.cy) < 3 || m.solid(x - 1, y) || m.solid(x + 1, y) || m.solid(x, y - 1) || m.solid(x, y + 1)) continue; m.put(x, y, pick(D.put), 1); n--; }
    if (!past && q.t === 'boss') Object.assign(m.spawn(D.boss[(q.i / 4 | 0) - (last ? 0 : 1)], q.cx, q.cy - 1), {lvl:L + 1, once:1, room:q.i, big:1});
    const n = q.t === 'fight' ? 9 + (R() * 4 | 0) : ['jets', 'blades', 'darts', 'roll'].includes(q.t) ? 2 : 0; for (let i = 0, g = 0; i < n && g < 200; g++) { const x = q.x + 1 + (R() * (q.w - 2) | 0), y = q.y + 1 + (R() * (q.h - 2) | 0), e = q.ent; if (!free(x, y) || e.some(([a, b]) => Math.hypot(a - x, b - y) < (q.t === 'fight' ? 5 : 8)) || m.spawns.some(s => cheb(s, {x, y}) < 2)) continue; const k = pick(D.m), el = i === 0 && q.t === 'fight' ? pick(Object.keys(ELITES)) : null; i++; if (!past) Object.assign(m.spawn(k, x, y), {lvl:L, once:1, room:q.i, el}); }
    if (['fight'].includes(q.t) && R() < .75) for (let g = 0; g < 60; g++) { const x = q.x + 1 + (R() * (q.w - 2) | 0), y = q.y + 1 + (R() * (q.h - 2) | 0); if (free(x, y) && (y < q.cy || y > q.cy + 1) && Math.abs(x - q.cx) > 2) { m.chests.push({x, y, n:q.i, got:at.ch.includes(q.i) ? 1 : undefined}); break; } }
    if (PZ[q.t]) q.pz = PZ[q.t].make(q, m, R, at.k); const open = past || ['jets', 'blades', 'darts', 'roll', 'start'].includes(q.t); for (const [x, y] of q.door) m.put(x, y, open ? 'dngn/doors/open_door' : PZ[q.t] ? 'dngn/doors/runed_door' : 'dngn/doors/sealed_door', open ? 0 : 2);
    if (q.i === 0 || q.t === 'boss' && past) dunFire(m, q);
  }
  const s = m.rooms[0]; m.start = {x:s.cx - 3, y:s.cy}; m.portals = [{x:s.cx - 5, y:s.cy, to:'surface', tx:COURT.p[0][0], ty:COURT.p[0][1] + 2, s:'dngn/gateways/return_depths', n:'Back to Emberhold'}]; for (const [x, y] of [[s.cx - 3, s.cy], [s.cx - 5, s.cy], [s.cx - 4, s.cy]]) m.set(x, y, D.g); if (at.st > 11) dunHome(m); return m;
}
function dunFire(m, q) { m.put(q.cx - 3, q.cy - 3, 'x/fire#', 1); q.fire = 1; }
function dunHome(m) { m.ver++; const q = m.rooms[11]; if (!m.portals.some(p => p.end)) m.portals.push({x:q.cx, y:q.cy - 3, end:1, to:'surface', tx:COURT.p[0][0], ty:COURT.p[0][1] + 2, s:'dngn/gateways/portal_rotated', n:'Back to Emberhold'}); m.o[m.i(q.cx, q.cy - 3)] = ''; m.b[m.i(q.cx, q.cy - 3)] = 0; }

// ---------- Pusslen: allt sker genom att gå och ställa sig ----------
const PZ = {
  plates:{ // stå på plattorna i den ordning de lyser
    t:'Stand on the plates in the order they glow.',
    make(q, m, R, k) { const l = [[-2, -2], [2, -2], [-2, 2], [2, 2], [0, 0]].slice(0, k === 'cist' ? 4 : 5).map(([a, b]) => ({x:q.cx + a, y:q.cy + b})), o = l.map((_, i) => i).sort(() => R() - .5); return {l, o, n:0, t:0}; },
    tick(z, dt) { z.t += dt; }, glow(z) { const c = (z.t % (z.o.length * .8 + 2.2)) / .8 | 0; return z.n ? -1 : z.o[c] ?? -1; },
    step(z, x, y) { const i = z.l.findIndex(p => p.x === x && p.y === y); if (i < 0 || z.o.indexOf(i) < z.n) return; if (z.o[z.n] === i) { z.n++; snd('quest'); if (z.n === z.o.length) z.done = 1; } else { z.n = 0; z.t = -1; z.bad = (z.bad || 0) + 1; G.dgZap(x, y); } },
    next(z) { return z.l[z.o[z.n]]; },
  },
  lights:{ // varje platta vänder sig själv och sina grannar
    t:'Light all nine plates. Each one turns itself and its neighbors.',
    make(q, m, R) { const l = []; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) l.push({x:q.cx + i * 2, y:q.cy + j * 2, on:1}); const z = {l, s:new Array(9).fill(0), n:0}; const ix = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => R() - .5).slice(0, 3); for (const i of ix) PZ.lights.turn(z, i); if (l.every(p => p.on)) PZ.lights.turn(z, 4); return z; },
    turn(z, i) { z.s[i] ^= 1; const a = i % 3, b = i / 3 | 0; for (const [x, y] of [[a, b], [a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) if (x >= 0 && y >= 0 && x < 3 && y < 3) z.l[y * 3 + x].on ^= 1; },
    step(z, x, y) { const i = z.l.findIndex(p => p.x === x && p.y === y); if (i < 0) return; PZ.lights.turn(z, i); snd('click'); if (z.l.every(p => p.on)) z.done = 1; },
    next(z) { const i = z.s.indexOf(1); return z.l[i]; }, // s = plattor som ännu behöver tryckas en gång
  },
  path:{ // en säker väg över golvet, visas en kort stund
    t:'Remember the path. Wrong tiles throw you back.',
    make(q, m, R) {
      const ok = new Set(), v = [], add = (x, y) => { ok.add(m.i(x, y)); v.push([x, y]); }, A = q.in, B = q.out, near = (l, x, y) => l.some(([a, b]) => Math.max(Math.abs(a - x), Math.abs(b - y)) <= 1); let [x, y] = A[0]; const [ex, ey] = B[0], w = []; const horiz = A[0][1] === B[0][1];
      if (horiz) { const s = Math.sign(ex - x); w.push([q.cx - s * 4, q.cy + (R() < .5 ? -3 : 3)], [q.cx, q.cy + (R() < .5 ? -2 : 3)], [q.cx + s * 4, q.cy + (R() < .5 ? -3 : 2)]); } else w.push([q.cx + (R() < .5 ? -4 : 4), y], [q.cx + (R() < .5 ? -5 : 5), q.cy], [q.cx + (R() < .5 ? -3 : 4), q.cy - 2]);
      add(x, y); for (const [tx, ty] of [...w, [ex, ey]]) { const go = f => { while (f ? x !== tx : y !== ty) { if (f) x += Math.sign(tx - x); else y += Math.sign(ty - y); add(x, y); } }; const f = R() < .5; go(f); go(!f); }
      const l = []; for (let j = q.y; j < q.y + q.h; j++) for (let i = q.x; i < q.x + q.w; i++) if (!m.solid(i, j)) { const s = near(A, i, j) || near(B, i, j); l.push({x:i, y:j, ok:s || ok.has(m.i(i, j)) ? 1 : 0, edge:s ? 1 : 0}); } return {l, v, show:0, bad:0, x:A[0][0], y:A[0][1], ex, ey};
    },
    tick(z, dt) { if (z.seen) z.show -= dt; else if (G.dgRoom() === z.q) { z.seen = 1; z.show = z.len = 5; G.say('The floor glows. Remember the path, one step at a time.', '#ffe08a'); } },
    walk(z, x, y) { const c = z.l.find(p => p.x === x && p.y === y); if (!c) return; if (!c.ok) { z.bad++; for (const p of z.l) p.on = 0; z.show = z.len = 5; G.dgZap(x, y); G.dgPut(z.x, z.y); return; } if (!c.edge) c.on = 1; if (Math.max(Math.abs(x - z.ex), Math.abs(y - z.ey)) <= 1) z.done = 1; },
    next(z) { return {x:z.ex, y:z.ey}; },
  },
  beam:{ // vrid speglarna så att strålen når kristallen
    t:'Stand on a mirror to turn it. Lead the beam to the crystal.',
    make(q, m, R) { const f = R() < .5 ? 1 : -1, ys = q.cy + 3 * f, x1 = q.cx - 2 - (R() * 2 | 0), y1 = q.cy - (1 + (R() * 3 | 0)) * f, x2 = q.cx + 1 + (R() * 2 | 0), y2 = q.cy + (2 + (R() * 2 | 0)) * f, up = f > 0 ? '/' : '\\', dn = f > 0 ? '\\' : '/', l = [[x1, ys, up], [x1, y1, up], [x2, y1, dn], [x2, y2, dn]].map(([x, y, s]) => ({x, y, s, c:s})), z = {l, a:{x:q.x, y:ys}, b:{x:q.x + q.w - 1, y:y2}}; for (const p of l) if (R() < .6) p.c = p.c === '/' ? '\\' : '/'; if (l.filter(p => p.c !== p.s).length < 2) for (const p of l.slice(1, 3)) p.c = p.s === '/' ? '\\' : '/'; z.r = [q.x, q.y, q.w, q.h]; for (const o of [z.a, z.b]) { m.set(o.x, o.y, m.th.g); } PZ.beam.trace(z); z.done = 0; return z; },
    trace(z) { let {x, y} = z.a, dx = 1, dy = 0; const p = [[x, y]], [rx, ry, w, h] = z.r; for (let n = 0; n < 80; n++) { x += dx; y += dy; if (x < rx || y < ry || x >= rx + w || y >= ry + h) { p.push([x - dx * .5, y - dy * .5]); break; } if (x === z.b.x && y === z.b.y) { p.push([x, y]); z.done = 1; break; } const o = z.l.find(o => o.x === x && o.y === y); if (o) { p.push([x, y]); [dx, dy] = o.c === '/' ? [-dy, -dx] : [dy, dx]; } } z.p = p; },
    step(z, x, y) { const o = z.l.find(o => o.x === x && o.y === y); if (!o) return; o.c = o.c === '/' ? '\\' : '/'; snd('click'); PZ.beam.trace(z); },
    next(z) { return z.l.find(o => o.c !== o.s) || z.b; },
  },
};

// ---------- Fällorna: varje slag syns en stund innan det landar ----------
const TRAPS = {
  jets:{n:'Steam vents', cd:2.1, f(q, n, hit) { for (let x = q.x; x < q.x + q.w; x++) if ((x - q.x + n) % 3 === 0) hit(dcol(q, x), 1); }},
  roll:{n:'Falling rock', cd:2.3, f(q, n, hit) { const o = n % 2; for (let y = q.y; y < q.y + q.h; y++) if (((y - q.y) / 2 | 0) % 2 === o) hit(drow(q, y), 1.1); }},
  blades:{n:'Swinging blades', cd:4.2, f(q, n, hit) { const g = q.y + 1 + (n * 5 + 3) % (q.h - 3); for (let i = 0; i < q.w; i++) { const x = n % 2 ? q.x + q.w - 1 - i : q.x + i; G.later.push({t:.01 + i * .16, f:() => G.map.rooms && G.map.rooms.includes(q) && hit(dcol(q, x).filter(([, y]) => y < g || y > g + 1), .8)}); } }},
  darts:{n:'Dart walls', cd:1.7, f(q, n, hit) { const p = G.p; hit([...drow(q, p.y), ...dcol(q, p.x).filter(([, y]) => y !== p.y)], .95); }},
}, dcol = (q, x) => Array.from({length:q.h}, (_, i) => [x, q.y + i]), drow = (q, y) => Array.from({length:q.w}, (_, i) => [q.x + i, y]);

const dweek = () => { const d = new Date(), n = new Date(d.getFullYear(), d.getMonth(), d.getDate()); return Math.floor((Math.round((n - new Date(2024, 0, 1)) / 864e5)) / 7); }; // 1 januari 2024 var en måndag
{
  const o = {}; for (const k of ['build', 'enter', 'tune', 'eliteFor', 'kill', 'rbPerks', 'potMul', 'hurtP', 'openChest', 'die', 'start', 'snap', 'openPortal', 'tick', 'rebirth', 'travelNo']) o[k] = G[k];
  const goal = typeof View !== 'undefined' ? View.goal : null;
  Object.assign(G, {
    build() { o.build.call(this); this.maps.dun = Object.assign(new GMap('dun', 'Dungeons', 4, 4, 'r', true), {start:{x:1, y:1}, notes:[], chests:[], rooms:[]}); this.maps.surface.portals.push({x:COURT.p[0][0], y:COURT.p[0][1], sign:'Dungeons', to:'vault', if:'vault', s:'dngn/gateways/enter_depths', n:'The Sunken Stair'}); },
    dgOpen() { return this.p.lvl >= DUN.cist.lvl - 1 || !!this.p.dg; }, // öppnar strax före den första grottans level
    dgInit() { const p = this.p; if (!p.dg) p.dg = {at:null, n:{}, b:{}, r:{}, on:[], wk:0, wn:0}; return p.dg; },
    dgSlots() { return dunCount(this.p) >= DG.two ? 2 : 1; },
    openPortal(t) { return t.if === 'vault' ? this.dgOpen() : o.openPortal.call(this, t); },
    // Veckans Dire: en av grottorna man har klarat, två regler, minst några level svårare än hjälten
    dgDire() { const g = this.p.dg, l = DUN_K.filter(k => g && g.n[k]); if (!l.length) return null; const w = dweek(), R = rngFrom(w * 97 + 5), k = l[w % l.length], ks = Object.keys(DMODS), m = []; while (m.length < 2) m.push(ks.splice(R() * ks.length | 0, 1)[0]); return {k, w, m, l:Math.max(DUN[k].lvl + 3, this.p.lvl + 1), got:g.wk === w}; },
    dgGo(k, dire) {
      const g = this.dgInit(), D = DUN[k], x = dire && this.dgDire(); if (!D || dire && (!x || x.k !== k) || this.map.id !== 'surface') return false; const a = g.at; if (!(a && !a.done && a.k === k && !!a.w === !!dire && (!dire || a.w === x.w))) g.at = {k, s:rint(1, 1e6), l:dire ? x.l : D.lvl, ...(dire ? {w:x.w, m:x.m} : {}), st:0, cp:0, t:0, d:0, ch:[]};
      this.maps.dun = buildDun(g.at); this.dgFire(); snd('door'); const A = g.at; this.sys(dire ? 'Dire: ' + D.n : D.n, A.st ? ['You pick up where you left off.'] : [`Level ${A.l}. Twelve rooms, three bosses.`, ...(A.m || []).map(m => `${DMODS[m].n}: ${DMODS[m].d}`), 'If you fall, you wake at the last fire.']); this.save(); return true;
    },
    dgDrop() { const g = this.p.dg; if (g && this.map.id !== 'dun') { g.at = null; this.dirty = true; this.save(); } }, // släpp en påbörjad runda
    dgFire() { const M = this.maps.dun, q = M.rooms[M.dun.cp], p = this.p, x = M.dun.cp ? q.cx : M.start.x; this.enter('dun', x, q.cy); p.ax = p.x; p.ay = p.y; p.am = 'dun'; p.hp = p.mhp; p.mp = p.mmp; },
    enter(id, ...a) { if (id === 'dun' || this.map && this.map.id === 'dun') this.cache = {}; if (id !== 'dun' && this.p.dg && this.p.dg.at && this.p.dg.at.done) this.p.dg.at = null; const r = o.enter.call(this, id, ...a); this.dgLast = null; if (id === 'dun') for (const q of this.map.rooms) if (q.pz && !q.pz.done) { q.pz.n = 0; } return r; },
    dgPut(x, y) { const p = this.p, f = this.map.solid(x, y) || this.occ.has(this.map.i(x, y)) && this.occ.get(this.map.i(x, y)) !== p ? this.freeNear(x, y) || [x, y] : [x, y]; this.occ.delete(this.map.i(p.x, p.y)); Object.assign(p, {x:f[0], y:f[1], px:f[0], py:f[1], mv:null, path:null, chase:false}); this.occ.set(this.map.i(...f), p); this.dgLast = null; this.addFx('misc/halo', f[0], f[1], .5); },
    dgZap(x, y) { const p = this.p; snd('zap'); this.shake = Math.max(this.shake, .25); this.addFx('effect/cloud_neg#', x, y, .5); const d = Math.round(p.mhp * .12); p.hp = Math.max(1, p.hp - d); this.text(d, x, y, '#ff8a8a', true); },
    dgRoom(x = this.p.x, y = this.p.y) { const l = this.map.rooms; return l && l.find(q => x >= q.x && y >= q.y && x < q.x + q.w && y < q.y + q.h) || null; },
    // Kameran följer vägen en gång medan den lyser, om hela rummet inte ryms på skärmen. Den släpper så fort hjälten rör sig
    camAt(w) { const q = this.map && this.map.dun && this.dgRoom(), z = q && q.t === 'path' && !q.pz.done && q.pz; if (!z || !(z.show > .3) || w > q.w * 1.9 || this.p.path || this.p.mv) return null; const t = Math.min(1, (z.len - z.show) / (z.len - 1)), i = t * (z.v.length - 1), a = z.v[i | 0], b = z.v[Math.min(z.v.length - 1, (i | 0) + 1)], f = i % 1; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; },
    dgHas(m) { const a = this.map && this.map.dun; return !!(a && a.m && a.m.includes(m)); },
    dgRef(L) { // en vanlig fiende och en slutboss på level L
      if (L >= 35) { const a = o.tune.call(this, 'hguard', L), b = o.tune.call(this, 'hqueen', L), f = v => (v[0] + v[1]) / 2; return {hp:a.hp * .72, dmg:f(a.dmg) * 1.1, bhp:b.hp * (.5 + .4 * Math.min(1, (L - 35) / 10)), bdmg:f(b.dmg) * (.95 + .2 * Math.min(1, (L - 35) / 10)), w:1}; }
      let i = 0; while (i < D_REF.length - 2 && L > D_REF[i + 1][0]) i++; const a = D_REF[i], b = D_REF[i + 1], t = (L - a[0]) / (b[0] - a[0]), v = j => Math.exp(Math.log(a[j]) + (Math.log(b[j]) - Math.log(a[j])) * t); return {hp:v(1), dmg:v(2), bhp:v(3), bdmg:v(4)};
    },
    tune(k, lvl, el) {
      const b = MONSTERS[k]; if (!b.dk) return o.tune.call(this, k, lvl, el); const C = this.cache || (this.cache = {}), id = 'dg' + k + (lvl || '') + (el || ''); if (C[id]) return C[id]; const d = {...o.tune.call(this, k, lvl || b.lvl, el)}, L = lvl || b.lvl, f = this.dgRef(L), B = !!b.boss, dm = (B ? f.bdmg : f.dmg) * b.q[1], H = m => this.dgHas(m), last = B && b.q[0] === 1;
      d.hp = (B ? f.bhp * DG.boss : f.hp * DG.hp) * b.q[0] * (el ? 2 : 1); d.dmg = [dm * .84 * (el ? 1.15 : 1), dm * 1.16 * (el ? 1.15 : 1)]; if (b.slam) d.slam = {...b.slam, dmg:dm * 2.2}; if (b.heals) d.healer = Math.round(f.hp * b.heals); d.res = b.res || {}; if (!f.w) this.rbTune(d);
      if (H('brisk')) d.int *= .83; if (H('burst') && !B) d.boom = f.dmg * 1.9; if (H('iron') && !B) d.hp *= 1.4; if (H('tyrant') && B) { d.hp *= 1.25; d.dmg = d.dmg.map(v => v * 1.1); } if (H('leech')) d.leech = (d.leech || 0) + .3; d.hp = Math.round(d.hp);
      d.xp = Math.round(xpNeed(L) * (B ? last ? .3 : .13 : .02) * (el ? 3 : 1)); d.gold = B ? [L * (last ? 60 : 30), L * (last ? 90 : 45)] : [L * 2 * (el ? 3 : 1), L * 5 * (el ? 3 : 1)]; return C[id] = d;
    },
    eliteFor(s) { return this.map && this.map.dun ? s.el || null : o.eliteFor.call(this, s); },
    kill(m) {
      const r = o.kill.call(this, m), a = this.map.dun, q = m.sp && m.sp.room; if (!a || m.minion || !m.d.boss) return r; const L = m.d.lvl, t = L >= 76 ? 7 : L >= 52 ? 6 : L >= 37 ? 5 : L >= 33 ? 4 : L >= 27 ? 3 : L >= 22 ? 2 : L >= 18 ? 1 : 0, it = this.setPiece(SET_SLOTS, t, L); if (it && (q === 11 || Math.random() < .3 || a.w)) this.drop(m, it); this.addMat('ember', q === 11 ? rint(4, 7) : rint(1, 3), m, 1); return r;
    },
    rbPerks(K) { o.rbPerks.call(this, K); const g = this.p.dg; if (g) for (const id of g.on) for (const [k, v] of Object.entries(this.relB(id))) K[k] = (K[k] || 0) + v; },
    potMul() { return o.potMul.call(this) * (this.dgHas('thirst') ? .6 : 1); },
    hurtP(amt, ...a) { const p = this.p, M = this.map; if (!M || !M.dun || M.lvl < WLVL) return o.hurtP.call(this, amt, ...a); const d = p.def, q = d * WLVL / M.lvl; p.def = q > 200 ? 200 + (q - 200) * .15 : q; try { return o.hurtP.call(this, amt, ...a); } finally { p.def = d; } }, // samma regel som i världarna
    openChest(c) { const a = this.map.dun; if (a && a.ch.includes(c.n)) return; const w = this.p.wrecks; o.openChest.call(this, c); if (a && c.got) { a.ch.push(c.n); this.p.wrecks = w || 0; this.save(); } },
    die(m) { // man vaknar vid senaste elden och förlorar varken erfarenhet eller guld
      const a = this.map.dun, p = this.p; if (!a) return o.die.call(this, m); a.d++; Object.assign(p, {poison:0, slow:0, combat:0}); for (const q of this.map.rooms) this.dgOpenUp(q); this.dgFire(); snd('dead'); this.shake = .5; this.sys('You wake by the fire', [m ? `${m.d.n} is still down here.` : 'It could have been worse.', 'The rooms you have cleared stay cleared.']); this.save();
    },
    travelNo(k) { return this.map.id === 'dun' ? 'There is no road from here.' : o.travelNo.call(this, k); },
    snap() { const s = o.snap.call(this); if (this.p.dg) s.dg = JSON.parse(JSON.stringify(this.p.dg)); return s; },
    start(d) {
      let g = d.dg; if (g !== undefined) { const ok = g && typeof g === 'object' && [g.n, g.b, g.r].every(q => q && typeof q === 'object') && Array.isArray(g.on); if (!ok) { delete d.dg; g = null; } else { for (const k of Object.keys(g.r)) if (!RELICS[k]) delete g.r[k]; else g.r[k] = Math.max(1, Math.min(DG.best, g.r[k] | 0)); g.on = [...new Set(g.on)].filter(k => g.r[k]).slice(0, 2); const a = g.at; if (a && !(DUN[a.k] && a.s > 0 && a.l > 0 && a.st >= 0 && a.st <= 12 && a.cp >= 0 && a.cp < 12 && Array.isArray(a.ch) && (!a.m || a.m.every(m => DMODS[m])))) g.at = null; } }
      const inn = d.map === 'dun'; if (inn) { const s = this.maps.surface.start; Object.assign(d, {map:'surface', x:s.x, y:s.y}); } o.start.call(this, d); if (inn && this.p.dg && this.p.dg.at && !this.p.dg.at.done) { const h = this.p.hp; this.maps.dun = buildDun(this.p.dg.at); this.dgFire(); this.p.hp = Math.min(this.p.mhp, Math.max(h, this.p.mhp * .5)); }
    },
    rebirth(c) { const r = o.rebirth.call(this, c); if (r && this.p.dg) { this.p.dg.at = null; this.recalc(); this.save(); } return r; }, // relikerna följer med
    // ---------- Rundan ----------
    dgDone(q) { const M = this.map, i = q.i; if (q.t === 'fight') return !M.spawns.some(s => s.room === i && s.at !== Infinity); if (q.t === 'boss') return !M.spawns.some(s => s.room === i && s.big && s.at !== Infinity); if (q.pz) return !!q.pz.done; const r = this.dgRoom(); return !!r && r.i > i; },
    dgTick(dt) {
      const M = this.map, a = M.dun, p = this.p; if (!a) return; if (!a.done) a.t += dt; const q = this.dgRoom(), z = q && q.pz; if (q) M.sist = q.i;
      const at = p.x + ',' + p.y; // vägen läses av för varje ruta, resten när man har stannat
      if (z && !z.done && a.st === q.i) { if (!z.told) { z.told = 1; if (q.t !== 'path') this.say(PZ[q.t].t, '#ffe08a'); } const P = PZ[q.t]; if (P.walk) { if (this.dgLast !== at) { this.dgLast = at; P.walk(z, p.x, p.y); } } else if (p.mv || p.path) { if (this.dgLast !== at) this.dgLast = null; } else if (this.dgLast !== at) { this.dgLast = at; P.step(z, p.x, p.y); } } else this.dgLast = null;
      const c = M.rooms[a.st]; if (c && c.pz && !c.pz.done) { c.pz.q = c; if (PZ[c.t].tick) PZ[c.t].tick(c.pz, dt); if (q === c) c.pz.age = (c.pz.age || 0) + dt; }
      if (q && TRAPS[q.t] && a.st <= q.i) { const T = TRAPS[q.t], s = M.tr || (M.tr = {t:1, n:0}), v = this.dgHas('clock') ? 1.34 : 1; if ((s.t -= dt * v) <= 0) { s.t = T.cd; s.n++; const dmg = this.dgRef(a.l).dmg * 1.7, D = M.th, src = {hp:1, d:{n:T.n}, x:q.cx, y:q.cy}; T.f(q, s.n, (l, w) => this.hazard(l.filter(([x, y]) => !M.solid(x, y)), w / v, dmg, q.t === 'jets' ? D.el === 'tom' ? 'energi' : D.el : 'fysisk', src, q.t === 'jets' ? D.el === 'is' ? 'effect/cloud_cold#' : D.el === 'gift' ? 'effect/cloud_poison#' : D.el === 'mork' || D.el === 'tom' ? 'effect/cloud_neg#' : 'effect/cloud_fire#' : 'effect/cloud_calc_dust#')); } } else if (M.tr) M.tr.t = Math.max(M.tr.t, .8);
      if (q && q === c && q.t === 'boss' && !q.shut && !q.in.some(([x, y]) => cheb({x, y}, p) < 2)) this.dgShut(q);
      while (a.st < 12 && this.dgDone(M.rooms[a.st])) this.dgNext();
    },
    dgShut(q) { // porten slår igen bakom hjälten tills bossen är död. Följeslagare och vålnader följer med in
      const M = this.map, p = this.p, l = this.mons.filter(m => m.hp > 0 && m.sp && m.sp.room !== q.i && this.dgRoom(m.x, m.y) !== this.dgRoom()); q.shut = 1; for (const a of [this.pet, ...(this.dead || [])]) if (a && this.dgRoom(a.x, a.y) !== q) { const f = this.freeNear(p.x, p.y); if (f) Object.assign(a, {x:f[0], y:f[1], px:f[0], py:f[1], mv:null}); }
      for (const m of l) if (q.ent.some(([x, y]) => x === m.x && y === m.y)) { const r = M.rooms[q.i - 1], f = this.freeNear(r.cx, r.cy); if (f) { this.occ.delete(M.i(m.x, m.y)); Object.assign(m, {x:f[0], y:f[1], px:f[0], py:f[1], mv:null}); this.occ.set(M.i(...f), m); } } for (const [x, y] of q.ent) M.put(x, y, 'dngn/doors/sealed_door', 2);
      const b = this.mons.find(m => m.d.boss && m.sp && m.sp.room === q.i); if (b) { if (this.dgRoom(b.x, b.y) !== q) { const f = this.freeNear(q.cx, q.cy); if (f) { this.occ.delete(M.i(b.x, b.y)); Object.assign(b, {x:f[0], y:f[1], px:f[0], py:f[1], mv:null}); this.occ.set(M.i(...f), b); } } b.aggro = true; b.seen = 6; } snd('door'); this.shake = .3; this.say('The gate slams shut behind you.', '#ff9a8a');
    },
    dgOpenUp(q) { if (!q || !q.shut) return; q.shut = 0; for (const [x, y] of q.ent) this.map.put(x, y, 'dngn/doors/open_door', 0); },
    dgNext() {
      const M = this.map, a = M.dun, q = M.rooms[a.st++]; let ny = false; this.dgOpenUp(q); for (const [x, y] of q.door) if (M.solid(x, y)) { M.put(x, y, 'dngn/doors/open_door', 0); ny = true; } this.dirty = true; if (q.pz) { snd('level'); this.say('The way is open.', '#8fe88f'); } else if (ny) { snd('door'); this.say('The way is open.', '#8fe88f'); }
      if (q.t === 'boss') { a.cp = q.i; dunFire(M, q); const p = this.p; p.hp = p.mhp; p.mp = p.mmp; this.addFx('misc/halo', p.x, p.y, .7); if (q.i < 11) this.say('A fire is lit. You will wake here if you fall.', '#ffe08a'); } if (a.st === 12) this.dgEnd(); this.save();
    },
    relB(id, r = this.p.dg.r[id] || 1) { const f = 1 + .25 * (r - 1); return Object.fromEntries(Object.entries(RELICS[id].b).map(([k, v]) => [k, Math.round(v * f * 10) / 10])); },
    relText(id, r = this.p.dg && this.p.dg.r[id] || 1) { const R = RELICS[id], l = Object.entries(this.relB(id, r)), sp = l.find(([k]) => k === 'spell'), t = l.filter(([k]) => !(k === 'spell' && l.some(([q]) => q === 'dmg'))).map(([k, v]) => (k === 'dmg' && sp ? '+#% weapon and spell damage' : REL_T[k]).replace('#', v)); if (R.fx) t.push(REL_FX[R.fx](1 + .25 * (r - 1))); return t; },
    relAdd(id) { const g = this.dgInit(), was = g.r[id] || 0; if (was >= DG.best) return null; g.r[id] = was + 1; if (!was && g.on.length < this.dgSlots()) g.on.push(id); this.recalc(); return {id, r:was + 1, ny:!was}; },
    relWear(id) { const g = this.p.dg; if (!g || !g.r[id]) return false; if (g.on.includes(id)) g.on = g.on.filter(k => k !== id); else { while (g.on.length >= this.dgSlots()) g.on.shift(); g.on.push(id); } snd('click'); this.recalc(); this.dirty = true; this.save(); return true; },
    dgEnd() { // sista bossen är död: reliken, tiden och vägen hem
      const M = this.map, a = M.dun, g = this.p.dg, k = a.k, l = [], fast = !a.w && (!g.b[k] || a.t < g.b[k]), week = a.w && g.wk !== a.w; a.done = 1; g.n[k] = (g.n[k] || 0) + 1; if (fast) g.b[k] = Math.round(a.t); const own = ['drop', 'valve', 'gear', 'jar', 'chain', 'key', 'cap', 'spore', 'lens', 'star'].filter(r => RELICS[r].of === k), miss = own.filter(r => !g.r[r]), up = own.filter(r => (g.r[r] || 0) < DG.best), take = miss.length ? miss : up;
      if (week) { g.wk = a.w; g.wn++; const q = this.relAdd('x' + k); if (q) l.push(q); } if (take.length) { const q = this.relAdd(take[rint(0, take.length - 1)]); if (q) l.push(q); } if (!l.length) { this.addMat('ember', 10, this.p, 1); this.p.gold += a.l * 200; }
      dunHome(M); this.dgRes = {k, l, t:Math.round(a.t), d:a.d, fast, w:!!a.w, week, two:dunCount(this.p) === DG.two && g.n[k] === 1}; this.titles(null); this.dirty = true; this.save(); this.event && this.event('dundone');
    },
    relTick(dt) {
      const p = this.p, g = p.dg; if (!g || !g.on.length || p.hp <= 0) return; this.relT = this.relT || {}; const T = this.relT; for (const k in T) T[k] -= dt; if (!(p.combat > 0)) return;
      for (const id of g.on) { const R = RELICS[id], f = 1 + .25 * ((g.r[id] || 1) - 1); if (!R.fx || T[id] > 0) continue; const near = r => this.mons.filter(m => m.hp > 0 && !this.untouchable(m) && cheb(m, p) <= r && this.map.los(p.x, p.y, m.x, m.y)).sort((a, b) => cheb(a, p) - cheb(b, p));
        if (R.fx === 'heal') { T[id] = 1; if (p.hp < p.mhp) p.hp = Math.min(p.mhp, p.hp + p.mhp * .012 * f); }
        if (R.fx === 'zap') { const m = near(6)[0]; if (!m) continue; T[id] = 6; snd('zap'); this.fx.push({line:1, x:p.px, y:p.py - .3, x2:m.px, y2:m.py, dur:.35, t:0}); this.addFx('misc/halo', m.x, m.y, .3); this.evoHit(m, 1.2 * f, 'energi'); }
        if (R.fx === 'spore') { const l = near(2); if (!l.length) continue; T[id] = 8; snd('boom'); this.fx.push({ring:'#b8f07a', x:p.x, y:p.y, r:2.7, dur:.5, t:0}); for (const m of l) this.evoHit(m, f, 'gift'); }
        if (R.fx === 'ward' && p.hp < p.mhp * .4) { T[id] = 40; p.ward = Math.max(p.ward || 0, Math.round(p.mhp * .22 * f)); p.wardT = 10; snd('heal'); this.addFx('misc/halo', p.x, p.y, .6); this.say(R.n + ' shields you.', '#9fe8ff'); }
      }
    },
    tick(dt, ...a) { const r = o.tick.call(this, dt, ...a); if (this.on && !this.paused && this.p) { if (this.map.dun) this.dgTick(dt); this.relTick(dt); if (!this.p.dgT && this.map.id === 'surface' && this.p.lvl >= DUN.cist.lvl - 1 && !this.p.dg) { this.dgInit(); this.sys('A stair in Emberhold', ['Rain has washed out a stair in the Gate Court, outside the south gate.', 'It leads down to five old dungeons, with puzzles, traps and three bosses in each.']); } } return r; },
    // Vart pilen ska peka: nästa sak att göra i rundan
    dgGoal() {
      const M = this.map, a = M.dun, p = this.p; if (!a) return null; if (a.st > 11) return M.portals.find(t => t.end) || null; const q = M.rooms[a.st], r = this.dgRoom(), to = l => ({map:'dun', x:l[0], y:l[1]}), nr = M.rooms[a.st + 1], at = r ? r.i : M.sist ?? -1; if (r !== q && q.ent && at < q.i) return to(q.in[0]);
      if (q.pz) { const n = PZ[q.t].next(q.pz); return q.pz.age > DG.hint && n ? {map:'dun', x:n.x, y:n.y} : null; } if (q.t === 'fight' || q.t === 'boss') { const l = this.mons.filter(m => m.hp > 0 && m.sp && m.sp.room === q.i).sort((a, b) => cheb(a, p) - cheb(b, p))[0]; return l ? {map:'dun', x:l.x, y:l.y} : null; } return nr ? to(nr.in[0]) : null;
    },
    dgLine() { const M = this.map, a = M.dun; if (!a) return ''; if (a.st > 11) return 'Finished. Take what is yours'; const q = M.rooms[a.st], n = `<b>Room ${a.st + 1} of 12</b> `; if (q.pz) return n + PZ[q.t].t; if (q.t === 'boss') return n + (this.mons.some(m => m.d.boss && m.aggro && m.hp > 0) ? '' : 'Defeat ' + MONSTERS[M.th.boss[(q.i / 4 | 0) - (q.i === 11 ? 0 : 1)]].n); if (q.t === 'fight') { const l = M.spawns.filter(s => s.room === q.i && s.at !== Infinity).length; return n + `${l} ${l === 1 ? 'monster' : 'monsters'} left`; } return n + (q.t === 'start' ? 'Follow the passage' : TRAPS[q.t].n + '. Stay off the marked ground'); },
  });
  if (goal) View.goal = function () { return G.map.dun ? G.dgGoal() : goal.call(this); };
}
if (typeof SONGS !== 'undefined') { const W = {
  dcist:{bpm:70, root:46, sc:'moll', ch:[0,3,0,4, 5,3,1,0], mel:'0---.... 3-2-.... 0---.... 4---2--- 5-4-.... 3---.... 1---.... 0-------', bas:'0...0...', tr:'....t...', tr2:'k...s...', lead:'flute', pad:'dark', lv:.08, pv:.08, bv:.13, eko:.98},
  dmine:{bpm:116, root:43, sc:'dor', ch:[0,0,3,3, 5,5,4,0], mel:'0.0.3.0. 5.3.0... 3.3.5.3. 7.5.3... 5.5.7.5. 4.3.2... 4.4.2.1. 0-------', bas:'0.0.0.0.', tr:'t.h.t.h.', tr2:'k.h.s.h.', lead:'bell', pad:'dark', lv:.07, pv:.05, bv:.15, eko:.55},
  dpris:{bpm:58, root:41, sc:'frig', ch:[0,1,0,1, 3,1,0,0], mel:'0---1--- 0------- 3---1--- 0------- 5---4--- 3---1--- 1------- 0-------', bas:'0-------', tr:'........', tr2:'k.....k.', lead:'organ', pad:'choir', lv:.07, pv:.1, bv:.15, eko:.95},
  dmush:{bpm:102, root:52, sc:'lyd', ch:[0,1,4,0, 5,1,4,0], mel:'0-2-4--- 6-4-2--- 1-3-5--- 4---.... 5-7-9--- 8-6-4--- 3-2-1--- 0-------', bas:'0..4..0.', tr:'k..h..h.', tr2:'k..hs.h.', lead:'flute', pad:'warm', lv:.09, pv:.06, bv:.12, eko:.7},
  dobse:{bpm:54, root:49, sc:'lyd', ch:[0,1,0,5, 3,1,4,0], mel:'7------- 6---4--- 9------- 8---.... 5---4--- 6------- 4---1--- 0-------', bas:'0-------', tr:'........', tr2:'k.....s.', lead:'bell', pad:'choir', lv:.09, pv:.11, bv:.12, eko:.98},
}; for (const k in W) { W[k].m = M_ROW(W[k].mel); SONGS[k] = W[k]; } }
