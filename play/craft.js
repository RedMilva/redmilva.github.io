// Gruvdrift och eget smide. Malmådror sitter i väggarna i The Deep och i Troll Caves, recept släpps av elitmonster och bossar,
// och Hjalma smider. Hjälten väljer själv vad delen ska vara bra på.
'use strict';
const ORES = {
  copper:    {n:'Copper Ore', a:'Copper', icon:'x/ore_copper', vein:'x/vein_copper', c:'#f0a060', from:'veins in the Troll Caves and the Deep', min:1},
  duskiron:  {n:'Duskiron Ore', a:'Duskiron', icon:'x/ore_duskiron', vein:'x/vein_duskiron', c:'#9db4ff', from:'veins in the Deep, floor 2 and below', min:2},
  ashsilver: {n:'Ashsilver Ore', a:'Ashsilver', icon:'x/ore_ashsilver', vein:'x/vein_ashsilver', c:'#e4f2f0', from:'veins in the Deep, floor 8 and below', min:8},
  emberite:  {n:'Emberite Ore', a:'Emberite', icon:'x/ore_emberite', vein:'x/vein_emberite', c:'#ff5a3a', from:'veins in the Deep, floor 15 and below', min:15},
  starmetal: {n:'Starmetal Ore', a:'Starmetal', icon:'x/ore_starmetal', vein:'x/vein_starmetal', c:'#c79bff', from:'veins in the Deep, floor 25 and below', min:25},
};
const ORE_K = Object.keys(ORES); for (const k of ORE_K) MATS[k] = {...ORES[k], ore:1};
// Så mycket kostar varje del. cap = högsta item level metallen klarar, smed = nivån på smedjan som krävs
const CRAFT = {slots:['weapon', 'armor', 'helmet', 'boots'], ore:{weapon:14, armor:12, helmet:8, boots:6}, old:{weapon:4, armor:4, helmet:3, boots:2}, side:{weapon:'iron', armor:'hide', helmet:'bone', boots:'hide'}, sideN:[8, 20, 40, 70, 120], gold:[250, 1500, 4500, 12000, 28000], goldF:{weapon:1, armor:.9, helmet:.7, boots:.5}, ember:[2, 5, 10, 18, 30], cap:[14, 24, 34, 46, 999], smed:[0, 1, 2, 3, 4], luck:.1, dig:4, digT:.5};
// Vad metallen själv ger, per del, och vapnets egen förmåga
const METAL = [
  {k:{gold:5}, t:'+5% gold from monsters'}, {k:{def:5}, t:'+5% armor', w:{khp:2}, wt:'each kill restores 2% of your health'}, {k:{cdr:3}, t:'Skill cooldowns are 3% shorter', w:{kmp:3}, wt:'each kill restores 3% of your mana'},
  {k:{dmg:4, spell:4}, t:'+4% weapon and spell damage', w:{critd:20}, wt:'critical hits deal 20% more damage'}, {k:{main:6}, t:'+6 main stat', w:{frenzy:3}, wt:'each kill gives 3% attack speed, up to five times'},
];
// Namn, nivå, värden, bild i väskan och bild på hjälten. Bilderna färgas i metallens färg av tools/atlas.py
const FORGE = [
  {lvl:10, w:['Copper Cleaver', {atk:28, spd:1.6}, 'copper/item/weapon/falchion1', 'copper/player/hand1/falchion'], h:['Copper Longbow', {atk:25, spd:1.7, rng:6}, 'copper/item/weapon/ranged/longbow1', 'copper/player/hand1/bow_three'], m:['Copper Crook', {atk:19, spd:1.6, rng:5, mag:5, elem:'energi'}, 'copper/item/staff/staff00', 'copper/player/hand1/staff_plain'],
    a:['Copper Mail', {def:17}, 'copper/item/armour/ring_mail1', 'copper/player/body/half_plate'], am:['Copper-Thread Robe', {def:10, mag:7}, 'copper/item/armour/robe1', 'copper/player/body/robe_brown'], c:['Copper Helm', {def:7}, 'copper/item/armour/headgear/helmet1', 'copper/player/head/chain'], cm:['Copper-Band Hat', {def:3, mag:5}, 'copper/item/armour/headgear/hat1', 'copper/player/head/wizard_brown'], b:['Copper Greaves', {def:3, move:.12}, 'copper/item/armour/boots2_jackboots', 'copper/player/boots/middle_gray']},
  {lvl:16, w:['Duskiron Twinblade', {atk:47, spd:1.8, two:1}, 'duskiron/item/weapon/double_sword', 'duskiron/player/hand1/double_sword'], h:['Duskiron Recurve', {atk:36, spd:1.7, rng:6}, 'duskiron/item/weapon/ranged/shortbow3', 'duskiron/player/hand1/bow_two'], m:['Duskiron Stave', {atk:27, spd:1.5, rng:5, mag:7, elem:'is'}, 'duskiron/item/staff/staff04', 'duskiron/player/hand1/staff_fork'],
    a:['Duskiron Hauberk', {def:25}, 'duskiron/item/armour/scale_mail1', 'duskiron/player/body/bplate_metal1'], am:['Duskiron-Laced Robe', {def:14, mag:10}, 'duskiron/item/armour/robe2', 'duskiron/player/body/robe_blue'], c:['Duskiron Visor', {def:9}, 'duskiron/item/armour/headgear/helmet2', 'duskiron/player/head/fhelm_gray3'], cm:['Duskiron Circlet Hat', {def:4, mag:7}, 'duskiron/item/armour/headgear/hat2', 'duskiron/player/head/wizard_blue'], b:['Duskiron Treads', {def:5, move:.14}, 'duskiron/item/armour/boots2_jackboots', 'duskiron/player/boots/middle_gray']},
  {lvl:18, w:['Ashsilver Longsword', {atk:42, spd:1.45}, 'ashsilver/item/weapon/long_sword3', 'ashsilver/player/hand1/long_sword_slant2'], h:['Ashsilver Greatbow', {atk:39, spd:1.7, rng:7}, 'ashsilver/item/weapon/ranged/longbow2', 'ashsilver/player/hand1/great_bow'], m:['Ashsilver Scepter', {atk:29, spd:1.45, rng:6, mag:9, elem:'energi'}, 'ashsilver/item/staff/staff07', 'ashsilver/player/hand1/staff_ring_blue'],
    a:['Ashsilver Plate', {def:29}, 'ashsilver/item/armour/plate1', 'ashsilver/player/body/plate_black'], am:['Ashsilver Raiment', {def:16, mag:13}, 'ashsilver/item/armour/robe_ego2', 'ashsilver/player/body/robe_blue_white'], c:['Ashsilver Horned Helm', {def:11}, 'ashsilver/item/armour/headgear/helmet4', 'ashsilver/player/head/fhelm_horn2'], cm:['Ashsilver Cowl', {def:6, mag:9}, 'ashsilver/item/armour/headgear/hat3', 'ashsilver/player/head/hood_gray'], b:['Ashsilver Striders', {def:6, move:.17}, 'ashsilver/item/armour/boots4_green', 'ashsilver/player/boots/mesh_white']},
  {lvl:20, w:['Emberite Crusher', {atk:57, spd:1.8, two:1, elem:'eld'}, 'emberite/item/weapon/eveningstar3', 'emberite/player/hand1/eveningstar2'], h:['Emberite Flamebow', {atk:41, spd:1.6, rng:7, elem:'eld'}, 'emberite/item/weapon/ranged/longbow3', 'emberite/player/hand1/great_bow'], m:['Emberite Firebrand', {atk:32, spd:1.4, rng:6, mag:12, elem:'eld'}, 'emberite/item/staff/staff03', 'emberite/player/hand1/staff_evil'],
    a:['Emberite Dragonplate', {def:33}, 'emberite/item/armour/pearl_dragon_armour', 'emberite/player/body/dragonarm_pearl'], am:['Emberite Vestments', {def:19, mag:16}, 'emberite/item/armour/robe_art1', 'emberite/player/body/robe_green_gold'], c:['Emberite Warhelm', {def:13}, 'emberite/item/armour/headgear/helmet_art1', 'emberite/player/head/iron_red'], cm:['Emberite Peak', {def:7, mag:11}, 'emberite/item/armour/headgear/hat2', 'emberite/player/head/wizard_white'], b:['Emberite Sabatons', {def:7, move:.19}, 'emberite/item/armour/boots3_stripe', 'emberite/player/boots/middle_gold']},
  {lvl:24, w:['Starmetal Trinity', {atk:62, spd:1.7, two:1, elem:'energi'}, 'starmetal/item/weapon/triple_sword2', 'starmetal/player/hand1/triple_sword2'], h:['Starmetal Skybow', {atk:46, spd:1.55, rng:7, elem:'energi'}, 'starmetal/item/weapon/ranged/shortbow3', 'starmetal/player/hand1/storm_bow'], m:['Starmetal Spire', {atk:36, spd:1.4, rng:6, mag:15, elem:'energi'}, 'starmetal/item/staff/staff09', 'starmetal/player/hand1/staff_fancy'],
    a:['Starmetal Aegis', {def:38}, 'starmetal/item/armour/quicksilver_dragon_scale_mail', 'starmetal/player/body/dragonarm_quicksilver'], am:['Starmetal Mantle', {def:22, mag:19}, 'starmetal/item/armour/robe_art2', 'starmetal/player/body/robe_white'], c:['Starmetal Crown', {def:15}, 'starmetal/item/armour/headgear/helmet_ego2', 'starmetal/player/head/helm_plume'], cm:['Starmetal Halo', {def:9, mag:14}, 'starmetal/item/armour/headgear/hat3', 'starmetal/player/head/hood_white'], b:['Starmetal Soles', {def:9, move:.22}, 'starmetal/item/armour/boots4_green', 'starmetal/player/boots/mesh_white']},
];
FORGE.forEach((f, t) => { for (const v of ['w', 'h', 'm', 'a', 'am', 'c', 'cm', 'b']) {
  const [n, st, icon, doll] = f[v], slot = {w:'weapon', h:'weapon', m:'weapon', a:'armor', am:'armor', c:'helmet', cm:'helmet', b:'boots'}[v];
  ITEMS['cr' + t + v] = {n, slot, ...(slot === 'weapon' ? {type:{w:'melee', h:'bow', m:'staff'}[v], rng:1, ...(v === 'w' ? {} : {two:1})} : {}), ...st, price:Math.round(CRAFT.gold[t] * CRAFT.goldF[slot]), lvl:f.lvl, uniq:1, craft:t + 1, icon, doll, perk:{...METAL[t].k, ...(slot === 'weapon' ? METAL[t].w : {})}, perkT:METAL[t].t + (slot === 'weapon' && METAL[t].wt ? ', and ' + METAL[t].wt : '')};
} });
// Recept: '0weapon' = första metallen, vapen. Hjälten smider alltid det som passar klassen
const RECIPES = FORGE.flatMap((f, t) => CRAFT.slots.map(s => t + s));
const REC_FROM = ['Hjalma teaches the first. Elites and bosses on the surface, in the Crypt and in the Troll Caves carry the rest', 'The Ash Dragon, the Frozen Ruins and the Deep', 'The Engine under the Frozen Ruins, and floor 6 and below in the Deep', 'Floor 13 and below in the Deep', 'Floor 23 and below in the Deep'];
const FOCUS = {main:{n:'Power', d:'more of your main stat'}, vit:{n:'Endurance', d:'more Vitality'}, crit:{n:'Precision', d:'more critical chance'}, haste:{n:'Speed', d:'faster attacks', s:['weapon', 'boots']}, leech:{n:'Thirst', d:'steals life', s:['weapon']}, hp:{n:'Bulk', d:'more health', s:['armor', 'helmet', 'boots']}};
TITLES.push({id:'forge', n:'Hand of the Forge', d:'Craft something from each of the five metals', ok:p => ORE_K.every((k, i) => p.made && p.made[i]), at:{main:6, vit:4}});

