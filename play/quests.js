// Signe och Torvald. Signe har uppdrag i flera steg, Torvald jakt på namngivna byten som spåras via ledtrådar. Tre svårigheter var.
// p.qs = {d:dagens nummer, n:{signe, torvald} klarade i dag, r:{signe, torvald} ryktespoäng, a:{signe, torvald} pågående, o:{signe:[tre erbjudna], torvald:[tre]}, p:{byte:högsta svårighet, 1 till 3}, x:klarade på Deadly}
// Pågående: {k:sort, d:0 till 2, m:kartan, st:steget, s:[platserna för varje steg], got:[klara platser i steget], dn:1 när bara belöningen är kvar}
// this.qsR[vem] är det som händer just nu (fiender, vågor, spår) och sparas aldrig: den som går därifrån börjar om steget, inte uppdraget.
'use strict';
const QS_C = {signe:'#ffb86a', torvald:'#ff8a6a'}, QS_W = ['signe', 'torvald'], QS_D = ['Normal', 'Hard', 'Deadly'];
const QST = {need:{signe:1, torvald:2}, full:3, less:.3, xp:[.25, .5, 1], gold:[60, 130, 260], ember:[3, 6, 12], gem:[0, 1, 2], shard:2, piece:.35, pts:[1, 2, 3], rep:[3, 8, 16, 28, 45], mob:{hp:[1, 1.3, 1.65], dmg:[1, 1.2, 1.45]}, boss:{hp:[2.8, 3.8, 5], dmg:[.85, 1.05, 1.3]}, prey:{hp:[4.2, 6, 8.5], dmg:[.95, 1.15, 1.4]}, see:13, lose:32};
const QS_RANK = ['Stranger', 'Known face', 'Friend', 'Trusted', 'Honored', 'Family'], QS_B = {signe:{xp:1, hp:1}, torvald:{eb:2, main:2}};
// ---------- Bossarna ----------
// hp och dmg skalas efter QST ovan. ph = greppen: det första från början, det andra från Hard, det tredje bara på Deadly
const QS_BOSS = {
  ql_rook:  {n:'Captain Rook', s:'mon/unique/edmund', int:1.6, spd:3, elem:'fysisk', res:{gift:1.25}, say:['You paid for a room. You should have stayed in it.'], ph:['qcross', 'rain']},
  ql_tallow:{n:'Tallow the Thirsty', s:'mon/unique/snorg', int:1.9, spd:2.7, elem:'gift', res:{eld:1.3, gift:.5}, say:['Mine. All mine. Hic.'], ph:['quake', 'qmines']},
  ql_snuff: {n:'The Snuffer', s:'mon/undead/revenant', int:1.6, spd:3, elem:'is', res:{is:.4, eld:1.35}, say:['It was so nicely dark.'], ph:['mist', 'qcross']},
  ql_seal:  {n:'The Seal-Breaker', s:'mon/unique/erica', int:1.4, spd:3.2, elem:'energi', res:{fysisk:1.15}, say:['I do love reading other people\'s letters.'], ph:['qdecoy', 'qcross']},
  ql_fever: {n:'Doctor Quill', s:'mon/unique/ijyb', int:1.7, spd:2.8, elem:'gift', res:{gift:.3, eld:1.25}, say:['I sell the cure. It was going so well.'], ph:['qmines', 'rain']},
  ql_choir: {n:'The Voice in the Well', s:'mon/necromancer', int:1.8, spd:2.6, elem:'energi', res:{energi:.6, eld:1.2}, say:['You heard us. How lovely.'], ph:['qbellow', 'qmines']},
  // Torvalds byten
  pr_gnash: {n:'Old Gnash', of:'the Orchard Boar', s:'mon/animals/hell_hog', int:1.5, spd:3.6, elem:'eld', res:{eld:.4, is:1.35}, say:['HRRRNK.'], ph:['qgore', 'quake', 'rage'], d:'It has buried four hunters. Two of them were good.', tr:'Hoof prints, deep and smoking', c:['The ground is torn up in long straight lines. It charges, and it does not turn. Step to the side.', 'A tree, gored clean through, still warm to the touch. Cold will hurt it.', 'Broken spears, all of them broken from the front. Nobody got behind it.']},
  pr_needle:{n:'Mother Needle', of:'Under the Sand', s:'mon/animals/emperor_scorpion', int:1.6, spd:3, elem:'gift', res:{gift:.2, eld:1.3}, say:['Tk. Tk. Tk.'], ph:['qburrow', 'qmines', 'rage'], d:'You will not see it. That is how you will know it is there.', tr:'Small round holes in a row', c:['A hole big enough for a cow. It goes down, and it comes up again right under you. Keep moving.', 'An empty shell, as thick as a door. The joints are soft, and they burn well.', 'There is a boot here. It is very carefully empty.']},
  pr_silk:  {n:'Sister Silk', of:'of the Quiet Trees', s:'mon/animals/orb_spider', int:1.5, spd:3.1, elem:'gift', res:{gift:.3, eld:1.35}, say:['Hush now.'], ph:['qweb', 'qcross', 'rage'], d:'The birds stopped singing a week ago. She does not like noise.', tr:'Threads between the stones', c:['The web is as strong as rope. If it lands on you, you will walk like an old man. Stay out of it.', 'Little things have hatched here. She calls them when she is hungry. Fire solves most of it.', 'Somebody wrapped a whole deer. Neatly.']},
  pr_bell:  {n:'The Bellow', of:'Shaker of Hills', s:'mon/animals/catoblepas', int:1.9, spd:2.7, elem:'energi', res:{fysisk:.85, energi:1.3}, say:['MOOOOOOH.'], ph:['qbellow', 'quake', 'rage'], d:'Windows break in the next valley. We do not have windows in the next valley anymore.', tr:'Cracked stones, all facing the same way', c:['Every tree has fallen outward, except the ones closest. When it draws breath, run toward it.', 'A deaf shepherd says it is a lovely animal.', 'Iron armor, crumpled like paper. Lightning would go straight through a hide like that.']},
  pr_coats: {n:'Two-Coats', of:'Who Wears Your Face', s:'mon/glowing_shapeshifter', int:1.4, spd:3.3, elem:'energi', res:{ljus:1.2, gift:1.2}, say:['I am you. You are not very good at it.'], ph:['qdecoy', 'mist', 'rage'], d:'Three people say they killed it. I have not seen any of them eat since.', tr:'Your own footprints', c:['Your own boot prints. You have never been here before.', 'It splits in three when it is afraid. Only one of them bleeds properly.', 'A campfire with four seats and one set of tracks.']},
  pr_tusk:  {n:'Grandfather Tusk', of:'Last of the Herd', s:'mon/animals/elephant_dire', int:2, spd:2.6, elem:'is', res:{is:.4, fysisk:.85, eld:1.3}, say:['He remembers you. He remembers everyone.'], ph:['quake', 'qgore', 'rage'], d:'He is older than Emberhold. I almost feel bad. Almost.', tr:'Prints as wide as a barrel', c:['Rings in the ground, one outside the other. Step through them, not away from them.', 'Frost on the grass in the middle of the day. Bring fire.', 'He has been here often. There is a grave, and flowers on it.']},
  pr_magda: {n:'Magda Six-Knives', of:'the Toll Collector', s:'mon/unique/sonja', int:1.25, spd:2.7, rng:5, keep:2, proj:'effect/stone_arrow0', elem:'fysisk', res:{gift:1.3}, say:['There is a toll. It is you.'], ph:['qmines', 'qcross', 'rage'], d:'She robbed me once. She left a receipt.', tr:'Small, quick footprints', c:['Six cuts in a signpost, all in the same place. She does not miss when you stand still.', 'She buries things along the road, and they go off. Watch the ground.', 'A receipt. One horse, one hat, one left arm.']},
  pr_nine:  {n:'Ninefeathers', of:'Queen of the Wind', s:'mon/griffon', int:1.5, spd:3.4, elem:'eld', res:{is:1.25, gift:1.2}, say:['SKREEEE!'], ph:['fly', 'grid', 'rage'], d:'It took my hat. This one is personal.', tr:'Long white feathers', c:['A feather as long as your arm, pushed a hand deep into solid rock.', 'Bones, dropped from very high up. When it takes to the air, do not stand still.', 'A hat. Torvald will be so pleased. It is not in good shape.']},
  pr_still: {n:'Stillwater', of:'the Long Stare', s:'mon/animals/basilisk', int:1.8, spd:2.7, elem:'gift', res:{gift:.3, is:1.3}, say:['It looks at you. It keeps looking.'], ph:['qgaze', 'qmines', 'rage'], d:'I own four statues of my cousin. All of them are my cousin.', tr:'Grass that has turned to stone', c:['A fox made of stone, mid-jump. When it stares, get out from in front of it.', 'It cannot look behind itself. Nobody has lived long enough to find that useful.', 'A mirror, broken. Good idea, though.']},
  pr_mane:  {n:'The Laughing Mane', of:'Eater of Jokes', s:'mon/manticore', int:1.4, spd:3.3, elem:'fysisk', res:{is:1.2, fysisk:.9}, say:['Ha. Ha. Ha.', 'Knock, knock.'], ph:['rain', 'qgore', 'rage'], d:'It laughs before it bites. After, too.', tr:'Claw marks and a trail of spines', c:['Spines in the ground, always where somebody just stood. Never stop moving.', 'You can hear it from here. It has started laughing.', 'Somebody wrote a joke in the dust. They did not finish it.']},
};
const PREY_K = Object.keys(QS_BOSS).filter(k => k.startsWith('pr_')), QS_PH = {
  qgore:['Charge', 'It charges in a straight line. Step to the side!'], qburrow:['Below you', 'It digs. Keep moving until it comes up!'], qweb:['Webs', 'Stay out of the webs. They hold you fast!'], qbellow:['Drawing breath', 'Run toward it! Only the ground next to it is safe!'], qdecoy:['Which one?', 'Only one of them is real. Find it!'],
  qmines:['Watch the ground', 'Things are buried here. Stand where the ground is clean!'], qcross:['Crossed lines', 'Lines cross where you stand. Step between them!'], qgaze:['The stare', 'Get out from in front of it!'], quake:['Earthshaker', 'Rings roll outward. Step through them between the waves!'], rain:['From above', 'It lands where you stand. Never stop moving!'],
  mist:['Behind you', 'It steps out right next to you. Leave the red!'], grid:['Rows and columns', 'Find the safe line!'], fly:['In the air', 'Keep moving and stay off the burning ground!'], rage:['Cornered', 'It has nothing left to lose. Every blow comes faster!'],
};
for (const [k, b] of Object.entries(QS_BOSS)) { MONSTERS[k] = {lvl:5, boss:1, big:k[0] === 'p' ? 1.9 : 1.5, hp:1, dmg:[.85, 1.25], xp:100, gold:[0, 0], sight:11, slam:{r:1, cd:7, wind:1.1, dmg:2}, loot:[], ...b, qb:1}; MAT_OF[k] = k[0] === 'p' ? 'hide' : 'iron'; }
Object.assign(MONSTERS, {qs_copy:{n:'Not the real one', lvl:5, s:'mon/glowing_shapeshifter', hp:1, dmg:[1, 1], int:1.6, spd:3, xp:0, gold:[0, 0], sight:12, res:{}, loot:[]}, qs_brood:{n:'Silkling', lvl:5, s:'mon/animals/spider', hp:1, dmg:[1, 1], int:1.4, spd:3.4, xp:0, gold:[0, 0], sight:12, res:{eld:1.3}, loot:[]}});
// ---------- Signes uppdrag ----------
// Stegen: look = hitta en sak, many = hitta flera, talk = prata med någon, hold = håll platsen mot vågor, boss = besegra ledaren. am = så många lägger sig i bakhåll, at = samma plats som steget innan
const QS_JOBS = {
  guest:{n:'The Guest in Room Four', d:'My guest in room four paid for three nights and used one. The bed is made. That worries me.', i:'item/misc/misc_lamp', q:[
    {k:'look', t:'Search for the guest\'s belongings', n:'Backpack', s:'item/misc/misc_box', x:'A backpack with your inn\'s soap in it. The straps are cut, and boot prints lead away.'},
    {k:'look', t:'Follow the tracks', n:'Dropped boot', s:'item/armour/boots1_brown', x:'One boot. Somebody was dragged from here, and somebody else stayed to see who would follow.', am:4},
    {k:'boss', t:'Defeat Captain Rook at the camp', b:'ql_rook', m:5, s:'effect/cloud_fire#'},
    {k:'talk', t:'Free the guest', at:1, n:'Merchant Sten', s:'mon/human', l:'Room four? Yes, that was me. Is breakfast still included?', b:'Send them home'}]},
  ale:{n:'Somebody Stole the Ale', d:'Four barrels of winter ale on one cart. The cart is late, and I know that road. Bring back what you can.', i:'item/potion/golden', q:[
    {k:'look', t:'Find the missing cart', n:'Broken cart', s:'x/crate', x:'The cart is here. The horse has gone home on its own, which was the smart thing to do. The barrels were rolled away.'},
    {k:'many', t:'Find the barrels', m:3, n:'Barrel', s:'item/potion/golden', x:['Full. A small miracle.', 'Half full. Somebody could not wait.', 'Empty. There is a very happy smell in the air.'], am:3},
    {k:'boss', t:'Defeat Tallow the Thirsty', b:'ql_tallow', m:5, s:'effect/cloud_fire#'}]},
  fires:{n:'Three Dark Beacons', d:'The beacons on the hills are out, and travelers are walking in circles. Light them again. Something will not like it.', i:'item/misc/misc_lamp', q:[
    {k:'many', t:'Light the beacons', m:3, n:'Beacon', s:'dngn/statues/crumbled_column_1', x:['The first beacon burns.', 'The second beacon burns. Something moved, out there.', 'All three burn. You can see Emberhold from here.'], am:3},
    {k:'hold', t:'Protect the last beacon', at:1, s:'effect/cloud_fire#', w:[4, 6], x:'They are coming to put it out!'},
    {k:'boss', t:'Defeat the Snuffer', at:1, b:'ql_snuff', m:0, s:'effect/cloud_fire#'}]},
  letter:{n:'The Late Letter', d:'A letter came for somebody who moved out to the woods years ago. The courier is too scared to go on. You do not look scared.', i:'item/scroll/scroll-blue', q:[
    {k:'talk', t:'Find the courier', n:'Courier Elin', s:'mon/halfling', l:'Take it. Please. Somebody has been following me since the bridge, and they are very polite about it.', b:'Take the letter', am:4},
    {k:'talk', t:'Deliver the letter', n:'Hermit Aron', s:'mon/dwarf', l:'From my sister? She has not written in eleven years. Wait. You were followed. Stand by the door.', b:'Stand by the door'},
    {k:'hold', t:'Protect the hermit', at:1, s:'dngn/statues/crumbled_column_6', w:[5, 6], x:'They want the letter!'},
    {k:'boss', t:'Defeat the Seal-Breaker', at:1, b:'ql_seal', m:0, s:'dngn/statues/crumbled_column_6'}]},
  fever:{n:'Fever in the Camp', d:'There are families camped out there, and the children are sick. The healer knows the cure. She just cannot pick it herself.', i:'item/potion/bubbly', q:[
    {k:'many', t:'Pick silverroot', m:4, n:'Silverroot', s:'dngn/trees/tree1_yellow', x:['It smells of rain.', 'It smells of rain and spiders.', 'Three. The roots are warm.', 'That is enough for everyone.'], am:3},
    {k:'talk', t:'Bring the roots to the healer', n:'Healer Vega', s:'mon/elf', l:'Oh, well done. Now for the bad news. The one who sells the only other cure has noticed you.', b:'Keep them safe'},
    {k:'hold', t:'Protect the healer', at:1, s:'effect/cloud_fire#', w:[5, 6], x:'Quill has sent the bill!'},
    {k:'boss', t:'Defeat Doctor Quill', at:1, b:'ql_fever', m:0, s:'effect/cloud_fire#'}]},
  well:{n:'The Singing Well', d:'A guest heard singing from an old well. The next night they walked out in their socks. Go and see. Wear shoes.', i:'item/amulet/face2', q:[
    {k:'look', t:'Find the old well', n:'Old well', s:'dngn/blue_fountain', x:'It is singing. It knows your name, and it gets the melody wrong. Three stones around here hum along.'},
    {k:'many', t:'Break the humming stones', m:3, n:'Humming stone', s:'dngn/statues/statue_orb', x:['One voice less.', 'It is only a duet now.', 'Silence. Then somebody clears their throat.'], am:4},
    {k:'boss', t:'Defeat the Voice in the Well', b:'ql_choir', m:4, s:'dngn/altars/yredelemnul'}]},
}, QS_JK = Object.keys(QS_JOBS);
const preyName = k => `${QS_BOSS[k].n}, ${QS_BOSS[k].of}`;
const qsDef = (who, k) => who === 'signe' ? QS_JOBS[k] : QS_BOSS[k] && k.startsWith('pr_') ? {n:preyName(k), d:QS_BOSS[k].d, i:QS_BOSS[k].s, q:[...QS_BOSS[k].c.map((x, i) => ({k:'look', t:i ? 'Follow the trail' : 'Find its tracks', n:QS_BOSS[k].tr, s:['dngn/statues/crumbled_column_4', 'misc/blood/blood_puddle_red', 'item/misc/misc_box'][i], x, tr:1, am:i === 1 ? 3 : 0})), {k:'boss', t:'Defeat ' + QS_BOSS[k].n, b:k, m:0, s:'dngn/statues/crumbled_column_2', tr:1}]} : null;
const qsHero = c => ({n:c.n, s:c.s, win:'qstalk'}); // de man pratar med längs vägen
for (const w of QS_W) for (let i = 0; i < 4; i++) NPCS[`qs_${w}${i}`] = {n:'Something', s:'item/misc/misc_box', win:'qslook'};
NPCS.signe.win = NPCS.torvald.win = 'qs';
TITLES.push({id:'qsigne', n:'Room and Board for Life', d:'Become family to Innkeeper Signe', ok:p => !!p.qs && G.qsRep('signe', p) > 4, at:{main:6, vit:6}}, {id:'qtorv', n:'Second Best Hunter in Emberhold', d:'Become family to Huntmaster Torvald', ok:p => !!p.qs && G.qsRep('torvald', p) > 4, at:{main:8, vit:4}},
  {id:'qprey', n:'Nothing Left With a Name', d:'Defeat all ten of Torvald\'s prey', ok:p => !!p.qs && PREY_K.every(k => p.qs.p[k]), at:{main:8, vit:4}}, {id:'qdead', n:'Deadlier', d:'Complete 10 Deadly quests for Signe or Torvald', ok:p => !!p.qs && p.qs.x >= 10, at:{main:10, vit:6}});
