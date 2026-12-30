// Paladin: femte klassen. Varje vanligt slag samlar ljus (p.lit) som nästa heliga skill bränner av: mer skada och lite läkning.
// Läkning över full hälsa blir en sköld. Heligt ljus (ELEM.ljus) skadar odöda extra mycket.
// Tre vägar: bastion (tål mest), zeal (slår hårdast) och mercy (läker, och läkningen bränner fienden).
// Laddas efter ascend.js, så att klassen kan läggas in i alla tabeller på ett ställe.
'use strict';
const PAL = {cap:5, pow:.12, heal:.015, over:.2, zeal:1.2, zealCap:2, mercy:1.3, burn:.35, dead:1.5, c:'#ffe08a'};
ELEM.ljus = {n:'Holy', c:'#ffe9a0'};
PERKS.push('holy', 'ovh', 'lmax', 'hfol', 'lheal');
const palDead = () => { for (const M of Object.values(MONSTERS)) if (/^mon\/(undead|vampire)|skelet|ghost|lich/.test(M.s || '') && !(M.res || {}).ljus) M.res = {...M.res, ljus:PAL.dead}; }; // körs även vid start, då är alla monster på plats

// ---------- Klassen ----------
CLASSES.paladin = {n:'Paladin', d:'Hammer, shield and holy light. Heals in the thick of it, and the dead hate it.', at:{str:7,agi:4,vit:8,mag:5}, w:'club', extra:['buckler'], icon:'item/weapon/morningstar1'};
MAIN.paladin = 'str'; WTYPE.paladin = 'melee';
Object.assign(BUILDS, {paladin:{at:{str:2, vit:1}, tree:[1, 2, 0]}, bastion:{at:{str:1, vit:1}, tree:[0, 2, 1]}, zeal:{at:{str:2, vit:1}, tree:[1, 2, 0]}, mercy:{at:{str:3, vit:2}, tree:[2, 1, 0]}});
Object.assign(PATHS, {
  bastion:{of:'paladin', n:'Dawnwarden', icon:'item/armour/shields/shield2', d:'The wall is tired. You are not.', at:{vit:7, main:4}, p:'You take 12% less damage, and enemies that hit you up close are burned by light.'},
  zeal:   {of:'paladin', n:'Sunhammer', icon:'item/weapon/mace_large2', d:'Mercy is for people who have not met you yet.', at:{main:10}, p:'+20% holy damage, and you can hold two more Light.'},
  mercy:  {of:'paladin', n:'Lightbringer', icon:'item/amulet/i-faith', d:'You leave places brighter than you found them.', at:{main:6, vit:4}, p:'Your healing is 30% stronger, and every time you heal, light burns the nearest enemy.'},
});
SPELLS.push(
  {id:'hands', of:'paladin', heal:1, n:'Lay on Hands', lvl:1, mana:12, cd:3, icon:'gui/invocations/elyvilon_heal_other', d:'Heals you at once and stops poison. Healing beyond full health becomes a shield for 10 seconds.'},
  {id:'smite', of:'paladin', n:'Smite', lvl:2, mana:10, cd:5, tgt:1, icon:'gui/invocations/tso_bless_weapon', d:'Strike with holy light for 190% weapon damage. Your attacks gather Light, and holy strikes spend it: 12% more damage and 1.5% health back for each. The undead are stunned for a second.'},
  {id:'judge', of:'paladin', n:'Judgement', lvl:4, mana:10, cd:8, tgt:1, rng:6, icon:'gui/spells/conjuration/searing_ray', d:'A hammer of light flies at an enemy up to six tiles away for 140% weapon damage. For 6 seconds it deals 25% less damage. Spends your Light.'},
  {id:'hallow', of:'paladin', aoe:1, n:'Holy Ground', lvl:5, mana:18, cd:10, icon:'gui/invocations/zin_donate', d:'For 6 seconds the ground within two tiles burns with light, dealing 45% weapon damage every second. While you stand on it you recover 1.5% of your health every second.'},
  {id:'aegis', of:'paladin', aoe:1, n:'Dawn Shield', lvl:7, mana:20, cd:16, icon:'gui/spells/air/deflect_missiles', d:'A shield worth 20% of your health for 6 seconds. When it breaks or runs out, it bursts and hits everything within two tiles for 150% weapon damage.'},
  {id:'flying', of:'paladin', aoe:1, n:'Flying Shield', lvl:9, mana:24, cd:9, tgt:1, rng:6, icon:'gui/spells/translocation/apportation', d:'Throw your shield. It leaps between up to four enemies for 150% weapon damage each, and slows them. Spends your Light.'},
  {id:'wings', of:'paladin', aoe:1, n:'Wings of Morning', lvl:12, mana:30, cd:24, icon:'gui/spells/enchantment/haste', d:'For 8 seconds you attack 25% faster, every attack also burns everything next to you for 40% weapon damage, and you gather Light twice as fast.'},
  {id:'dawn', of:'paladin', aoe:1, n:'Break of Dawn', lvl:16, mana:44, cd:28, icon:'gui/invocations/qazlal_elemental_force', d:'The sun comes up where you stand. Everything within three tiles takes 290% weapon damage, the undead are held for 2 seconds, and you heal 20% of your health. Spends your Light.'},
  {id:'bulw', path:'bastion', n:'Hold the Line', lvl:8, mana:20, cd:22, icon:'gui/spells/earth/statue_form', d:'For 6 seconds you take 40% less damage, and every blow you take gives you one Light.'},
  {id:'verdict', path:'zeal', aoe:1, n:'Fall of the Hammer', lvl:8, mana:22, cd:10, tgt:1, rng:3, icon:'gui/invocations/qazlal_upheaval', d:'A hammer as big as a house falls on the target for 260% weapon damage, and half of that on everything next to it. Spends your Light.'},
  {id:'well', path:'mercy', aoe:1, n:'Well of Light', lvl:8, mana:26, cd:20, icon:'gui/spells/necromancy/regeneration', d:'For 8 seconds you recover 3% of your health every second, and every second light leaps at up to three enemies within four tiles for 45% weapon damage.'});