// Ådror i väggar som går att nå. Samma frö ger samma ådror
function addVeins(m, seed, n, pick) {
  const R = rngFrom(seed), seen = m.reach(m.start.x, m.start.y), L = []; for (let y = 2; y < m.h - 2; y++) for (let x = 2; x < m.w - 2; x++) if (m.b[m.i(x, y)] === 2 && /wall/.test(m.o[m.i(x, y)]) && Math.hypot(x - m.start.x, y - m.start.y) > 9) { const f = seen[m.i(x, y + 1)], s = [[1, 0], [-1, 0], [0, -1]].some(([a, b]) => seen[m.i(x + a, y + b)]); if (f || s) L.push([x, y, f ? 1 : .15]); }
  m.veins = []; for (let g = 0; g < 3000 && m.veins.length < n && L.length; g++) { const [x, y, w] = L[R() * L.length | 0]; if (R() > w || m.veins.some(v => Math.hypot(v.x - x, v.y - y) < 6) || m.portals.some(p => cheb(p, {x, y}) < 3)) continue; m.veins.push({x, y, k:pick(R), i:m.i(x, y), rich:R() < .12, h:0}); }
  return m;
}
// Vilken malm som finns på ett visst djup: mest av den nyaste sorten, och en liten chans att hitta nästa i förväg
function oreAt(d) { return R => { let t = 0; ORE_K.forEach((k, i) => { if (d >= ORES[k].min) t = i; }); const r = R(), fresh = d - ORES[ORE_K[t]].min < 2; if (r < .05 && t < 4 && d > 2 && ORES[ORE_K[t + 1]].min - d < 5) return ORE_K[t + 1]; return ORE_K[Math.max(0, r < (fresh ? .5 : .65) ? t : r < .9 ? t - 1 : t - 2)]; }; }
const deepVeins = (m, d, run) => addVeins(m, run * 17 + d * 104729, 4 + Math.min(3, d / 8 | 0) + (d % 5 ? 0 : 1), oreAt(d));

