// The Orchard: den riktiga endgamen, under den första världen. Fem rader, stammen i mitten och fem årstider ovanpå berättelsen.
// Allt här är avvägt för hela Rebirth-setet: årstid 0 för delar utan steg, årstid 1 till 5 för delar på +1 till +5. Varje del som saknas gör trädet hungrigare.
// p.or = {s:årstid, m:högsta öppna årstid, k:{boss:bästa årstid + 1}, l:{rad:dödade innan grinden öppnas}, g:{ymp:rang}, on:[burna ympar], r:1 när roten väntar, t:1 när hjälten vet om stället}
'use strict';
const OR = {lvl:85, top:100, step:3, kills:10, miss:{take:.15, deal:.1}, ripe:180, ripen:.12, fruit:3, back:480, shard:2, two:1,
  hp:1.45, dmg:1.12, boss:4.6, bdmg:3.4, cls:{hunter:.55, necro:.8, paladin:1.45}, take:{warrior:1.4, paladin:1.25}, // mot en vanlig fiende och en slutboss i Shattered Worlds på samma level
  s:[[1, 1], [1.13, 1.1], [1.28, 1.21], [1.46, 1.36], [1.68, 1.53], [1.92, 1.72]]}; // hälsa och skada per årstid
const OR_S = [{n:'The Harvest', c:'#ff9a6a', d:'Made for a whole Rebirth set.'}, {n:'Spring', c:'#ff9ac8', d:'Everything you cut down has grown back.'}, {n:'Summer', c:'#ffd84a', d:'The fruit is heavy, and so are the blows.'}, {n:'Autumn', c:'#ff8a3a', d:'It has started to ripen for you.'}, {n:'Winter', c:'#a8dcff', d:'Nothing should be alive here. Everything is.'}, {n:'The Fifth Season', c:'#e060ff', d:'There is no word for it. Something under the tree is awake.'}];
Object.assign(GROUND, {or0:{s:'x/or_g0#', c:'#4a343a'}, or1:{s:'x/or_g1#', c:'#8a5068'}, or2:{s:'x/or_g2#', c:'#6a3a30'}, or3:{s:'x/or_g3#', c:'#5e4c26'}, or4:{s:'x/or_g4#', c:'#4c554e'}, or5:{s:'x/or_g5#', c:'#8896b4'}});
const OR_M = {
  // Blossom Row
  oflut: {n:'Gilded Flutter', row:0, s:'mon/animals/butterfly7', q:[.7, .9], int:1.1, spd:4.3, sight:8, pack:1, elem:'gift', res:{gift:.4,eld:1.25}},
  odrone:{n:'Drone Without a Queen', row:0, s:'mon/animals/killer_bee', q:[.85, .95], int:1.2, spd:4.1, sight:8, elem:'gift', leech:.15, res:{gift:0,is:1.25}, say:['Zzz. Is it you? Zzz. It is not you.']},
  owarden:{n:'Blossom Keeper', row:0, s:'mon/spriggan/spriggan_air_mage', q:[.85, .95], int:1.7, spd:3, sight:9, rng:6, keep:4, proj:'effect/magic_dart#', elem:'energi', res:{energi:.5,eld:1.25}, say:['Do not shake the branches.','It took a thousand years to flower.']},
  // The Cider Press
  omust: {n:'Must', row:1, s:'x/or_must', q:[1.3, .9], int:1.7, spd:2.6, sight:6, elem:'gift', boom:1, res:{gift:0,fysisk:.85,is:1.25}},
  ohand: {n:'Press Hand', row:1, s:'mon/nonliving/guardian_golem', q:[1.45, 1], int:1.9, spd:2.6, sight:7, res:{fysisk:.75,gift:0,energi:1.3}, slam:{r:1,cd:7,wind:1.1}, say:['FIRST PRESSING.','NOTHING IS WASTED.']},
  obott: {n:'Bottler', row:1, s:'mon/nonliving/spellforged_servitor', q:[.8, .95], int:1.7, spd:3, sight:9, rng:6, keep:4, proj:'effect/zap#', elem:'energi', res:{energi:.4,gift:0,is:1.2}, say:['A good year. A good world.']},
  // Windfall Hollow
  ohog:  {n:'Windfall Hog', row:2, s:'x/or_hog', q:[1.05, 1], int:1.3, spd:3.8, sight:8, pack:1, leech:.2, res:{gift:.5,eld:1.2}},
  oworm: {n:'Core Worm', row:2, s:'mon/animals/worm', q:[1.2, .95], int:1.6, spd:2.9, sight:7, elem:'gift', res:{gift:0,eld:1.3}, breath:{len:3,cd:7,wind:1,el:'gift',fx:'effect/cloud_poison#'}},
  obruis:{n:'Bruised World', row:2, s:'mon/demons/abomination_large', q:[1.55, 1], int:2, spd:2.3, sight:6, res:{fysisk:.8,gift:.3,eld:1.25}, slam:{r:1,cd:6,wind:1.1}, say:['We had oceans.','Somebody lived here. On me. In me.']},
  // The Grafting Sheds
  opatch:{n:'Patchwork Hero', row:3, s:'mon/nonliving/toenail_golem', q:[1.4, 1.05], int:1.8, spd:2.8, sight:7, res:{gift:0,mork:.7,eld:1.25}, slam:{r:1,cd:6,wind:1}, say:['Level ninety. Level ninety. Level ninety.','Whose arm is this?']},
  otry:  {n:'Second Attempt', row:3, s:'mon/demons/abomination_large3', q:[.95, 1], int:1.4, spd:3.5, sight:8, elem:'mork', res:{mork:.5,eld:1.25}, say:['The first one got away.']},
  owing: {n:'Borrowed Wings', row:3, s:'mon/demons/hellwing', q:[.8, .95], int:1.5, spd:3.8, sight:9, rng:5, keep:3, proj:'effect/drain#', elem:'mork', res:{mork:.4,ljus:1.2,energi:1.2}},
  // The Wintering
  ocrow: {n:'Winter Crow', row:4, s:'mon/animals/caustic_shrike', q:[.75, .95], int:1.1, spd:4.4, sight:9, pack:1, elem:'is', res:{is:.3,eld:1.3}},
  olast: {n:'Last Year\'s Hero', row:4, s:'mon/undead/skeletal_warrior', q:[1.3, 1.05], int:1.6, spd:3.1, sight:8, res:{gift:0,is:.5,eld:1.2}, slam:{r:1,cd:6,wind:1}, say:['I won. I am sure that I won.','Tell them I was close.']},
  ofrost:{n:'Frostbitten', row:4, s:'mon/demonspawn/gelid', q:[.85, .95], int:1.7, spd:3, sight:9, rng:6, keep:4, proj:'effect/frost#', elem:'is', res:{is:.1,eld:1.35}, say:['It stops hurting. That is the bad part.']},
  // Bossarna
  opoll: {n:'The Pollinator', row:0, boss:1, big:2.4, s:'mon/animals/ghost_moth', q:[.85, .95], int:1.4, spd:3.6, sight:12, elem:'gift', res:{gift:0,eld:1.2}, slam:{r:1,cd:5,wind:1,at:'player',fx:'effect/cloud_poison#'}, summon:{m:'oflut',n:2,cd:20}, phases:[{at:.7, do:'bloom', n:'In flower', t:'Pollen bursts around you, wave after wave. Keep to the gaps!', say:'HOLD STILL. YOU HAVE SOMETHING ON YOU.'}, {at:.35, do:'shade', n:'Under the wings', t:'Its wings cover one quarter at a time. Stay under them!', say:'SOMETHING LOVELY WILL GROW FROM THIS.', set:{int:.85}}], say:['It lands without a sound. The ground does not.']},
  opress:{n:'The Press', row:1, boss:1, big:2.4, s:'mon/unique/iron_giant', q:[1.05, 1.02], int:1.9, spd:2.6, sight:12, res:{fysisk:.8,gift:0,energi:1.2}, slam:{r:2,cd:6.5,wind:1.2}, phases:[{at:.7, do:'grid', n:'First turn', t:'The plates come down in stripes. Find the dark lane and stand in it!', say:'A WORLD IS NINE PARTS WATER.'}, {at:.35, do:'reap', n:'Second turn', t:'It presses from one side to the other. Run to the gap!', say:'AND ONE PART SCREAMING.', set:{int:.85}}], say:['THE PRESS IS NEVER EMPTY.']},
  orot:  {n:'Rot, the Patient', row:2, boss:1, big:2.5, s:'x/or_rot', q:[1.1, .98], int:1.7, spd:2.7, sight:12, elem:'gift', leech:.1, res:{gift:0,fysisk:.9,eld:1.25}, breath:{len:4,cd:7,wind:1,el:'gift',fx:'effect/cloud_poison#'}, phases:[{at:.7, do:'ripen', n:'Overripe', t:'Fruit falls around you. Break it before it bursts, or Rot drinks it!', say:'EVERYTHING COMES TO ME. I ONLY WAIT.'}, {at:.35, do:'flood', n:'It all runs together', t:'Find a pocket of air before the hollow fills!', say:'SOFT NOW. VERY SOFT.', set:{int:.85}}], say:['Take your time.']},
  ograft:{n:'The Grafter', row:3, boss:1, big:2.3, s:'mon/demons/executioner', q:[1, 1.03], int:1.5, spd:3.3, sight:12, elem:'mork', res:{mork:.4,eld:1.15}, slam:{r:1,cd:5,wind:1}, phases:[{at:.75, do:'mist', n:'A clean cut', t:'It steps out of the smoke next to you. Move when the blades rise!', say:'I ONLY NEED THE GOOD PARTS.'}, {at:.5, do:'wards', k:4, n:'Four spare hearts', t:'The Grafter is shielded. Break the Soul Wards!', say:'I KEPT THESE FOR AN OCCASION.'}, {at:.3, do:'reap', n:'Pruning', t:'The blades sweep the whole floor. Run to the gap!', say:'YOU WILL BE SOMEBODY\'S BEST ARM.', set:{int:.82}}], say:['Such a good set of hands. May I?']},
  oscare:{n:'The Scarecrow', row:4, boss:1, big:2.3, s:'mon/undead/jiangshi', q:[1.05, 1.05], int:1.6, spd:3.1, sight:12, elem:'is', res:{is:.3,gift:0,eld:1.25}, slam:{r:1,cd:5.5,wind:1,at:'player',fx:'effect/cloud_cold#'}, summon:{m:'ocrow',n:2,cd:18}, phases:[{at:.7, do:'pages', n:'Furrows', t:'Every other furrow freezes, then the rest. Step onto one that has just burned out!', say:'I WAS PUT HERE TO SCARE THE STARS AWAY.'}, {at:.35, do:'shade', n:'The long shadow', t:'Only its shadow is safe, and the shadow moves. Follow it!', say:'IT WORKED. LOOK HOW EMPTY IT IS.', set:{int:.82}}], say:['Straw. A coat. Somebody else\'s smile.']},
  ogard: {n:'The Gardener', trunk:1, boss:1, big:2.5, s:'mon/demons/reaper', q:[1.45, 1.08], int:1.5, spd:3.2, sight:14, elem:'mork', res:{mork:.5,gift:.5,eld:1.1}, slam:{r:1,cd:5,wind:1}, phases:[{at:.88, do:'reap', n:'The first cut', t:'The scythe sweeps the whole floor. Run to the gap!', say:'FOUR HUNDRED WORLDS. I NAMED EVERY ONE.'}, {at:.68, do:'ripen', n:'Ready for picking', t:'Break the fruit before it bursts, or the Gardener eats it!', say:'DID YOU THINK YOU WERE GROWING FOR YOURSELF?'}, {at:.48, do:'shade', n:'Evening', t:'Stay in the shadow of the tree. Follow it round!', say:'EVERY LEVEL. EVERY LITTLE NUMBER. RIPER.'}, {at:.28, do:'breathe', n:'The tree is thirsty', t:'When it breathes in, run away. When it breathes out, stand close!', say:'DRINK. THIS ONE IS NEARLY SWEET.'}, {at:.12, do:'reap', n:'The last cut', t:'Two cuts, one after the other. Find both gaps!', say:'WHO WILL TEND THEM, IF NOT ME?', set:{int:.8, arms:2}}], say:['You are early. You are not quite ripe.']},
  oroot: {n:'The Root', trunk:1, boss:1, big:3, s:'x/or_root', q:[1.6, 1.12], int:1.6, spd:2.6, sight:14, elem:'mork', res:{mork:.4,gift:0,eld:1.15}, slam:{r:2,cd:6.5,wind:1.2}, phases:[{at:.85, do:'roots', n:'It was under you all along', t:'Roots split the floor in lines. Stand between them!', say:'...'}, {at:.65, do:'arms', n:'Four hundred mouths', t:'It rises out of the ground. Move between the arms!', say:'...HUNGRY...'}, {at:.45, do:'ripen', n:'What it has eaten', t:'Break the fruit before the Root drinks it!', say:'...STILL HUNGRY...'}, {at:.25, do:'flood', n:'Sap', t:'Find a pocket of air before the trunk fills!', say:'...YOU HAVE COME SO FAR FOR THIS...'}, {at:.1, do:'reap', n:'The Hunger itself', t:'Two sweeps, one after the other. Find both gaps. End it!', say:'...DO NOT STOP. NOBODY EVER STOPS...', set:{int:.8, arms:2}}], say:['The floor of the world opens one eye.']},
  ofruit:{n:'Ripe Fruit', fr:1, s:'x/or_fruit', q:[.013, 0], int:9, spd:0, sight:0, still:1, res:{}},
};
const OR_ROWS = [
  {k:'opoll', n:'Blossom Row', at:[15, 66], c:'#ff9ac8', t:'It smells of honey, and of something under the honey.'}, {k:'opress', n:'The Cider Press', at:[13, 30], c:'#ff8a6a', t:'What do you think it is that they drink?'},
  {k:'orot', n:'Windfall Hollow', at:[49, 11], c:'#d8b84a', t:'The worlds that fell before anybody picked them.'}, {k:'ograft', n:'The Grafting Sheds', at:[85, 30], c:'#a8c8b0', t:'Every hero who came this far is still here. In a way.'},
  {k:'oscare', n:'The Wintering', at:[83, 66], c:'#a8dcff', t:'The oldest row. It has not been spring here for a very long time.'}];