if (typeof TROPHIES !== 'undefined') for (const [k, n, icon, b, has, how] of [['q_1', 'Torvald\'s Old Bow', 'item/weapon/ranged/longbow3', {main:3}, p => G.qsRep('torvald', p) > 1, 'Become a friend of Huntmaster Torvald'], ['q_2', 'A Tusk With a Tag On It', 'item/armour/headgear/helmet4', {dmg:1, spell:1}, p => G.qsRep('torvald', p) > 3, 'Be honored by Huntmaster Torvald'], ['q_3', 'The Tenth Trophy', 'copper/mon/griffon', {dmg:2, spell:2}, p => PREY_K.every(k => p.qs.p[k]), 'Defeat all ten of Torvald\'s prey'], ['q_4', 'The Key to Room Four', 'item/misc/misc_lamp', {hp:2}, p => G.qsRep('signe', p) > 2, 'Be trusted by Innkeeper Signe']]) { TROPHIES[k] = {g:'Signe and Torvald', n, icon, b, has:p => !!p.qs && has(p), how}; TRO_K.push(k); }
// ---------- Greppen ----------
{
  const uniq = T => [...new Map(T.map(t => [t.join(), t])).values()], live = m => m.hp > 0 && m.aggro && G.p.hp > 0, dust = 'effect/cloud_calc_dust#', fx = m => m.d.elem === 'eld' ? 'effect/cloud_fire#' : m.d.elem === 'is' ? 'effect/cloud_cold#' : m.d.elem === 'gift' ? 'effect/cloud_poison#' : m.d.elem === 'energi' ? 'effect/cloud_neg#' : dust;
  const move = (m, x, y) => { G.occ.delete(G.map.i(m.x, m.y)); Object.assign(m, {x, y, px:x, py:y, mv:null}); G.occ.set(G.map.i(x, y), m); };
  Object.assign(SPEC, {
    // Stormar rakt fram tills något tar emot. Två gånger på raken när den är hårt ansatt
    qgore:{cd:6, slam:3, f(m, hot) {
      const go = () => { if (!live(m)) return; const p = G.p, a = Math.atan2(p.y - m.y, p.x - m.x), T = []; let end = null, wall = false; for (let r = 1; r <= 9; r++) { const x = Math.round(m.x + Math.cos(a) * r), y = Math.round(m.y + Math.sin(a) * r); if (G.map.solid(x, y) || G.safe(x, y)) wall = true; if (wall) break; T.push([x, y], [Math.round(m.x + Math.cos(a) * r - Math.sin(a)), Math.round(m.y + Math.sin(a) * r + Math.cos(a))], [Math.round(m.x + Math.cos(a) * r + Math.sin(a)), Math.round(m.y + Math.sin(a) * r - Math.cos(a))]); if (r < 8) end = [x, y]; }
        if (!T.length) return; m.wind = 1.15; G.hazard(uniq(T).filter(([x, y]) => x !== m.x || y !== m.y), 1, hot * 1.4, 'fysisk', m, dust); G.later.push({t:1.03, f:() => { if (!live(m) || !end) return; const f = G.freeNear(...end); if (f && cheb({x:f[0], y:f[1]}, {x:end[0], y:end[1]}) < 2) { G.addFx(dust, m.x, m.y, .5); move(m, ...f); G.addFx(dust, ...f, .5); } }}); };
      go(); if ((m.ph || 0) > 1) G.later.push({t:1.7, f:go}); }},
    // Gräver ner sig och kommer upp under hjälten, tre gånger
    qburrow:{cd:9, slam:4, f(m, hot) { G.text('digs down', m.x, m.y - 1, '#ffdf9a', true); m.wind = 3.4; for (let i = 0; i < 3; i++) G.later.push({t:.1 + i * 1, f:() => { if (!live(m)) return; const p = G.p, x = p.x, y = p.y; G.hazard(G.around(x, y, 1, true), .9, hot * 1.3, m.d.elem, m, dust); G.later.push({t:.93, f:() => { if (!live(m)) return; const f = G.freeNear(x, y); if (f) { G.addFx(dust, m.x, m.y, .5); move(m, ...f); G.addFx(dust, ...f, .5); } }}); }}); }},
    // Kastar nät som gör en långsam, och kallar på ungarna
    qweb:{cd:7, slam:3, f(m, hot) {
      const p = G.p, T = uniq([[p.x, p.y], [p.x + rint(-4, 4), p.y + rint(-3, 3)], [p.x + rint(-4, 4), p.y + rint(-3, 3)]].flatMap(([x, y]) => G.around(x, y, 1, true))); G.hazard(T, 1.05, hot * .9, 'gift', m, 'effect/cloud_calc_dust#'); G.later.push({t:1.06, f:() => { if (live(m) && T.some(([x, y]) => x === p.x && y === p.y)) { p.slow = Math.max(p.slow || 0, 3); G.text('stuck', p.x, p.y - .6, '#e8e8ff', true); } }});
      if ((m.webs = (m.webs || 0) + 1) % 2 === 0 && G.mons.filter(o => o.qc).length < 3) G.qsCopies(m, 'qs_brood', 2, .05, .3); }},
    // Vrålar: bara marken närmast den är trygg
    qbellow:{cd:8.5, slam:4, f(m, hot) { const {x, y} = m; m.wind = 2; G.text('draws breath', x, y - 1.2, '#9fe8ff', true); G.hazard(G.around(x, y, 9).filter(([a, b]) => cheb({x:a, y:b}, {x, y}) > 1), 1.9, hot * 1.45, 'energi', m, 'effect/cloud_neg#'); G.pockets = [{x, y, r:1.7, t:G.time + 1.95}]; }},
    // Två falska kopior, och en ny plats för den riktiga
    qdecoy:{cd:13, slam:3, f(m) { if (G.mons.some(o => o.qc)) return; const l = G.around(G.p.x, G.p.y, 3).filter(([x, y]) => cheb({x, y}, G.p) > 1 && G.free(x, y) && !G.safe(x, y) && G.map.los(G.p.x, G.p.y, x, y)); if (l.length > 3) { G.addFx('effect/cloud_black_smoke', m.x, m.y, .5); move(m, ...l[rint(0, l.length - 1)]); G.addFx('effect/cloud_black_smoke', m.x, m.y, .5); } G.qsCopies(m, 'qs_copy', (m.ph || 0) > 1 ? 3 : 2, .06, .4); G.text('which one?', G.p.x, G.p.y - 1, '#ffd0ff', true); }},
    // Nedgrävda saker som smäller i kors, två omgångar
    qmines:{cd:7, slam:3, f(m, hot) { const go = () => { if (!live(m)) return; const p = G.p, T = []; for (let i = 0; i < 7; i++) { const x = p.x + (i ? rint(-5, 5) : 0), y = p.y + (i ? rint(-4, 4) : 0); T.push([x, y], [x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); } G.hazard(uniq(T), 1.2, hot * .85, m.d.elem === 'gift' ? 'gift' : 'eld', m, m.d.elem === 'gift' ? 'effect/cloud_poison#' : 'effect/cloud_fire#'); }; go(); G.later.push({t:1.4, f:go}); }},
    // Raka linjer genom hjälten, sedan sneda
    qcross:{cd:6.5, slam:3, f(m, hot) { const go = o => { if (!live(m)) return; const {x, y} = G.p, T = [[x, y]]; for (let i = -7; i <= 7; i++) if (i) o ? T.push([x + i, y + i], [x + i, y - i]) : T.push([x + i, y], [x, y + i]); G.hazard(T, 1, hot * 1.25, m.d.elem, m, fx(m)); }; go(0); G.later.push({t:1.15, f:() => go(1)}); }},
    // Stirrar: allt framför den blir till sten
    qgaze:{cd:7.5, slam:4, f(m, hot) { const p = G.p, {x, y} = m, a = Math.atan2(p.y - y, p.x - x); m.wind = 2; G.text('stares', x, y - 1.2, '#d8ff9a', true); G.hazard(G.around(x, y, 7).filter(([i, j]) => { let q = Math.abs(Math.atan2(j - y, i - x) - a); if (q > Math.PI) q = 2 * Math.PI - q; return q < 1.05 && Math.hypot(i - x, j - y) <= 7.3; }), 1.9, hot * 1.55, m.d.elem, m, dust); }},
  });
}
{
  const o = {}; for (const k of ['start', 'snap', 'enter', 'tick', 'wbTick', 'kill', 'rbPerks', 'folSpec', 'today', 'claims', 'rebirth', 'townLook', 'nemFlee', 'sgStart']) o[k] = G[k];
  const isQ = n => /^qs_(signe|torvald)\d$/.test(n.id), num = (v, lo, hi) => Number.isFinite(+v) ? Math.max(lo, Math.min(hi, Math.round(+v))) : lo, mid = (s, i) => s[i][s[i].length - 1];
  Object.assign(G, {
    // ---------- Läget ----------
    qsHas(who) { return this.tl('inn') >= QST.need[who]; },
    qsAct(who) { const q = this.p && this.p.qs; return q ? q.a[who] : null; },
    qsStep(who) { const a = this.qsAct(who); return a && !a.dn ? qsDef(who, a.k).q[a.st] : null; },
    qsRep(who, p = this.p) { const n = p.qs ? p.qs.r[who] : 0; return QST.rep.filter(v => n >= v).length; },
    qsDay() { const q = this.p.qs, d = this.dlyNow().d; if (q.d !== d) { q.d = d; q.n = {signe:0, torvald:0}; } return q; },
    qsLeft(who) { return Math.max(0, QST.full - this.qsDay().n[who]); }, // uppdrag kvar i dag med full belöning
    qsOffer(who) { // tre att välja på, aldrig samma som just nu
      const q = this.p.qs, all = who === 'signe' ? QS_JK : PREY_K, l = q.o[who]; while (l.length < 3) { const f = all.filter(k => !l.includes(k) && k !== q.last[who]), nw = who === 'torvald' ? f.filter(k => !q.p[k]) : f, u = nw.length ? nw : f; l.push(u[rint(0, u.length - 1)]); } return l;
    },
    qsRew(who, d) { const p = this.p, L = p.lvl, m = this.qsLeft(who) ? 1 : QST.less; return {xp:Math.round(xpNeed(L) * QST.xp[d] * m), gold:Math.round(L * QST.gold[d] * m * (1 + p.k.gold / 100)), ember:Math.max(1, Math.round((QST.ember[d] + L / 12) * m)), gem:m === 1 && L >= GEM_LVL ? QST.gem[d] : 0, shard:m === 1 && d > 1 && p.rbn && this.rbnOpen() ? QST.shard : 0, piece:m === 1 && d > 1, src:m < 1 ? 'elite' : d ? 'set' : 'boss', full:m === 1}; },
    // ---------- Platserna ----------
    qsSpot(M, from, lo, hi, not = [], home) { // en öppen plats som går att nå, på lagom avstånd och utan för starka monster i närheten
      const p = this.p, seen = M.reach(M.start.x, M.start.y), bad = M.spawns.filter(s => MONSTERS[s.m] && s.at !== Infinity && (MONSTERS[s.m].boss || this.monLvl(s.m) > p.lvl + 2)), ok = (x, y) => M.in(x, y) && seen[M.i(x, y)] && !M.solid(x, y) && !zoneOf(M, x, y).safe; let best = null, bs = 1e9;
      for (const wide of [0, 1, 2]) { for (let i = 0; i < 700; i++) { const R = hi + wide * 12, x = from.x + rint(-R, R), y = from.y + rint(-R, R), q = {x, y}, d = cheb(q, from); if (d < lo - wide * 4 || !ok(x, y) || DIR8.some(([a, b]) => !ok(x + a, y + b)) || home && this.evFar(q, M) < 12 || M.portals.some(t => cheb(t, q) < 5) || M.npcs.some(n => cheb(n, q) < 5) || not.some(n => Math.max(Math.abs(n[0] - x), Math.abs(n[1] - y)) < 9) || wide < 2 && bad.some(s => cheb(s, q) < 10)) continue; let s = rnd(0, 6); for (const [a, b] of this.around(x, y, 4)) if (M.solid(a, b)) s++; if (s < bs) { bs = s; best = [x, y]; } } if (best) return best; } return null;
    },
    qsSites(who, k, M) {
      const D = qsDef(who, k).q, s = [], all = []; let from = M.id === 'surface' ? {x:55, y:60} : M.start; for (const [i, c] of D.entries()) { if (c.at) { s.push([mid(s, i - 1)]); continue; } const n = c.k === 'many' ? c.m : 1, l = []; for (let j = 0; j < n; j++) { const q = i || j ? this.qsSpot(M, from, 10, 20, all, 1) : this.qsSpot(M, from, 24, 44, all, 1); if (!q) return null; l.push(q); all.push(q); from = {x:q[0], y:q[1]}; } s.push(l); } return s;
    },
    qsTake(who, k, d) {
      const p = this.p, q = p.qs; if (q.a[who] || !this.qsHas(who) || !this.qsOffer(who).includes(k) || !QS_D[d]) return false; const maps = ['surface']; if (this.opened().includes('snow') && this.maps.snow) maps.push('snow'); const m = maps[Math.random() < .65 ? 0 : maps.length - 1]; let s = null, id = m; for (let i = 0; i < 6 && !s; i++) { if (i > 2) id = 'surface'; s = this.qsSites(who, k, this.maps[id]); } if (!s) return false;
      q.a[who] = {k, d, m:id, st:0, s, got:[], dn:0}; this.qsR[who] = {}; this.qsPut(); p.fol = {k:'qs', i:who}; snd('quest'); this.dirty = true; this.save(); return true;
    },
    qsDrop(who) { const q = this.p.qs, a = q.a[who]; if (!a) return false; this.qsClear(who); q.a[who] = null; this.qsPut(); snd('click'); this.dirty = true; this.save(); return true; },
    // ---------- Sätta ut och ta bort ----------
    qsPut() { // det som går att hitta i det här steget
      for (const M of Object.values(this.maps)) if (M && M.npcs) M.npcs = M.npcs.filter(n => !isQ(n)); const t = this.p.talk; if (t && isQ(t)) this.p.talk = null; const M = this.map;
      for (const who of QS_W) { const a = this.qsAct(who), c = this.qsStep(who); if (!a || !c || a.m !== M.id) continue; a.s[a.st].forEach(([x, y], i) => { if (a.got.includes(i)) return; const id = `qs_${who}${i}`; NPCS[id] = c.k === 'talk' ? qsHero(c) : {n:c.n || 'Camp', tag:c.n || ' ', s:c.s, win:'qslook'}; M.npcs.push({id, x, y, qs:who, qk:c.k}); this.qsAside(x, y); }); }
    },
    qsAside(x, y) { const p = this.p, m = this.occ.get(this.map.i(x, y)); if (p.x === x && p.y === y) { const f = this.freeNear(x, y); if (f) this.jump(...f); } else if (m && !m.isP) { const f = this.freeNear(x, y); if (f) { this.occ.delete(this.map.i(x, y)); Object.assign(m, {x:f[0], y:f[1], px:f[0], py:f[1], mv:null}); this.occ.set(this.map.i(...f), m); } } },
    qsClear(who) { for (const m of [...this.mons || []]) if (m.qs === who) this.nightGone(m); this.qsR[who] = {}; },
    // ---------- Fienderna ----------
    qsTune(k, d, prey) { // en ledare eller ett byte, efter hjältens level
      const b = MONSTERS[k], L = Math.max(5, this.p.lvl), S = prey ? QST.prey : QST.boss, x = {...b, lvl:L, hp:1}, up = Math.max(0, Math.min(1, (L - 10) / 15)), soft = Math.pow(.987, Math.max(0, L - 60)) * Math.min(1, .55 + (L - 5) * .065) * (1 + .8 * up), sting = 1 + .7 * up * (1 - Math.max(0, Math.min(1, (L - 45) / 40))); this.nightTune({...b, hp:1}, x, L); const H = S.hp[d] * soft, D = S.dmg[d] * Math.min(1, .6 + (L - 5) * .06) * sting * (b.elem === 'gift' ? .85 : 1) * b.int / 1.6 * ((b.rng || 1) > 1 ? .75 : 1); x.hp *= H; x.dmg = x.dmg.map(v => v * D); x.slam = {...x.slam, dmg:x.slam.dmg * D};
      x.phases = b.ph.slice(0, d + 1).map((n, i) => ({at:[.94, .55, .2][i], do:n, n:QS_PH[n][0], t:QS_PH[n][1], say:b.say[i % b.say.length], ...(n === 'fly' ? {sec:7} : {}), ...(n === 'rage' ? {set:{int:.75, spd:1.1}} : {})})); this.rbTune(x); x.hp = Math.round(x.hp); x.xp = Math.round(xpNeed(L) / (prey ? 16 : 22)); x.gold = [L * 6, L * 10]; x.res = {...b.res}; return x;
    },
    qsMob(k, d, el) { const x = this.evTune(k, el), h = QST.mob.hp[d], a = QST.mob.dmg[d]; x.hp = Math.round(x.hp * h); x.dmg = x.dmg.map(v => v * a); for (const q of ['slam', 'breath', 'call']) if (x[q]) x[q] = {...x[q], dmg:x[q].dmg * a}; return x; },
    qsSend(who, n, at, r0, r1, el, wake) {
      const M = this.map, a = this.qsAct(who), K = this.evKinds(), seen = M.reach(M.start.x, M.start.y), l = this.around(at[0], at[1], r1, true).filter(([x, y]) => Math.max(Math.abs(x - at[0]), Math.abs(y - at[1])) >= r0 && seen[M.i(x, y)] && this.free(x, y) && !this.safe(x, y) && cheb({x, y}, this.p) > 1).sort(() => Math.random() - .5), es = ['swift', 'savage', 'stone', 'blood']; let c = 0;
      for (let i = 0; i < n && i < l.length; i++) { const k = K[i % 3 === 2 ? K.length - 1 : 0], [x, y] = l[i], d = this.qsMob(k, a.d, i < el ? es[rint(0, 3)] : null), m = this.spawnAt({m:k, x, y, once:1, d}, true); if (!m) continue; m.qs = who; if (wake) { m.aggro = true; m.seen = 9; } this.addFx('effect/cloud_black_smoke', x, y, .5); c++; } this.dirty = true; return c;
    },
    qsBossUp(who, k, at) {
      const a = this.qsAct(who), prey = k.startsWith('pr_'), f = this.around(at[0], at[1], 2).find(([x, y]) => this.free(x, y) && !this.safe(x, y) && cheb({x, y}, this.p) > 1) || this.freeNear(...at); if (!f) return null; const m = this.spawnAt({m:k, x:f[0], y:f[1], once:1, d:this.qsTune(k, a.d, prey)}, true); if (!m) return null; m.qs = who; m.qb = 1; this.addFx('effect/cloud_black_smoke', ...f, .6); return m;
    },
    qsCopies(m, k, n, hp, dmg) { // kopior och ungar hör till bossen och försvinner med den
      const l = this.around(m.x, m.y, 3).filter(([x, y]) => this.free(x, y) && !this.safe(x, y) && this.map.los(m.x, m.y, x, y)).sort(() => Math.random() - .5); for (const [x, y] of l.slice(0, n)) { const b = MONSTERS[k], c = this.spawnAt({m:k, x, y, once:1, dfx:1, d:{...b, lvl:m.d.lvl, hp:Math.max(1, Math.round(m.mhp * hp)), dmg:m.d.dmg.map(v => v * dmg), ...(k === 'qs_copy' ? {s:m.d.s, big:m.d.big, n:m.d.n} : {})}}, true); if (c) Object.assign(c, {minion:true, qc:m, qs:m.qs, aggro:true, seen:99}); }
    },
    // ---------- Var sekund och varje ruta ----------
    tick(dt, ...a) { const r = o.tick.call(this, dt, ...a); if (this.on && !this.paused && this.p && this.p.qs && this.p.hp > 0) for (const w of QS_W) if (this.p.qs.a[w]) this.qsTick(w, dt); return r; },
    qsTick(who, dt) {
      const a = this.qsAct(who), c = this.qsStep(who), p = this.p, M = this.map; if (!a || !c || a.m !== M.id || this.sgR) return; const r = this.qsR[who] || (this.qsR[who] = {}), L = a.s[a.st], at = L[0], d = Math.max(Math.abs(at[0] - p.x), Math.abs(at[1] - p.y));
      if (c.tr && !r.way) this.qsTrail(who, a, r);
      if (c.k === 'look' || c.k === 'many') { const i = L.findIndex(([x, y], i) => !a.got.includes(i) && Math.max(Math.abs(x - p.x), Math.abs(y - p.y)) <= 2 && M.los(p.x, p.y, x, y)); if (i >= 0) this.qsFind(who, i); return; }
      if (c.k === 'talk') return;
      const mine = this.mons.filter(m => m.qs === who && m.hp > 0), B = mine.find(m => m.qb); if (B && B.aggro && Math.max(Math.abs(at[0] - B.x), Math.abs(at[1] - B.y)) < 24) Object.assign(B.sp, {x:B.x, y:B.y}); // striden får flytta på sig utan att börja om
      if (r.on && d > QST.lose && !mine.some(m => m.aggro && cheb(m, p) < 14)) { this.qsClear(who); return; }
      if (c.k === 'boss') { if (r.on || d > (c.at ? 9 : QST.see) || this.safe(p.x, p.y)) return; r.on = 1; if (c.m) this.qsSend(who, c.m + a.d, at, 1, 4, a.d > 1 ? 1 : 0, false); const m = this.qsBossUp(who, c.b, at); if (!m) { r.on = 0; return; } this.dirty = true; if (c.at) { m.aggro = true; m.seen = 9; this.yell(m); snd('boss'); } else snd('warn'); return; }
      if (c.k === 'hold') {
        if (!r.on) { if (d <= 4) { Object.assign(r, {on:1, w:0, t:2.5}); this.say(c.x, QS_C[who]); snd('horn'); this.dirty = true; } return; }
        if (d > 16) { if ((r.far = (r.far || 0) + dt) > 8) { this.qsClear(who); this.say('You left. They will be back when you are.', '#ff9a8a'); } } else r.far = 0;
        if (r.t > 0) { if ((r.t -= dt) <= 0) { r.w++; this.qsSend(who, c.w[r.w - 1] + a.d, at, 5, 8, a.d > 1 ? 1 : 0, true); this.text(`WAVE ${r.w} OF ${c.w.length}`, p.x, p.y - 1, QS_C[who], true); snd('warn'); this.dirty = true; } return; }
        if (!mine.length) { if (r.w >= c.w.length) this.qsNext(who); else r.t = 2.5; }
      }
    },
    qsTrail(who, a, r) { // spåren i marken, från förra platsen till nästa
      const M = this.map, t = mid(a.s, a.st), f = a.st ? mid(a.s, a.st - 1) : null; r.way = []; if (!f) return; const s = this.freeNear(...f), w = s && this.findPath({x:s[0], y:s[1], isP:1}, t[0], t[1], 1, 5000, true); if (w) r.way = w.filter((q, i) => i % 2 === 0 && !M.solid(...q)).map(([x, y], i, l) => { const [u, v] = l[i + 1] || t; return [x, y, Math.atan2(v - y, u - x)]; });
    },
    qsFind(who, i) {
      const a = this.qsAct(who), c = this.qsStep(who); if (!a || !c || a.got.includes(i)) return false; a.got.push(i); const t = Array.isArray(c.x) ? c.x[a.got.length - 1] : c.x, [x, y] = a.s[a.st][i]; snd('quest'); this.say(`${c.n}: ${t}`, QS_C[who]); this.text(c.n, x, y - .6, QS_C[who], true); for (let j = 0; j < 4; j++) this.addFx('effect/cloud_magic_trail#', x, y, .5, j * .08); (this.qsNews = this.qsNews || {})[who] = t;
      if (c.am && (c.k === 'look' || a.got.length % 2 === 0)) this.qsAmbush(who, c.am + (a.d > 1 ? 1 : 0), [x, y]); if (a.got.length >= a.s[a.st].length) this.qsNext(who); else { this.qsPut(); this.dirty = true; this.save(); } return true;
    },
    qsAmbush(who, n, at) { if (this.qsSend(who, n, at, 3, 6, 0, true)) { this.say('It was a trap!', '#ffb26b'); snd('warn'); } },
    qsTalked(who) { const a = this.qsAct(who), c = this.qsStep(who); if (!c || c.k !== 'talk' || a.m !== this.map.id) return false; const at = a.s[a.st][0]; if (cheb(this.p, {x:at[0], y:at[1]}) > 3) return false; this.qsNext(who); if (c.am) this.qsAmbush(who, c.am + (a.d > 1 ? 1 : 0), at); snd('quest'); return true; },
    qsNext(who) { // nästa steg, eller hem till den som gav uppdraget
      const a = this.qsAct(who), D = qsDef(who, a.k); a.st++; a.got = []; this.qsR[who] = {}; if (a.st >= D.q.length) { a.dn = 1; snd('level'); this.sys(D.n, ['It is done.', `Return to ${NPCS[who].n} for your reward.`]); } else if (D.q[a.st].k !== 'hold' && !D.q[a.st].at) this.say(`Next: ${D.q[a.st].t}.`, QS_C[who]);
      this.qsPut(); this.dirty = true; this.save();
    },
    kill(m) {
      const r = o.kill.call(this, m); if (m.qb && m.qs) { for (const c of [...this.mons]) if (c.qc === m) this.nightGone(c); const c = this.qsStep(m.qs); if (c && c.k === 'boss' && c.b === m.k) this.qsNext(m.qs); }
      return r;
    },
    // ---------- Belöningen ----------
    qsPay(who) {
      const p = this.p, q = p.qs, a = q.a[who]; if (!a || !a.dn || !this.home()) return false; const D = qsDef(who, a.k), R = this.qsRew(who, a.d), r0 = this.qsRep(who), l = [], put = it => { if (!this.give(it)) (p.vault = p.vault || []).push(it); l.push(this.itemName(it)); };
      p.gold += R.gold; this.addMat('ember', R.ember); l.push(`${R.gold.toLocaleString('en-US')} gold`, `${R.ember} Ember Shard${R.ember > 1 ? 's' : ''}`); put(this.dlyGear(R.src)); if (R.piece && Math.random() < QST.piece) { const s = this.setPiece(SET_SLOTS, this.bmTier(), p.lvl); if (s) put(s); } for (let i = 0; i < R.gem; i++) { const g = this.gemRoll(p.lvl); this.addGem(...g); l.push(gemName(...g)); }
      if (R.shard) { this.rbnShard(R.shard); l.push(R.shard + ' Phoenix Shards'); } q.n[who]++; q.r[who] += QST.pts[a.d]; if (a.d > 1) q.x++; if (who === 'torvald') q.p[a.k] = Math.max(q.p[a.k] || 0, a.d + 1); q.last[who] = a.k; q.o[who] = q.o[who].filter(k => k !== a.k); q.a[who] = null; this.qsR[who] = {}; p.bdone = (p.bdone || 0) + 1; if (p.fol && p.fol.k === 'qs' && p.fol.i === who) p.fol = null;
      snd('coin'); snd('quest'); this.sys(D.n, [`${R.xp.toLocaleString('en-US')} XP, ${l.join(', ')}.`]); const r1 = this.qsRep(who); if (r1 > r0) { const h = p.mhp; this.recalc(); p.hp += Math.max(0, p.mhp - h); this.sys(`${NPCS[who].n}: ${QS_RANK[r1]}`, [`Forever: ${this.qsBonus(who, r1)}.`]); } this.gainXp(R.xp); this.titles(null); if (this.troAuto && this.hsL()) this.troAuto(); this.dirty = true; this.save(); return true;
    },
    qsBonus(who, r) { return who === 'signe' ? `+${r}% XP from monsters and +${r}% maximum health` : `+${r * 2}% damage to elites and bosses and +${r * 2} ${ATTR[MAIN[this.p.cls]].n}`; },
    rbPerks(K) { o.rbPerks.call(this, K); const p = this.p; if (p.qs) for (const w of QS_W) { const r = this.qsRep(w); if (r) for (const [k, v] of Object.entries(QS_B[w])) K[k] += v * r; } },
    // ---------- Inkoppling i resten av spelet ----------
    wbTick() {
      o.wbTick.call(this); const p = this.p; if (!p.qs || p.hp <= 0) return; for (const w of QS_W) { const b = p.bty && p.bty[w]; if (!b) continue; if (!b.on) { delete p.bty[w]; continue; } b.n = b.need; if (this.claimBounty(w)) { delete p.bty[w]; this.say(`${NPCS[w].n} paid you for the old bounty. There are new ones on the wall.`, '#ffe08a'); } } // uppdragen från tiden före Beta 12.0 betalas ut som klara
    },
    enter(id, ...a) { this.qsR = {signe:{}, torvald:{}}; const r = o.enter.call(this, id, ...a); if (this.p && this.p.qs) this.qsPut(); return r; },
    sgStart() { for (const w of QS_W) if (this.p.qs) this.qsClear(w); return o.sgStart.call(this); },
    nemFlee(m) { return m.qs ? false : o.nemFlee.call(this, m); },
    folSpec(f = this.p.fol) {
      if (!f || f.k !== 'qs') return o.folSpec.call(this, f); const a = QS_W.includes(f.i) && this.qsAct(f.i); if (!a) return null; const D = qsDef(f.i, a.k); if (a.dn) { const n = FOLK.find(n => n.id === f.i); return {t:D.n, s:'Claim your reward', at:{map:'surface', x:n.x, y:n.y}}; }
      const c = D.q[a.st], L = a.s[a.st], p = this.p, r = this.qsR[f.i] || {}, l = L.filter((q, i) => !a.got.includes(i)), t = (a.m === this.map.id ? [...l].sort((u, v) => cheb({x:u[0], y:u[1]}, p) - cheb({x:v[0], y:v[1]}, p)) : l)[0], b = c.k === 'boss' && this.mons.find(m => m.qb && m.qs === f.i && m.hp > 0);
      return {t:c.t, s:c.k === 'many' ? `${a.got.length} of ${L.length}` : c.k === 'hold' && r.on ? `Wave ${Math.max(1, r.w)} of ${c.w.length}` : QS_D[a.d], at:{map:a.m, x:b ? b.x : t[0], y:b ? b.y : t[1]}};
    },
    today() {
      const l = o.today.call(this), p = this.p; if (!p.qs) return l; for (const w of QS_W) if (this.qsHas(w)) { const a = p.qs.a[w], n = this.qsLeft(w), open = this.home() ? {a:['qsopen:' + w, a && a.dn ? 'Claim' : 'Open']} : {}, D = a && qsDef(w, a.k); if (a) l.unshift({g:a.dn ? 'now' : 'do', i:NPCS[w].s, t:D.n, s:a.dn ? `${NPCS[w].n} owes you a reward` : `${QS_D[a.d]}, ${D.q[a.st].t.toLowerCase()}`, f:['qs', w], ...(a.dn ? open : {})}); else if (n) l.push({g:'do', i:NPCS[w].s, t:`${NPCS[w].n} has work for you`, s:`${n} left today with the full reward`, ...open}); } return l;
    },
    claims(all) { const l = o.claims.call(this, all); if (this.p.qs && (all || this.home())) for (const w of QS_W) { const a = this.p.qs.a[w]; if (a && a.dn) l.push({t:qsDef(w, a.k).n, h:1, f:() => this.qsPay(w)}); } return l; },
    rebirth(...a) { const r = o.rebirth.apply(this, a); if (r && this.p.qs) { this.p.qs.a = {signe:null, torvald:null}; this.qsPut(); this.save(); } return r; },
    start(d) {
      this.qsR = {signe:{}, torvald:{}}; const s = d.qs && typeof d.qs === 'object' ? d.qs : {}, two = (v, f) => { v = v && typeof v === 'object' ? v : {}; return {signe:f(v.signe, 'signe'), torvald:f(v.torvald, 'torvald')}; }, own = (w, k) => typeof k === 'string' && (w === 'signe' ? Object.hasOwn(QS_JOBS, k) : PREY_K.includes(k));
      const q = {d:num(s.d, 0, 1e6), n:two(s.n, v => num(v, 0, 999)), r:two(s.r, v => num(v, 0, 1e6)), o:two(s.o, (v, w) => (Array.isArray(v) ? v : []).filter((k, i, l) => own(w, k) && l.indexOf(k) === i).slice(0, 3)), last:two(s.last, (v, w) => own(w, v) ? v : ''), p:{}, x:num(s.x, 0, 1e6), a:{signe:null, torvald:null}}; for (const k of PREY_K) if (s.p && s.p[k] > 0) q.p[k] = num(s.p[k], 1, 3);
      const p0 = d.qs; d.qs = q; o.start.call(this, d); const p = this.p; p.qs = q;
      for (const w of QS_W) { const a = p0 && p0.a && p0.a[w]; if (!a || typeof a !== 'object' || !own(w, a.k)) continue; const D = qsDef(w, a.k).q, M = ['surface', 'snow'].includes(a.m) && this.maps[a.m], st = num(a.st, 0, D.length), dn = a.dn || st >= D.length ? 1 : 0; let sites = a.s;
        const good = M && Array.isArray(sites) && sites.length === D.length && sites.every((l, i) => Array.isArray(l) && l.length === (D[i].k === 'many' ? D[i].m : 1) && l.every(t => Array.isArray(t) && Number.isInteger(t[0]) && Number.isInteger(t[1]) && M.in(t[0], t[1]) && !M.solid(t[0], t[1]))); if (!good && !dn) sites = this.qsSites(w, a.k, this.maps.surface); if (!dn && !sites) continue;
        q.a[w] = {k:a.k, d:num(a.d, 0, 2), m:good ? a.m : 'surface', st, s:dn ? [] : sites, got:good && Array.isArray(a.got) && !dn ? [...new Set(a.got)].filter(i => Number.isInteger(i) && i >= 0 && i < sites[st].length) : [], dn}; if (!dn && q.a[w].got.length >= sites[st].length) q.a[w].got = []; }
      if (d.fol && d.fol.k === 'qs' && QS_W.includes(d.fol.i) && q.a[d.fol.i]) p.fol = d.fol; const full = p.hp >= p.mhp - 1; this.recalc(); if (full) p.hp = p.mhp; this.qsPut();
    },
    snap() { const s = o.snap.call(this); if (this.p.qs) s.qs = JSON.parse(JSON.stringify(this.p.qs)); return s; },
  });
}
if (typeof WorldMap !== 'undefined') { const marks = WorldMap.marks; WorldMap.marks = function (M) { const l = marks.call(this, M), q = G.p.qs; if (q) for (const w of QS_W) { const a = q.a[w], c = G.qsStep(w); if (a && c && a.m === M.id) a.s[a.st].forEach(([x, y], i) => { if (!a.got.includes(i)) l.push({x, y, r:3, c:QS_C[w], t:c.t, s:c.k === 'boss' ? MONSTERS[c.b].s : c.s.replace('effect/cloud_fire#', 'item/misc/misc_lamp')}); }); else if (a && !a.dn) { const d = doorTo(M, a.m); if (d && G.openPortal(d)) l.push({x:d.x, y:d.y, r:2, c:QS_C[w], t:c.t}); } } return l; }; }
if (typeof TEST_PLACES !== 'undefined') TEST_PLACES.splice(TEST_PLACES.findIndex(t => t.id === 'siege') + 1, 0, {id:'quests', n:'Signe and Torvald, all quests open', lvl:20, k:3, f:() => { const p = G.p; p.town.inn = Math.max(p.town.inn, 2); G.townLook(); G.enter('surface', 45, 70); }});