TREE.paladin = [
  {n:'Bastion', d:'Stand here. Nothing gets past', t:[
    T('p1a', 'Broad Shoulders', 'earth/stoneskin', 3, 0, 'hp', 5, '+#% maximum health'), T('p1b', 'Blessed Plate', 'earth/iron_shot', 3, 2, 'def', 7, '+#% armor'), T('p1c', 'My Cup Overflows', 'air/deflect_missiles', 1, 4, 'ovh', 15, 'Shields from healing can grow #% of your health larger'),
    T('p1d', 'Painful Truth', 'monster/metal_splinters', 3, 5, 'refl', 12, 'Enemies that hit you up close take #% of their own damage'), T('p1e', 'Not Today', 'necromancy/deaths_door', 1, 8, 'low', 35, 'Take #% less damage while below 35% health'), T('p1m', 'Bastion Mastery', 'earth/petrify', 99, 11, 'hp', 2, '+#% maximum health')]},
  {n:'Hammer', d:'Some doors only open one way', t:[
    T('p2a', 'Good Swing', 'enchantment/infusion', 3, 0, 'dmg', 4, '+#% weapon damage'), T('p2b', 'Steady Rhythm', 'enchantment/haste', 3, 2, 'haste', 4, '+#% attack speed'), T('p2c', 'And You Too', 'transmutation/blade_hands', 1, 4, 'cleave', 45, 'Your attacks also hit a second adjacent enemy for #% damage'),
    T('p2d', 'Last Rites', 'necromancy/excruciating_wounds', 3, 5, 'exec', 9, '+#% damage to enemies below 35% health'), T('p2e', 'Brighter Still', 'conjuration/battlesphere', 1, 8, 'lmax', 2, 'You can hold # more Light'), T('p2m', 'Hammer Mastery', 'enchantment/spectral_weapon', 99, 11, 'dmg', 1.5, '+#% weapon damage')]},
  {n:'Light', d:'It was never gone. You were just facing the wrong way', t:[
    T('p3a', 'First Light', 'fire/inner_flame', 3, 0, 'holy', 5, '+#% holy damage'), T('p3b', 'Kindness', 'necromancy/regeneration', 3, 2, 'khp', 2, 'Each kill restores #% of your health'), T('p3c', 'Wherever I Go', 'translocation/controlled_blink', 1, 4, 'hfol', 1, 'Holy Ground follows you'),
    T('p3d', 'Early Riser', 'enchantment/tukimas_dance', 3, 5, 'cdr', 5, 'Skill cooldowns are #% shorter'), T('p3e', 'Give It Back', 'necromancy/sublimation_of_blood', 1, 8, 'lheal', 1, 'Each Light you spend heals #% more of your health'), T('p3m', 'Light Mastery', 'fire/ring_of_flames', 99, 11, 'holy', 3, '+#% holy damage')]}];
// Klassens skada och tålighet, uppmätta mot de andra klasserna (tests/bot.js och tests/foljeskada.js)
BAL.cls.paladin = curve([[18, 1.1], [24, .98], [28, .98], [36, .98], [41, .75], [50, .75], [60, 1.05], [70, 1.6], [80, 1.95], [90, 2.6], [100, 3]]);
BAL.tough.paladin = curve([[25, 1], [32, 1.35], [40, 1.9], [50, 2.4]]);
Object.assign(PASS, {hands:['hp', 5], smite:['holy', 5], judge:['pow', 4], hallow:['def', 8], aegis:['def', 10], flying:['pow', 5], wings:['haste', 5], dawn:['holy', 7], bulw:['def', 10], verdict:['pow', 5], well:['hp', 6]}); PASS_T.holy = 'holy damage';
SK_REC.paladin = ['hands evo5 hallow flying evo4 evo3 evo1 way dawn smite wings evo2 aegis judge', 'hands evo5 smite evo3 evo4 way evo1 judge evo2 hallow wings dawn flying aegis'].map(s => s.split(' '));