const OR_C = [49, 40], OR_CAMP = [49, 78], OR_B = [...OR_ROWS.map(r => r.k), 'ogard', 'oroot'], OR_R = 8, OR_TR = 9;
OR_ROWS.forEach((r, i) => r.m = Object.keys(OR_M).filter(k => OR_M[k].row === i && !OR_M[k].boss));
for (const [k, d] of Object.entries(OR_M)) { Object.assign(d, {orch:1, lvl:OR.lvl, hp:100, dmg:[10, 14], xp:1, gold:[1, 2], loot:d.fr ? [] : d.boss ? [['hp3', 1], ['mp3', 1], ['hp3', 1], ['gem', 1]] : [['hp3', .13], ['mp3', .1], ['gem', .06]]}); if (d.slam) d.slam.dmg = 20; if (d.breath) d.breath.dmg = 20; MONSTERS[k] = d; if (!d.fr) MAT_OF[k] = ['hide', 'iron', 'hide', 'bone', 'bone'][d.row] || 'bone'; }
COLLECT.orch = {n:'The Orchard', w:'Under the first world', wk:1, night:1, m:[...OR_ROWS.flatMap(r => r.m), ...OR_B], b:{eb:4}, t:'Deal #% more damage to elites and bosses'};
ZONES.orchard = ['The Orchard', 'level 85 and up']; PARENT.orchard = 'base'; if (typeof MAP_ZONES !== 'undefined') MAP_ZONES.orchard = [...OR_ROWS.map(r => [r.at[0], r.at[1]]), OR_C, [49, 74]];
NPCS.orfirst = {n:'The First', tag:'The First', s:'x/first', win:'orch', hi:'You came down after me. Nobody ever does that.'};
NPCS.orpell = {n:'Pell, Who Stayed', tag:'Pell', s:'mon/unique/psyche', win:'shop', sells:['hp3', 'mp3', 'scroll'], hi:'I got this far once. Then I looked up, sat down, and started brewing.'};
// Ympar: en per boss. Rangen är årstiden man tog den i, och den växer när man tar en bättre
const GRAFTS = {
  opoll: {n:'Pollen Graft', icon:'item/misc/misc_phial', b:{crit:4, critd:14}}, opress:{n:'The Press Screw', icon:'item/misc/misc_disc', b:{def:11, hp:7}}, orot:{n:'Patient Core', icon:'x/or_fruit', b:{hp:9, khp:1.5}},
  ograft:{n:'A Borrowed Hand', icon:'item/misc/misc_fan', b:{haste:7, cdr:4}}, oscare:{n:'Straw Heart', icon:'item/misc/misc_deck', b:{low:16, dodge:4}}, ogard:{n:'The Last Pruning', icon:'item/weapon/scythe1', b:{dmg:12, spell:12, eb:8}}, oroot:{n:'The First Seed', icon:'item/misc/misc_orb2', b:{dmg:9, spell:9, hp:8, haste:4}},
};
const GR_T = {crit:'+#% critical chance', critd:'Critical hits deal #% more damage', def:'+#% armor', hp:'+#% maximum health', khp:'Each kill restores #% of your health', haste:'+#% attack speed', cdr:'Skills are ready #% sooner', low:'Take #% less damage below 35% health', dodge:'Dodge #% more attacks', dmg:'+#% weapon and spell damage', eb:'Deal #% more damage to elites and bosses'};
const PAGE0 = NOTES.length;
NOTES.push(
  {t:'Page 1: The Missing Page', d:'This is the page I folded and kept. I did not invent the System. I found it. A seed the size of a fist, on a dead hill, and when I picked it up it told me what level I was.'},
  {t:'Page 2: Blossom', d:'I planted it. That is the part I left out. I was so pleased. It grew with me: a leaf for every level. I thought the leaves were for me.'},
  {t:'Page 3: First Pressing', d:'It asked for one more machine, on one more hill. It was always very polite. It never said what the machines were sending back.'},
  {t:'Page 4: Windfall', d:'Some worlds stop before they are ripe. They go quiet, and small, and happy. The tree drops those. I have come to think that they are the only ones who won.'},
  {t:'Page 5: The Sheds', d:'I met the Gardener here. It has my hands. I asked where it got them, and it said: from you, the first time. You do not remember, because I also took that.'},
  {t:'Page 6: Snow', d:'The Hunger is not a sickness that heroes get. It is the tree, tasting. When you want one more level at three in the morning, that is not you.'},
  {t:'Page 7: What Does Not Burn', d:'It eats strength. All of it, any kind. There is only one thing it has ever spat out: ash. So burn first, whoever you are. Burn, and get up again, and then come and see me.'},
);
if (typeof JR !== 'undefined') JR.push({n:'The Orchard', c:'What the seed was, and who has been tending it.', a:PAGE0, b:PAGE0 + 7, t:'pages', if:() => G.orKnown()});
const orB = (p, k) => p.or && p.or.k && p.or.k[k] || 0;
TITLES.push(
  {id:'pages', n:'Reader of the Missing Page', d:'Find all seven pages in the Orchard', ok:p => (p.notes || []).filter(i => i >= PAGE0 && i < PAGE0 + 7).length >= 7, at:{main:15, vit:10}},
  {id:'unpicked', n:'Unpicked', d:'Defeat the Gardener', ok:p => orB(p, 'ogard') > 0, at:{main:40, vit:25}},
  {id:'orspr', n:'First Thaw', d:'Defeat the Gardener in Spring', ok:p => orB(p, 'ogard') > 1, at:{main:15, vit:10}}, {id:'orsum', n:'Long Light', d:'Defeat the Gardener in Summer', ok:p => orB(p, 'ogard') > 2, at:{main:20, vit:14}},
  {id:'oraut', n:'The Windfall', d:'Defeat the Gardener in Autumn', ok:p => orB(p, 'ogard') > 3, at:{main:25, vit:18}}, {id:'orwin', n:'What Winter Could Not Keep', d:'Defeat the Gardener in Winter', ok:p => orB(p, 'ogard') > 4, at:{main:35, vit:24}},
  {id:'orfif', n:'The Fifth Season', d:'Defeat the Gardener in the Fifth Season', ok:p => orB(p, 'ogard') > 5, at:{main:50, vit:35}},
  {id:'orroot', n:'The Hunger\'s End', d:'Tear up the Root', ok:p => orB(p, 'oroot') > 0, at:{main:100, vit:70}},
  {id:'orfast', n:'Before It Could Ripen', d:'Defeat the Gardener in Winter or later before it ripens', ok:p => p.or && p.or.f, at:{main:30, vit:20}},
);

