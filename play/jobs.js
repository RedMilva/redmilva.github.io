// Yrken: fiske, matlagning och gruvdrift med egna levels. Hjälten kan också arbeta medan spelet är stängt.
// Regel: yrkena ger en fördel men är aldrig ett måste. Bonusarna är små och bara en måltid gäller åt gången.
'use strict';
const JOBS = {
  fish:{n:'Fishing', icon:'x/rod', c:'#7fd0ff', ten:'+2 main stat', k:{main:2}, d:'Tap the rings on the water to cast. When the float goes under, pull.', w:'fishing'},
  cook:{n:'Cooking', icon:'x/pan', c:'#ffb26b', ten:'+2% maximum health', k:{hp:2}, d:'Cook what you catch and hunt. A meal lasts 15 minutes, and only one works at a time.', w:'cooking'},
  mine:{n:'Mining', icon:'x/ore_copper', c:'#f0a060', ten:'+3% armor', k:{def:3}, d:'Tap ore in the walls of the Troll Caves and the Deep.', w:'mining'},
};
const JOB_K = Object.keys(JOBS), JOB_MAX = 50, MEAL_T = 900;
const jobNeed = l => Math.round(260 * (.02 + .012 * l) * (4 + 1.1 * l)); // ungefär 15 timmars eget spel till level 50
const effort = l => 4 + 1.1 * l; // vad en stunds arbete ger på en viss level
// Fiskarna. at = river, ice eller sea, when = night eller ebb, kg = minsta och största vikt, w = hur ofta den nappar
const FISH = {
  minnow: {n:'Ash Minnow', at:'river', lvl:1, kg:[.05, .2], pay:1, w:3}, trout:{n:'Coppertrout', at:'river', lvl:3, kg:[.4, 2.5], pay:1, w:3}, pike:{n:'Charpike', at:'river', lvl:7, kg:[1.5, 9], pay:2, w:2.5}, lantern:{n:'Lantern Eel', at:'river', lvl:10, when:'night', kg:[.6, 3], pay:3, w:4}, whisk:{n:'Old Whiskers', at:'river', lvl:8, trophy:1, kg:[38, 71], pay:0},
  smelt:  {n:'Glass Smelt', at:'ice', lvl:6, kg:[.05, .3], pay:2, w:3}, cod:{n:'Rime Cod', at:'ice', lvl:11, kg:[2, 14], pay:2, w:3}, char:{n:'Moon Char', at:'ice', lvl:17, when:'night', kg:[1, 6], pay:4, w:4}, pale:{n:'The Pale King', at:'ice', lvl:14, trophy:1, kg:[60, 118], pay:0},
  herring:{n:'Cinder Herring', at:'sea', lvl:12, kg:[.2, .7], pay:2, w:3}, mack:{n:'Soot Mackerel', at:'sea', lvl:18, kg:[.5, 3], pay:3, w:3}, ray:{n:'Sand Ray', at:'sea', lvl:23, when:'ebb', kg:[3, 24], pay:4, w:3}, squid:{n:'Ghost Squid', at:'sea', lvl:28, when:'night', kg:[2, 19], pay:5, w:4}, ship:{n:'The Forty-First Ship', at:'sea', lvl:25, trophy:1, kg:[410, 890], pay:0},
};
const FISH_K = Object.keys(FISH), WATER = {river:{n:'Rivers and ponds', w:'Emberhold pond and the river on the surface'}, ice:{n:'Under the ice', w:'Holes in the ice of the Frozen Ruins'}, sea:{n:'The Ashen Sea', w:'The shore of the Ashen Coast'}};
const WHEN = {night:'Only at night', ebb:'Only at low tide'};
// Fisksamlingen: bara det man drar upp själv räknas. Bonus gånger rang, precis som korten
const FSET = {river:{b:{xp:3}, t:'+#% XP from monsters'}, ice:{b:{hp:3}, t:'+#% maximum health'}, sea:{b:{dmg:3, spell:3}, t:'+#% weapon and spell damage'}, trophy:{n:'Trophies', b:{main:4}, t:'+# main stat'}};
const FISH_N = [1, 10, 40], FISH_NT = [1, 2, 4], fishOf = id => FISH_K.filter(k => id === 'trophy' ? FISH[k].trophy : FISH[k].at === id && !FISH[k].trophy);
const FOODS = {meat:{n:'Game Meat', icon:'item/food/chunk'}}; for (const k of FISH_K) FOODS[k] = {n:FISH[k].n, icon:'x/fish_' + k};
const TROPHY = {p:.012, sure:85};
// Rätterna. need = råvaror, b = bonus (k som i PERKS), mainL = main stat som växer med hjältens level
const DISH = {
  skewer:{n:'Charred Skewer', lvl:1, need:{meat:4}, b:{hp:6}, t:'+6% maximum health', icon:'item/food/meat_ration'},
  fry:   {n:'Fried Minnows', lvl:1, need:{minnow:6}, b:{xp:6}, t:'+6% XP from monsters', icon:'x/dish_fry'},
  smoked:{n:'Smoked Trout', lvl:5, need:{trout:5}, b:{mp:20, cdr:4}, t:'+20% maximum mana, and skill cooldowns are 4% shorter', icon:'x/dish_smoked'},
  stew:  {n:'Hunter\'s Stew', lvl:8, need:{pike:4, meat:4}, mainL:1, b:{}, t:'+# main stat', icon:'x/dish_stew'},
  pie:   {n:'Lantern Eel Pie', lvl:12, need:{lantern:4, meat:4}, b:{crit:5}, t:'+5% critical chance', icon:'item/food/pizza'},
  soup:  {n:'Frostfin Soup', lvl:15, need:{cod:5, smelt:5}, b:{def:12, hp:6}, t:'+12% armor and +6% maximum health', icon:'x/dish_soup'},
  roll:  {n:'Cinder Rolls', lvl:19, need:{herring:6, meat:3}, b:{gold:20}, t:'+20% gold from monsters', icon:'item/food/bread_ration'},
  chowder:{n:'Captain\'s Chowder', lvl:23, need:{mack:5, cod:4}, b:{dmg:8, spell:8}, t:'+8% weapon and spell damage', icon:'x/dish_chowder'},
  moon:  {n:'Moonlit Platter', lvl:28, need:{char:4, ray:4}, b:{xp:15}, t:'+15% XP from monsters', icon:'x/dish_moon'},
  feast: {n:'Last Harbor Feast', lvl:35, need:{squid:4, mack:5, meat:5}, mainL:1, b:{hp:8, xp:8}, t:'+# main stat, +8% maximum health and +8% XP from monsters', icon:'x/dish_feast'},
};
const DISH_K = Object.keys(DISH); for (const k of DISH_K) { const d = DISH[k]; d.sum = Object.values(d.need).reduce((a, b) => a + b, 0); ITEMS['meal_' + k] = {n:d.n, slot:'use', meal:k, price:Math.round(d.sum * (2 + d.lvl * .16) * 2), lvl:1, stack:1, icon:d.icon, d:d.t}; }
// Borta från spelet: antal per timme, ungefär hälften av vad man hinner själv. Malm är glesare, annars skulle smidet ta slut på en natt
const IDLE = {fish:130, cook:30, ore:12, xp:130, bg:.5, own:30}; // bg = träningen i bakgrunden medan man spelar, som andel av takten när spelet är stängt. own = så länge den vilar efter eget arbete
const ORE_L = [1, 6, 14, 22, 32];
TITLES.push(
  {id:'angler', n:'Friend of the Deep Water', d:'Land all three trophy fish', ok:p => p.fsh && fishOf('trophy').every(k => p.fsh.n[k]), at:{main:6, vit:4}},
  {id:'chef', n:'Keeper of the Pot', d:'Cook every dish', ok:p => p.fsh && DISH_K.every(k => p.fsh.d[k]), at:{main:4, vit:4}},
  {id:'master', n:'Master of a Trade', d:'Reach level 50 in a profession', ok:p => p.job && JOB_K.some(k => p.job[k].l >= JOB_MAX), at:{main:8}},
);