// ---------- Utvecklingarna ----------
EVO.paladin = {
  hunt:[['Demonsbane', 'They have a word for you down there. It is not polite.'], ['Hand of Judgement', 'You do not raise your voice. You raise your hand.'],],
  deep:[['Lampbearer', 'Somebody has to go down first, and somebody has to hold the light.'], ['Sun Below', 'It has never been this bright down here. The bats have complained.']],
  reap:[['Crusader', 'One road, straight ahead, no stops.'], ['The Marching Dawn', 'You can hear it coming. It sings, and it is slightly out of tune.']],
  endure:[['Martyr', 'It hurts. You have decided that this is fine.'], ['The Unbowed', 'They took everything they could reach. They could not reach your knees.']],
  town:[['Shepherd', 'You know everybody by name, and what they are allergic to.'], ['Saint of Emberhold', 'There is a statue planned. You have asked them to spend it on the roof instead.']],
  star:[, , ['Daystar Knight', 'You are what the morning is wearing.'], ['Herald of the First Light', 'It asked you to go ahead and tell the others.'], ['The Morning Itself', 'Nobody has to wait for you any more. You are early.']],
  void:[, , ['The Unlit', 'You carry a light so bright that it stopped being visible.'], ['Confessor of the Dark', 'The dark told you everything. You forgave most of it.'], ['The Last Amen', 'And after that, nothing.']],
  root:[, , ['Oathroot', 'You made a promise, and it grew.'], ['Cathedral', 'People come in, look up, and lower their voices.'], ['The Kept Promise', 'The world asked if you would still be here. You are still here.']],
};
near_.paladin = 'around you';
evoClass('paladin', {
  hunt1:['Sentence', 'gui/spells/enchantment/spectral_weapon'], deep1:['Gather Round', 'gui/spells/translocation/gravitas'], reap1:['Holy Harvest', 'gui/spells/fire/ring_of_flames'], endure1:['Turn the Other Cheek', 'gui/spells/earth/stoneskin'], town1:['Emberhold Choir', 'gui/spells/enchantment/tukimas_dance'],
  hunt2:['Named in the Book', 'gui/spells/necromancy/symbol_of_torment'], deep2:['Pit of Light', 'gui/spells/conjuration/orb_of_destruction'], reap2:['Holy War', 'gui/spells/enchantment/berserker_rage'], endure2:['Carry On', 'gui/spells/necromancy/borgnjors_revivification'], town2:['Evening Bells', 'gui/invocations/gozag_potion_petition'],
  star3:['Rise and Shine', 'gui/invocations/ru_power_leap'], void3:['Three Silent Prayers', 'gui/spells/transmutation/blade_hands'], root3:['Sanctuary', 'gui/spells/summoning/summon_forest'], star4:['Halo of Stars', 'gui/spells/conjuration/battlesphere'], void4:['Moment of Silence', 'gui/spells/enchantment/slow'],
  root4:['Holy House', 'gui/spells/earth/statue_form'], star5:['Let There Be', 'gui/invocations/ru_draw_out_power'], void5:['Lights Out', 'gui/invocations/dithmenos_shadow_form'], root5:['Pillar of Heaven', 'gui/spells/summoning/summon_guardian_golem'],
});

