// Spelets innehåll: föremål, monster, förmågor, butiker och uppdrag.
// Vill du ändra balansen är det här filen att börja i.
'use strict';
// Spelets namn står bara här (och i index.html:s <title>).
const GAME = {name:'Mournwright', world:'Askheim', intro:'The fire took the world in a single night. Then the System woke.'};

// Föremål. slot: weapon, shield, armor, helmet, boots, amulet, use
// type för vapen: melee (Styrka), bow (Smidighet), staff (Magi)
const ITEMS = {
  club:      {n:'Wooden Club', slot:'weapon', type:'melee', atk:8,  spd:1.5, rng:1, price:20,  lvl:1, icon:'item/weapon/club', doll:'player/hand1/club_slant'},
  shortsword:{n:'Shortsword', slot:'weapon', type:'melee', atk:12, spd:1.4, rng:1, price:140, lvl:3, icon:'item/weapon/short_sword1', doll:'player/hand1/short_sword_slant'},
  longsword: {n:'Longsword', slot:'weapon', type:'melee', atk:18, spd:1.5, rng:1, price:480, lvl:6, icon:'item/weapon/long_sword1', doll:'player/hand1/long_sword_slant'},
  battleaxe: {n:'Battleaxe', slot:'weapon', type:'melee', atk:30, spd:2.0, rng:1, two:1, price:900, lvl:8, icon:'item/weapon/hand_axe2', doll:'player/hand1/axe_executioner2'},
  mace:      {n:'War Mace', slot:'weapon', type:'melee', atk:26, spd:1.6, rng:1, price:1500, lvl:10, icon:'item/weapon/mace_large2', doll:'player/hand1/great_mace2'},
  greatsword:{n:'Greatsword', slot:'weapon', type:'melee', atk:44, spd:1.9, rng:1, two:1, price:3200, lvl:13, icon:'item/weapon/greatsword1', doll:'player/hand1/great_sword_slant'},
  runesword: {n:'Emberbrand', slot:'weapon', type:'melee', atk:40, spd:1.4, rng:1, price:9000, lvl:15, elem:'eld', icon:'item/weapon/greatsword3', doll:'player/hand1/great_sword_slant2'},

  shortbow:  {n:'Shortbow', slot:'weapon', type:'bow', atk:7,  spd:1.6, rng:5, two:1, price:30,  lvl:1, icon:'item/weapon/ranged/shortbow1', doll:'player/hand1/bow'},
  huntbow:   {n:'Hunting Bow', slot:'weapon', type:'bow', atk:13, spd:1.6, rng:5, two:1, price:320, lvl:4, icon:'item/weapon/ranged/shortbow2', doll:'player/hand1/bow_two'},
  longbow:   {n:'Longbow', slot:'weapon', type:'bow', atk:22, spd:1.7, rng:6, two:1, price:1100, lvl:8, icon:'item/weapon/ranged/longbow1', doll:'player/hand1/bow_three'},
  warbow:    {n:'War Bow', slot:'weapon', type:'bow', atk:34, spd:1.7, rng:6, two:1, price:3000, lvl:13, icon:'item/weapon/ranged/longbow3', doll:'player/hand1/great_bow'},

  bonestaff: {n:'Gravedigger\'s Staff', slot:'weapon', type:'staff', atk:7,  spd:1.6, rng:4, two:1, elem:'mork', mag:1, price:30,  lvl:1, icon:'item/staff/staff00', doll:'player/hand1/staff_evil'},
  oakstaff:  {n:'Oak Staff', slot:'weapon', type:'staff', atk:7,  spd:1.6, rng:4, two:1, elem:'energi', mag:1, price:30,  lvl:1, icon:'item/weapon/quarterstaff', doll:'player/hand1/quarterstaff'},
  froststaff:{n:'Frost Staff', slot:'weapon', type:'staff', atk:12, spd:1.6, rng:4, two:1, elem:'is', mag:3, price:340, lvl:4, icon:'item/weapon/quarterstaff2', doll:'player/hand1/quarterstaff2'},
  firestaff: {n:'Fire Staff', slot:'weapon', type:'staff', atk:17, spd:1.6, rng:5, two:1, elem:'eld', mag:4, price:1200, lvl:8, icon:'item/weapon/quarterstaff3', doll:'player/hand1/quarterstaff_three'},
  starstaff: {n:'Star Staff', slot:'weapon', type:'staff', atk:26, spd:1.5, rng:5, two:1, elem:'energi', mag:6, price:3200, lvl:13, icon:'item/staff/staff01', doll:'player/hand1/great_staff'},

  buckler:   {n:'Wooden Buckler', slot:'shield', def:4,  price:60,   lvl:1, icon:'item/armour/shields/buckler1', doll:'player/hand2/buckler_round3'},
  kite:      {n:'Knight\'s Shield', slot:'shield', def:8, price:420, lvl:6, icon:'item/armour/shields/shield1', doll:'player/hand2/shield_knight_gray'},
  tower:     {n:'Tower Shield', slot:'shield', def:14, price:1800, lvl:11, icon:'item/armour/shields/large_shield1', doll:'player/hand2/lshield_long_red'},

  tunic:     {n:'Linen Tunic', slot:'armor', def:2, price:10, lvl:1, icon:'item/armour/robe1', doll:'player/body/shirt_vest'},
  leather:   {n:'Leather Armor', slot:'armor', def:5, price:110, lvl:2, icon:'item/armour/leather_armour1', doll:'player/body/leather_heavy'},
  chain:     {n:'Chainmail', slot:'armor', def:10, price:480, lvl:6, icon:'item/armour/ring_mail1', doll:'player/body/half_plate'},
  scale:     {n:'Scale Armor', slot:'armor', def:15, price:1300, lvl:9, icon:'item/armour/scale_mail2', doll:'player/body/half_plate3'},
  plate:     {n:'Plate Armor', slot:'armor', def:22, price:3400, lvl:13, icon:'item/armour/plate1', doll:'player/body/plate_and_cloth'},
  robe:      {n:'Apprentice Robe', slot:'armor', def:3, mag:3, price:160, lvl:3, icon:'item/armour/robe2', doll:'player/body/robe_blue'},
  magerobe:  {n:'Starweave Robe', slot:'armor', def:9, mag:6, price:1700, lvl:10, icon:'item/armour/robe_art2', doll:'player/body/robe_black_gold'},

  cap:       {n:'Iron Cap', slot:'helmet', def:2, price:70, lvl:2, icon:'item/armour/headgear/helmet1', doll:'player/head/chain'},
  horned:    {n:'Horned Helm', slot:'helmet', def:5, price:520, lvl:7, icon:'item/armour/headgear/helmet4', doll:'player/head/fhelm_horn2'},
  crest:     {n:'Crested Helm', slot:'helmet', def:8, price:1600, lvl:11, icon:'item/armour/headgear/helmet_ego2', doll:'player/head/helm_plume'},
  hat:       {n:'Wizard Hat', slot:'helmet', def:1, mag:4, price:420, lvl:5, icon:'item/armour/headgear/hat2', doll:'player/head/wizard_blue'},

  boots:     {n:'Leather Boots', slot:'boots', def:1, price:50, lvl:1, icon:'item/armour/boots1_brown', doll:'player/boots/middle_brown3'},
  swift:     {n:'Swiftstep Boots', slot:'boots', def:2, move:0.15, price:900, lvl:7, icon:'item/armour/boots4_green', doll:'player/boots/middle_green'},

  wolfam:    {n:'Wolf Amulet', slot:'amulet', crit:6, price:300, lvl:3, icon:'item/amulet/bone_gray'},
  fiream:    {n:'Flameward Amulet', slot:'amulet', res:{eld:0.4}, price:1200, lvl:9, icon:'item/amulet/celtic_red'},
  bloodam:   {n:'Bloodstone', slot:'amulet', leech:0.06, price:1500, lvl:10, icon:'item/amulet/crystal_red'},

  hp1:       {n:'Health Potion', slot:'use', heal:60, price:18, stack:1, icon:'item/potion/ruby'},
  hp2:       {n:'Greater Health Potion', slot:'use', heal:180, price:45, lvl:8, stack:1, icon:'item/potion/purple_red'},
  mp1:       {n:'Mana Potion', slot:'use', mana:50, price:18, stack:1, icon:'item/potion/brilliant_blue'},
  mp2:       {n:'Greater Mana Potion', slot:'use', mana:140, price:45, lvl:8, stack:1, icon:'item/potion/sky_blue'},
  scroll:    {n:'Scroll of Return', slot:'use', home:1, price:40, stack:1, icon:'item/scroll/scroll-blue'},

  tail:      {n:'Rat Hide', slot:'junk', price:9, stack:1, icon:'item/armour/animal_skin1'},
  pelt:      {n:'Wolf Pelt', slot:'junk', price:32, stack:1, icon:'item/armour/animal_skin2'},
  gem:       {n:'Mountain Crystal', slot:'junk', price:220, stack:1, icon:'item/misc/misc_crystal'},
  sigil:     {n:'Sigil of the Hollow King', slot:'key', price:0, icon:'item/amulet/face1_gold'},
};