// ---------- Fiskeplatser ----------
{ const old = G.build; G.build = function () {
  old.call(this); const M = this.maps, S = M.surface, R = rngFrom(77); S.rect(66, 56, 5, 3, (x, y) => { S.o[S.i(x, y)] = ''; S.b[S.i(x, y)] = 0; S.set(x, y, 'w'); }); S.water = 'river'; M.snow.water = 'ice'; M.coast.water = 'sea';
  const shore = (m, n, gap, first, test) => { const seen = m.reach(m.start.x, m.start.y), L = []; for (let y = 1; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) if (test(x, y) && DIR8.slice(0, 4).some(([a, b]) => seen[m.i(x + a, y + b)])) L.push([x, y]); m.spots = first.map(([x, y]) => ({x, y})); for (let g = 0; g < 4000 && m.spots.length < n && L.length; g++) { const [x, y] = L[R() * L.length | 0]; if (!m.spots.some(s => Math.hypot(s.x - x, s.y - y) < gap)) m.spots.push({x, y}); } };
  shore(S, 15, 9, [[66, 57]], (x, y) => S.gr(x, y) === 'w'); shore(M.coast, 11, 9, [], (x, y) => M.coast.gr(x, y) === 'w' && !M.coast.o[M.coast.i(x, y)]);
  const N = M.snow, seen = N.reach(N.start.x, N.start.y); N.spots = []; for (let g = 0; g < 6000 && N.spots.length < 9; g++) { const x = 5 + (R() * 74 | 0), y = 24 + (R() * 45 | 0); if (seen[N.i(x, y)] && N.gr(x, y) === 'I' && DIR8.every(([a, b]) => !N.solid(x + a, y + b)) && !N.spawns.some(s => cheb(s, {x, y}) < 3) && !N.notes.some(s => cheb(s, {x, y}) < 2) && !N.portals.some(s => cheb(s, {x, y}) < 3) && !N.spots.some(s => Math.hypot(s.x - x, s.y - y) < 5)) { N.put(x, y, 'x/icehole', 1); N.spots.push({x, y}); } }
}; }