// ---------- Kartan ----------
function buildOrchard() {
  const W = 98, H = 88, m = new GMap('orchard', 'The Orchard', W, H, 'or0', true), R = rngFrom(4711), a = new Uint8Array(W * H), at = (x, y) => a[y * W + x], [CX, CY] = OR_C, [KX, KY] = OR_CAMP, D = (x, y, [p, q]) => Math.hypot(x - p, y - q); Object.assign(m, {orch:1, lit:1, notes:[], chests:[], lvl:OR.lvl, song:'orchard', gates:{}});
  const dig = (x, y, v = 0) => { if (x > 1 && y > 1 && x < W - 2 && y < H - 2) a[y * W + x] = v; }, all = f => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) f(x, y); };
  let c = a.map((_, i) => { const x = i % W, y = i / W | 0; return x < 2 || y < 2 || x > W - 3 || y > H - 3 || R() < .4 ? 1 : 0; }); for (let n = 0; n < 5; n++) c = c.map((_, i) => { const x = i % W, y = i / W | 0; if (x < 2 || y < 2 || x > W - 3 || y > H - 3) return 1; let q = 0; for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) q += c[i + j * W + k]; return q > 4 ? 1 : 0; }); a.set(c);
  const line = (x0, y0, x1, y1, f) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2); for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); for (let q = -1; q < 2; q++) for (let r = -1; r < 2; r++) f(x + q, y + r); } };
  all((x, y) => { if (D(x, y, OR_CAMP) < 6.5 || Math.abs(D(x, y, OR_C) - 18) < 2) dig(x, y); }); line(KX, KY, CX, CY + 18, (x, y) => dig(x, y)); for (const r of OR_ROWS) { const d = D(...r.at, OR_C), ux = (CX - r.at[0]) / d, uy = (CY - r.at[1]) / d; line(...r.at, CX - ux * 18, CY - uy * 18, (x, y) => dig(x, y)); }
  const room = (k, [X, Y], r, wide, tx, ty) => { const door = []; all((x, y) => { const d = D(x, y, [X, Y]); if (d <= r) dig(x, y); else if (d <= r + wide) dig(x, y, 1); }); line(X, Y, tx, ty, (x, y) => { const d = D(x, y, [X, Y]); if (d <= r + wide + 1.5) dig(x, y); if (d > r + .2 && d <= r + 1.7 && !door.some(q => q[0] === x && q[1] === y)) door.push([x, y]); }); m.gates[k] = {x:X, y:Y, r, door}; };
  for (const r of OR_ROWS) { const d = D(...r.at, OR_C); room(r.k, r.at, OR_R, 2.2, r.at[0] + (CX - r.at[0]) / d * 13, r.at[1] + (CY - r.at[1]) / d * 13); } room('ogard', OR_C, OR_TR, 3, CX, CY + 15);
  const near = (x, y) => { let b = [1e9]; OR_ROWS.forEach((r, i) => { const d = D(x, y, r.at) + vnoise2(x, y) * 6; if (d < b[0]) b = [d, i]; }); return b[1]; }, camp = (x, y) => D(x, y, OR_CAMP) < 9 + vnoise2(x, y) * 3, core = (x, y) => D(x, y, OR_C) < OR_TR + 3.2; m.rowAt = near;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) m.set(x, y, at(x, y) ? 'or0' : 'or1'); all((x, y) => { m.b[m.i(x, y)] = at(x, y) ? 2 : 0; }); const seen = m.reach(KX, KY);
  all((x, y) => { const g = core(x, y) || camp(x, y) ? 'or0' : 'or' + (near(x, y) + 1), wall = !seen[m.i(x, y)]; m.set(x, y, g); if (wall) m.put(x, y, core(x, y) ? 'x/or_bark#' : 'x/or_t' + (near(x, y) + 1), 2); });
  m.zone = (x, y) => camp(x, y) ? {n:'The Last Fire', l:'safe haven', safe:1} : {n:core(x, y) ? 'The Trunk' : OR_ROWS[near(x, y)].n, l:`level ${m.lvl}`};
  m.start = {x:KX, y:KY}; m.portals = [{x:KX - 4, y:KY + 2, to:'base', s:'dngn/gateways/portal_rotated', n:'Back to the Lantern'}]; m.npcs = [{id:'orfirst', x:KX - 3, y:KY - 2}, {id:'orpell', x:KX + 4, y:KY}]; m.put(KX, KY - 3, 'x/fire#', 1); m.put(KX + 5, KY - 1, 'x/crate', 1); m.put(KX + 5, KY + 1, 'item/misc/misc_lantern', 1);
  all((x, y) => { if (x % 5 === 2 && y % 4 === 1 && !camp(x, y) && !core(x, y) && D(x, y, OR_CAMP) > 10 && Math.abs(D(x, y, OR_C) - 18) > 2.6 && Math.abs(x - KX) > 2 && !OR_ROWS.some(r => D(x, y, r.at) < OR_R + 5) && R() < .8 && [-1, 0, 1].every(j => [-1, 0, 1].every(k => seen[m.i(x + k, y + j)] && !m.solid(x + k, y + j)))) m.put(x, y, 'x/or_t' + (near(x, y) + 1), 1); }); // träden står i led
  const arena = (x, y) => D(x, y, OR_C) < OR_TR + 4 || OR_ROWS.some(r => D(x, y, r.at) < OR_R + 3), spot = (ok, gap) => { for (let g = 0; g < 9000; g++) { const x = R() * W | 0, y = R() * H | 0; if (seen[m.i(x, y)] && !m.solid(x, y) && D(x, y, OR_CAMP) > 13 && !arena(x, y) && ok(x, y) && !m.spawns.some(s => Math.abs(s.x - x) + Math.abs(s.y - y) < gap) && !m.notes.some(s => s.x === x && s.y === y)) return [x, y]; } return null; };
  OR_ROWS.forEach((r, i) => { const f = spot((x, y) => near(x, y) === i && Math.abs(D(x, y, OR_C) - 18) > 3, 0); if (f) m.notes.push({x:f[0], y:f[1], i:PAGE0 + 1 + i}); for (let n = 0; n < 13; n++) { const q = spot((x, y) => near(x, y) === i, n < 9 ? 5 : 4); if (q) m.spawn(r.m[n % 3], ...q).row = i; } m.spawn(r.k, ...r.at); });
  m.notes.push({x:KX, y:KY - 9, i:PAGE0}, {x:CX, y:CY - 7, i:PAGE0 + 6}); m.spawn('ogard', ...OR_C); m.spawn('oroot', ...OR_C); m.exits = {}; return m;
}