// ---------- Vapen och set ----------
const holyW = o => ({slot:'weapon', type:'melee', rng:1, elem:'ljus', uniq:1, ...o});
Object.assign(ITEMS, {
  trhammer:holyW({n:'The People\'s Choice', atk:36, spd:1.45, crit:5, price:12000, lvl:18, icon:'item/weapon/eveningstar3', doll:'player/hand1/eveningstar2', perk:{eb:20}, perkT:'Deal 20% more damage to elites and bosses'}),
  wthaw:   holyW({n:'The Thaw', atk:40, spd:1.5, price:14000, lvl:20, icon:'item/weapon/mace3', doll:'player/hand1/mace_ruby'}),
  cpal:    holyW({n:'Keeper of the Lighthouse', atk:50, spd:1.45, leech:.05, price:20000, lvl:26, icon:'item/weapon/flail3', doll:'player/hand1/flail_ball_four', perk:{khp:3}, perkT:'Each kill restores 3% of your health'}),
  lpal:    holyW({n:'The Night Shift', atk:61, spd:1.45, leech:.05, price:28000, lvl:32, icon:'item/weapon/morningstar3', doll:'player/hand1/morningstar_two', perk:{khp:3, holy:8}, perkT:'Each kill restores 3% of your health, and holy damage is 8% higher'}),
  vpal:    holyW({n:'Somebody\'s Sun', atk:69, spd:1.45, leech:.05, price:36000, lvl:36, icon:'item/weapon/mace_large3', doll:'player/hand1/great_mace2', perk:{khp:3, holy:12}, perkT:'Each kill restores 3% of your health, and holy damage is 12% higher'}),
});
RUIN_W.paladin = 'wthaw'; COAST_W.paladin = 'cpal'; SHIP_W.paladin = 'lpal'; WORLD_W.paladin = 'vpal';
Object.assign(SETS, {
  sworn: {of:'paladin', n:'Sunsworn', b:{2:{hp:10}, 4:{dmg:18, khp:4}}, t:{2:'+10% maximum health', 4:'+18% weapon damage, and each kill restores 4% of your health'}},
  candle:{of:'paladin', deep:1, n:'Candlewright', b:{2:{def:20}, 4:{dmg:30, holy:14}}, t:{2:'+20% armor', 4:'+30% weapon damage and +14% holy damage'}},
  vigil: {of:'paladin', ruin:1, n:'Vigilkeeper', b:{2:{def:15, hp:8}, 4:{dmg:27, holy:12}}, t:{2:'+15% armor and +8% maximum health', 4:'+27% weapon damage and +12% holy damage'}},
  beacon:{of:'paladin', coast:1, n:'Beaconward', b:{2:{def:18, hp:12}, 4:{dmg:36, lheal:1}}, t:{2:'+18% armor and +12% maximum health', 4:'+36% weapon damage, and each Light you spend heals 1% more of your health'}},
  lampl: {of:'paladin', ship:1, n:'Lanternborne', b:{2:{def:20, hp:14}, 4:{dmg:43, lmax:1}}, t:{2:'+20% armor and +14% maximum health', 4:'+43% weapon damage, and you can hold one more Light'}},
  halo:  {of:'paladin', far:1, n:'Haloed', b:{2:{def:22, hp:16}, 4:{dmg:50, holy:14}}, t:{2:'+22% armor and +16% maximum health', 4:'+50% weapon damage and +14% holy damage'}},
  morrow:{of:'paladin', s6:1, n:'Morrowsworn', b:{2:{def:24, hp:18}, 4:{dmg:62, lheal:1, lmax:1}}, t:{2:'+24% armor and +18% maximum health', 4:'+62% weapon damage. You can hold one more Light, and each one you spend heals 1% more'}},
  seraph:{of:'paladin', s7:1, n:'Seraphic', b:{2:{def:28, hp:22}, 4:{dmg:80, asc:25, formt:4}}, t:{2:'+28% armor and +22% maximum health', 4:'+80% weapon damage. Skills from your evolutions deal 25% more damage, and your final form lasts 4 seconds longer'}},
});
for (const [s, n, lv, l] of [
  ['sworn', 'Sunsworn', [9, 12, 12, 15], [['Boots', 'item/armour/boots2_jackboots', 'player/boots/middle_ybrown', {def:4, move:.1}], ['Coif', 'item/armour/headgear/helmet3', 'player/head/chain', {def:8}], ['Medal', 'item/amulet/face1_gold', '', {def:3, leech:.03}], ['Tabard', 'item/armour/ring_mail2', 'player/body/plate_and_cloth', {def:23}]]],
  ['candle', 'Candlewright', [16, 16, 16, 16], [['Boots', 'item/armour/boots1_brown', 'player/boots/middle_gray', {def:6, move:.15}], ['Helm', 'item/armour/headgear/helmet5', 'player/head/feather_white', {def:12}], ['Wick', 'item/amulet/cameo_orange', '', {def:5, leech:.04}], ['Mail', 'item/armour/scale_mail3', 'player/body/plate_and_cloth2', {def:31}]]],
  ['vigil', 'Vigilkeeper', [20, 20, 20, 20], [['Greaves', 'item/armour/boots3_stripe', 'player/boots/mesh_white', {def:7, move:.15}], ['Visor', 'item/armour/headgear/helmet_art1', 'player/head/helm_plume', {def:14}], ['Icon', 'item/amulet/crystal_white', '', {def:6, crit:5}], ['Plate', 'item/armour/ice_dragon_armour', 'player/body/armour_blue_gold', {def:36}]]],
  ['beacon', 'Beaconward', [26, 26, 26, 26], [['Boots', 'item/armour/boots4_green', 'player/boots/middle_gold', {def:9, move:.17}], ['Wings', 'item/armour/headgear/helmet_art2', 'player/head/yellow_wing', {def:17}], ['Lens', 'item/amulet/stone1_cyan', '', {def:8, crit:6}], ['Cuirass', 'item/armour/blue_dragon_scale_mail', 'player/body/gil-galad', {def:43}]]],
  ['lampl', 'Lanternborne', [31, 31, 31, 31], [['Treads', 'item/armour/boots2_jackboots', 'player/boots/short_brown2', {def:11, move:.18}], ['Crest', 'item/armour/headgear/helmet_art3', 'player/head/full_gold', {def:21}], ['Flame', 'item/amulet/penta_orange', '', {def:10, crit:7}], ['Plate', 'item/armour/silver_dragon_scale_mail', 'player/body/dragonarm_gold', {def:51}]]],
  ['halo', 'Haloed', [36, 36, 36, 36], [['Boots', 'item/armour/boots3_stripe', 'player/boots/middle_gold', {def:13, move:.19}], ['Circle', 'item/armour/headgear/helmet_ego4', 'player/head/crown_gold2', {def:25}], ['Star', 'item/amulet/i-clarity', '', {def:12, crit:8}], ['Plate', 'item/armour/pearl_dragon_armour', 'player/body/dragonarm_pearl', {def:60}]]],
  ['morrow', 'Morrowsworn', [SET6_LVL, SET6_LVL, SET6_LVL, SET6_LVL], [['Boots', 'x/mourn_boots', 'player/boots/middle_gold', {def:16, move:.2}], ['Helm', 'item/armour/headgear/helmet_ego2', 'player/head/art_dragonhelm', {def:30}], ['Ray', 'item/amulet/celtic_yellow', '', {def:14, crit:9}], ['Plate', 'item/armour/quicksilver_dragon_scale_mail', 'player/body/half_plate3', {def:72}]]],
  ['seraph', 'Seraphic', [SET7_LVL, SET7_LVL, SET7_LVL, SET7_LVL], [['Steps', 'x/mourn_boots', 'player/boots/mesh_white', {def:19, move:.21}], ['Crown', 'x/prism_crown', 'player/head/feather_white', {def:36}], ['Heart', 'item/amulet/i-warding', '', {def:17, crit:10}], ['Vestment', 'item/armour/pearl_dragon_armour', 'player/body/dragonarm_white', {def:87}]]],
]) ['boots', 'helmet', 'amulet', 'armor'].forEach((sl, i) => { const [a, icon, doll, st] = l[i]; setItem(s, sl, n + ' ' + a, lv[i], icon, doll, st); });
Object.assign(LEG, {
  lamp:{of:'paladin', id:'lglamp', c:'#ffe08a', lite:'gold', pn:'Leave a Light On', by:'the Lamplighter of Askheim', song:'Every evening the Lamplighter lit nine hundred lamps, and on the last evening one more. That one is still burning. You are holding it.', p:t => `Every ${t > 2 ? 'third' : 'fourth'} hit leaves a lamp by the target for 6 seconds, up to three. Each burns everything next to it for ${[24, 30, 38][t - 1]}% damage twice a second, and heals you while you stand near`,
    q:[{k:'kill', l:['skel', 'ghoul', 'ghost', 'vampire', 'lich'], n:30, t:'Lights in the crypt', d:'The Lamplighter went down there once, to see to a lamp. The dead blew it out. Discuss it with them.', w:'The Crypt', u:'The dead'},
       {k:'night', n:25, t:'The evening round', d:'The work starts when the sun goes down. Hunt outside at night.', w:'Outside, after nightfall', u:'Kills at night'},
       {k:'elem', el:'ljus', n:40, t:'Trim the wick', d:'A flame wants to be used. Finish enemies with holy light.', w:'Anywhere, with holy light', u:'Kills with light'},
       {k:'trial', n:8, t:'A bigger room', d:'See if it can light up an arena.', w:'The Trials in Emberhold', u:'Wave cleared in one run'},
       {k:'boss', min:14, n:1, t:'The dark on the throne', d:'The Hollow King has not seen a lamp for three hundred years. He is going to squint.', w:'The Hollow King, or any boss of level 14 or higher', u:'Mighty foe'},
       {k:'pay', c:{gold:4000, iron:30, ember:15}, t:'Oil and iron', d:'Hjalma has made the handle. Bring embers, and do not blow on it.'}]},
  scale:{of:'paladin', id:'lgscale', c:'#ffd27a', lite:'gold', pn:'Even', by:'Honest Agda', song:'Agda ran the market for forty years with one pair of scales, and nobody ever left with more than they came for. Somebody tried, once.', p:t => `Blows you take are weighed. Every ${t > 2 ? 'third' : 'fourth'} hit pays them back in light: ${[130, 160, 200][t - 1]}% damage, and ${[25, 30, 38][t - 1]}% more for each blow, up to five`,
    q:[{k:'hit', n:150, t:'What they owe', d:'First you need something to put on the scales. Take their blows.', w:'Any fight worth having', u:'Blows taken'},
       {k:'kill', l:['orc', 'orcwar', 'shaman', 'chief', 'goblin', 'gobarch'], n:30, t:'Bad customers', d:'The orcs took the market, and they have not paid for any of it.', w:'The orc camp and the goblin woods', u:'Orcs and goblins'},
       {k:'el', n:8, t:'Eight weights', d:'Eight brass weights went missing. Things that swallow brass get big.', w:'Elite monsters, anywhere', u:'Elite monsters'},
       {k:'hunt', n:1, t:'Thumb on the scale', d:'Something out there has been cheating for a long time. Find a world boss, or one of the lords of the night.', w:'World bosses and lords of the night', u:'Roaming lord'},
       {k:'boss', min:17, n:1, t:'A very large debt', d:'The dragon burned the whole market. Agda wrote it down.', w:'The Ash Dragon, or any boss of level 17 or higher', u:'Mighty foe'},
       {k:'pay', c:{gold:4000, iron:30, ember:10}, t:'Exact change only', d:'Hjalma counts it twice, and then you may have it.'}]},
  wave:{of:'paladin', lv:50, id:'lgwave', c:'#fff0b0', lite:'gold', pn:'First Light', by:'the Bishop Who Overslept', song:'The Bishop was supposed to wake the sun. One day they both slept in. Ever since, the Bishop has been very, very loud about mornings.', p:t => `Every ${t > 2 ? 'fourth' : 'fifth'} hit sends a wave of light ${[5, 6, 7][t - 1]} tiles ahead for ${[110, 140, 175][t - 1]}% damage to everything in its way, and gives you a shield worth ${[4, 5, 6][t - 1]}% of your health`,
    q:[L2.clear(3, 10, 'Different mornings', 'Every world has one. Go and see how the others do it.'), {k:'elem', el:'ljus', n:100, t:'Wake up', d:'Finish enemies with holy light. Be cheerful about it.', w:'Anywhere, with holy light', u:'Kills with light'}, L2.wel(30, 'Heavy sleepers', 'Some of them need to be told twice.'), L2.boss(4, 52, 'Alarm', 'Large things that have been lying around far too long.'), {k:'pay', c:{gold:60000, iron:80, ember:30}, t:'Before breakfast', d:'Hjalma says it will be ready at dawn. Hjalma would prefer noon.'}]},
  crown:{of:'paladin', lv:75, id:'lgcrown', c:'#ffd76a', lite:'gold', pn:'Coronation', by:'the Queen of Ordinary Days', song:'She ruled for one long summer and nothing happened. No wars, no dragons, no songs. It was the best year anyone can remember.', p:t => `Every hit adds a point to a crown of light. At eight, pillars of light fall on up to ${[4, 5, 6][t - 1]} enemies near you for ${[170, 210, 265][t - 1]}% damage each, and you heal ${[4, 5, 6][t - 1]}% of your health`,
    q:[L2.of(['glas', 'gods'], 3, 'Empty thrones', 'A desert of glass, and a place full of forgotten gods. Somebody left a crown there.'), L2.wel(60, 'Pretenders', 'Everybody out there thinks it belongs to them.'), L2.rules(4, 25, 'A quiet reign', 'Peace is hard work. Clear worlds with two rules or more.'), L2.boss(8, 77, 'Eight points', 'One for every giant that thought it was in charge.'), {k:'pay', c:{gold:200000, iron:150, ember:60}, t:'It fits', d:'Hjalma tried it on when nobody was looking. Bring everything on the list.'}]},
});
Object.assign(ITEMS, {
  lglamp: legItem('lamp', {n:'The Last Lamp', type:'melee', atk:45, spd:1.45, rng:1, elem:'ljus', icon:'item/weapon/artefact/urand_brilliance', doll:'player/hand1/artefact/mace_of_brilliance'}),
  lgscale:legItem('scale', {n:'Fair Trade', type:'melee', atk:45, spd:1.45, rng:1, elem:'ljus', icon:'item/weapon/artefact/urand_skullcrusher', doll:'player/hand1/large_mace'}),
  lgwave: leg2Item('wave', {n:'The Early Bell', type:'melee', atk:79, spd:1.45, rng:1, elem:'ljus', icon:'item/weapon/artefact/urand_order', doll:'player/hand1/artefact/order'}),
  lgcrown:leg2Item('crown', {n:'The Long Summer', type:'melee', atk:93, spd:1.45, rng:1, elem:'ljus', icon:'item/weapon/artefact/urand_jihad', doll:'player/hand1/artefact/jihad'}),
});
for (const k of ['lamp', 'scale', 'wave', 'crown']) LEG_IT[LEG[k].id] = k;
TITLES.push({id:'light1', n:'Bright Side', d:'Spend 300 Light as a Paladin', ok:p => (p.litN || 0) >= 300, at:{main:3, vit:2}}, {id:'light2', n:'Impossible to Sleep Next To', d:'Spend 3,000 Light as a Paladin', ok:p => (p.litN || 0) >= 3000, at:{main:8, vit:4}});