Object.assign(G, {
  // ---------- Levels ----------
  jobInit(d) { // gamla hjältar får sin gruvdrift räknad ur det de redan har hackat och smitt
    const p = this.p; if (!p.job) { p.job = Object.fromEntries(JOB_K.map(k => [k, {l:1, x:0}])); let x = 0; ORE_K.forEach((k, i) => { x += ((p.mat[k] || 0) + (p.made[i] || 0) * 10) * this.oreXp(i); }); if (x) { this.jobXp('mine', Math.round(x), 1); this.jobOld = p.job.mine.l; } }
    if (!p.fsh) p.fsh = {n:{}, kg:{}, d:{}, dry:0}; if (!p.food) p.food = {}; if (!JOBS[p.idle]) p.idle = 'fish'; if (!DISH[p.dish]) p.dish = 'skewer'; p.cast = null;
  },
  jobL(k) { return this.p.job[k].l; },
  oreXp(i) { return 3.2 * effort(ORE_L[i]); },
  jobXp(k, n, quiet, bg) { // ger yrkets levels, returnerar hur många som blev
    if (!bg && !quiet) this.jobOwn = this.time; const j = this.p.job[k], a = j.l; if (j.l >= JOB_MAX) return 0; j.x += n; while (j.l < JOB_MAX && j.x >= jobNeed(j.l)) { j.x -= jobNeed(j.l); j.l++; } if (j.l >= JOB_MAX) j.x = 0; if (j.l === a) return 0; const ten = Math.floor(j.l / 10) - Math.floor(a / 10);
    if (this.on || quiet) { if (ten && this.p.k) this.recalc(); } if (!quiet) { snd('level'); const l = this.jobNew(k, a, j.l); if (l.length || ten) this.sys(`${JOBS[k].n} level ${j.l}`, [...(ten ? [`Forever: ${this.ten(k, Math.floor(j.l / 10))}.`] : []), ...l]); else this.say(`${JOBS[k].n} level ${j.l}!`, JOBS[k].c); this.titles(null); } this.dirty = true; return j.l - a;
  },
  jobNew(k, a, b) { const f = o => o.lvl > a && o.lvl <= b; return k === 'fish' ? FISH_K.filter(i => f(FISH[i]) && !FISH[i].trophy).map(i => `${FISH[i].n} can bite now.`) : k === 'cook' ? DISH_K.filter(i => f(DISH[i])).map(i => `New dish: ${DISH[i].n}.`) : [[15, 'You need one swing less for each vein.'], [35, 'You need one swing less for each vein.']].filter(([l]) => l > a && l <= b).map(q => q[1]); },
  ten(k, n) { return JOBS[k].ten.replace(/\d+/, v => v * n).replace('main stat', ATTR[MAIN[this.p.cls]].n); },
  jobPerks(K) {
    const p = this.p; if (!p.job) return; for (const j of JOB_K) for (const [k, v] of Object.entries(JOBS[j].k)) K[k] += v * Math.floor(p.job[j].l / 10); for (const id in FSET) { const r = this.fishRank(id); if (r) for (const [k, v] of Object.entries(FSET[id].b)) K[k] += v * r; }
    if (p.meal && DISH[p.meal.id]) { const d = DISH[p.meal.id]; for (const [k, v] of Object.entries(d.b)) K[k] += v; if (d.mainL) K.main += this.mealMain(); }
  },
  // ---------- Fiske ----------
  spotAt(x, y) { return (this.map.spots || []).find(s => s.x === x && s.y === y); },
  fishWhen(f) { return !f.when || (f.when === 'night' ? this.isNight() : this.map.chests ? this.tide() < .4 : false); },
  bites() { return FISH_K.filter(k => { const f = FISH[k]; return !f.trophy && f.at === this.map.water && f.lvl <= this.jobL('fish') && this.fishWhen(f); }); },
  fishOne(k) { const n = this.p.fsh.n[k] || 0; return (FISH[k].trophy ? FISH_NT : FISH_N).filter(x => n >= x).length; },
  fishRank(id) { return Math.min(...fishOf(id).map(k => this.fishOne(k))); },
  fish(s) {
    const p = this.p; if (p.cast && p.cast.s === s) return this.reel(); const low = Math.min(...FISH_K.filter(k => FISH[k].at === this.map.water).map(k => FISH[k].lvl)); if (low > this.jobL('fish')) return this.say(`The fish here need Fishing level ${low}. Try the pond in Emberhold.`, '#ff9a8a');
    if (this.mons.some(m => m.aggro && m.hp > 0 && cheb(m, p) < 9)) return this.say('Not while something is hunting you.', '#ff9a8a'); p.tgt = null; p.chase = p.again = false; p.dig = null; p.cast = {s, st:'go', n:0, t:0}; if (cheb(p, s) > 1 && !this.walkTo(s.x, s.y, 1)) p.cast = null;
  },
  fishWait() { return rnd(5.5, 11) * (1 - this.jobL('fish') * .01); },
  fishWindow() { return 1.05 + this.jobL('fish') * .008; },
  castLine() { const c = this.p.cast; c.st = 'wait'; c.t = 0; c.w = this.fishWait(); c.nib = c.w > 6 ? rnd(2, c.w - 2) : 99; c.a = this.time; snd('cast2'); },
  fishStop(t) { const p = this.p; if (!p.cast) return; if (t && p.cast.st !== 'go') this.say(t, '#9fd8ff'); p.cast = null; },
  fishTick(dt, dx, dy) {
    const p = this.p, c = p.cast; if (!c) return; if (dx || dy || p.tgt && p.chase || p.talk) return this.fishStop(); if (this.mons.some(m => m.aggro && m.hp > 0 && cheb(m, p) < 7)) { snd('warn'); return this.fishStop('Something is coming. You pull in the line.'); }
    if (p.mv || p.path) return; if (c.st === 'go') { if (cheb(p, c.s) > 1) { if (++c.n > 3 || !this.walkTo(c.s.x, c.s.y, 1)) p.cast = null; return; } p.face = c.s.x - p.x || p.face; return this.castLine(); }
    if (cheb(p, c.s) > 1) return this.fishStop(); c.t += dt;
    if (c.st === 'wait') { if (c.t > c.nib) { c.nib = 99; c.tw = this.time; snd('nib'); } if (c.t >= c.w) { c.st = 'bite'; c.t = 0; snd('bite'); this.text('!', c.s.x, c.s.y - .6, '#ffe08a', true); } }
    else if (c.st === 'bite') { if (c.t > this.fishWindow()) { this.text('It got away', c.s.x, c.s.y - .4, '#b9ad9a'); c.st = 'rest'; c.t = 0; c.w = .9; } }
    else if (c.t >= c.w) this.castLine();
  },
  reel() { // sant om draget togs om hand av fisket
    const p = this.p, c = p.cast; if (!c || c.st === 'go') return false; if (c.st === 'rest' || c.st === 'wait' && c.t < .7) return true;
    if (c.st === 'wait') { this.text('Too early', c.s.x, c.s.y - .4, '#b9ad9a'); c.st = 'rest'; c.t = 0; c.w = .9; snd('nib'); return true; } const fast = c.t < .38; c.st = 'rest'; c.t = 0; c.w = 1.5; p.lunge = .18; p.lx = p.x - c.s.x; p.ly = p.y - c.s.y; this.landFish(fast); return true;
  },
  landFish(fast) {
    const p = this.p, F = p.fsh, L = this.jobL('fish'), l = this.bites(), c = p.cast; if (!l.length) return; const tr = FISH_K.find(k => FISH[k].trophy && FISH[k].at === this.map.water && FISH[k].lvl <= L); let k;
    if (tr && (Math.random() < TROPHY.p * (fast ? 1.5 : 1) || ++F.dry >= TROPHY.sure)) { k = tr; F.dry = 0; } else { let r = Math.random() * l.reduce((a, i) => a + FISH[i].w, 0); k = l.find(i => (r -= FISH[i].w) <= 0) || l[0]; }
    const f = FISH[k], q = Math.min(1, Math.pow(Math.random(), fast ? 1.1 : 2.2)), kg = +(f.kg[0] + (f.kg[1] - f.kg[0]) * q).toFixed(2), n = f.trophy ? 1 : 1 + (fast ? 1 : 0) + (Math.random() < L * .01 ? 1 : 0), a = this.fishRank(f.trophy ? 'trophy' : f.at), isNew = !F.n[k], best = kg > (F.kg[k] || 0); F.n[k] = (F.n[k] || 0) + n; if (best) F.kg[k] = kg; if (!f.trophy) p.food[k] = (p.food[k] || 0) + n; c.got = {k, t:this.time}; snd('splash');
    this.text(`${n > 1 ? n + ' ' : ''}${f.n}`, c.s.x, c.s.y - .5, f.trophy ? '#ffd35a' : '#9fe0ff', !!f.trophy); if (fast) this.text('Perfect!', p.x, p.y - 1, '#ffe08a'); const id = f.trophy ? 'trophy' : f.at, b = this.fishRank(id);
    if (f.trophy) { snd('level'); this.shake = .3; this.sys(isNew ? 'Trophy fish!' : 'Another trophy!', [`${f.n}, ${kgT(kg)}.`, 'You will be telling this story for years.']); } else if (isNew) this.sys('New fish: ' + f.n, [kgT(kg) + '.', `${fishOf(id).filter(i => F.n[i]).length} of ${fishOf(id).length} in ${WATER[f.at].n}.`]); else if (best && F.n[k] > 5) this.say(`Your biggest ${f.n} yet: ${kgT(kg)}.`, '#ffe08a');
    if (b > a) { snd('quest'); this.recalc(); this.sys(`${CARD_R[b - 1].n} collection: ${FSET[id].n || WATER[id].n}`, [this.fishText(id, b)]); } this.jobXp('fish', Math.round(effort(f.lvl) * (f.trophy ? 12 : 1) * (fast ? 1.25 : 1))); this.titles(null); this.dirty = true;
  },
  fishText(id, r) { return FSET[id].t.replace('#', Object.values(FSET[id].b)[0] * r).replace('main stat', ATTR[MAIN[this.p.cls]].n); },
  foodN(k) { return this.p.food[k] || 0; },
  sellFish(k) { if (!this.home()) return 0; const p = this.p, l = k ? [k] : FISH_K; let g = 0; for (const i of l) if (FISH[i]) { g += this.foodN(i) * FISH[i].pay; delete p.food[i]; } if (g) { p.gold += g; snd('coin'); this.dirty = true; this.save(); } return g; },
  // ---------- Matlagning ----------
  canCook(k) { const d = DISH[k]; return this.jobL('cook') < d.lvl ? 0 : Math.min(...Object.entries(d.need).map(([i, n]) => Math.floor(this.foodN(i) / n))); },
  cook(k, n = 1) {
    const p = this.p, d = DISH[k]; if (!d || !this.home()) return 0; n = Math.min(n, this.canCook(k)); if (n < 1) return 0; const got = this.cookN(k, n); snd('sizzle'); this.giveMeal(k, got); this.jobXp('cook', Math.round(n * d.sum * effort(d.lvl))); this.titles(null); this.save(); return got;
  },
  cookN(k, n) { const p = this.p, d = DISH[k]; for (const [i, a] of Object.entries(d.need)) { p.food[i] -= a * n; if (p.food[i] <= 0) delete p.food[i]; } let got = n; for (let i = 0; i < n; i++) if (Math.random() < this.jobL('cook') * .008) got++; p.fsh.d[k] = (p.fsh.d[k] || 0) + n; return got; },
  giveMeal(k, n) { const p = this.p, id = 'meal_' + k, o = p.inv.find(i => i.id === id); if (o) o.n += n; else p.inv.push({id, n, up:0}); this.dirty = true; },
  mealMain() { return Math.round(3 + this.p.lvl * .35); },
  mealText(k) { return DISH[k].t.replace('# main stat', this.mealMain() + ' ' + ATTR[MAIN[this.p.cls]].n); },
  eat(it) { const p = this.p, k = ITEMS[it.id].meal; p.meal = {id:k, t:MEAL_T}; const h = p.mhp; this.recalc(); p.hp += Math.max(0, p.mhp - h); snd('eat'); this.say(`${DISH[k].n}: ${this.mealText(k)}.`, '#ffb26b'); this.take(it); return true; },
  mealTick(dt) { const p = this.p; if (p.meal && (p.meal.t -= dt) <= 0) { this.say(DISH[p.meal.id].n + ' has worn off.', '#ffb26b'); p.meal = null; this.recalc(); } },
  // ---------- Gruvdrift ----------
  digNeed() { const l = this.jobL('mine'); return CRAFT.dig - (l >= 15 ? 1 : 0) - (l >= 35 ? 1 : 0); },
  digSpeed() { return CRAFT.digT * (1 - this.jobL('mine') * .006); },
  digMore(n) { const l = this.jobL('mine') * .02; return n + Math.floor(l) + (Math.random() < l % 1 ? 1 : 0); },
  // ---------- Medan spelet är stängt ----------
  setIdle(k) { if (!JOBS[k] || k === 'mine' && !this.idleOres().length) return; this.p.idle = k; snd('click'); this.save(); },
  idleOres() { const l = ORE_K.filter(k => this.p.ores[k]); return l.length > 1 ? l.slice(-3, -1).concat(l.at(-1)) : l; },
  idleWater() { const p = this.p, L = this.jobL('fish'), at = ['river', ...(p.ruins ? ['ice'] : []), ...(p.ruins > 1 ? ['sea'] : [])]; return FISH_K.filter(k => { const f = FISH[k]; return !f.trophy && !f.when && at.includes(f.at) && f.lvl <= L; }).slice(-3); },
  idleRate() { // per timme
    const k = this.p.idle, L = this.jobL(k); if (k === 'fish') return {n:Math.round(IDLE.fish * (1 + L * .005)), xp:IDLE.xp * effort(Math.max(...this.idleWater().map(i => FISH[i].lvl)))}; if (k === 'mine') return {n:Math.round(IDLE.ore * (1 + L * .02)), xp:IDLE.xp * effort(ORE_L[ORE_K.indexOf(this.idleOres()[0])] || 1)}; return {n:IDLE.cook, xp:0};
  },
  // Träning i bakgrunden medan man spelar: bara XP, aldrig fisk eller malm. Vilar när hjälten själv arbetar
  trainRate() { // per timme
    const p = this.p, k = p.idle; if (!p.job || p.job[k].l >= JOB_MAX || k === 'mine' && !this.idleOres().length) return 0; if (k !== 'cook') return this.idleRate().xp * IDLE.bg; const d = DISH[DISH[p.dish].lvl <= this.jobL('cook') ? p.dish : 'skewer']; return IDLE.cook * d.sum * effort(d.lvl) * .5 * IDLE.bg;
  },
  trainTick(dt) {
    const p = this.p; if (p.cast || p.dig || this.time - (this.jobOwn ?? -99) < IDLE.own) return; this.trnT = (this.trnT || 0) + dt; if (this.trnT < 5) return; this.trn = (this.trn || 0) + this.trainRate() * this.trnT / 3600; this.trnT = 0; const n = Math.floor(this.trn); if (n) { this.trn -= n; this.jobXp(p.idle, n, 0, 1); }
  },
  idleWork(h) { // ett pass på h timmar. Troféer, nattfiskar och rika ådror finns bara när man spelar
    const p = this.p, k = p.idle; if (!p.job || k === 'mine' && !this.idleOres().length) return null; const r = this.idleRate(), o = {k, h, got:{}, xp:0}, a = p.job[k].l;
    if (k === 'fish') { const l = this.idleWater(), n = Math.max(1, Math.round(r.n * h)); l.forEach((i, j) => { const m = Math.round(n * (l.length === 1 ? 1 : l.length === 2 ? [.45, .55][j] : [.25, .35, .4][j])); if (m) { o.got[i] = m; p.food[i] = (p.food[i] || 0) + m; } }); o.xp = r.xp * h; }
    if (k === 'mine') { const l = this.idleOres(), n = Math.max(1, Math.round(r.n * h)); l.forEach((i, j) => { const m = Math.round(n * (l.length === 1 ? 1 : l.length === 2 ? [.75, .25][j] : [.4, .45, .15][j])); if (m) { o.got[i] = m; this.addMat(i, m); } }); o.xp = r.xp * h; }
    if (k === 'cook') { const d = DISH[p.dish], can = this.canCook(p.dish), n = Math.min(can, Math.max(1, Math.round(r.n * h))); o.dish = p.dish; o.out = n >= can; if (n) { const g = this.cookN(p.dish, n); o.got[p.dish] = g; this.giveMeal(p.dish, g); o.xp = n * d.sum * effort(d.lvl) * .5; } }
    o.xp = Math.round(o.xp); o.up = this.jobXp(k, o.xp, 1); o.l = p.job[k].l; o.news = this.jobNew(k, a, o.l); return o;
  },
});
const kgT = v => v < 1 ? Math.round(v * 1000) + ' g' : v.toFixed(v < 100 ? 1 : 0) + ' kg';
// Inkopplingen i resten av spelet
{ const o = {}; for (const k of ['evoPerks', 'digTick', 'tap', 'spoils', 'away', 'autoTarget', 'enter', 'attack']) o[k] = G[k];
  Object.assign(G, {
    evoPerks(K) { o.evoPerks.call(this, K); this.jobPerks(K); },
    digTick(dt, dx, dy) { o.digTick.call(this, dt, dx, dy); this.fishTick(dt, dx, dy); this.mealTick(dt); this.trainTick(dt); },
    tap(x, y) { const c = this.p.cast; if (c && c.st === 'bite') return this.reel(); const s = this.spotAt(x, y); if (s && !this.mons.some(m => m.x === x && m.y === y)) { this.p.talk = null; return this.fish(s); } this.p.cast = null; return o.tap.call(this, x, y); },
    attack() { if (!this.reel()) o.attack.call(this); },
    autoTarget() { if (!this.p.cast) o.autoTarget.call(this); },
    enter(id, x, y) { this.p.cast = null; const M = this.maps[id]; if (M && M.solid(x, y)) { const q = this.around2(M, x, y); if (q) [x, y] = q; } return o.enter.call(this, id, x, y); },
    around2(M, x, y) { for (let r = 1; r < 8; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (M.in(x + i, y + j) && !M.solid(x + i, y + j) && !M.portals.some(p => p.x === x + i && p.y === y + j)) return [x + i, y + j]; return null; }, // en hjälte som sparades där dammen nu ligger
    spoils(m) { o.spoils.call(this, m); if (m.minion || m.night || MAT_OF[m.k] !== 'hide' || ['rat', 'spider'].includes(m.k)) return; const n = m.d.boss ? 6 : m.d.el ? 3 : Math.random() < .35 ? 1 : 0; if (n) { this.p.food.meat = this.foodN('meat') + n; this.text(`+${n} Meat`, m.x, m.y + .65, '#e8a58c'); } },
    away(sek) { const r = o.away.call(this, sek); if (r) { r.job = this.idleWork(r.h); this.recalc(); this.titles(null); this.save(); } return r; },
  });
}