// ---------- Nya grepp ----------
Object.assign(SPEC, {
  // En lie som sveper över hela golvet. Bara luckan går fri. Med två armar kommer ett andra svep på tvären
  reap:{cd:8.5, slam:5, f(m, hot) {
    const p = G.p, {x, y} = m, N = 8, one = (t0, turn) => { const back = Math.random() < .5 ? 1 : -1, g = Math.max(-N + 1, Math.min(N - 1, (turn ? p.x - x : p.y - y) + rint(-4, 4))); for (let i = -N; i <= N; i++) G.later.push({t:t0 + (i + N) * .11, f:() => { if (m.hp <= 0 || !m.aggro) return; const l = []; for (let j = -N; j <= N; j++) if (Math.abs(j - g) > 1) l.push(turn ? [x + j, y + i * back] : [x + i * back, y + j]); G.hazard(l, 1.25, hot * 1.4, 'fysisk', m, 'effect/cloud_calc_dust#'); }}); G.later.push({t:t0, f:() => { if (m.hp > 0) G.pockets = [{x:turn ? x + g : p.x, y:turn ? p.y : y + g, r:1.6, t:G.time + 2.9}]; }}); };
    m.wind = 1; G.text('raises the blade', x, y - 1, '#ffb0a0', true); one(.02, Math.random() < .5); if ((m.d.arms || 1) > 1) one(3.6, Math.random() < .5);
  }},
  // Mogen frukt runt hjälten: slå sönder den i tid, annars brister den och bossen dricker
  ripen:{cd:15, slam:3, f(m) { const p = G.p; for (let i = 0; i < 3; i++) { const l = G.around(p.x, p.y, 4).filter(([x, y]) => cheb({x, y}, p) >= 2 && G.free(x, y) && G.map.los(p.x, p.y, x, y)); if (!l.length) return; const [x, y] = l[rint(0, l.length - 1)], o = G.spawnAt({m:'ofruit', x, y}); if (o) Object.assign(o, {minion:true, sp:{x, y}, aggro:true, seen:99, rip:9, own:m}); } G.text('the fruit falls', m.x, m.y - 1, '#ffc06a', true); snd('quest'); }},
  // Fyra fjärdedelar: en ligger i skugga och är trygg, och skuggan flyttar sig ett steg i taget
  shade:{cd:9.5, slam:7, f(m, hot) {
    const p = G.p, Q = [[1, 1], [-1, 1], [-1, -1], [1, -1]], {x, y} = m, dir = Math.random() < .5 ? 1 : 3, q0 = Q.findIndex(([a, b]) => (p.x - x) * a >= 0 && (p.y - y) * b >= 0); m.wind = 1;
    for (let n = 0; n < 3; n++) G.later.push({t:.02 + n * 2, f:() => { if (m.hp <= 0 || !m.aggro || p.hp <= 0) return; const [a, b] = Q[(Math.max(0, q0) + dir * (n + 1)) % 4]; G.hazard(G.around(x, y, 9, true).filter(([i, j]) => !((i - x) * a > 0 && (j - y) * b > 0)), 1.95, hot * 1.5, m.d.elem, m, 'effect/cloud_black_smoke'); G.pockets = [{x:x + a * 3, y:y + b * 3, r:2.6, t:G.time + 2}]; }});
  }},
});