// Monster. hp, dmg [min,max], int = sekunder mellan slag, spd = rutor/s,
// weak/res: hur mycket skada varje element gör (1 = normalt).
const MONSTERS = {
  rat:     {n:'Field Rat', lvl:1, s:'mon/animals/quokka', hp:20, dmg:[2,5], int:1.8, spd:2.2, xp:9, gold:[1,5], sight:4, res:{}, loot:[['tail',.25],['hp1',.06]]},
  adder:   {n:'Adder', lvl:2, s:'mon/animals/adder', hp:28, dmg:[3,7], int:1.8, spd:2.0, xp:15, gold:[2,8], sight:4, res:{is:1.5}, poison:.3, loot:[['hp1',.08],['mp1',.06]]},
  goblin:  {n:'Goblin', lvl:3, s:'mon/goblin', hp:42, dmg:[5,10], int:1.7, spd:2.8, xp:26, gold:[5,16], sight:6, res:{}, say:['Hehehe!','Shinies! Mine!'], loot:[['club',.05],['shortsword',.03],['buckler',.04],['hp1',.1]]},
  slinger: {n:'Goblin Slinger', lvl:3, s:'mon/hobgoblin', hp:32, dmg:[4,9], int:1.9, spd:2.6, xp:28, gold:[5,16], sight:7, rng:5, proj:'effect/stone0', keep:3, res:{}, loot:[['shortbow',.05],['hp1',.1],['boots',.04]]},
  wolf:    {n:'Wolf', lvl:4, s:'mon/animals/wolf', hp:52, dmg:[6,12], int:1.4, spd:4.0, xp:36, gold:[0,0], sight:7, pack:1, res:{eld:1.4,is:.7}, loot:[['pelt',.35],['wolfam',.015]]},
  spider:  {n:'Gloom Spider', lvl:5, s:'mon/animals/wolf_spider', hp:66, dmg:[7,14], int:1.7, spd:3.0, xp:50, gold:[4,18], sight:5, poison:.5, res:{eld:1.5,gift:0}, loot:[['mp1',.12],['froststaff',.015],['hat',.015]]},
  bear:    {n:'Black Bear', lvl:6, s:'mon/animals/black_bear', hp:120, dmg:[12,22], int:2.0, spd:3.0, xp:80, gold:[0,0], sight:5, res:{is:.6,eld:1.2}, slam:{r:1,cd:8,wind:1.1,dmg:34}, loot:[['pelt',.7],['hp1',.2]]},
  orc:     {n:'Orc', lvl:6, s:'mon/orc', hp:95, dmg:[10,18], int:1.7, spd:2.9, xp:70, gold:[10,32], sight:6, res:{}, say:['Grrah!','Human! Kill it!'], loot:[['leather',.05],['cap',.05],['shortsword',.05],['hp1',.12]]},
  orcwar:  {n:'Orc Warrior', lvl:8, s:'mon/orc_warrior', hp:150, dmg:[15,27], int:1.8, spd:2.9, xp:120, gold:[18,48], sight:6, res:{fysisk:.8,energi:1.3}, say:['For the Warchief!'], loot:[['chain',.03],['longsword',.03],['kite',.03],['battleaxe',.01],['hp1',.18]]},
  shaman:  {n:'Orc Shaman', lvl:8, s:'mon/orc_wizard', hp:90, dmg:[12,22], int:2.0, spd:2.6, xp:125, gold:[20,50], sight:7, rng:5, proj:'effect/flame#', elem:'eld', keep:4, healer:30, res:{eld:.4,is:1.4}, say:['Burn, little one!'], loot:[['mp1',.25],['robe',.05],['firestaff',.012],['hat',.03]]},
  chief:   {n:'Warchief Grumm', lvl:11, boss:1, s:'mon/orc_knight', hp:720, dmg:[23,38], int:1.8, spd:3.0, xp:750, gold:[250,400], sight:8, res:{fysisk:.75,energi:1.3}, slam:{r:1,cd:6,wind:1.0,dmg:75}, summon:{m:'orc',n:2,cd:18}, phases:[{at:.5, do:'rage', n:'Enraged', t:'Grumm throws down his shield. Every blow is faster, and the ground shakes wider.', say:'NO MORE GAMES!', set:{spd:1.35, int:.72, slamR:2}}], say:['I will break you!','To me, warriors!'], loot:[['battleaxe',.5],['horned',.6],['chain',.5],['hp2',1]]},
  skel:    {n:'Skeleton', lvl:7, s:'mon/undead/skeletons/skeleton_humanoid_small', hp:100, dmg:[12,20], int:1.6, spd:2.6, xp:82, gold:[8,30], sight:6, res:{is:.4,gift:0,eld:1.3}, loot:[['longsword',.03],['mp1',.1],['hp1',.12]]},
  ghoul:   {n:'Ghoul', lvl:9, s:'mon/undead/ghoul', hp:170, dmg:[17,30], int:1.7, spd:3.1, xp:145, gold:[15,45], sight:6, poison:.35, res:{eld:1.5,gift:0}, loot:[['scale',.02],['hp1',.2],['bloodam',.01]]},
  ghost:   {n:'Wraith', lvl:10, s:'mon/undead/phantom', hp:120, dmg:[18,30], int:1.8, spd:3.0, xp:165, gold:[0,0], sight:6, rng:3, elem:'is', proj:'effect/frost#', res:{fysisk:.35,eld:1.4,energi:1.4,is:0,gift:0}, loot:[['mp2',.12],['magerobe',.015]]},
  vampire: {n:'Vampire', lvl:12, s:'mon/undead/vampire', hp:260, dmg:[26,42], int:1.6, spd:3.6, xp:290, gold:[40,110], sight:7, leech:.5, res:{eld:1.4,is:.7,gift:0}, say:['Such warm blood...'], loot:[['bloodam',.05],['crest',.04],['hp2',.2],['swift',.03]]},
  lich:    {n:'The Hollow King', lvl:14, boss:1, soft:.3, s:'mon/undead/ancient_lich', hp:1800, dmg:[32,50], int:1.8, spd:2.4, xp:2200, gold:[600,900], sight:9, rng:6, proj:'effect/magic_dart#', elem:'energi', res:{is:.2,gift:0,eld:1.3,fysisk:.85}, slam:{r:1,cd:4.5,wind:1.1,dmg:110,at:'player',fx:'effect/cloud_neg#'}, summon:{m:'skel',n:3,cd:16}, phases:[{at:.65, do:'wards', n:'Warded', t:'Soul Wards protect the Hollow King. Break them!', say:'You cannot touch a king.', k:3}, {at:.3, do:'wards', n:'Warded', t:'The wards rise again. Break them!', say:'AGAIN! Rise and hold!', k:4, set:{int:.8}}], say:['Kings do not die.','Rise, my faithful!'], loot:[['sigil',1],['starstaff',.4],['magerobe',.5],['hp2',1],['mp2',1]]},
  troll:   {n:'Cave Troll', lvl:11, s:'mon/deep_troll', hp:260, dmg:[24,40], int:1.8, spd:3.0, xp:240, gold:[25,70], sight:6, regen:4, res:{eld:1.5}, loot:[['mace',.03],['gem',.06],['hp2',.12]]},
  cyclops: {n:'Cyclops', lvl:13, s:'mon/cyclops', hp:420, dmg:[34,58], int:2.1, spd:2.6, xp:420, gold:[50,130], sight:7, res:{energi:1.3,is:.8}, slam:{r:1,cd:6,wind:1.1,dmg:105}, say:['TINY SNACK!'], loot:[['tower',.04],['greatsword',.025],['gem',.12],['warbow',.025],['hp2',.2]]},
  drake:   {n:'Cinderhound', lvl:14, s:'mon/animals/hell_hound', hp:300, dmg:[30,48], int:1.6, spd:3.6, xp:380, gold:[30,90], sight:7, elem:'eld', res:{eld:0,is:1.6}, breath:{len:3,cd:7,wind:1.0,dmg:85}, loot:[['fiream',.05],['gem',.12],['mp2',.2],['hp2',.2]]},
  dragon:  {n:'The Ash Dragon', lvl:18, boss:1, soft:.4, s:'mon/dragons/shadow_dragon', hp:6500, dmg:[58,88], int:1.8, spd:3.0, xp:9000, gold:[3000,4000], sight:10, res:{eld:0,is:1.4,fysisk:.85}, breath:{len:6,cd:5,wind:1.2,dmg:170}, slam:{r:1,cd:7,wind:1.0,dmg:140}, phases:[{at:.5, do:'fly', n:'In flight', t:'The Ash Dragon takes to the air. Keep moving and stay off the burning ground!', say:'Then burn from above!', sec:10, set:{int:.85, breath:.8}}, {at:.2, do:'fly', n:'In flight', t:'She rises one last time. Survive it!', say:'I ended the world. You are NOTHING!', sec:7, set:{int:.85, breath:.8}}], say:['Ash. It all ends in ash.','Brave. And tender.'], loot:[['runesword',1],['plate',.6],['starstaff',.5],['warbow',.5],['gem',1]]},
};

