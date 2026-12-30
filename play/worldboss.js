// Världsbossar: ibland dyker en jätteboss upp någonstans i Askheim och stannar en stund. Tiden räknas bara medan man spelar.
'use strict';
const WB = {lvl:8, first:240, wait:[1300, 1900], stay:900, own:.4}; // sekunder. own = chansen att bossens eget föremål faller igen
Object.assign(MONSTERS, {
  nidhild: {n:'Nidhild, the Many-Headed', lvl:8, boss:1, soft:.4, big:2, s:'mon/dragons/hydra5', hp:2310, dmg:[20,32], int:1.2, spd:2.8, xp:800, gold:[300,500], sight:8, poison:.4, regen:3, res:{gift:0,eld:1.35,is:.8}, slam:{r:2,cd:7,wind:1.2,dmg:68}, phases:[{at:.66, do:'quake', n:'Five heads strike', t:'The heads hammer the ground in rings. Step through them between the waves!', say:'HSSSSS!'}, {at:.3, do:'rage', n:'Frenzied', t:'Every head bites at once. Stay out of the red!', say:'HSSSSSSSS!', set:{int:.75, spd:1.15}}], say:['Hssss.'], loot:[]},
  aurgrim: {n:'Aurgrim, the Gilded', lvl:8, boss:1, soft:.4, big:2, s:'mon/dragons/golden_dragon', hp:2200, dmg:[24,38], int:1.7, spd:3.0, xp:800, gold:[900,1400], sight:9, res:{eld:0,is:1.35}, breath:{len:5,cd:6,wind:1.2,dmg:75}, slam:{r:1,cd:8,wind:1.0,dmg:65}, phases:[{at:.6, do:'fly', n:'In flight', t:'Aurgrim takes to the air. Keep moving and stay off the burning ground!', say:'Mine! All of it is mine!', sec:8}, {at:.25, do:'rain', n:'Raining gold', t:'Molten gold falls where you stand. Never stop moving!', say:'You want gold? HAVE IT!'}], say:['Another thief.','I can smell your purse.'], loot:[]},
  hrym:    {n:'Hrym, the Walking Mountain', lvl:8, boss:1, soft:.4, big:2.2, s:'mon/unique/iron_giant', hp:2860, dmg:[27,43], int:2.2, spd:2.3, xp:800, gold:[350,550], sight:8, res:{fysisk:.8,energi:1.35,gift:0}, slam:{r:2,cd:6,wind:1.3,dmg:78}, phases:[{at:.7, do:'quake', n:'Landslide', t:'The ground splits in rings. Step through them between the waves!', say:'SMALL THINGS. LOUD THINGS.'}, {at:.3, do:'rage', n:'Avalanche', t:'His blows reach further now. Back away from the red!', say:'FALL DOWN.', set:{slamR:3, int:.85}}], say:['WHO WAKES ME?'], loot:[]},
  skoll:   {n:'Skoll, the Stormhound', lvl:8, boss:1, soft:.4, big:1.9, s:'mon/animals/raiju', hp:1940, dmg:[20,31], int:1.1, spd:4.0, xp:800, gold:[300,500], sight:9, elem:'energi', res:{energi:0,is:1.3}, breath:{len:4,cd:7,wind:1.0,dmg:68,el:'energi',fx:'effect/cloud_neg#'}, phases:[{at:.7, do:'mist', n:'Stormstep', t:'Skoll jumps with the lightning. Leave the red when he lands!', say:'GRRRR!'}, {at:.35, do:'grid', n:'Thunderhead', t:'Lightning strikes in rows, then in columns. Find the safe line!', say:'AWOOOOO!'}], say:['Grrrr.'], loot:[]},
});
// Bossarnas egna föremål. Passar alla klasser och får alltid klassens main stat
Object.assign(ITEMS, {
  wbfang:  {n:'Fang of the Many-Headed', slot:'amulet', leech:.07, crit:4, price:2600, lvl:8, uniq:1, icon:'item/amulet/eye_green'},
  wbcrown: {n:'Aurgrim\'s Crown', slot:'helmet', def:9, res:{eld:.2}, price:3200, lvl:8, uniq:1, icon:'item/armour/headgear/helmet_ego3', doll:'player/head/crown_gold2'},
  wbheart: {n:'Hide of the Walking Mountain', slot:'armor', def:20, price:3600, lvl:8, uniq:1, icon:'item/armour/scale_mail3', doll:'player/body/plate_and_cloth'},
  wbtread: {n:'Stormhound Treads', slot:'boots', def:4, move:.2, crit:3, price:2600, lvl:8, uniq:1, icon:'item/armour/boots3_stripe', doll:'player/boots/mesh_blue'},
});
const WB_K = {nidhild:{it:'wbfang', z:[38, 90, 86, 113], hi:'Something with too many heads has crawled out of the ash.'}, aurgrim:{it:'wbcrown', z:[60, 36, 118, 48], hi:'A golden shape circles over the fields.'}, hrym:{it:'wbheart', z:[4, 4, 32, 30], hi:'The mountain has stood up and started walking.'}, skoll:{it:'wbtread', z:[4, 42, 34, 112], hi:'Thunder rolls through the forest, but there are no clouds.'}};
Object.assign(MAT_OF, {nidhild:'hide', aurgrim:'hide', hrym:'iron', skoll:'bone'});
COLLECT.world = {n:'World Bosses', w:'Anywhere in Askheim', m:Object.keys(WB_K), b:{main:4}, t:'+# main stat'};
TITLES.push({id:'world', n:'Legend of Askheim', d:'Defeat all four world bosses', ok:p => Object.keys(WB_K).every(k => p.killed[k]), at:{main:8, vit:6}});
Object.assign(G, {
  wbSpot(k) { // en öppen plats inom bossens område som går att nå till fots
    const m = this.maps.surface, [x0, y0, x1, y1] = WB_K[k].z, seen = this.wbSeen || (this.wbSeen = m.reach(m.start.x, m.start.y)); let best = null, bs = 1e9;
    for (let i = 0; i < 400; i++) { const x = rint(x0, x1), y = rint(y0, y1); if (!m.in(x, y) || !seen[m.i(x, y)] || m.solid(x, y) || this.map === m && cheb({x, y}, this.p) < 14) continue; let s = 0; for (const [a, b] of this.around(x, y, 4)) if (m.solid(a, b)) s++; s += rnd(0, 6); if (s < bs) { bs = s; best = [x, y]; } } return best;
  },
  wbNext() { const p = this.p, l = Object.keys(WB_K), left = l.filter(k => !p.killed[k] && k !== p.wb.last), o = left.length ? left : l.filter(k => k !== p.wb.last); return o[rint(0, o.length - 1)]; },
  wbTick() { // en gång i sekunden
    const p = this.p; if (p.lvl < WB.lvl) return; if (p.wb && this.wbM && this.wbM.hp > 0) { p.wb.x = this.wbM.sp.x; p.wb.y = this.wbM.sp.y; } if (!p.wb) p.wb = {next:p.played + WB.first}; const w = p.wb;
    if (w.k) { if (p.played > w.end && !(this.wbM && this.wbM.aggro)) { if (this.wbM && this.wbM.hp > 0) this.wbRemove(this.wbM); this.say(MONSTERS[w.k].n + ' has moved on.', '#d9a0ff'); this.wbDone(); } return; }
    if (p.played < w.next) return; const k = this.wbNext(), q = this.wbSpot(k); if (!q) { w.next = p.played + 30; return; }
    Object.assign(w, {k, x:q[0], y:q[1], end:p.played + WB.stay, lvl:p.lvl + (p.lvl < 12 ? 1 : p.lvl < 20 ? 2 : 3)}); this.wbPlace(); snd('boss'); this.sys('World boss: ' + MONSTERS[k].n, [WB_K[k].hi, `Seen in ${zoneAt(this.maps.surface, ...q).n}. It stays for ${Math.round(WB.stay / 60)} minutes.`, 'Your map shows the way.']); this.save();
  },
  wbPlace() { this.wbM = null; const w = this.p.wb; if (!w || !w.k || this.map.id !== 'surface') return; const m = this.spawnAt({m:w.k, lvl:w.lvl, x:w.x, y:w.y}, true); if (m) { m.world = 1; this.wbM = m; } },
  wbRemove(m) { for (const o of [...this.mons]) if (o === m || o.minion && cheb(o, m) < 12) { o.hp = 0; this.occ.delete(this.map.i(o.x, o.y)); this.mons.splice(this.mons.indexOf(o), 1); } if (this.p.tgt === m) this.p.tgt = null; for (let i = 0; i < 6; i++) this.addFx('effect/cloud_black_smoke', m.x + rnd(-1, 1), m.y + rnd(-1, 1), .6, i * .08); },
  wbDone() { const p = this.p; this.wbM = null; p.wb = {last:p.wb && p.wb.k, next:p.played + rint(...WB.wait)}; this.save(); },
  wbLoot(m) { // föremålen som bara världsbossar bär på
    const p = this.p, id = WB_K[m.k].it, own = p.inv.some(i => i.id === id) || Object.values(p.eq).some(i => i && i.id === id), l = []; if (!own || Math.random() < WB.own) { const it = this.forgeLoot(id, 'set', m.d.lvl), k = MAIN[p.cls]; it.af = [[k, Math.max(1, Math.round(AFFIX[k].v(it.il || 10) * rnd(1, 1.3)))], ...it.af.filter(a => a[0] !== k).slice(0, 2)]; l.push(it); }
    const g = this.randomGear(m.d); if (g) l.push(this.forgeLoot(g, 'boss', m.d.lvl)); return l;
  },
  wbLeft() { const w = this.p.wb; return w && w.k ? Math.max(0, w.end - this.p.played) : 0; },
});