// ---------- Så fungerar klassen ----------
{
  const oEnter = G.enter, o = {}; for (const k of ['cast', 'legHit', 'legOuch', 'legLoad', 'hurtP', 'evoTick', 'roll', 'start', 'snap', 'die']) o[k] = G[k];
  const NEAR = (g, c, r) => g.mons.filter(m => m.hp > 0 && !g.untouchable(m) && cheb(m, c) <= r && g.map.los(c.x, c.y, m.x, m.y)), MY = ['lamp', 'scale', 'wave', 'crown'];
  Object.assign(G, {
    isPal() { return this.p.cls === 'paladin'; },
    litCap() { const p = this.p; return PAL.cap + p.k.lmax + (p.way === 'zeal' ? PAL.zealCap : 0); },
    litAdd(n) { const p = this.p, was = p.lit || 0; p.lit = Math.min(this.litCap(), was + n); if (p.lit !== was) { this.dirty = true; if (p.lit === this.litCap()) this.addFx('misc/halo', p.x, p.y, .3); } },
    litUse() { // bränner av allt ljus: ger hur mycket hårdare slaget blir
      const p = this.p, n = p.lit || 0; if (!n) return 1; p.lit = 0; p.litN = (p.litN || 0) + n; this.dirty = true; this.palHeal(p.mhp * n * (PAL.heal + p.k.lheal / 100), 1); this.titles(null); return 1 + PAL.pow * n;
    },
    palOver(h, room) { // läkning över full hälsa blir en sköld
      const p = this.p, x = h - room, cap = p.mhp * (PAL.over + p.k.ovh / 100); if (x < 1 || (p.ward || 0) >= cap) return; p.ward = Math.round(Math.min(cap, Math.max(0, p.ward || 0) + x)); p.wardT = Math.max(p.wardT || 0, 10);
    },
    palHeal(n, quiet) {
      const p = this.p, h = Math.round(n * (p.way === 'mercy' ? PAL.mercy : 1)), room = p.mhp - p.hp; if (h < 1 || p.hp <= 0) return; p.hp = Math.min(p.mhp, p.hp + h); this.palOver(h, room); if (room > 0 || !quiet) this.text('+' + h, p.x, p.y, '#7dff8a', !quiet); this.palBurn(h);
    },
    palBurn(h) { // Lightbringer: läkningen bränner den närmaste fienden, en fjärdedel av hälsan motsvarar ett halvt slag
      const p = this.p; if (p.way !== 'mercy') return; const m = NEAR(this, p, 5).filter(m => m.aggro).sort((a, b) => cheb(a, p) - cheb(b, p))[0]; if (!m) return; this.fx.push({beam:PAL.c, x:p.px, y:p.py - .3, x2:m.px, y2:m.py, dur:.3, t:0}); this.palHit(m, Math.min(.6, h / p.mhp * 2), {boom:1});
    },
    palHit(m, mult, opt) { if (!m || m.hp <= 0) return 0; const r = this.roll(mult * (1 + this.p.k.skill / 100)); return this.hurt(m, r.a, 'ljus', {...r, ...opt}); },
    holyDead(m) { return (m.d.res.ljus || 1) > 1.2; },
    palCast(s, t) {
      const p = this.p, id = s.id, ring = (c, r, dur = .5, w = 0) => this.fx.push({ring:PAL.c, x:c.x, y:c.y, r, dur, t:-w}), glow = (c, r) => { for (const [a, b] of this.around(c.x, c.y, r, true)) if (!this.map.opaque(a, b)) this.addFx('misc/halo', a, b, .4, cheb({x:a, y:b}, c) * .07); };
      if (id === 'smite') { const q = this.litUse(); this.lungeTo(p, t); this.juice({k:'swing', a:p, b:t, el:'ljus', crit:true}); snd('hit', 'melee', true); snd('zap'); this.addFx('misc/halo', t.x, t.y, .35); this.fx.push({beam:PAL.c, x:t.px, y:t.py - 2.2, x2:t.px, y2:t.py + .3, dur:.3, t:0}); this.palHit(t, 1.9 * q); if (t.hp > 0 && this.holyDead(t)) t.frozen = Math.max(t.frozen, t.d.boss ? .3 : 1); }
      if (id === 'judge') { const q = this.litUse(); snd('cast'); this.shoot('item/weapon/mace_large2', p, t, () => { if (t.hp <= 0) return; snd('boom'); this.addFx('misc/halo', t.x, t.y, .35); ring(t, 1.2, .3); t.weak = Math.max(t.weak || 0, this.time + 6); this.palHit(t, 1.4 * q); }, 'ljus'); }
      if (id === 'hallow') { snd('quest'); ring(p, 2.8, .6); glow(p, 2); this.ascZ = this.ascZ.filter(z => z.k !== 'holy'); this.ascZ.push({k:'holy', x:p.x, y:p.y, r:2, t:6, n:99, h:.4}); }
      if (id === 'aegis') { snd('heal'); this.addFx('misc/halo', p.x, p.y, .6); ring(p, 1.3); p.ward = Math.max(p.ward || 0, 0) + Math.round(p.mhp * .2); p.wardT = 6; p.aeg = 6; }
      if (id === 'flying') { const q = this.litUse(), l = [t]; let c = t; for (let i = 0; i < 3; i++) { const n = NEAR(this, c, 4).filter(m => !l.includes(m)).sort((a, b) => cheb(a, c) - cheb(b, c))[0]; if (!n) break; l.push(n); c = n; } const W = p.eq.shield ? ITEMS[p.eq.shield.id].icon : 'item/armour/shields/shield3', go = (i, from) => { const m = l[i]; if (!m) return; this.shoot(W, from, m, () => { const at = {x:m.x, y:m.y, px:m.px, py:m.py}; if (m.hp > 0) { snd('hit', 'melee', true); this.palHit(m, 1.5 * q); if (m.hp > 0) m.slow = Math.max(m.slow, 3); } go(i + 1, at); }, 'ljus'); }; snd('swing'); go(0, p); }
      if (id === 'wings') { p.wings = 8; snd('level'); ring(p, 2.4, .6); for (let i = 0; i < 4; i++) this.addFx('effect/cloud_magic_trail#', p.x, p.y, .6, i * .1); }
      if (id === 'dawn') { const q = this.litUse(); snd('boom'); snd('level'); this.shake = .5; ring(p, 3.7, .6); ring(p, 2.4, .5, .1); glow(p, 3); for (const m of NEAR(this, p, 3)) { this.palHit(m, 2.9 * q); if (m.hp > 0 && this.holyDead(m)) m.frozen = Math.max(m.frozen, m.d.boss ? .5 : 2); } this.palHeal(p.mhp * .2); }
      if (id === 'bulw') { p.bulw = 6; snd('boss'); ring(p, 1.8); this.addFx('misc/halo', p.x, p.y, .8); }
      if (id === 'verdict') { const q = this.litUse(), c = {x:t.x, y:t.y}; snd('warn'); this.fx.push({beam:PAL.c, x:c.x, y:c.y - 5, x2:c.x, y2:c.y, dur:.4, t:0}); this.later.push({t:.3, f:() => { snd('boom'); this.shake = Math.max(this.shake, .4); ring(c, 1.9, .4); glow(c, 1); for (const m of NEAR(this, c, 1)) this.palHit(m, (m === t ? 2.6 : 1.3) * q); if (t.hp > 0 && cheb(t, c) > 1) this.palHit(t, 2.6 * q); }}); }
      if (id === 'well') { p.well = {t:8, n:.2}; snd('heal'); snd('quest'); ring(p, 4.4, .8); }
    },
    cast(id) {
      if (!this.isPal()) return o.cast.call(this, id); const p = this.p, s = SPELLS.find(s => s.id === id), room = p.mhp - p.hp; if (!o.cast.call(this, id)) return false; if (s.evo) return true;
      if (s.heal) { const h = this.healAmt(id), x = p.way === 'mercy' ? Math.round(h * (PAL.mercy - 1)) : 0; if (x) p.hp = Math.min(p.mhp, p.hp + x); this.palOver(h + x, room); this.palBurn(h + x); return true; }
      let t = p.tgt; if (s.tgt && !(t && this.canHit(t, s.rng || p.rng))) t = this.mons.filter(m => this.canHit(m, s.rng || p.rng)).sort((a, b) => cheb(a, p) - cheb(b, p))[0]; if (!s.tgt || t) this.palCast(s, t); return true;
    },
    aegBurst() { const p = this.p; p.aeg = 0; snd('boom'); this.fx.push({ring:PAL.c, x:p.x, y:p.y, r:2.7, dur:.45, t:0}); for (const m of NEAR(this, p, 2)) this.palHit(m, 1.5); },
    hurtP(amt, el, m) {
      const p = this.p; if (!this.isPal() || p.hp <= 0) return o.hurtP.call(this, amt, el, m); if (p.way === 'bastion') amt *= .88; if (p.bulw > 0) { amt *= .6; this.litAdd(1); } const d = o.hurtP.call(this, amt, el, m); if (!this.on || p.hp <= 0) return d;
      if (p.aeg > 0 && !(p.ward > 0)) this.aegBurst(); if (p.way === 'bastion' && m && m.mhp && m.hp > 0 && cheb(m, p) <= 1 && !(m.sear > this.time)) { m.sear = this.time + .8; this.addFx('misc/halo', m.x, m.y, .25); this.palHit(m, .35, {boom:1}); } return d;
    },
    evoTick(dt) {
      o.evoTick.call(this, dt); const p = this.p; if (!this.isPal()) return; if (p.wings > 0) p.wings -= dt; if (p.bulw > 0) p.bulw -= dt; if (p.aeg > 0 && (p.aeg -= dt) <= 0) this.aegBurst();
      if (p.combat < -20 && p.lit && (p.litT = (p.litT || 0) + dt) > 3) { p.litT = 0; p.lit--; this.dirty = true; } // ljuset falnar långsamt när ingen slåss
      const Z = this.ascZ.find(z => z.k === 'holy'); if (Z) { if (p.k.hfol) { Z.x = p.x; Z.y = p.y; Z.px = p.px; Z.py = p.py; } if (p.hp > 0 && cheb(Z, p) <= Z.r) p.hp = Math.min(p.mhp, p.hp + p.mhp * .015 * (p.way === 'mercy' ? PAL.mercy : 1) * dt); if ((Z.h -= dt) <= 0) { Z.h = 1; for (const m of NEAR(this, Z, Z.r)) { this.addFx('misc/halo', m.x, m.y, .25); this.palHit(m, .45, {boom:1}); } } }
      const w = p.well; if (w) { if (p.hp > 0) p.hp = Math.min(p.mhp, p.hp + p.mhp * .03 * PAL.mercy * dt); if ((w.n -= dt) <= 0) { w.n = 1; const l = NEAR(this, p, 4).filter(m => m.aggro).sort((a, b) => cheb(a, p) - cheb(b, p)).slice(0, 3); this.fx.push({ring:PAL.c, x:p.x, y:p.y, r:1.6, dur:.5, t:0}); if (l.length) snd('zap'); for (const m of l) { this.fx.push({beam:PAL.c, x:p.px, y:p.py - .3, x2:m.px, y2:m.py, dur:.3, t:0}); this.palHit(m, .45, {boom:1}); } } if ((w.t -= dt) <= 0) p.well = null; }
      const L = this.lampL; if (L && L.length) { const T = Math.max(0, this.legT('lamp') - 1); this.lampL = L.filter(q => (q.t -= dt) > 0); for (const q of this.lampL) { if (p.hp > 0 && cheb(q, p) <= 2) p.hp = Math.min(p.mhp, p.hp + p.mhp * .005 * dt); if ((q.n -= dt) <= 0) { q.n = .5; for (const m of this.legNear(q, 1)) this.legHurt('lamp', m, [.24, .3, .38][T], 'ljus'); } } }
    },
    // ---------- Legendariska vapen och vanliga slag ----------
    legHit(m) {
      o.legHit.call(this, m); const p = this.p; if (p.hp <= 0) return; if (this.isPal()) { this.litAdd(p.wings > 0 ? 2 : 1); if (p.wings > 0) { this.addFx('misc/halo', m.x, m.y, .25); for (const q of NEAR(this, p, 1)) this.palHit(q, .4, {boom:1}); } }
      const k = this.legNow(); if (!MY.includes(k)) return; const T = this.legT(k) - 1; if (T < 0) return; if (!this.legS || this.legS.k !== k) this.legS = {k, n:0, c:0}; const S = this.legS, c = LEG[k].c;
      if (k === 'lamp') { if (++S.n < (T > 1 ? 3 : 4)) return; S.n = 0; snd('fire'); this.lampL = [...(this.lampL || []), {x:m.x, y:m.y, map:this.map.id, t:6, n:.3}].slice(-3); this.fx.push({ring:c, x:m.x, y:m.y, r:1.5, dur:.4, t:0}); }
      if (k === 'scale') { if (++S.n < (T > 1 ? 3 : 4)) return; S.n = 0; const n = S.c || 0; S.c = 0; const q = m.hp > 0 ? m : this.legNear(p, 2)[0]; if (!q) return; snd('boom'); this.shake = Math.max(this.shake, .1 + n * .04); this.fx.push({beam:c, x:q.px, y:q.py - 3, x2:q.px, y2:q.py + .2, dur:.35, t:0}); this.addFx('misc/halo', q.x, q.y, .4); this.legHurt(k, q, [1.3, 1.6, 2][T] + n * [.25, .3, .38][T], 'ljus'); }
      if (k === 'wave') { if (++S.n < (T > 1 ? 4 : 5)) return; S.n = 0; const dx = m.px - p.px, dy = m.py - p.py, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, R = 5 + T; snd('quest'); snd('boom'); this.shake = Math.max(this.shake, .2); for (let j = -1; j < 2; j++) this.fx.push({beam:c, x:p.px - uy * j * .5, y:p.py + ux * j * .5, x2:p.px + ux * R - uy * j * .5, y2:p.py + uy * R + ux * j * .5, dur:.45, t:-Math.abs(j) * .06}); for (const q of this.legLine(ux, uy, R, 1.3)) this.legHurt(k, q, [1.1, 1.4, 1.75][T], 'ljus'); const cap = p.mhp * (PAL.over + p.k.ovh / 100); if ((p.ward || 0) < cap) { p.ward = Math.round(Math.min(cap, Math.max(0, p.ward || 0) + p.mhp * [.04, .05, .06][T])); p.wardT = Math.max(p.wardT || 0, 8); } }
      if (k === 'crown') { if (++S.n < 8) return; S.n = 0; const l = [...(m.hp > 0 ? [m] : []), ...this.legNear(p, 5, [m]).filter(q => q.aggro)].slice(0, 4 + T); snd('level'); this.shake = Math.max(this.shake, .3); this.fx.push({ring:c, x:p.x, y:p.y, r:4, dur:.7, t:0}); l.forEach((q, i) => this.later.push({t:.08 + i * .08, f:() => { if (q.hp <= 0) return; snd('boom'); this.fx.push({beam:c, x:q.px, y:q.py - 5, x2:q.px, y2:q.py + .2, dur:.45, t:0}, {ring:c, x:q.x, y:q.y, r:1.3, dur:.4, t:0}); this.legHurt(k, q, [1.7, 2.1, 2.65][T], 'ljus'); }})); const h = Math.round(p.mhp * [.04, .05, .06][T]); p.hp = Math.min(p.mhp, p.hp + h); this.text('+' + h, p.x, p.y, '#7dff8a', true); }
    },
    legOuch() { o.legOuch.call(this); if (this.legNow() !== 'scale' || !this.legT('scale')) return; if (!this.legS || this.legS.k !== 'scale') this.legS = {k:'scale', n:0, c:0}; if (this.legS.c < 5) { this.legS.c++; this.dirty = true; } },
    legLoad() { const k = this.legNow(); if (!MY.includes(k)) return o.legLoad.call(this); const t = this.legT(k); if (!t) return null; const s = this.legS && this.legS.k === k ? this.legS : {n:0}; return {k, c:LEG[k].c, lite:LEG[k].lite, n:s.n, max:{lamp:t > 2 ? 3 : 4, scale:t > 2 ? 3 : 4, wave:t > 2 ? 4 : 5, crown:8}[k]}; },
    enter(...a) { this.lampL = []; return oEnter.apply(this, a); },
    die(m) { this.p.lit = 0; this.p.well = null; this.p.wings = this.p.bulw = this.p.aeg = 0; return o.die.call(this, m); },
    start(d) { d.lit = 0; d.well = null; d.wings = d.bulw = d.aeg = 0; d.litN = Number.isInteger(d.litN) && d.litN > 0 ? d.litN : 0; this.lampL = []; palDead(); return o.start.call(this, d); },
    snap() { const s = o.snap.call(this); for (const k of ['lit', 'well', 'wings', 'bulw', 'aeg', 'litT']) delete s[k]; if (!s.litN) delete s.litN; return s; },
  });
}