// Förmågor. Varje klass (of) har en egen uppsättning som låses upp med nivån. Vägarna (path) lägger till en nionde.
// aoe = träffar flera. rng saknas = vapnets räckvidd.
const SPELLS = [
  // Krigare
  {id:'rally', of:'warrior', heal:1, n:'Second Breath', lvl:1, mana:12, cd:3, icon:'gui/invocations/elyvilon_heal_other', d:'Grit your teeth and recover. Heals more the more health you have.'},
  {id:'power', of:'warrior', n:'Power Strike', lvl:2, mana:10, cd:5, tgt:1, icon:'gui/spells/enchantment/sure_blade', d:'A heavy blow that deals double damage.'},
  {id:'charge', of:'warrior', n:'Charge', lvl:4, mana:8, cd:9, tgt:1, rng:6, icon:'gui/invocations/ru_power_leap', d:'Rush to an enemy up to six tiles away, strike it and stun it for a moment.'},
  {id:'whirl', of:'warrior', aoe:1, n:'Whirlwind', lvl:5, mana:16, cd:6, icon:'gui/spells/enchantment/song_of_slaying', d:'Your weapon hits every enemy around you.'},
  {id:'shout', of:'warrior', aoe:1, n:'Breaking Roar', lvl:7, mana:14, cd:14, icon:'gui/spells/enchantment/cause_fear', d:'Enemies within three tiles are slowed and deal 25% less damage for 6 seconds.'},
  {id:'slam', of:'warrior', aoe:1, n:'Ground Slam', lvl:9, mana:24, cd:10, icon:'gui/spells/earth/ledas_liquefaction', d:'Smash the ground. Everything within two tiles takes 180% weapon damage and is slowed.'},
  {id:'bstorm', of:'warrior', aoe:1, n:'Bladestorm', lvl:12, mana:30, cd:18, icon:'gui/spells/air/tornado', d:'Spin for 4 seconds, cutting everything next to you twice a second. You can move while spinning.'},
  {id:'world', of:'warrior', aoe:1, n:'Worldbreaker', lvl:16, mana:42, cd:28, icon:'gui/invocations/qazlal_disaster_area', d:'Split the earth. Everything within three tiles takes 320% weapon damage and is stunned.'},
  // Jägare
  {id:'mend', of:'hunter', heal:1, n:'Patch Up', lvl:1, mana:12, cd:3, icon:'gui/spells/poison/cure_poison', d:'Bind your wounds and stop any poison.'},
  {id:'aimed', of:'hunter', n:'Precision Shot', lvl:2, mana:10, cd:5, tgt:1, icon:'gui/spells/conjuration/force_lance', d:'A careful shot that deals double damage.'},
  {id:'trap', of:'hunter', aoe:1, n:'Jaw Trap', lvl:4, mana:12, cd:10, icon:'dngn/traps/blade', d:'Set a trap in front of you. The first enemy to come near springs it: 150% weapon damage and held for 3 seconds.'},
  {id:'multi', of:'hunter', aoe:1, n:'Split Shot', lvl:5, mana:16, cd:6, tgt:1, icon:'gui/skills/bows', d:'Shoot up to four enemies at once.'},
  {id:'roll', of:'hunter', n:'Disengage', lvl:7, mana:10, cd:10, icon:'gui/abilities/jump', d:'Leap away from your enemies and slow those left behind.'},
  {id:'rain', of:'hunter', aoe:1, n:'Rain of Arrows', lvl:9, mana:26, cd:10, tgt:1, icon:'gui/spells/conjuration/iskenderuns_mystic_blast', d:'Three volleys fall on everything within two tiles of the target.'},
  {id:'fan', of:'hunter', aoe:1, n:'Fan of Arrows', lvl:12, mana:30, cd:12, tgt:1, icon:'gui/spells/conjuration/dazzling_spray', d:'A wide spread of arrows hits everything in front of you and leaves it bleeding.'},
  {id:'sky', of:'hunter', aoe:1, n:'Blackened Sky', lvl:16, mana:46, cd:28, tgt:1, icon:'gui/invocations/ru_apocalypse', d:'Six volleys blot out the sky within three tiles of the target.'},
  // Magiker
  {id:'heal', of:'mage', heal:1, n:'Healing Light', lvl:1, mana:14, cd:3, icon:'gui/spells/necromancy/regeneration', d:'Heals you instantly. Scales with Magic.'},
  {id:'fire', of:'mage', n:'Firebolt', lvl:2, mana:9, cd:2, tgt:1, rng:6, icon:'gui/spells/fire/throw_flame', d:'Ranged fire damage. Strong against spiders, wolves and the undead.'},
  {id:'frost', of:'mage', n:'Frostbolt', lvl:4, mana:11, cd:4, tgt:1, rng:6, icon:'gui/spells/ice/throw_frost', d:'Ice damage that slows the target for 4 seconds.'},
  {id:'lance', of:'mage', n:'Arcane Lance', lvl:5, mana:15, cd:5, tgt:1, rng:6, icon:'gui/spells/conjuration/orb_of_destruction', d:'Pure energy. Reliable when a monster shrugs off fire and ice.'},
  {id:'nova', of:'mage', aoe:1, n:'Frost Nova', lvl:7, mana:28, cd:10, icon:'gui/spells/ice/ice_storm', d:'Freezes all enemies within two tiles for 2 seconds.'},
  {id:'ball', of:'mage', aoe:1, n:'Fireball', lvl:9, mana:32, cd:5, tgt:1, rng:6, icon:'gui/spells/fire/fireball', d:'Explodes on impact, hitting everything next to the target.'},
  {id:'chain', of:'mage', aoe:1, n:'Chain Lightning', lvl:12, mana:42, cd:8, tgt:1, rng:6, icon:'gui/spells/air/chain_lightning', d:'Leaps between up to four enemies.'},
  {id:'meteor', of:'mage', aoe:1, n:'Falling Star', lvl:16, mana:65, cd:28, tgt:1, rng:7, icon:'gui/spells/fire/bolt_of_magma', d:'Calls down a burning star. After a moment it crushes everything within three tiles of the target.'},
  // Nekromantiker
  {id:'knit', of:'necro', heal:1, n:'Grave Mending', lvl:1, mana:14, cd:3, icon:'gui/spells/necromancy/cigotuvis_embrace', d:'Closes your wounds and mends the dead that serve you. Scales with Magic.'},
  {id:'raise', of:'necro', n:'Raise Dead', lvl:1, mana:12, cd:3, icon:'gui/spells/necromancy/animate_dead', d:'A fallen enemy near you gets up and fights for you until it falls again. Elites and bosses come back stronger. With nobody to raise, a brittle skeleton answers. With no room left, the dead are mended instead.'},
  {id:'dbolt', of:'necro', n:'Shadow Bolt', lvl:2, mana:9, cd:2, tgt:1, rng:6, icon:'gui/spells/necromancy/pain', d:'Ranged shadow damage. Strong against the living, weaker against the undead.'},
  {id:'hex', of:'necro', aoe:1, n:'Curse of Frailty', lvl:4, mana:16, cd:9, tgt:1, rng:6, icon:'gui/spells/necromancy/corpse_rot', d:'Curses the target and everything next to it for 8 seconds. They take 20% more damage from you and your dead, and deal 25% less.'},
  {id:'drain', of:'necro', n:'Drain Life', lvl:5, mana:16, cd:6, tgt:1, rng:6, icon:'gui/spells/necromancy/vampiric_draining', d:'Pulls the life out of an enemy from a distance. Heals you for half the damage it deals.'},
  {id:'burst', of:'necro', aoe:1, n:'Corpse Explosion', lvl:7, mana:26, cd:5, tgt:1, rng:6, icon:'gui/spells/necromancy/twisted_resurrection', d:'A corpse close to the target explodes and hits everything next to it. With no corpse near, bones tear out of the ground for half the damage.'},
  {id:'plague', of:'necro', aoe:1, n:'Black Plague', lvl:10, mana:36, cd:11, tgt:1, rng:6, icon:'gui/spells/monster/miasma_breath', d:'Everything within two tiles of the target rots for 6 seconds.'},
  {id:'army', of:'necro', aoe:1, n:'Night of the Dead', lvl:16, mana:60, cd:40, icon:'gui/spells/necromancy/death_channel', d:'Up to six of the dead claw their way up around you and fight for 20 seconds, no matter how many already serve you.'},
  // Vägarnas egna förmågor, tangent 9
  {id:'bash', path:'guard', n:'Stone Bash', lvl:8, mana:16, cd:9, tgt:1, icon:'gui/spells/earth/stoneskin', d:'Stuns the target for 2 seconds and deals 160% weapon damage.'},
  {id:'rage', path:'berserk', n:'Ember Rage', lvl:8, mana:20, cd:20, icon:'gui/spells/enchantment/berserker_rage', d:'For 8 seconds you attack 50% faster and heal for 12% of the damage you deal.'},
  {id:'blink', path:'shadow', n:'Shadowstep', lvl:8, mana:14, cd:8, icon:'gui/spells/translocation/phase_shift', d:'Blink away from your enemies. Your next hit is a critical.'},
  {id:'pierce', path:'storm', aoe:1, n:'Stormpiercer', lvl:8, mana:22, cd:9, tgt:1, icon:'gui/spells/air/lightning_bolt', d:'A charged arrow that goes straight through everything in its path for 220% weapon damage.'},
  {id:'ash', path:'ember', aoe:1, n:'Ashstorm', lvl:8, mana:40, cd:12, tgt:1, rng:6, icon:'gui/spells/fire/fire_storm', d:'Engulfs everything within two tiles of the target in fire.'},
  {id:'ward', path:'rune', n:'Rune Ward', lvl:8, mana:30, cd:16, icon:'gui/spells/air/deflect_missiles', d:'A barrier that absorbs damage for 10 seconds.'},
  {id:'march', path:'legion', n:'Death March', lvl:8, mana:28, cd:18, icon:'gui/spells/necromancy/control_undead', d:'For 8 seconds your dead attack 60% faster and run. Restores 30% of their health.'},
  {id:'feast', path:'flesh', aoe:1, n:'Grave Hunger', lvl:8, mana:28, cd:12, tgt:1, rng:6, icon:'gui/spells/transmutation/beastly_appendage', d:'Your beast leaps at the target and tears into everything next to it. Restores 25% of its health, and holds those it hits for 5 seconds.'},
  {id:'souls', path:'night', aoe:1, n:'Soul Barrage', lvl:8, mana:30, cd:12, tgt:1, rng:7, icon:'gui/spells/necromancy/haunt', d:'Lets go of every soul you carry. Each one hunts down an enemy near the target and strikes it with shadow.'},
];

// Vägar: på nivå 8 väljer hjälten en ny klass som bygger på den gamla.
const PATHS = {
  guard:  {of:'warrior', n:'Stonewarden', icon:'item/armour/shields/shield3', d:'Still standing when others fall.', at:{vit:8, main:2}, p:'You take 15% less damage.'},
  berserk:{of:'warrior', n:'Emberblood', icon:'item/weapon/hand_axe3', d:'The closer to death, the harder you hit.', at:{main:10}, p:'Deal up to 50% more damage the lower your health.'},
  shadow: {of:'hunter', n:'Shadowstalker', icon:'item/armour/cloak3', d:'One shot. One kill.', at:{main:10}, p:'+12% critical chance, and your criticals hit harder.'},
  storm:  {of:'hunter', n:'Stormbow', icon:'item/weapon/ranged/longbow2', d:'Blots out the sky.', at:{main:6, vit:4}, p:'Every shot also hits a second enemy for half damage.'},
  ember:  {of:'mage', n:'Ashcaller', icon:'item/staff/staff03', d:'What burned the world now answers to you.', at:{main:8, vit:2}, p:'+25% fire damage. Enemies explode when they die.'},
  legion: {of:'necro', n:'Gravecaller', icon:'mon/undead/skeletons/skeleton_humanoid_small', d:'One voice, and the whole graveyard answers.', at:{main:6, vit:4}, p:'Two more of the dead can serve you, and enemies that fall near you get up on their own.'},
  flesh:  {of:'necro', n:'Fleshbinder', icon:'mon/undead/zombies/zombie_ogre', d:'Why keep many small friends when you can sew one big one?', at:{main:5, vit:5}, p:'All your dead become one great beast. It grows with every corpse it eats, takes 30% of the damage meant for you, and can hold even a boss.'},
  night:  {of:'necro', n:'Nightspeaker', icon:'item/misc/misc_orb2', d:'The dead can rest. You will do this yourself.', at:{main:8, vit:2}, p:'+25% shadow damage. Instead of raising the dead you gather their souls, up to five. Each one gives 6% spell damage.'},
  rune:   {of:'mage', n:'Runeweaver', icon:'item/staff/staff05', d:'Weaves mana into armor.', at:{main:6, vit:4}, p:'35% of the damage you take is drained from mana instead of health.'},
};
// På nivå 14 erbjuder Systemet en gåva som passar alla vägar.
const GIFTS = {
  dragon:{n:'Dragonblood', icon:'item/armour/gold_dragon_hide', at:{main:5, vit:3}, d:'The fire knows its own.', p:'30% fire resistance.'},
  time:  {n:'Timeless', icon:'item/misc/misc_orb', at:{main:6}, d:'Every clock stopped when the world burned. Yours did not.', p:'Skill cooldowns are 20% shorter.'},
  last:  {n:'Unbroken', icon:'item/amulet/crystal_white', at:{vit:8}, d:'The System counted you out once. It was wrong.', p:'Survive a killing blow once every 90 seconds.'},
};