Object.assign(G, {
  // ---------- Gruvdrift ----------
  veinKey() { return this.p.run + ':' + this.map.depth; },
  veinOpen(v) { const p = this.p; if (this.map.depth) return !(p.mined && p.mined.k === this.veinKey() && p.mined.l.includes(v.i)); const t = p.cv && p.cv[v.i]; return t == null || p.played - t > 900; }, // i grottan växer malmen tillbaka efter en kvart
  veins() { return (this.map.veins || []).filter(v => this.veinOpen(v)); },
  veinAt(x, y) { const v = (this.map.veins || []).find(v => v.x === x && v.y === y); return v && this.veinOpen(v) ? v : null; },
  dig(v) { const p = this.p; if (p.dig !== v) { p.dig = v; p.digT = .25; p.digN = 0; } p.tgt = null; p.chase = false; if (cheb(p, v) > 1 && !this.walkTo(v.x, v.y, 1)) p.dig = null; },
  digTick(dt, dx, dy) {
    const p = this.p; if (dx || dy) { const v = !p.mv && (this.veinAt(p.x + dx, p.y + dy) || dx && this.veinAt(p.x + dx, p.y) || dy && this.veinAt(p.x, p.y + dy)); if (!v) { p.dig = null; return; } if (p.dig !== v) this.dig(v); }
    const v = p.dig; if (!v || p.mv || p.path || p.tgt && p.chase || this.mons.some(m => m.aggro && cheb(m, p) <= Math.max(1, p.rng) && m.hp > 0)) return; // striden går före
    if (cheb(p, v) > 1) { if (++p.digN > 3 || !this.walkTo(v.x, v.y, 1)) p.dig = null; return; }
    if ((p.digT -= dt) > 0) return; p.digT = this.digSpeed(); p.lunge = .18; p.lx = v.x - p.x; p.ly = v.y - p.y; if (p.lx) p.face = p.lx; v.h++; snd('pick'); v.s = this.time;
    for (const m of this.mons) if (!m.aggro && !m.d.boss && !m.d.still && cheb(m, v) < 8 && Math.random() < .12) { m.aggro = true; m.seen = 6; this.text('!', m.x, m.y - .5, '#ff9a8a', true); } // hackandet hörs
    if (v.h < this.digNeed()) return; p.dig = null; v.h = 0; if (this.map.depth) { if (!p.mined || p.mined.k !== this.veinKey()) p.mined = {k:this.veinKey(), l:[]}; p.mined.l.push(v.i); } else (p.cv = p.cv || {})[v.i] = Math.round(p.played);
    const first = !ORE_K.some(k => p.mat[k]) && !p.rec.length, n = this.digMore(rint(3, 5)) * (v.rich ? 2 : 1); this.addMat(v.k, n, v, -.2); this.jobXp('mine', Math.round(this.oreXp(ORE_K.indexOf(v.k)) * n)); snd('ore'); if (v.rich) this.say('A rich vein!', ORES[v.k].c); if (!p.ores[v.k]) { p.ores[v.k] = 1; this.sys('New ore: ' + ORES[v.k].a, ['Hjalma can work it into gear in Emberhold.', ...(first ? ['Hjalma already knows one recipe.'] : [])]); } if (first) p.rec.push('0weapon'); this.save();
  },
  // ---------- Recept ----------
  recTiers(m) { const M = this.map, d = M.depth, L = m.d.lvl; if (m.world || m.night) return [L < 16 ? 0 : L < 24 ? 1 : L < 32 ? 2 : L < 42 ? 3 : 4]; if (M.world) return [3, 4]; if (d) return [0, 1, ...(d >= 6 ? [2] : []), ...(d >= 13 ? [3] : []), ...(d >= 23 ? [4] : [])]; return M.base ? [1, 2, 3] : M.id === 'core' ? [1, 2] : M.id === 'snow' ? [0, 1] : m.k === 'dragon' ? [1] : [0]; },
  recipeDrop(m) {
    const p = this.p; if (m.minion || m.d.lvl < 5) return; if (Math.random() > (m.d.boss ? 1 : m.d.el ? .16 : m.night ? .05 : .01)) return; const l = RECIPES.filter(r => this.recTiers(m).includes(+r[0]) && !p.rec.includes(r)); if (!l.length) return;
    const r = l[rint(0, l.length - 1)]; p.rec.push(r); snd('quest'); this.text('Recipe!', m.x, m.y - 1.1, ORES[ORE_K[r[0]]].c, true); this.sys('Recipe found: ' + ITEMS[this.recItem(r)].n, [`${p.rec.length} of ${RECIPES.length} recipes.`, 'Blacksmith Hjalma can craft it in Emberhold.']);
  },
  recItem(r, cls = this.p.cls) { const s = r.slice(1), mg = CASTER(cls) ? 'm' : ''; return 'cr' + r[0] + (s === 'weapon' ? {warrior:'w', paladin:'w', hunter:'h', mage:'m', necro:'m'}[cls] : s === 'armor' ? 'a' + mg : s === 'helmet' ? 'c' + mg : 'b'); },
  craftCost(r, hot) { const t = +r[0], s = r.slice(1), c = {gold:Math.round(CRAFT.gold[t] * CRAFT.goldF[s]), [ORE_K[t]]:CRAFT.ore[s]}; if (t) c[ORE_K[t - 1]] = CRAFT.old[s]; c[CRAFT.side[s]] = Math.round(CRAFT.sideN[t] * CRAFT.goldF[s]); if (hot) c.ember = CRAFT.ember[t]; return c; },
  focusOf(r) { return Object.keys(FOCUS).filter(k => !FOCUS[k].s || FOCUS[k].s.includes(r.slice(1))); },
  craftLvl(r) { return Math.min(this.p.lvl, CRAFT.cap[r[0]]); },
  focusVal(r, f, q, m = 1.2) { const L = this.craftLvl(r), k = f === 'main' ? MAIN[this.p.cls] : f; return [k, Math.max(1, Math.round(AFFIX[k].v(Math.max(L, FORGE[r[0]].lvl)) * m * (1 + q * .08)))]; },
  sample(r, f, hot) { const L = this.craftLvl(r), q = hot ? 3 : 2; return {id:this.recItem(r), n:1, up:0, r:q, af:[this.focusVal(r, f, q)], ...(L > 15 ? {il:L} : {})}; }, // så här blir den, utan de slumpade bonusarna
  craft(r, f, hot) {
    const p = this.p, c = this.craftCost(r, hot), t = +r[0]; if (!p.rec.includes(r) || !this.home() || !this.focusOf(r).includes(f)) return null; if (this.tl('smith') < CRAFT.smed[t]) { this.say('The Smithy must be level ' + CRAFT.smed[t] + '.', '#ff9a8a'); return null; } if (!this.affords(c)) { this.say('You cannot afford that.', '#ff9a8a'); return null; } if (this.bagFull()) { this.say('Your bag is full.', '#ff9a8a'); return null; }
    this.pay(c); const it = this.sample(r, f, hot), top = Math.random() < CRAFT.luck; if (top) it.r++; it.af = [this.focusVal(r, f, it.r, rnd(1.1, 1.35))]; const d = ITEMS[it.id], ks = Object.keys(AFFIX).filter(k => k !== it.af[0][0] && k !== 'luck' && (k !== 'haste' || d.slot === 'weapon' || d.slot === 'boots') && (!['str', 'agi', 'mag'].includes(k) || k === MAIN[p.cls])).sort(() => Math.random() - .5);
    for (const k of ks.slice(0, RARITY[it.r].k - 1)) it.af.push([k, Math.max(1, Math.round(AFFIX[k].v(it.il || d.lvl) * rnd(.85, 1.25) * (1 + it.r * .08)))]); it.by = p.name; p.inv.push(it); p.made[t] = (p.made[t] || 0) + 1; snd('forge'); if (top) { snd('level'); this.sys('Masterpiece!', [this.itemName(it), 'Hjalma has never made one better. It came out ' + RARITY[it.r].n + '.']); }
    this.titles(); this.dirty = true; this.save(); return it;
  },
});
// Metallens egen bonus räknas in där evolutionens gör det
{ const old = G.evoPerks; G.evoPerks = function (K) { old.call(this, K); for (const it of Object.values(this.p.eq)) if (it && ITEMS[it.id].perk) for (const [k, v] of Object.entries(ITEMS[it.id].perk)) K[k] += v; }; }