{
  const o = {}; for (const k of ['build', 'enter', 'tune', 'eliteFor', 'over', 'spawnAt', 'kill', 'rbPerks', 'hurt', 'hurtP', 'setPiece', 'openPortal', 'opened', 'tick', 'start', 'snap', 'today', 'folSpec', 'wbTick', 'resetBoss']) o[k] = G[k]; const goal = typeof View !== 'undefined' ? View.goal : null, gate = 'dngn/doors/sealed_door';
  Object.assign(G, {
    build(...a) { const r = o.build.apply(this, a), b = this.maps.base; this.maps.orchard = buildOrchard(); b.portals.push({x:25, y:12, to:'orchard', if:'orchard', s:'dngn/gateways/starry_portal', n:'The way down'}); if (this.jrAt) for (const q of this.maps.orchard.notes) this.jrAt[q.i] = {map:'orchard', x:q.x, y:q.y}; return r; },
    // Öppnar när The First har besegrats, i vilket liv som helst, och hjälten är tillräckligt hög
    orKnown() { return (this.p.kills.first || 0) > 0 || !!this.p.killed.first; }, orOpen() { return this.orKnown() && this.p.lvl >= OR.lvl; },
    openPortal(t) { return t.if === 'orchard' ? this.orOpen() : o.openPortal.call(this, t); },
    opened() { const l = o.opened.call(this); if (this.orOpen()) l.push('orchard'); return l; },
    orInit() { const p = this.p; if (!p.or) p.or = {s:0, m:0, k:{}, l:{}, g:{}, on:[], r:0}; return p.or; },
    noteN() { return NOTES.length - (this.orKnown() ? 0 : 7); },
    orLvl() { return Math.max(OR.lvl, Math.min(OR.top, this.p.lvl)); }, orS() { return this.p.or ? this.p.or.s : 0; },
    orMiss() { return Math.max(0, 4 - (this.p.sets && this.p.sets[RBN_SET(this.p.cls)] || 0)); }, // delar av Rebirth-setet som saknas
    orHas(k) { return orB(this.p, k) > this.orS(); }, // besegrad i den här årstiden
    // Varför en grind är stängd, eller null när den är öppen
    orLock(i) {
      const q = this.orInit(); if (i > 4) { const left = OR_ROWS.filter(r => !this.orHas(r.k)).length; return left ? `Five locks hold the trunk shut. ${left} left.` : this.p.lvl < this.orNeed(5) && !orB(this.p, 'ogard') ? `The trunk opens at level ${this.orNeed(5)}.` : null; }
      const r = OR_ROWS[i]; if (orB(this.p, r.k)) return null; if (i && !orB(this.p, OR_ROWS[i - 1].k)) return `${MONSTERS[OR_ROWS[i - 1].k].n} holds this gate.`; if (this.p.lvl < this.orNeed(i)) return `This gate opens at level ${this.orNeed(i)}.`; const n = OR.kills - (q.l[i] || 0); return n > 0 ? `Defeat ${n} more in ${r.n} to open the gate.` : null;
    },
    orNeed(i) { return OR.lvl + OR.step * i; },
    orNext() { const i = OR_ROWS.findIndex(r => !this.orHas(r.k)); return i >= 0 ? i : !this.orHas('ogard') || this.orInit().r ? 5 : -1; },
    orBossK(i) { return i < 5 ? OR_ROWS[i].k : this.orInit().r ? 'oroot' : 'ogard'; },
    // ---------- Kartan följer årstiden ----------
    orGate(k, open) { const M = this.maps.orchard; for (const [x, y] of M.gates[k].door) { if (!open && this.map === M) { const u = [this.p, ...this.mons].find(a => a.x === x && a.y === y); if (u) { const f = this.orIn(k); this.occ.delete(M.i(x, y)); Object.assign(u, {x:f[0], y:f[1], px:f[0], py:f[1], mv:null, path:null}); this.occ.set(M.i(...f), u); } } const s = open ? '' : gate; if (M.o[M.i(x, y)] !== s) M.put(x, y, s, open ? 0 : 2); } M.gates[k].open = !!open; },
    orIn(k) { const q = this.maps.orchard.gates[k], d = q.door[0], n = Math.hypot(d[0] - q.x, d[1] - q.y); return this.freeNear(Math.round(q.x + (d[0] - q.x) / n * (q.r - 2)), Math.round(q.y + (d[1] - q.y) / n * (q.r - 2))) || [q.x, q.y]; },
    orGates() { OR_ROWS.forEach((r, i) => this.orGate(r.k, !this.orLock(i))); this.orGate('ogard', !this.orLock(5)); },
    enter(id, ...a) {
      if (id === 'orchard') { const M = this.maps.orchard, q = this.orInit(); this.cache = {}; M.lvl = this.orLvl(); for (const s of M.spawns) if (s.m === 'ogard') s.off = q.r; else if (s.m === 'oroot') s.off = !q.r; this.orFight = null; } const r = o.enter.call(this, id, ...a);
      if (id === 'orchard') { this.orGates(); const p = this.p; if (this.zone === null && zoneAt(this.map, p.x, p.y).safe) { p.hp = p.mhp; p.mp = p.mmp; } } return r;
    },
    spawnAt(s, ...a) { return s.off ? undefined : o.spawnAt.call(this, s, ...a); },
    orSeason(n) { const q = this.orInit(); if (this.map.id !== 'orchard' || !(n >= 0 && n <= q.m) || this.mons.some(m => m.aggro)) return false; q.s = n; q.r = n === 5 && orB(this.p, 'ogard') > 5 && orB(this.p, 'oroot') < 6 ? 1 : 0; for (const s of this.map.spawns) s.at = 0; const [x, y] = [this.p.x, this.p.y]; this.enter('orchard', x, y); snd('door'); this.sys(OR_S[n].n, [OR_S[n].d, n ? `Made for a whole Rebirth set at +${n}.` : 'The Orchard as you first saw it.']); this.save(); return true; },
    over(b) { return this.map && this.map.orch ? 0 : o.over.call(this, b); },
    eliteFor(s) { if (!this.map || !this.map.orch) return o.eliteFor.call(this, s); if (MONSTERS[s.m].boss || MONSTERS[s.m].fr || !this.map.spawns.includes(s)) return null; if (s.el === undefined) s.el = Math.random() < .12 ? Object.keys(ELITES)[rint(0, Object.keys(ELITES).length - 1)] : null; return s.el; },
    tune(k, lvl, el) {
      const b = MONSTERS[k]; if (!b.orch) return o.tune.call(this, k, lvl, el); const L = this.orLvl(), S = this.orS(), C = this.cache || (this.cache = {}), id = 'or' + k + L + '*' + S + (el || ''); if (C[id]) return C[id];
      const d = {...o.tune.call(this, k, L, el)}, f = this.dgRef(L), B = !!b.boss, lap = this.laps(), [sh, sd] = OR.s[S], hp = 1 / (1 + RB.hp * lap) * sh, dm = (B ? f.bdmg * OR.bdmg : f.dmg * OR.dmg) / (1 + RB.dmg * lap) * sd * b.q[1]; // varven räknas inte här: bara setet och årstiden
      d.hp = Math.round((B || b.fr ? f.bhp * OR.boss : f.hp * OR.hp) * hp * b.q[0] * (el ? 2 : 1)); d.dmg = [dm * .84 * (el ? 1.15 : 1), dm * 1.16 * (el ? 1.15 : 1)]; for (const a of ['slam', 'breath']) if (b[a]) d[a] = {...b[a], dmg:dm * 2.1}; if (b.boom) d.boom = dm * 1.8; d.res = b.res || {};
      d.xp = Math.round(xpNeed(L) * (b.fr ? 0 : B ? b.trunk ? .3 : .15 : .017) * (el ? 3 : 1)); d.gold = b.fr ? [0, 0] : B ? [L * 90, L * 140] : [L * 3 * (el ? 3 : 1), L * 7 * (el ? 3 : 1)]; return C[id] = d;
    },
    setPiece(sl, t, ...a) { return o.setPiece.call(this, sl, this.map && this.map.orch ? this.worldTier(this.map.lvl) : t, ...a); },
    // ---------- Striden ----------
    hurt(m, amt, ...a) { return o.hurt.call(this, m, this.map.orch ? amt * (1 - OR.miss.deal * this.orMiss()) * (OR.cls[this.p.cls] || 1) : amt, ...a); },
    orRipe(m) { return m && m.orT > OR.ripe ? 1 + OR.ripen * Math.ceil((m.orT - OR.ripe) / 10) : 1; },
    hurtP(amt, el, m, ...a) { const p = this.p; if (!this.map.orch) return o.hurtP.call(this, amt, el, m, ...a); const d = p.def, q = d * WLVL / this.map.lvl; p.def = q > 200 ? 200 + (q - 200) * .15 : q; try { return o.hurtP.call(this, amt * (1 + OR.miss.take * this.orMiss()) * (OR.take[this.p.cls] || 1) * this.orRipe(m), el, m, ...a); } finally { p.def = d; } }, // samma regel för rustning som i världarna
    resetBoss(m, ...a) { m.orT = 0; return o.resetBoss.call(this, m, ...a); },
    orFall(m) { // The First bär tillbaka hjälten till elden. Varken erfarenhet eller guld går förlorat
      const p = this.p, r = this.orRipe(m) > 1; Object.assign(p, {hp:p.mhp, mp:p.mmp, poison:0, slow:0, combat:0}); this.enter('orchard', OR_CAMP[0], OR_CAMP[1]); p.ax = p.x; p.ay = p.y; p.am = 'orchard'; snd('dead'); this.shake = .5; const n = this.orMiss();
      this.sys('The First carries you back', [m && m.d ? `${m.d.n} is still standing.` : 'It could have been worse.', n ? `You are missing ${n} ${n > 1 ? 'pieces' : 'piece'} of your Rebirth set. The tree tastes it.` : r ? 'It had ripened. Next time, end it sooner.' : 'You lose nothing here but time.']); this.save();
    },
    orTick(dt) {
      const M = this.map, p = this.p; for (const m of [...this.mons]) {
        if (m.k === 'ofruit' && m.rip !== undefined) { if ((m.rip -= dt) <= 0 || !(m.own && m.own.hp > 0 && m.own.aggro)) { const b = m.own, late = m.rip <= 0 && b && b.hp > 0; m.hp = 0; this.occ.delete(M.i(m.x, m.y)); this.mons.splice(this.mons.indexOf(m), 1); if (p.tgt === m) p.tgt = null; if (late) { const h = Math.round(b.mhp * .03); b.hp = Math.min(b.mhp, b.hp + h); this.text('+' + h, b.x, b.y, '#7dff8a', true); this.hazard(this.around(m.x, m.y, 2, true), .7, b.d.dmg[1] * 1.3, 'gift', b, 'effect/cloud_poison#'); snd('boom'); } } continue; }
        if (!m.d.boss || !OR_B.includes(m.k)) continue; if (!m.aggro) { m.orT = 0; m.orW = 0; continue; } const was = m.orT || 0; m.orT = was + dt; if (was <= OR.ripe && m.orT > OR.ripe) { m.tip = 'It has ripened, and it hits harder every moment. End it!'; m.tipT = this.time + 6; this.shake = .5; snd('boss'); this.text('ripe', m.x, m.y - 1, '#ff6a4a', true); }
      }
      // Grinden stängs bakom hjälten medan bossen slåss
      const f = this.orFight, near = f && this.mons.find(m => m.k === f.b && m.hp > 0 && m.aggro); if (f && !near) { this.orFight = null; this.orGates(); }
      if (!this.orFight) for (const [k, q] of Object.entries(M.gates)) if (q.open && Math.hypot(p.x - q.x, p.y - q.y) <= q.r - .5) { const b = this.mons.find(m => m.d.boss && m.aggro && m.hp > 0 && Math.hypot(m.x - q.x, m.y - q.y) <= q.r + 1 && OR_B.includes(m.k)); if (b) { this.orFight = {b:b.k, k}; if (this.pet && Math.hypot(this.pet.x - q.x, this.pet.y - q.y) > q.r) { const s = this.freeNear(p.x, p.y); if (s) Object.assign(this.pet, {x:s[0], y:s[1], px:s[0], py:s[1], mv:null}); } this.orGate(k, false); snd('door'); this.say('The gate grows shut behind you.', '#ff9a8a'); } }
      const L = this.orLvl(); if (M.lvl !== L && !this.mons.some(m => m.aggro)) { M.lvl = L; this.cache = {}; for (const m of this.mons) if (m.sp && m.hp === m.mhp && !m.minion) { m.d = this.difUp(this.tune(m.k, 0, m.d.el), m.df || 0); m.hp = m.mhp = m.d.hp; } this.orGates(); }
      // En stängd grind säger varför
      const g = Object.entries(M.gates).find(([, q]) => !q.open && !this.orFight && q.door.some(([x, y]) => cheb({x, y}, p) <= 1)), t = g && this.orLock(g[0] === 'ogard' ? 5 : OR_ROWS.findIndex(r => r.k === g[0])); if (t && this.orSaid !== t) this.say(t, '#ffb08a'); this.orSaid = t || (g ? this.orSaid : null);
    },
    tick(dt, ...a) { const r = o.tick.call(this, dt, ...a); if (this.on && !this.paused && this.p && this.map.orch) this.orTick(dt); return r; },
    kill(m) {
      const M = this.map, q = this.p.or, b = M.orch && OR_B.includes(m.k) && !m.minion, T = m.orT || 0; if (b && m.k === 'ogard' && q.s >= 4 && T <= OR.ripe) q.f = 1; const r = o.kill.call(this, m); if (!M.orch || !q || this.map !== M) return r;
      if (b) { for (const f of this.mons.filter(x => x.k === 'ofruit')) f.rip = -1, f.own = null; if (m.sp) m.sp.at = this.time + OR.back; this.orWin(m, T); } else if (!m.minion && m.sp && m.sp.row !== undefined) { const i = m.sp.row, was = this.orLock(i); q.l[i] = Math.min(OR.kills, (q.l[i] || 0) + 1); if (was && !this.orLock(i)) { this.orGates(); snd('door'); this.say(`The gate to ${MONSTERS[OR_ROWS[i].k].n} is open.`, '#8fe88f'); } } this.dirty = true; return r;
    },
    orWin(m, T) { // frukten, fjädern och ympen
      const p = this.p, q = this.orInit(), k = m.k, S = q.s, had = q.k[k] || 0, first = had <= S, out = []; if (first) { q.k[k] = S + 1; const h = p.mhp; this.recalc(); p.hp += Math.max(0, p.mhp - h); out.push(`You eat the fruit it was guarding. +${OR.fruit * (S + 1 - had)} ${ATTR[MAIN[p.cls]].n}, for good.`); }
      const g = q.g[k] || 0; if (first || g < S + 1 && Math.random() < .5) { if (g < S + 1) { q.g[k] = S + 1; if (!g && q.on.length < this.orSlots()) q.on.push(k); this.recalc(); out.push(`${GRAFTS[k].n}, rank ${S + 1}. See the First by the fire.`); } } if (p.rbn && this.rbnOpen()) { if (first) this.rbnAdd(k === 'oroot' ? 5 : 1, `${m.d.n} was sitting on it.`, m); else this.rbnShard(OR.shard, m); }
      if (first || Math.random() < .4) { const it = this.setPiece(SET_SLOTS, 0, m.d.lvl); if (it) this.drop(m, it); }
      if (k === 'ogard') { if (S === 5 && orB(p, 'oroot') < 6) { q.r = 1; this.later.push({t:4, f:() => this.orRise()}); this.say('The floor is moving.', '#ff9a8a'); } if (q.m < Math.min(5, S + 1)) { q.m = S + 1; out.push(`A new season is open: ${OR_S[S + 1].n}.`); } } if (k === 'oroot') q.r = 0;
      this.titles(null); if (out.length) this.sys(`${m.d.n} has fallen`, out); this.orGates(); if (first && (k === 'oroot' || k === 'ogard' && !S)) { this.orEnd = k; this.event && this.event('orend'); } this.save();
    },
    orRise() { const M = this.map; if (!M.orch || !this.orInit().r || this.mons.some(m => m.k === 'oroot')) return; const p = this.p; p.hp = p.mhp; p.mp = p.mmp; for (const s of M.spawns) if (s.m === 'ogard') s.off = 1; else if (s.m === 'oroot') { s.off = 0; s.at = 0; const m = this.spawnAt(s); if (m) { m.aggro = true; m.seen = 6; m.wind = 2; this.yell(m); } } this.shake = .8; snd('boss'); },
    // ---------- Ymparna och frukten ----------
    orSlots() { return orB(this.p, 'ogard') ? 2 : 1; }, orFruit() { const k = this.p.or && this.p.or.k; return k ? OR_B.reduce((s, b) => s + (k[b] || 0) - (b === 'oroot' && k[b] ? 5 : 0), 0) : 0; },
    grB(k, r = this.p.or.g[k] || 1) { return Object.fromEntries(Object.entries(GRAFTS[k].b).map(([q, v]) => [q, Math.round(v * (1 + .2 * (r - 1)) * 10) / 10])); },
    grText(k, r) { return Object.entries(this.grB(k, r)).filter(([q]) => q !== 'spell').map(([q, v]) => GR_T[q].replace('#', v)); },
    grWear(k) { const q = this.p.or; if (!q || !q.g[k]) return false; if (q.on.includes(k)) q.on = q.on.filter(x => x !== k); else { while (q.on.length >= this.orSlots()) q.on.shift(); q.on.push(k); } snd('click'); const p = this.p; this.recalc(); p.hp = Math.min(p.hp, p.mhp); this.dirty = true; this.save(); return true; },
    rbPerks(K) { o.rbPerks.call(this, K); const q = this.p.or; if (!q || !q.k) return; K.main += OR.fruit * this.orFruit(); for (const k of q.on) for (const [a, v] of Object.entries(this.grB(k))) K[a] = (K[a] || 0) + v; },
    // ---------- Vart man ska ----------
    orLine() {
      const i = this.orNext(), S = this.orS(), h = S ? `<b>${OR_S[S].n}</b> ` : ''; if (i < 0) return h + (S < 5 ? 'The trunk is quiet. Speak to the First by the fire' : 'The Orchard is yours'); const b = this.orBossK(i), t = this.orLock(i), n = i < 5 && !orB(this.p, b) ? this.orInit().l[i] || 0 : OR.kills;
      return h + (this.orFight ? 'Defeat ' + MONSTERS[this.orFight.b].n : this.p.lvl < this.orNeed(i) && !orB(this.p, b) ? `<b>${i < 5 ? OR_ROWS[i].n : 'The Trunk'}</b> Reach level ${this.orNeed(i)}` : t && n < OR.kills ? `<b>${OR_ROWS[i].n}</b> ${n} of ${OR.kills} defeated` : 'Defeat ' + MONSTERS[b].n);
    },
    orGoal() {
      const M = this.map, p = this.p, i = this.orNext(), P = q => ({map:'orchard', x:q.x, y:q.y}); if (i < 0) return P(M.npcs[0]); const b = this.mons.find(m => m.k === this.orBossK(i) && m.hp > 0); if (!this.orLock(i)) return b ? P(b) : P(M.gates[i < 5 ? OR_ROWS[i].k : 'ogard']); const l = this.mons.filter(m => m.hp > 0 && m.sp && m.sp.row === Math.min(4, i)).sort((a, c) => cheb(a, p) - cheb(c, p))[0]; return l ? P(l) : null;
    },
    folSpec(f = this.p.fol) { if (!f || f.k !== 'or') return o.folSpec.call(this, f); if (!this.orOpen()) return null; const t = this.maps.base.portals.find(q => q.to === 'orchard'), s = this.maps.surface.portals.find(q => q.to === 'base'); return {t:'The Orchard', s:OR_S[this.orS()].n, at:this.map.id === 'orchard' ? this.orGoal() || {map:'orchard', ...OR_CAMP} : this.map.id === 'base' ? {map:'base', x:t.x, y:t.y} : {map:'surface', x:s.x, y:s.y}}; },
    today() { const l = o.today.call(this); if (this.orOpen() && this.orInit() && this.orNext() >= 0) { const i = this.orNext(); l.push({g:'do', i:'x/or_fruit', t:'The Orchard', s:`${OR_S[this.orS()].n}: ${MONSTERS[this.orBossK(i)].n}`, a:null, f:['or']}); } return l; },
    wbTick(...a) { const r = o.wbTick.apply(this, a), p = this.p; if (this.on && this.orOpen() && !(p.or && p.or.t) && (this.map.id === 'base' || this.home()) && !this.mons.some(m => m.aggro)) { this.orInit().t = 1; snd('quest'); this.sys('Something is open on the Lantern', ['The First has left a door on the Star Map deck.', 'It goes down. Bring your whole Rebirth set.']); this.save(); } return r; },
    snap() { const s = o.snap.call(this); if (this.p.or) s.or = JSON.parse(JSON.stringify(this.p.or)); return s; },
    start(d) {
      const obj = q => q && typeof q === 'object' && !Array.isArray(q) ? q : {}, int = (v, a, b) => Number.isInteger(v) ? Math.max(a, Math.min(b, v)) : a; let q = null; if (d.or && typeof d.or === 'object') { const k = {}, l = {}, g = {}; for (const b of OR_B) { const a = int(obj(d.or.k)[b], 0, 6), c = int(obj(d.or.g)[b], 0, 6); if (a) k[b] = a; if (c) g[b] = c; } for (let i = 0; i < 5; i++) { const n = int(obj(d.or.l)[i], 0, OR.kills); if (n) l[i] = n; } const m = int(d.or.m, 0, 5); q = {s:int(d.or.s, 0, m), m, k, l, g, on:[...new Set(Array.isArray(d.or.on) ? d.or.on : [])].filter(x => g[x]).slice(0, k.ogard ? 2 : 1), r:d.or.r ? 1 : 0, ...(d.or.t ? {t:1} : {}), ...(d.or.f ? {f:1} : {})}; }
      if (q) d.or = q; else delete d.or; const inn = d.map === 'orchard'; if (inn) Object.assign(d, {x:OR_CAMP[0], y:OR_CAMP[1]}); o.start.call(this, d); if (!q) delete this.p.or; this.recalc(); if (this.map.id === 'orchard') { this.enter('orchard', ...OR_CAMP); this.p.ax = this.p.x; this.p.ay = this.p.y; this.p.am = 'orchard'; }
    },
  });
  if (goal) View.goal = function () { return G.map.orch ? G.orGoal() : goal.call(this); };
}
if (typeof AMB !== 'undefined') AMB.orchard = {day:[132, 104, 128], r:9.8, fog:'240,150,170', f:.13};
if (typeof SONGS !== 'undefined') { SONGS.orchard = {bpm:56, root:45, sc:'frig', ch:[0,1,0,5, 3,1,4,0], mel:'0---4--- 5---4--- 1------- 0---.... 7---5--- 4---1--- 3---1--- 0-------', bas:'0-----0-', tr:'....t...', tr2:'k..kt.k.', lead:'flute', pad:'choir', lv:.09, pv:.11, bv:.15, eko:.95}; SONGS.orchard.m = M_ROW(SONGS.orchard.mel); }
if (typeof TEST_PLACES !== 'undefined') { const go = (s, up) => () => { const p = G.p, id = RBN_SET(p.cls); G.swInit(); p.kills.first = p.kills.first || 1; p.killed.first = 1; p.rb = p.rb || {n:0, main:0, xp:0}; p.rb.n = Math.max(1, p.rb.n); p.town.smith = RBN.smith; p.gold = Math.max(p.gold, 3e6); p.mat.phoenix = Math.max(p.mat.phoenix || 0, 40); for (const sl of SET_SLOTS) { const it = G.rbnIt(sl) || {id:id + '_' + sl, n:1, up:0, r:4, af:[[MAIN[p.cls], 40], ['vit', 40], ['crit', 6], ['hp', 90]]}; it.up = up; p.eq[sl] = it; p.inv = p.inv.filter(q => q !== it); } const q = G.orInit(); q.t = 1; q.s = q.m = s; if (s) { for (const b of OR_B.slice(0, 6)) { q.k[b] = Math.max(q.k[b] || 0, s); q.g[b] = Math.max(q.g[b] || 0, s); } q.on = ['ogard', 'opoll']; } G.recalc(); p.hp = p.mhp; p.mp = p.mmp; G.enter('orchard', ...OR_CAMP); };
  TEST_PLACES.push({id:'orch', n:'The Orchard, with the Rebirth set', lvl:100, k:11, f:go(0, 0)}, {id:'orch3', n:'The Orchard in Autumn, set at +3', lvl:100, k:11, f:go(3, 3)}, {id:'orch5', n:'The Fifth Season, set at +5', lvl:100, k:11, f:go(5, 5)}); }