// Sällsynthet på utrustning: färg, styrka och antal bonusar
const RARITY = [
  {n:'Common', c:'#e8dfcf', m:1, k:0, w:56}, {n:'Uncommon', c:'#7be07b', m:1.07, k:1, w:29}, {n:'Rare', c:'#69b7ff', m:1.15, k:2, w:11}, {n:'Epic', c:'#c98bff', m:1.25, k:3, w:3.4}, {n:'Legendary', c:'#ffa53d', m:1.38, k:4, w:.6},
];
// Bonusar. v(nivå) ger grundvärdet, som sedan varierar lite.
const AFFIX = {
  str:{suf:'of the Bear', t:v => `+${v} Strength`, v:l => 1 + l * .3}, agi:{suf:'of the Lynx', t:v => `+${v} Agility`, v:l => 1 + l * .3}, vit:{suf:'of the Oak', t:v => `+${v} Vitality`, v:l => 1 + l * .3}, mag:{suf:'of the Stars', t:v => `+${v} Magic`, v:l => 1 + l * .3},
  hp:{suf:'of Life', t:v => `+${v} health`, v:l => 8 + l * 2.6}, mp:{suf:'of the Wellspring', t:v => `+${v} mana`, v:l => 6 + l * 1.8}, crit:{suf:'of the Falcon', t:v => `+${v}% critical chance`, v:l => 2 + l * .25}, leech:{suf:'of Blood', t:v => `${v}% life steal`, v:l => 1 + l * .12},
  haste:{suf:'of the Gale', t:v => `+${v}% attack speed`, v:l => 3 + l * .4}, eld:{suf:'of Ash', t:v => `${v}% fire resistance`, v:l => 6 + l * .8}, luck:{suf:'of the Magpie', t:v => `+${v}% gold found`, v:l => 8 + l},
};

const CLASSES = {
  warrior:{n:'Warrior', d:'Tough and deadly up close.', at:{str:8,agi:5,vit:8,mag:3}, w:'club', extra:['buckler'], icon:'item/weapon/long_sword1'},
  hunter: {n:'Hunter', d:'Kills from range. Keep moving, keep your distance.', at:{str:4,agi:9,vit:6,mag:5}, w:'shortbow', extra:[], icon:'item/weapon/ranged/longbow1'},
  mage:   {n:'Mage', d:'Fragile, but tears through groups with fire and ice.', at:{str:3,agi:5,vit:6,mag:10}, w:'oakstaff', extra:[], icon:'item/weapon/quarterstaff3'},
  necro:  {n:'Necromancer', d:'Raises fallen monsters to fight for you, curses the rest and drains their life.', at:{str:3,agi:4,vit:7,mag:10}, w:'bonestaff', extra:[], icon:'item/staff/staff00'},
};
// Main stat och rekommenderad väg. at = hur poängen fördelas, tree = i vilken ordning talanggrenarna fylls.
// Klassen gäller till nivå 8, sedan den valda vägen.
const MAIN = {warrior:'str', hunter:'agi', mage:'mag', necro:'mag'};
const WTYPE = {warrior:'melee', hunter:'bow', mage:'staff', necro:'staff'}, CASTER = c => MAIN[c] === 'mag'; // klassens vapen, och vilka som lever av magi
const BUILDS = {
  warrior:{at:{str:2, vit:1}, tree:[1, 0, 2]}, guard:{at:{str:1, vit:1}, tree:[0, 1, 2]}, berserk:{at:{str:2, vit:1}, tree:[1, 2, 0]},
  hunter:{at:{agi:3, vit:1}, tree:[0, 1, 2]}, shadow:{at:{agi:3, vit:1}, tree:[0, 2, 1]}, storm:{at:{agi:2, vit:1}, tree:[0, 1, 2]},
  mage:{at:{mag:3, vit:1}, tree:[0, 2, 1]}, ember:{at:{mag:3, vit:1}, tree:[0, 2, 1]}, rune:{at:{mag:2, vit:1}, tree:[1, 2, 0]},
  necro:{at:{mag:3, vit:1}, tree:[0, 2, 1]}, legion:{at:{mag:3, vit:1}, tree:[0, 2, 1]}, flesh:{at:{mag:2, vit:1}, tree:[0, 2, 1]}, night:{at:{mag:3, vit:1}, tree:[1, 2, 0]},
};
// Bonusar som de såg ut före version 0.6. Behövs för att räkna om gamla sparningar.
const OLD_AT = {t:{first:{vit:1},rats:{agi:2},fire:{vit:3},wolf:{str:2,agi:1},under:{str:2,mag:2},back:{vit:2},cent:{str:1,agi:1,vit:1,mag:1},chief:{str:2,vit:2},grave:{mag:3},king:{agi:3,mag:3},dragon:{str:5,agi:5,vit:5,mag:5},elite:{str:2,agi:2,mag:2},deep5:{vit:4},deep10:{str:4,agi:4,mag:4},deep20:{str:6,agi:6,vit:6,mag:6}},w:{guard:{vit:8,str:2},berserk:{str:7,agi:3},shadow:{agi:8,mag:2},storm:{agi:6,vit:4},ember:{mag:8,vit:2},rune:{mag:6,vit:4}},g:{dragon:{str:3,agi:3,vit:3,mag:3},time:{mag:4,agi:4},last:{vit:8}}};
const ATTR = {
  str:{n:'Strength', d:'More damage with melee weapons'},
  agi:{n:'Agility', d:'More bow damage, critical chance and attack speed'},
  vit:{n:'Vitality', d:'More health and a little armor'},
  mag:{n:'Magic', d:'More mana, stronger staves and spells'},
};
const ELEM = {
  fysisk:{n:'Physical', c:'#f2ece0'}, eld:{n:'Fire', c:'#ff9a3c'}, is:{n:'Ice', c:'#8fd8ff'},
  energi:{n:'Energy', c:'#d59bff'}, gift:{n:'Poison', c:'#9be04a'},
  mork:{n:'Shadow', c:'#8f9bff'},
};

const NPCS = {
  elder: {n:'Elder Birger', s:'mon/human', win:'quests'},
  smith: {n:'Blacksmith Hjalma', s:'mon/dwarf', win:'shop', sells:['shortsword','longsword','battleaxe','mace','greatsword','shortbow','huntbow','longbow','warbow','buckler','kite','tower','leather','chain','scale','plate','cap','horned','crest','boots'], forge:1, hi:'Good steel costs you coin. Bad steel costs you more.'},
  witch: {n:'Herbalist Ragna', s:'mon/deep_elf_conjurer', win:'shop', sells:['hp1','hp2','mp1','mp2','scroll','oakstaff','bonestaff','froststaff','firestaff','starstaff','robe','magerobe','hat','fiream'], hi:'One potion in your hand beats ten on my shelf.'},
};

// Uppdragen kommer i ordning och leder spelaren genom världen.
const QUESTS = [
  {m:'rat', n:6, xp:40, gold:40, item:['hp1',3], t:'Rats in the Meadow', d:'What little grain survived the fire is feeding rats. You will find them in the meadow outside the south gate.'},
  {m:'adder', n:6, xp:90, gold:70, item:['leather',1], t:'Snakes in the Grass', d:'Adders nest further south. Their bite is venomous, so bring health potions.'},
  {m:'goblin', n:8, xp:200, gold:140, item:['cap',1], t:'The Thieves\' Camp', d:'Goblins have made camp to the southeast. Take out the slingers first, or use the trees for cover.'},
  {m:'wolf', n:10, xp:380, gold:180, item:['boots',1], t:'Wolfwood', d:'The wolves to the west hunt in packs. Fight in a narrow spot so they cannot surround you.'},
  {m:'spider', n:8, xp:480, gold:240, item:['mp1',5], t:'Webs in the Dark', d:'Spiders lurk in the deepest part of Wolfwood. They fear fire, and they should.'},
  {m:'orc', n:12, xp:900, gold:400, item:['hp2',2], t:'Drums in the North', d:'Orcs are gathering across the bridge. Kill the shamans first, or they will heal the rest.'},
  {m:'chief', n:1, xp:900, gold:600, item:['swift',1], t:'Warchief Grumm', d:'Grumm rules the orcs from the heart of their camp. When the ground glows red, move!'},
  {m:'skel', n:15, xp:1300, gold:600, item:['hp2',4], t:'The Restless Dead', d:'The dead have not slept since the fire. Clear the graveyard to the east. The stairs there lead down into the crypt.'},
  {m:'lich', n:1, xp:2400, gold:1200, item:['bloodam',1], t:'The Hollow King', d:'The king who sold his land to the dragon waits at the bottom of the crypt. His sigil opens the gate to her lair.'},
  {m:'troll', n:14, xp:2200, gold:1200, item:['fiream',1], t:'The Northwest Mountain', d:'Trolls guard the way down to the dragon. Their wounds close fast, but fire is faster.'},
  {m:'dragon', n:1, xp:9000, gold:5000, item:null, t:'The Ash Dragon', d:'She who burned the world sleeps behind a gate in the depths of the troll caves. Only the bearer of the Hollow King\'s sigil may enter.'},
];

// Titlar delas ut av Systemet och ger bestående bonusar.
const TITLES = [
  {id:'first', n:'Awakened', d:'Kill your first monster', ok:p => total(p) >= 1, at:{vit:1}},
  {id:'rats', n:'Protector of the Meadow', d:'Kill 30 rats', ok:p => (p.kills.rat || 0) >= 30, at:{main:2}},
  {id:'fire', n:'Forged in Ash', d:'Reach level 5 without dying', ok:p => p.lvl >= 5 && !p.deaths, at:{vit:3}},
  {id:'wolf', n:'Packbreaker', d:'Kill 25 wolves', ok:p => (p.kills.wolf || 0) >= 25, at:{main:2}},
  {id:'under', n:'Punching Above', d:'Kill a monster four levels above you', ok:(p, m) => m && !m.minion && m.d.lvl >= p.lvl + 4, at:{main:2}},
  {id:'back', n:'Back from the Dead', d:'Die, then kill a monster', ok:(p, m) => m && p.deaths > 0, at:{vit:2}},
  {id:'cent', n:'Hundredfold Slayer', d:'Kill 100 monsters', ok:p => total(p) >= 100, at:{main:2, vit:1}},
  {id:'chief', n:'Warchief\'s Bane', d:'Defeat Warchief Grumm', ok:p => p.killed.chief, at:{main:2, vit:2}},
  {id:'grave', n:'Gravekeeper', d:'Kill 60 undead', ok:p => ['skel','ghoul','ghost','vampire'].reduce((s, k) => s + (p.kills[k] || 0), 0) >= 60, at:{main:3}},
  {id:'king', n:'Kingslayer', d:'Defeat the Hollow King', ok:p => p.killed.lich, at:{main:4}},
  {id:'dragon', n:'Quencher of the Flame', d:'Defeat the Ash Dragon', ok:p => p.killed.dragon, at:{main:7, vit:5}},
];
const total = p => Object.values(p.kills).reduce((a, b) => a + b, 0);

const HAIR = ['player/hair/brown1','player/hair/fem_yellow','player/hair/fem_red','player/hair/fem_black'];
const LOOKS = [
  {base:'player/base/human_m', hair:'player/hair/brown1'}, {base:'player/base/human_f', hair:'player/hair/fem_red'},
  {base:'player/base/human_m', hair:'player/hair/pj'}, {base:'player/base/human_f', hair:'player/hair/fem_yellow'},
];
const LEGS = 'player/legs/pants_short_darkbrown';
const LVL_MAX = 100; // taket, se cap.js
const xpNeed = l => Math.round(40 * Math.pow(l, 1.87));

// ---------- Svårighet ----------
// Monstrens hälsa och skada räknas upp med nivån, så att början är snäll och slutet farligt.
// Kurvorna följer hur stark hjälten blir av set, kort, evolutioner och smedjan. De är mätta med tests/bot.js (MATA=1).
const curve = pts => l => { for (let i = 1; i < pts.length; i++) if (l <= pts[i][0]) { const [a, x] = pts[i - 1], [b, y] = pts[i]; return x + (y - x) * Math.max(0, l - a) / (b - a); } return pts[pts.length - 1][1]; };
const BAL = {hp:l => 1.05 + Math.min(l, 18) * .04, dmg:l => 1.06 + Math.min(l, 18) * .05, heavy:1.15, potion:4,
  late:curve([[9, 1], [12, 1.4], [16, 1.9], [20, 2.3], [23, 2.1], [30, 2.3], [38, 1.5], [50, 1.1], [60, 1]]), // extra hälsa på monstren. soft i data = hur stor del av den en boss får
  bite:curve([[2, 1], [4, .9], [8, .9], [12, 1.05], [18, 1.15], [23, .98], [30, 1.03], [38, .95], [60, .8]]), // extra skada
  cls:{warrior:curve([[24, 1.18], [28, 1.4], [36, 1.4], [41, 1], [50, 1.1], [60, 1.3], [70, 1.6], [80, 1.75], [90, 2.6], [100, 3.2]]), hunter:curve([[18, .88], [24, .8], [33, .66], [45, .66], [50, .69], [60, .79], [70, .92], [80, 1.05], [90, 1.55], [100, 1.9]]), mage:curve([[17, 1], [22, 1.35], [33, 1.35], [40, 1.15], [50, 1.38], [60, 1.55], [70, 2.2], [80, 2.8], [90, 3.8], [100, 4.6]]), necro:curve([[18, 1], [23, 1.15], [30, 1.15], [40, 1.2], [50, 1.5], [60, 2], [70, 2.5], [80, 2.8], [90, 3.9], [100, 4.7]])}, // klassernas skada (vapen eller magi), så att alla håller ungefär samma takt mot monster på samma level
  tough:{warrior:curve([[25, 1], [32, 1.35], [40, 1.7], [50, 1.8]]), hunter:() => 1, mage:curve([[17, 1], [23, .75], [45, .72]]), necro:curve([[20, 1], [24, .85]])}, // skadan som klassen tar. Rustningen gjorde annars Warrior nästan osårbar sent i spelet
  sea:.5, // mindre erfarenhet per monster från Ashen Coast och framåt, så att man inte växer ifrån områdena innan man sett dem
  def:d => d > 250 ? 250 + (d - 250) * .25 : d, // rustning över 250 skyddar bara en fjärdedel så mycket, annars märker en Warrior inte av fienderna sent i spelet
  leech:.08, // så stor del av hälsan kan ett slag ge tillbaka som mest, 3 % i världarna, annars går det inte att dö sent i spelet
  crit:c => c <= 40 ? c : c <= 100 ? 40 + (c - 40) * .4 : Math.min(85, 64 + (c - 100) * .1), // kritisk chans över 40 % ger bara 40 % av resten, och till slut nästan inget
  agi:a => a <= 60 ? a * .008 : .48 + (a - 60) * .002}; // anfallsfart från Agility, annars växer Hunter dubbelt av samma egenskap

// ---------- Elitmonster ----------
// f ändrar monstrets värden. Elitmonster är alltid en nivå högre, segare och bär alltid på utrustning.
const ELITES = {
  swift:  {n:'Swift', d:'Moves and strikes faster', f:d => { d.spd *= 1.35; d.int *= .78; }},
  savage: {n:'Savage', d:'Hits much harder', f:d => { d.dmg = d.dmg.map(v => v * 1.35); }},
  stone:  {n:'Stonehide', d:'Shrugs off physical damage', f:d => { d.hp *= 1.2; d.res = {...d.res, fysisk:(d.res.fysisk ?? 1) * .6}; }},
  blood:  {n:'Bloodthirsty', d:'Heals from the wounds it deals', f:d => { d.leech = (d.leech || 0) + .8; }},
  mend:   {n:'Undying', d:'Its wounds close by themselves', f:d => { d.regen = (d.regen || 0) + d.hp * .018; }},
  ember:  {n:'Smoldering', d:'Explodes when it dies', f:d => { d.boom = d.dmg[1] * 2.2; }},
  storm:  {n:'Ashbound', d:'Calls down fire where you stand', f:d => { d.call = {cd:5.5, wind:1.1, dmg:d.dmg[1] * 1.9}; }},
};
const ELITE_C = '#ffc93d';
const EL_OVER = {from:4, step:.02, max:.25, ref:[.85, .75], xp:o => Math.max(.2, 1 - (o - 3) * .13)}; // xp: ju längre under hjälten området ligger, desto mindre XP ger de, annars lönar sig startområdet mer än rätt område. // fler elitmonster när hjälten är minst fyra level över ett monster ute i världen, och de får nästan hjältens level

// ---------- Talanger ----------
// En poäng per nivå. need = hur många poäng som måste ligga i grenen innan talangen öppnas.
// k = vilken egenskap, v = hur mycket per steg. Texten får summan i stället för #.
const T = (id, n, icon, max, need, k, v, d) => ({id, n, icon:'gui/spells/' + icon, max, need, k, v, d});
const TREE = {
  warrior:[
    {n:'Bulwark', d:'Outlast everything', t:[
      T('w1a', 'Thick Skin', 'earth/statue_form', 3, 0, 'hp', 5, '+#% maximum health'), T('w1b', 'Tempered Plate', 'earth/iron_shot', 3, 2, 'def', 7, '+#% armor'), T('w1c', 'Never Surrounded', 'earth/passwall', 1, 4, 'flank', 1, 'Being surrounded no longer weakens your armor'),
      T('w1d', 'Barbed Guard', 'monster/metal_splinters', 3, 5, 'refl', 12, 'Enemies that hit you up close take #% of their own damage'), T('w1e', 'Last Wall', 'necromancy/deaths_door', 1, 8, 'low', 35, 'Take #% less damage while below 35% health'), T('w1m', 'Bulwark Mastery', 'earth/petrify', 99, 11, 'hp', 2, '+#% maximum health')]},
    {n:'Carnage', d:'Kill first, bleed later', t:[
      T('w2a', 'Heavy Hands', 'enchantment/infusion', 3, 0, 'dmg', 4, '+#% weapon damage'), T('w2b', 'Battle Pace', 'enchantment/haste', 3, 2, 'haste', 4, '+#% attack speed'), T('w2c', 'Cleave', 'transmutation/blade_hands', 1, 4, 'cleave', 45, 'Your attacks also hit a second adjacent enemy for #% damage'),
      T('w2d', 'Finish Them', 'necromancy/excruciating_wounds', 3, 5, 'exec', 9, '+#% damage to enemies below 35% health'), T('w2e', 'Blood Frenzy', 'necromancy/sublimation_of_blood', 1, 8, 'frenzy', 7, 'Each kill grants +#% attack speed for 6 seconds, stacking five times'), T('w2m', 'Carnage Mastery', 'enchantment/spectral_weapon', 99, 11, 'dmg', 1.5, '+#% weapon damage')]},
    {n:'Warcraft', d:'Win with your skills', t:[
      T('w3a', 'Second Wind', 'necromancy/borgnjors_revivification', 3, 0, 'khp', 2, 'Each kill restores #% of your health'), T('w3b', 'Drilled', 'transmutation/beastly_appendage', 3, 2, 'skill', 8, 'Your weapon skills deal +#% damage'), T('w3c', 'Concussion', 'earth/shatter', 1, 4, 'stun', 1, 'Power Strike stuns for 1 second'),
      T('w3d', 'Discipline', 'enchantment/tukimas_dance', 3, 5, 'cdr', 5, 'Skill cooldowns are #% shorter'), T('w3e', 'Relentless', 'air/tornado', 1, 8, 'free', 1, 'Power Strike and Whirlwind cost no mana, and Whirlwind reaches two tiles'), T('w3m', 'Warcraft Mastery', 'translocation/warp_weapon', 99, 11, 'skill', 4, 'Your weapon skills deal +#% damage')]}],
  hunter:[
    {n:'Marksman', d:'Make every arrow count', t:[
      T('h1a', 'Steady Aim', 'earth/stone_arrow', 3, 0, 'dmg', 4, '+#% weapon damage'), T('h1b', 'Keen Eye', 'monster/summon_eyeballs', 3, 2, 'crit', 3, '+#% critical chance'), T('h1c', 'Long Draw', 'translocation/portal_projectile', 1, 4, 'range', 1, '+# range with bows'),
      T('h1d', 'Deep Wounds', 'necromancy/agony', 3, 5, 'critd', 15, 'Critical hits deal +#% damage'), T('h1e', 'Opening Shot', 'conjuration/force_lance', 1, 8, 'open', 70, '+#% damage to enemies at full health'), T('h1m', 'Marksman Mastery', 'conjuration/searing_ray', 99, 11, 'dmg', 1.5, '+#% weapon damage')]},
    {n:'Pathfinder', d:'Never stand still', t:[
      T('h2a', 'Light Feet', 'air/swiftness', 3, 0, 'move', 4, '+#% movement speed'), T('h2b', 'Quick Hands', 'enchantment/haste', 3, 2, 'haste', 4, '+#% attack speed'), T('h2c', 'Hard to Hit', 'enchantment/invisibility', 1, 4, 'dodge', 10, '#% chance to dodge attacks'),
      T('h2d', 'Survivor', 'poison/cure_poison', 3, 5, 'hp', 5, '+#% maximum health'), T('h2e', 'Hit and Run', 'translocation/controlled_blink', 1, 8, 'run', 35, 'Your next attack after moving deals +#% damage'), T('h2m', 'Pathfinder Mastery', 'air/repel_missiles', 99, 11, 'haste', 1.5, '+#% attack speed')]},
    {n:'Trapper', d:'Bleed them, slow them, end them', t:[
      T('h3a', 'Barbed Arrows', 'poison/poison_arrow', 3, 0, 'bleed', 9, 'Weapon hits make enemies bleed for #% extra damage'), T('h3b', 'Hamstring', 'enchantment/slow', 3, 2, 'slowhit', 9, 'Weapon hits have a #% chance to slow'), T('h3c', 'Predator', 'summoning/call_canine_familiar', 1, 4, 'chill', 20, '+#% damage to slowed or frozen enemies'),
      T('h3d', 'Field Dressing', 'necromancy/regeneration', 3, 5, 'khp', 2, 'Each kill restores #% of your health'), T('h3e', 'Volley', 'conjuration/dazzling_spray', 1, 8, 'volley', 60, 'Every fourth attack also hits everything next to the target for #% damage'), T('h3m', 'Trapper Mastery', 'poison/venom_bolt', 99, 11, 'bleed', 4, 'Weapon hits make enemies bleed for #% extra damage')]}],
  mage:[
    {n:'Cinder', d:'Burn it all again', t:[
      T('m1a', 'Kindling', 'fire/flame_tongue', 3, 0, 'fire', 5, '+#% fire damage'), T('m1b', 'Lingering Burn', 'fire/sticky_flame', 3, 2, 'burn', 9, 'Fire damage burns for #% more over time'), T('m1c', 'Flashfire', 'fire/ring_of_flames', 1, 4, 'splash', 50, 'Firebolt splashes for #% damage'),
      T('m1d', 'Reduce to Ash', 'fire/ignite_poison', 3, 5, 'exec', 9, '+#% damage to enemies below 35% health'), T('m1e', 'Inferno', 'fire/bolt_of_magma', 1, 8, 'ball', 1, 'Fireball reaches one tile further'), T('m1m', 'Cinder Mastery', 'fire/inner_flame', 99, 11, 'fire', 3, '+#% fire damage')]},
    {n:'Frost', d:'Still things are easy to break', t:[
      T('m2a', 'Bitter Cold', 'ice/freeze', 3, 0, 'ice', 6, '+#% ice damage'), T('m2b', 'Frozen Mail', 'ice/ozocubus_armour', 3, 2, 'def', 9, '+#% armor'), T('m2c', 'Deep Freeze', 'ice/ice_form', 1, 4, 'freeze', 1, 'Frostbolt freezes its target for 1 second'),
      T('m2d', 'Brittle', 'ice/throw_icicle', 3, 5, 'chill', 8, '+#% damage to slowed or frozen enemies'), T('m2e', 'Shatter', 'earth/lehudibs_crystal_spear', 1, 8, 'shatter', 1, 'Slowed or frozen enemies burst into ice shards when they die'), T('m2m', 'Frost Mastery', 'ice/bolt_of_cold', 99, 11, 'ice', 3, '+#% ice damage')]},
    {n:'Arcana', d:'Mana is only a number', t:[
      T('m3a', 'Deep Well', 'ice/condensation_shield', 3, 0, 'mp', 8, '+#% maximum mana'), T('m3b', 'Focus', 'conjuration/magic_dart', 3, 2, 'spell', 4, '+#% spell damage'), T('m3c', 'Siphon', 'necromancy/vampiric_draining', 1, 4, 'kmp', 6, 'Each kill restores #% of your mana'),
      T('m3d', 'Quick Thought', 'translocation/apportation', 3, 5, 'cdr', 5, 'Skill cooldowns are #% shorter'), T('m3e', 'Echo', 'conjuration/battlesphere', 1, 8, 'echo', 25, '#% chance that an attack spell costs nothing and is ready again at once'), T('m3m', 'Arcana Mastery', 'conjuration/orb_of_destruction', 99, 11, 'spell', 2, '+#% spell damage')]}],
  necro:[
    {n:'Grave', d:'Many hands make light work', t:[
      T('n1a', 'Strong Bones', 'necromancy/animate_skeleton', 3, 0, 'mdmg', 6, 'Your dead deal +#% damage'), T('n1b', 'Thick Hides', 'necromancy/control_undead', 3, 2, 'mhp', 12, 'Your dead have +#% health'), T('n1c', 'Crowded Grave', 'monster/summon_undead', 1, 4, 'mcap', 1, 'Room for one more: another servant, another meal for your beast or another soul'),
      T('n1d', 'Restless', 'monster/haste_other', 3, 5, 'mspd', 6, 'Your dead attack #% faster'), T('n1e', 'Last Service', 'necromancy/simulacrum', 1, 8, 'mburst', 1, 'Your dead explode when they fall, and so does every fifth enemy you kill'), T('n1m', 'Grave Mastery', 'necromancy/necromutation', 99, 11, 'mdmg', 3, 'Your dead deal +#% damage')]},
    {n:'Blight', d:'Everything ends. You just know when', t:[
      T('n2a', 'Black Tongue', 'necromancy/bolt_of_draining', 3, 0, 'dark', 5, '+#% shadow damage'), T('n2b', 'Lingering Rot', 'poison/olgrebs_toxic_radiance', 3, 2, 'rot', 9, 'Shadow damage rots for #% more over time'), T('n2c', 'Spreading Curse', 'necromancy/symbol_of_torment', 1, 4, 'hexr', 1, 'Curse of Frailty reaches one tile further'),
      T('n2d', 'No Mercy', 'necromancy/excruciating_wounds', 3, 5, 'exec', 9, '+#% damage to enemies below 35% health'), T('n2e', 'Pandemic', 'poison/poisonous_cloud', 1, 8, 'plg', 1, 'When something dies of or with Black Plague, it leaps to two more enemies'), T('n2m', 'Blight Mastery', 'necromancy/agony', 99, 11, 'dark', 3, '+#% shadow damage')]},
    {n:'Blood', d:'Theirs, preferably', t:[
      T('n3a', 'Second Heart', 'necromancy/sublimation_of_blood', 3, 0, 'hp', 5, '+#% maximum health'), T('n3b', 'Deep Drink', 'necromancy/vampiric_draining', 3, 2, 'sip', 12, 'Drain Life heals #% more'), T('n3c', 'Tithe', 'necromancy/regeneration', 1, 4, 'khp', 4, 'Each kill, yours or theirs, restores #% of your health'),
      T('n3d', 'Dark Haste', 'translocation/apportation', 3, 5, 'cdr', 5, 'Skill cooldowns are #% shorter'), T('n3e', 'Death Can Wait', 'necromancy/deaths_door', 1, 8, 'low', 30, 'Take #% less damage while below 35% health'), T('n3m', 'Blood Mastery', 'necromancy/dispel_undead', 99, 11, 'spell', 2, '+#% spell damage')]}],
};
const PERKS = ['hp','mp','def','dmg','spell','fire','ice','skill','crit','critd','haste','move','cdr','flank','refl','low','cleave','exec','frenzy','khp','kmp','stun','free','range','open','dodge','run','bleed','burn','slowhit','chill','volley','splash','ball','freeze','shatter','echo','mdmg','mhp','mcap','mspd','mburst','dark','rot','hexr','plg','sip'];

// ---------- Djupet ----------
// Oändliga grottor under Emberhold. Varje tema varar i fem våningar, och på den femte väntar en väktare.
Object.assign(ITEMS, {
  hp3: {n:'Supreme Health Potion', slot:'use', heal:420, price:110, lvl:16, stack:1, icon:'item/potion/golden'},
  mp3: {n:'Supreme Mana Potion', slot:'use', mana:300, price:110, lvl:16, stack:1, icon:'item/potion/cyan'},
});
NPCS.witch.sells.splice(2, 0, 'hp3'); NPCS.witch.sells.splice(5, 0, 'mp3');
Object.assign(MONSTERS, {
  irontroll:{n:'Iron Troll', lvl:16, s:'mon/iron_troll', hp:480, dmg:[38,60], int:1.9, spd:2.8, sight:6, regen:6, res:{fysisk:.8,eld:1.4}, loot:[['hp3',.1],['gem',.1]]},
  ettin:    {n:'Ettin', lvl:16, s:'mon/ettin', hp:520, dmg:[36,58], int:1.4, spd:2.7, sight:6, res:{is:1.2}, slam:{r:1,cd:7,wind:1.0,dmg:120}, say:['Mine! No, MINE!'], loot:[['hp3',.12]]},
  rootshaman:{n:'Troll Rootcaller', lvl:16, s:'mon/deep_troll_shaman', hp:300, dmg:[30,48], int:2.0, spd:2.6, sight:7, rng:5, proj:'effect/magic_dart#', elem:'energi', keep:4, healer:90, res:{eld:1.4}, loot:[['mp3',.15]]},
  bonelord: {n:'Bone Sentinel', lvl:16, s:'mon/undead/skeletal_warrior', hp:430, dmg:[38,60], int:1.6, spd:2.9, sight:6, res:{is:.4,gift:0,eld:1.2}, loot:[['hp3',.1]]},
  knight:   {n:'Dread Knight', lvl:16, s:'mon/death_knight', hp:500, dmg:[42,66], int:1.8, spd:2.8, sight:6, leech:.3, res:{fysisk:.85,energi:1.3,gift:0}, slam:{r:1,cd:7,wind:1.0,dmg:125}, say:['Kneel.'], loot:[['hp3',.12]]},
  gravemage:{n:'Gravespeaker', lvl:16, s:'mon/necromancer', hp:290, dmg:[34,52], int:2.0, spd:2.7, sight:7, rng:5, proj:'effect/magic_dart#', elem:'energi', keep:4, res:{eld:1.3}, summon:{m:'bonelord',n:1,cd:20}, say:['Up. There is work to do.'], loot:[['mp3',.15]]},
  firegiant:{n:'Cinder Giant', lvl:16, s:'mon/fire_giant', hp:560, dmg:[44,70], int:2.0, spd:2.7, sight:6, elem:'eld', res:{eld:.1,is:1.5}, slam:{r:1,cd:6,wind:1.1,dmg:130}, say:['Kindling!'], loot:[['hp3',.12]]},
  salamander:{n:'Salamander', lvl:16, s:'mon/salamander', hp:330, dmg:[34,54], int:1.8, spd:3.0, sight:7, rng:4, proj:'effect/flame#', elem:'eld', res:{eld:0,is:1.5}, loot:[['mp3',.12]]},
  hellknight:{n:'Ember Knight', lvl:16, s:'mon/hell_knight', hp:480, dmg:[42,66], int:1.6, spd:3.2, sight:7, elem:'eld', res:{eld:.2,is:1.3}, breath:{len:3,cd:8,wind:1.0,dmg:125}, loot:[['hp3',.12]]},
  frostgiant:{n:'Rime Giant', lvl:16, s:'mon/frost_giant', hp:580, dmg:[44,70], int:2.0, spd:2.6, sight:6, elem:'is', res:{is:.1,eld:1.5}, slam:{r:1,cd:6,wind:1.1,dmg:130}, say:['Be still.'], loot:[['hp3',.12]]},
  icebeast: {n:'Frostmaw', lvl:16, s:'mon/animals/ice_beast', hp:400, dmg:[38,60], int:1.5, spd:3.4, sight:6, elem:'is', pack:1, res:{is:0,eld:1.5}, loot:[['gem',.1]]},
  silent:   {n:'Silent Mourner', lvl:16, s:'mon/undead/silent_spectre', hp:300, dmg:[36,56], int:1.9, spd:3.0, sight:7, rng:4, proj:'effect/frost#', elem:'is', res:{fysisk:.45,eld:1.3,energi:1.3,is:0,gift:0}, loot:[['mp3',.12]]},
  titan:    {n:'The Rootbound Titan', lvl:18, boss:1, soft:1.7, s:'mon/stone_giant', hp:5600, dmg:[60,92], int:1.8, spd:2.7, sight:10, res:{eld:1.3,fysisk:.9}, slam:{r:2,cd:6,wind:1.3,dmg:170}, summon:{m:'troll',n:2,cd:20}, phases:[{at:.6, do:'quake', n:'Earthshaker', t:'The titan stamps. Shockwaves roll outward. Step through them between the rings!', say:'THE DEEP MOVES WITH ME.', set:{int:.9}}], say:['The mountain stands up.','You are gravel.'], loot:[['hp3',1],['gem',1]]},
  regent:   {n:'The Pale Regent', lvl:18, boss:1, soft:1.7, s:'mon/undead/vampire_knight', hp:5000, dmg:[60,90], int:1.5, spd:3.2, sight:10, leech:.6, res:{eld:1.3,is:.6,gift:0}, slam:{r:1,cd:5,wind:1.0,dmg:160,at:'player',fx:'effect/cloud_neg#'}, elem:'energi', summon:{m:'bonelord',n:2,cd:18}, phases:[{at:.6, do:'mist', n:'Mistform', t:'The Regent melts into mist and strikes from anywhere.', say:'Look behind you.', set:{int:.85}}, {at:.25, do:'wards', n:'Warded', t:'Soul Wards protect the Regent. Break them!', say:'My court stands with me.', k:3}], say:['A guest. How long it has been.','Your blood remembers the sun.'], loot:[['hp3',1],['mp3',1]]},
  fiend:    {n:'Mother of Cinders', lvl:18, boss:1, s:'mon/demons/balrug', hp:5800, dmg:[64,96], int:1.8, spd:3.0, sight:10, elem:'eld', res:{eld:0,is:1.4}, breath:{len:5,cd:5.5,wind:1.1,dmg:180}, summon:{m:'salamander',n:2,cd:20}, phases:[{at:.6, do:'rain', n:'Cinder rain', t:'Cinders fall where you stand and the ground keeps burning. Do not get cornered!', say:'Dance for me.', set:{int:.9}}], say:['She was only my daughter.','Burn with the rest.'], loot:[['hp3',1],['gem',1]]},
  icewyrm:  {n:'The Last Winter', lvl:18, boss:1, s:'mon/dragons/ice_dragon', hp:6000, dmg:[62,94], int:1.8, spd:3.0, sight:10, elem:'is', res:{is:0,eld:1.4}, breath:{len:6,cd:5.5,wind:1.2,dmg:175,el:'is',fx:'effect/cloud_cold#'}, slam:{r:1,cd:7,wind:1.0,dmg:150}, phases:[{at:.5, do:'fly', n:'In flight', t:'The Last Winter takes to the air. The frozen ground bites and slows you!', say:'Feel the wind that ended summer.', sec:10, set:{int:.85, breath:.8}}, {at:.2, do:'fly', n:'In flight', t:'It rises again. Hold on!', say:'NO SPRING!', sec:7, set:{int:.8, breath:.75}}], say:['No spring follows me.','Sleep in the snow.'], loot:[['hp3',1],['mp3',1]]},
});
const DEEP = [
  {n:'The Rootworks', ground:'r', wall:'dngn/wall/wall_vines#', mons:['troll','irontroll','ettin','cyclops','rootshaman'], boss:'titan'},
  {n:'The Sunken Halls', ground:'k', wall:'dngn/wall/undead#', rooms:1, mons:['bonelord','knight','vampire','ghost','gravemage'], boss:'regent'},
  {n:'The Ember Vaults', ground:'l', wall:'dngn/wall/volcanic_wall#', mons:['firegiant','salamander','hellknight','drake'], boss:'fiend'},
  {n:'The Long Frost', ground:'i', wall:'dngn/wall/cobalt_rock#', mons:['frostgiant','icebeast','icebeast','silent'], boss:'icewyrm'},
];
const deepLevel = d => 16 + d;
TITLES.push(
  {id:'elite', n:'Elite Hunter', d:'Kill 10 elite monsters', ok:p => (p.elites || 0) >= 10, at:{main:3}},
  {id:'deep5', n:'Delver', d:'Defeat the warden on floor 5 of the Deep', ok:p => (p.deepW || 0) >= 5, at:{vit:4}},
  {id:'deep10', n:'Lampbearer', d:'Defeat the warden on floor 10 of the Deep', ok:p => (p.deepW || 0) >= 10, at:{main:6}},
  {id:'deep20', n:'What the Dark Fears', d:'Defeat the warden on floor 20 of the Deep', ok:p => (p.deepW || 0) >= 20, at:{main:9, vit:6}},
);

MONSTERS.ward = {n:'Soul Ward', lvl:13, s:'mon/nonliving/fulminant_prism4', hp:230, dmg:[0,0], int:9, spd:1, xp:30, gold:[0,0], sight:0, still:1, res:{gift:0}, loot:[]};

// ---------- Set-utrustning ----------
// Två set per klass: ett från berättelsens bossar och ett från väktarna i Djupet. b = bonus vid 2 och 4 delar (k som i PERKS).
const SETS = {
  iron:  {of:'warrior', n:'Ironsworn', b:{2:{hp:10}, 4:{dmg:20, khp:4}}, t:{2:'+10% maximum health', 4:'+20% weapon damage, and each kill restores 4% of your health'}},
  wild:  {of:'hunter', n:'Wildstalker', b:{2:{crit:8}, 4:{dmg:20, dodge:10}}, t:{2:'+8% critical chance', 4:'+20% weapon damage and 10% chance to dodge'}},
  weave: {of:'mage', n:'Ashweaver', b:{2:{mp:15}, 4:{spell:20, echo:10}}, t:{2:'+15% maximum mana', 4:'+20% spell damage, and 10% chance that an attack spell is free and ready again'}},
  bound: {of:'necro', n:'Gravebound', b:{2:{hp:8}, 4:{spell:18, mdmg:12}}, t:{2:'+8% maximum health', 4:'+18% spell damage, and your dead hit 12% harder'}},
  titan: {of:'warrior', deep:1, n:'Titanbreaker', b:{2:{def:20}, 4:{dmg:35, cleave:50}}, t:{2:'+20% armor', 4:'+35% weapon damage, and attacks hit a second enemy for 50% damage'}},
  night: {of:'hunter', deep:1, n:'Nightfeather', b:{2:{haste:12}, 4:{dmg:35, volley:60}}, t:{2:'+12% attack speed', 4:'+35% weapon damage, and every fourth attack bursts for 60% damage around the target'}},
  void:  {of:'mage', deep:1, n:'Voidwoven', b:{2:{cdr:10}, 4:{spell:35, kmp:5}}, t:{2:'Skill cooldowns are 10% shorter', 4:'+35% spell damage, and each kill restores 5% of your mana'}},
  marrow:{of:'necro', deep:1, n:'Marrowking', b:{2:{cdr:10}, 4:{spell:32, mcap:1}}, t:{2:'Skill cooldowns are 10% shorter', 4:'+32% spell damage, and room for one more servant, meal or soul'}},
};
const SET_C = '#35e0c2', SET_SLOTS = ['boots', 'helmet', 'amulet', 'armor'];
// Var berättelsens delar finns
const SET_DROP = {chief:['boots'], lich:['helmet', 'amulet'], dragon:['armor']};
const setFits = (d, cls) => !d.set || !!SETS[d.set].any || SETS[d.set].of === cls; // any: passar alla klasser
const setItem = (set, slot, n, lvl, icon, doll, st) => { ITEMS[set + '_' + slot] = {n, slot, set, price:({boots:900, helmet:1500, amulet:1500, armor:3200})[slot] * (SETS[set].deep ? 1.6 : 1), lvl, icon, ...(doll ? {doll} : {}), ...st}; };
setItem('iron', 'boots', 'Ironsworn Greaves', 9, 'item/armour/boots2_jackboots', 'player/boots/middle_gray', {def:4, move:.12});
setItem('iron', 'helmet', 'Ironsworn Visor', 12, 'item/armour/headgear/helmet_art1', 'player/head/iron_red', {def:9});
setItem('iron', 'amulet', 'Ironsworn Oathstone', 12, 'item/amulet/celtic_yellow', '', {def:3, crit:4});
setItem('iron', 'armor', 'Ironsworn Warplate', 15, 'item/armour/ring_mail2', 'player/body/plate_black', {def:25});
setItem('wild', 'boots', 'Wildstalker Boots', 9, 'item/armour/boots3_stripe', 'player/boots/middle_ybrown', {def:3, move:.16});
setItem('wild', 'helmet', 'Wildstalker Hood', 12, 'item/armour/headgear/elven_leather_helm', 'player/head/hood_green', {def:7, crit:3});
setItem('wild', 'amulet', 'Wildstalker Eye', 12, 'item/amulet/eye_green', '', {crit:7});
setItem('wild', 'armor', 'Wildstalker Hide', 15, 'item/armour/swamp_dragon_armour', 'player/body/legolas', {def:20, move:.04});
setItem('weave', 'boots', 'Ashweaver Slippers', 9, 'item/armour/boots1_brown', 'player/boots/middle_brown', {def:3, mag:3, move:.1});
setItem('weave', 'helmet', 'Ashweaver Cowl', 12, 'item/armour/headgear/hat3', 'player/head/hood_red2', {def:4, mag:7});
setItem('weave', 'amulet', 'Ashweaver Ember', 12, 'item/amulet/penta_orange', '', {mag:5, res:{eld:.2}});
setItem('weave', 'armor', 'Ashweaver Vestments', 15, 'item/armour/robe_ego1', 'player/body/robe_red_gold', {def:14, mag:10});
setItem('bound', 'boots', 'Gravebound Wraps', 9, 'item/armour/boots1_brown', 'player/boots/middle_brown3', {def:3, mag:3, move:.1});
setItem('bound', 'helmet', 'Gravebound Hood', 12, 'item/armour/headgear/hat1', 'player/head/hood_black2', {def:5, mag:6});
setItem('bound', 'amulet', 'Gravebound Tooth', 12, 'item/amulet/bone_gray', '', {mag:5, def:2});
setItem('bound', 'armor', 'Gravebound Habit', 15, 'item/armour/robe1', 'player/body/robe_black', {def:15, mag:9});
setItem('marrow', 'boots', 'Marrowking Treads', 16, 'item/armour/boots4_green', 'player/boots/middle_green', {def:4, mag:5, move:.12});
setItem('marrow', 'helmet', 'Marrowking Crown', 16, 'item/armour/headgear/helmet4', 'player/head/horn_evil', {def:8, mag:9});
setItem('marrow', 'amulet', 'Marrowking Seal', 16, 'item/amulet/penta_green', '', {mag:9});
setItem('marrow', 'armor', 'Marrowking Shroud', 16, 'item/armour/robe_ego2', 'player/body/robe_green_gold', {def:19, mag:13});
setItem('titan', 'boots', 'Titanbreaker Sabatons', 16, 'item/armour/boots2_jackboots', 'player/boots/middle_gold', {def:6, move:.15});
setItem('titan', 'helmet', 'Titanbreaker Crown', 16, 'item/armour/headgear/helmet_ego1', 'player/head/yellow_wing', {def:12});
setItem('titan', 'amulet', 'Titanbreaker Heart', 16, 'item/amulet/face2', '', {def:5, leech:.04});
setItem('titan', 'armor', 'Titanbreaker Cuirass', 16, 'item/armour/gold_dragon_armour', 'player/body/dragonarm_gold', {def:31});
setItem('night', 'boots', 'Nightfeather Striders', 16, 'item/armour/boots4_green', 'player/boots/middle_purple', {def:5, move:.2});
setItem('night', 'helmet', 'Nightfeather Mask', 16, 'item/armour/headgear/helmet_ego3', 'player/head/ninja_black', {def:9, crit:4});
setItem('night', 'amulet', 'Nightfeather Talon', 16, 'item/amulet/stone3_blue', '', {crit:9});
setItem('night', 'armor', 'Nightfeather Mantle', 16, 'item/armour/shadow_dragon_scales', 'player/body/dragonarm_shadow', {def:25, move:.05});
setItem('void', 'boots', 'Voidwoven Treads', 16, 'item/armour/boots1_brown', 'player/boots/short_purple', {def:4, mag:5, move:.12});
setItem('void', 'helmet', 'Voidwoven Diadem', 16, 'item/armour/headgear/hat2', 'player/head/etheric_cage', {def:6, mag:10});
setItem('void', 'amulet', 'Voidwoven Eye', 16, 'item/amulet/eye_magenta', '', {mag:9});
setItem('void', 'armor', 'Voidwoven Shroud', 16, 'item/armour/robe_art2', 'player/body/robe_purple', {def:18, mag:14});

// ---------- Samlingar ----------
// Monster släpper kort som registreras för alltid. En samling är värd sitt lägsta kort: brons, silver eller guld.
// b = bonus per rang (k som i PERKS, main = klassens main stat), t = text där # är summan
PERKS.push('gold', 'xp', 'main');
const CARD_R = [{n:'Bronze', c:'#d08a52'}, {n:'Silver', c:'#cfd8e2'}, {n:'Gold', c:'#ffd35a'}];
const CARD_N = [1, 4, 10], CARD_NB = [1, 2, 4]; // så många kort krävs för varje rang, vanliga monster och bossar
const CARD_DROP = {mon:.1, elite:.5, boss:1, sure:15}; // sure: första kortet kommer senast efter så många dödade
const COLLECT = {
  fields: {n:'The Burned Meadows', w:'South Meadow, Adder Fields and Thieves\' Camp', m:['rat','adder','goblin','slinger'], b:{gold:10}, t:'+#% gold from monsters'},
  wood:   {n:'Beasts of the Wood', w:'Wolfwood and the Deepwood', m:['wolf','spider','bear'], b:{move:3}, t:'+#% movement speed'},
  orcs:   {n:'The Warchief\'s Host', w:'Orclands', m:['orc','orcwar','shaman','chief'], b:{hp:5}, t:'+#% maximum health'},
  crypt:  {n:'The Restless Dead', w:'The Graveyard and the Crypt', m:['skel','ghoul','ghost','vampire','lich'], b:{main:4}, t:'+# main stat'},
  caves:  {n:'Under the Mountain', w:'Troll Caves and the dragon\'s lair', m:['troll','cyclops','drake','dragon'], b:{dmg:5, spell:5}, t:'+#% weapon and spell damage'},
  elite:  {n:'Elite Marks', w:'Elites anywhere, one card for each kind', el:1, m:Object.keys(ELITES), b:{xp:5}, t:'+#% XP from monsters'},
  roots:  {n:'The Rootworks', w:'The Deep, floors 1 to 5', deep:1, m:['irontroll','ettin','rootshaman','titan'], b:{def:6}, t:'+#% armor'},
  halls:  {n:'The Sunken Halls', w:'The Deep, floors 6 to 10', deep:1, m:['bonelord','knight','gravemage','regent'], b:{crit:2}, t:'+#% critical chance'},
  vaults: {n:'The Ember Vaults', w:'The Deep, floors 11 to 15', deep:1, m:['firegiant','salamander','hellknight','fiend'], b:{main:6}, t:'+# main stat'},
  frost:  {n:'The Long Frost', w:'The Deep, floors 16 to 20', deep:1, m:['frostgiant','icebeast','silent','icewyrm'], b:{cdr:3}, t:'Skill cooldowns are #% shorter'},
};
const ELITE_I = {swift:'gui/spells/enchantment/haste', savage:'gui/spells/enchantment/berserker_rage', stone:'gui/spells/earth/ledas_liquefaction', blood:'gui/spells/enchantment/infusion', mend:'gui/spells/enchantment/spectral_weapon', ember:'gui/spells/fire/fireball', storm:'gui/spells/fire/fire_storm'};

const BAG = 100; // platser för utrustning i väskan från början, fler köps (bag.js)
