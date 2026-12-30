// Spelregler: rörelse, strid, monster, föremål, uppdrag och sparning. Ritar ingenting själv.
'use strict';
const SAVE_KEY = 'askheim-save-1';
const DIR8 = [[0,-1],[1,0],[0,1],[-1,0],[1,-1],[1,1],[-1,1],[-1,-1]];
const SLOTS_EQ = ['weapon', 'shield', 'armor', 'helmet', 'boots', 'amulet'];
const cheb = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const rnd = (a, b) => a + Math.random() * (b - a), rint = (a, b) => Math.floor(rnd(a, b + 1));
const snd = (n, a, b) => { if (typeof SFX !== 'undefined') SFX.play(n, a, b); };

const SPEC = {}; // bossgrepp från senare kapitel: {cd, slam, f(m, skada)}
const G = {
  on:false, paused:false, time:0, map:null, maps:{}, p:null, mons:[], occ:new Map(), loot:new Map(), blood:[],
  jc:[], fx:[], texts:[], hazards:[], ground:new Map(), traps:[], proj:[], log:[], shake:0, dirty:true, event:null,

  // ---------- Start, sparning ----------
  build() { this.maps = {surface:buildSurface(), crypt:buildCrypt(), cave:buildCave(), lair:buildLair(), snow:buildSnow(), core:buildCore(), coast:buildCoast(), sunk:buildSunk(), trench:buildTrench(), hull:buildHull(), garden:buildGarden(), engine:buildEngine(), bridge:buildBridge(), trial:buildTrial()}; addVeins(this.maps.cave, 4711, 9, () => 'copper'); },
  newGame(name, cls, look) {
    const c = CLASSES[cls];
    this.start({name, cls, look, lvl:1, xp:0, gold:30, at:{...c.at}, pts:0, map:'surface', x:this.maps.surface.start.x, y:this.maps.surface.start.y,
      eq:{weapon:{id:c.w, n:1, up:0}, shield:c.extra[0] ? {id:c.extra[0], n:1, up:0} : null, armor:{id:'tunic', n:1, up:0}, helmet:null, boots:null, amulet:null},
      inv:[{id:'hp1', n:5, up:0}, {id:'mp1', n:5, up:0}, {id:'scroll', n:1, up:0}], stance:1, q:0, qn:0, qa:false, kills:{}, killed:{}, deaths:0, played:0, won:false, titles:[]});
    this.sys('Survivor registered', [name + ', ' + CLASSES[cls].n.toLowerCase(), 'World: Askheim. Status: burned.', 'Grow stronger.']);
    this.say('Welcome to Emberhold. Speak with Elder Birger in the square.', '#ffe08a');
    this.save();
  },
  // Statbonusar från titlar, klass och gåva anges som main och blir klassens main stat
  real(at, cls = this.p.cls) { const o = {}; for (const [k, v] of Object.entries(at)) { const r = k === 'main' ? MAIN[cls] : k; o[r] = (o[r] || 0) + v; } return o; },
  migrate(d) { // sparningar från före 0.6: byt de gamla bonusarna mot de nya
    if (d.v !== 1) return d; const at = {...d.at}, swap = (a, b) => { for (const k in a || {}) at[k] -= a[k]; for (const [k, v] of Object.entries(this.real(b || {}, d.cls))) at[k] += v; };
    for (const id of d.titles || []) swap(OLD_AT.t[id], TITLES.find(t => t.id === id)?.at); if (d.way) swap(OLD_AT.w[d.way], PATHS[d.way].at); if (d.gift) swap(OLD_AT.g[d.gift], GIFTS[d.gift].at);
    for (const k in at) at[k] = Math.max(1, at[k]); return {...d, at, v:2};
  },
  start(d) {
    d = this.migrate(d); this.cache = null; // monstrens värden beror på varvet
    for (const m of Object.values(this.maps)) for (const s of m.spawns) { s.a = null; s.at = 0; }
    this.p = Object.assign({px:d.x, py:d.y, mv:null, face:1, cds:{}, act:0, hp:1, mp:1, combat:0, slow:0, poison:0, path:null, tgt:null, chase:false, flash:0, lunge:0, isP:true, titles:[], way:null, gift:null, auto:true, sk:{}, elites:0, deep:0, deepW:0, run:1, fr:0, frT:0, shots:0, ran:-9, ward:0, wardT:0, evo1:null, evo2:null, evo3:null, evo4:null, evo5:null, asc:0, stand:0, undy:0, reap:0, watch:0, hearth:0, gath:'hide', wb:null, notes:[], ended:false, clk:null, nt:null, pets:null, rb:null, vault:null, rbTold:null, tr:null, leg:null, rec:[], ores:{}, made:{}, mined:null, cv:null, dig:null, rage:0, bst:0, lastT:0}, d); if (!this.p.hid) this.p.hid = 'h' + Date.now().toString(36) + Math.floor(performance.now() * 1000 % 1e9).toString(36); this.later = [];
    const old = !d.cards && this.oldCards(), stock = !d.town && this.oldTown(); if (!d.deeds) this.oldDeeds(); this.legL = null; this.legS = null; this.townLook(); this.jobOld = 0; this.jobInit(); this.loot.clear(); this.log = []; this.time = 0; this.recalc();
    if (d.hp === undefined) { this.p.hp = this.p.mhp; this.p.mp = this.p.mmp; }
    this.pupPlace(); if (d.map === 'deep') this.maps.deep = buildDeep(d.depth, this.p.run); if (d.map === 'trial' && d.tr && d.tr.run) this.trEnter(); else this.enter(d.map === 'trial' ? 'surface' : d.map, d.x, d.y); this.on = true; this.paused = false; this.dirty = true;
    if (d.dq === undefined && this.p.killed.dragon) this.sys('Elder Birger needs you', ['There is a new side quest about the Rift.', 'Speak with Birger in Emberhold.']);
    if (!d.deeds && this.p.lvl >= EVO_LVL[0]) this.sys('Evolution available', ['The System has watched how you fight.', 'Tap the button at the top left to see what you can become.']);
    if (!d.rec && d.played > 0 && this.p.lvl >= 8) this.sys('Crafting unlocked', ['Ore veins glint in the walls of the Troll Caves and the Deep.', 'Bring ore to Blacksmith Hjalma and make gear of your own.']);
    if (stock) this.sys('Emberhold can be rebuilt', ['Monsters now leave materials behind.', 'Your past kills earned you ' + stock + ' of them. Speak with Elder Birger.']);
    this.p.tips = d.tips ? {...d.tips} : null; if (typeof Tips !== 'undefined') Tips.reset(d.played > 0);
    this.vaultAt = null; this.vaultN = 0; this.awayRep = null; this.seenAt = Date.now(); if (d.seen) this.away((Date.now() - d.seen) / 1000); else if (d.played > 60) this.sys('Forager Eskil has moved in', ['Eskil gathers materials while you are away from the game.', 'Speak with Eskil by the camp fire next to the inn to choose what to gather.']);
    if (old) this.sys('Collection unlocked', ['Monsters now drop cards.', 'Your past kills earned you ' + old + (old > 1 ? ' cards.' : ' card.')]);
  },
  healAmt(id) { const p = this.p; return Math.round(12 + p.mhp * .14 + p.lvl * 1.5 + (id === 'heal' || id === 'knit' ? p.mag : 8) * 2.2); },
  snap() { // allt som sparas, som ett vanligt objekt
    const p = this.p, o = {v:2};
    for (const k of ['hid','name','cls','look','lvl','xp','gold','at','pts','eq','inv','stance','q','qn','qa','kills','killed','deaths','played','won','titles','way','gift','evo1','evo2','evo3','evo4','evo5','asc','deeds','gath','wb','tips','auto','aa','sk','elites','cards','town','mat','bty','ped','elx','bdone','rec','ores','made','mined','cv','clk','nt','pets','rb','vault','rbTold','tr','leg','notes','dq','nem','dly','ud','soul','raised','sb','ld','sq','ap','hr','hud','tst','gems','job','food','fsh','meal','idle','dish','wrecks','deepEnd','shipEnd','litN','cons','sw','ended','ruins','deep','deepW','deepR','run','hp','mp','x','y']) o[k] = p[k];
    o.seen = Date.now(); o.map = this.map.id; o.depth = this.map.depth; if (o.map === 'trial' && !(p.tr && p.tr.run)) { const s = this.maps.surface.start; Object.assign(o, {map:'surface', x:s.x, y:s.y, hp:p.mhp, mp:p.mmp}); }
    return JSON.parse(JSON.stringify(o));
  },
  save() { if (!this.p) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.snap())); } catch (e) {} },
  hasSave() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { return null; } },
  load() { const s = this.hasSave(); if (s) this.start(s); return !!s; },

  // ---------- Talanger ----------
  talents() { return TREE[this.p.cls]; },
  spent(b) { const s = this.p.sk; return (b ? [b] : this.talents()).reduce((n, b) => n + b.t.reduce((n, t) => n + (s[t.id] || 0), 0), 0); },
  skPts() { return Math.max(0, this.p.lvl - 1 - this.spent()); },
  canLearn(id) { const b = this.talents().find(b => b.t.some(t => t.id === id)); if (!b) return false; const t = b.t.find(t => t.id === id); return this.skPts() > 0 && (this.p.sk[id] || 0) < t.max && this.spent(b) >= t.need; },
  learn(id) { const p = this.p; if (!this.canLearn(id)) return false; const h = p.mhp, m = p.mmp; p.sk[id] = (p.sk[id] || 0) + 1; this.recalc(); p.hp += Math.max(0, p.mhp - h); p.mp += Math.max(0, p.mmp - m); snd('quest'); this.save(); return true; },
  // ---------- Rekommenderad väg ----------
  advice() { const p = this.p; return BUILDS[p.way || p.cls]; },
  recAttr() { // den egenskap som ligger längst efter den rekommenderade fördelningen
    const p = this.p, w = this.advice().at, base = CLASSES[p.cls].at, ks = Object.keys(w), got = k => Math.max(0, p.at[k] - base[k]), sum = ks.reduce((s, k) => s + got(k), 0) + 1, tot = ks.reduce((s, k) => s + w[k], 0);
    return ks.map(k => [k, w[k] / tot * sum - got(k)]).sort((a, b) => b[1] - a[1])[0][0];
  },
  recTalent() { const bs = this.advice().tree.map(i => this.talents()[i]), s = this.p.sk; for (const b of bs) for (const t of b.t) if (t.max < 99 && (s[t.id] || 0) < t.max) return t; return bs[0].t.find(t => t.max === 99); },
  spendRec() { while (this.p.pts > 0) this.addAttr(this.recAttr()); this.save(); },
  learnRec() { let n = 0; while (this.skPts() > 0 && this.learn(this.recTalent().id)) n++; return n; },
  // ---------- Autoattack ----------
  attack() { const p = this.p; if (!p.tgt) this.nextTarget(); if (p.tgt) { p.chase = true; p.path = null; } },
  setAuto(on) { const p = this.p; if (!!p.aa === on) return; p.aa = on; snd('click'); this.say('Auto attack ' + (on ? 'on' : 'off') + '.', on ? '#ffd35a' : '#c9b9a0'); this.dirty = true; this.save(); }, // valet ligger kvar tills spelaren ändrar det, även efter död och omstart
  autoTarget() { // det som redan slåss mot dig först, annars närmaste. Väcker aldrig elit eller bossar på egen hand
    const p = this.p; if (this.safe(p.x, p.y)) return; const l = this.mons.filter(m => m.hp > 0 && !this.untouchable(m) && cheb(m, p) <= (m.aggro ? 8 : 6) && (m.aggro || !m.d.el && !m.d.boss) && this.map.los(p.x, p.y, m.x, m.y)).sort((a, b) => !!b.aggro - !!a.aggro || cheb(a, p) - cheb(b, p));
    if (l[0]) this.target(l[0], true);
  },
  resetCost() { return 25 * this.p.lvl; },
  resetTalents() { const p = this.p, c = this.resetCost(); if (!this.spent() || !this.safe(p.x, p.y) || this.map.id !== 'surface') return false; if (p.gold < c) { this.say('You cannot afford that.', '#ff9a8a'); return false; } p.gold -= c; p.sk = {}; this.recalc(); snd('coin'); this.save(); return true; },
  // ---------- Egenskaper ----------
  recalc() {
    const p = this.p, e = p.eq, K = p.k = Object.fromEntries(PERKS.map(k => [k, 0])); for (const b of TREE[p.cls]) for (const t of b.t) K[t.k] += (p.sk[t.id] || 0) * t.v; const sc = p.sets = this.setCount(e); for (const id in sc) for (const n of [2, 4]) if (sc[id] >= n) for (const [k, v] of Object.entries(SETS[id].b[n])) K[k] += v; for (const id in COLLECT) for (const [k, v] of Object.entries(COLLECT[id].b)) K[k] += v * this.setRank(id); this.evoPerks(K); this.rbPerks(K); this.trPerks(K); if (p.elx) for (const [k, v] of Object.entries(ITEMS[p.elx.id].elx)) K[k] += v; if (p.town.inn >= 5) K.xp += 10; p.s = {...p.at}; p.s[MAIN[p.cls]] += K.main; let hp = 0, mp = 0, haste = 0, luck = 0, def = 0, mag = 0, move = 0, crit = 0, leech = 0; const res = {};
    for (const it of Object.values(e)) if (it) { const d = ITEMS[it.id]; const q = this.qual(it); if (d.def) def += this.up(d.def, d.rb ? it.up * RBN.up.own : it.up) * q; for (const [k, v] of it.af || []) { if (k in p.s) p.s[k] += v; else if (k === 'hp') hp += v; else if (k === 'mp') mp += v; else if (k === 'crit') crit += v; else if (k === 'leech') leech += v / 100; else if (k === 'haste') haste += v; else if (k === 'luck') luck += v; else res[k] = (res[k] || 0) + v / 100; } mag += d.mag ? this.up(d.mag, d.rb ? it.up * RBN.up.own : it.up) * this.ilm(it) : 0; move += d.move || 0; crit += d.crit || 0; leech += d.leech || 0; for (const k in d.res || {}) res[k] = (res[k] || 0) + d.res[k]; }
    if (p.gift === 'dragon') res.eld = (res.eld || 0) + .3; for (const k in res) res[k] = Math.min(.75, res[k]); if (p.way === 'shadow') crit += 12; crit += K.crit; haste += K.haste; move += K.move / 100; p.luck = luck; p.haste = haste;
    p.def = (def + p.s.vit * .25) * (1 + K.def / 100); p.mag = p.s.mag + mag; p.move = move; p.crit = BAL.crit(4 + p.s.agi * .5 + crit); p.leech = leech; p.resist = res;
    p.mhp = Math.round((62 + p.lvl * 8 + p.s.vit * 6 + hp) * (1 + K.hp / 100)); p.mmp = Math.round((24 + p.lvl * 3 + p.mag * 5 + mp) * (1 + K.mp / 100));
    p.hp = Math.min(p.hp, p.mhp); p.mp = Math.min(p.mp, p.mmp);
    const w = e.weapon ? ITEMS[e.weapon.id] : {type:'melee', atk:3, spd:1.4, rng:1}, a = {melee:p.s.str, bow:p.s.agi, staff:p.mag}[w.type];
    p.wp = w; p.rng = w.rng + (w.type === 'bow' ? K.range : 0); p.atk = (e.weapon ? this.up(w.atk, e.weapon.up) * this.qual(e.weapon) : 3) * (1 + a * .036) * (1 + K.dmg / 100) * BAL.cls[p.cls](p.lvl); p.spd = w.spd / (1 + BAL.agi(p.s.agi) + haste / 100);
    this.dirty = true;
  },
  // ---------- Samlingar ----------
  cardNeed(k) { return MONSTERS[k]?.boss ? CARD_NB : CARD_N; },
  cardRank(k) { const n = this.p.cards[k] || 0; return this.cardNeed(k).filter(x => n >= x).length; },
  setRank(id) { return Math.min(...COLLECT[id].m.map(k => this.cardRank(k))); },
  setText(id, r) { const s = COLLECT[id]; return s.t.replace('#', Object.values(s.b)[0] * r).replace('main stat', ATTR[MAIN[this.p.cls]].n); },
  oldCards() { // sparningar från före samlingarna: räkna fram korten ur det som redan är dödat
    const p = this.p; p.cards = {}; let n = 0; for (const s of Object.values(COLLECT)) if (!s.el) for (const k of s.m) { const c = p.kills[k] || 0, g = MONSTERS[k].boss ? c : Math.max(Math.floor(c * CARD_DROP.mon), c >= CARD_DROP.sure ? 1 : 0); if (g) { p.cards[k] = g; n += g; } } return n;
  },
  card(m) {
    const d = m.d; if (m.minion) return; if (d.el && Math.random() < CARD_DROP.elite) this.addCard(d.el, m);
    if (Math.random() < (d.boss ? CARD_DROP.boss : CARD_DROP.mon) || !this.p.cards[m.k] && this.p.kills[m.k] >= CARD_DROP.sure) this.addCard(m.k, m);
  },
  addCard(k, m) {
    const p = this.p, id = Object.keys(COLLECT).find(i => COLLECT[i].m.includes(k)); if (!id) return; const a = this.cardRank(k), s0 = this.setRank(id); p.cards[k] = (p.cards[k] || 0) + 1; const b = this.cardRank(k), s1 = this.setRank(id), n = (ELITES[k] || MONSTERS[k]).n, S = COLLECT[id];
    this.text(n + ' card', m.x, m.y - .9, CARD_R[Math.max(0, b - 1)].c); if (b === a) return; const h = p.mhp; this.recalc(); p.hp += Math.max(0, p.mhp - h); snd('quest');
    if (s1 > s0) this.sys((s1 > 1 ? CARD_R[s1 - 1].n + ' collection: ' : 'Collection complete: ') + S.n, [this.setText(id, s1), 'This bonus is permanent.']);
    else this.say(a ? `${n} card is now ${CARD_R[b - 1].n}.` : `New card: ${n}. ${S.m.filter(x => p.cards[x]).length} of ${S.m.length} in ${S.n}.`, CARD_R[b - 1].c);
  },
  setCount(e) { const c = {}; for (const it of Object.values(e)) if (it && ITEMS[it.id].set) { const s = ITEMS[it.id].set; c[s] = (c[s] || 0) + 1; } return c; },
  // Vad en poäng i en egenskap ger just nu, uträknat med spelets egna formler (snitt över tio poäng)
  perPoint(k) {
    const p = this.p, hp = p.hp, mp = p.mp, dirty = this.dirty, read = () => ({dmg:p.atk * .95, spell:this.spellPow(13), hp:p.mhp, mp:p.mmp, def:p.def, crit:p.crit, haste:100 / p.spd, heal:12 + p.mhp * .14 + p.lvl * 1.5 + (CASTER(p.cls) ? p.mag : 8) * 2.2, move:this.playerSpeed(), dodge:Math.min(35, p.s.agi * .5)});
    const a = read(); p.at[k] += 10; this.recalc(); const b = read(); p.at[k] -= 10; this.recalc(); p.hp = hp; p.mp = mp; this.dirty = dirty; const o = {}; for (const n in a) o[n] = (b[n] - a[n]) / 10; o.spell = o.spell / a.spell * 100; o.haste = o.haste / a.haste * 100; o.move = o.move / a.move * 100; return o;
  },
  // Föremål från Djupet har en egen nivå (il) som gör dem starkare än samma föremål från ytan
  ilm(it) { return 1 + Math.max(0, (it.il || 0) - 15) * .05; },
  noteN() { return NOTES.length; }, // orchard.js: sista kapitlet räknas först när man känner till det
  qual(it) { return RARITY[it.r || 0].m * this.ilm(it); },
  up(v, u) { return v * (1 + .1 * (u || 0)) + (u ? .5 : 0); },
  itemName(it) { const n = ITEMS[it.id].n; if (ITEMS[it.id].leg) return n + (this.legT(ITEMS[it.id].leg) > 1 ? ' ' + ROMAN[this.legT(ITEMS[it.id].leg)] : '') + (it.up ? ' +' + it.up : ''); return (it.af && it.af.length && !ITEMS[it.id].set ? n + ' ' + AFFIX[it.af[0][0]].suf : n) + (it.up ? ' +' + it.up : ''); },
  kit() { const p = this.p; return SPELLS.filter(s => this.mine(s)); }, // klassens förmågor, vägens sist
  knows(s) { return (s.evo || s.lvl <= this.p.lvl) && this.mine(s); },
  mine(s) { const p = this.p; return s.of ? s.of === p.cls : s.evo ? s.cls === p.cls && s.arch === p['evo' + s.evo] : s.path === p.way; },
  // ---------- Vägval ----------
  offer() { const p = this.p; return p.lvl >= 8 && !p.way ? 'way' : p.lvl >= EVO_LVL[0] && !p.evo1 ? 'evo1' : p.lvl >= 14 && !p.gift ? 'gift' : this.evoStage() > 1 && p.lvl >= this.evoLvl(this.evoStage()) ? 'evo' + this.evoStage() : this.skPts() ? 'tree' : null; },
  choose(id) {
    const p = this.p, k = this.offer(); if (/^evo\d/.test(k)) return this.evolve(+k[3], id); const c = k === 'way' ? PATHS[id] : k === 'gift' ? GIFTS[id] : null; if (!c || c.of && c.of !== p.cls) return false;
    p[k] = id; const at = this.real(c.at); for (const a in at) p.at[a] += at[a]; this.recalc(); p.hp = p.mhp; p.mp = p.mmp; snd('level'); const s = SPELLS.find(s => s.path === id); this.sys(k === 'way' ? 'New class: ' + c.n : 'Boon: ' + c.n, [this.bonus(c), c.p, ...(s ? ['New skill: ' + s.n] : [])]); this.save(); return true;
  },
  // ---------- Fynd ----------
  // src: 'boss' ger alltid minst sällsynt, 'elite' alltid minst ovanligt
  difLoot() { return 1; }, // svårighetsgraden, se dif.js
  roll_r(src) { const lap = 1 + RB.loot * this.laps(), w = RARITY.map((r, i) => i > 1 ? {w:r.w * lap * this.difLoot(i)} : r).map((r, i) => src === 'boss' ? (i < 2 ? 0 : r.w * (i > 2 ? 3 : 1)) : src === 'elite' ? (i < 1 ? 0 : r.w * (i > 1 ? 2 : 1)) : r.w); let x = Math.random() * w.reduce((a, b) => a + b); for (let i = 0; i < w.length; i++) if ((x -= w[i]) < 0) return i; return 0; },
  forgeLoot(id, src, lvl = 0) {
    const d = ITEMS[id], r = src === 'set' ? 3 : this.roll_r(src === true ? 'boss' : src), il = lvl > 15 ? lvl : 0, it = {id, n:1, up:0, r, af:[], ...(il ? {il} : {})}, ks = Object.keys(AFFIX).filter(k => k !== 'haste' || d.slot === 'weapon' || d.slot === 'boots').sort(() => Math.random() - .5);
    for (const k of ks.slice(0, RARITY[r].k)) it.af.push([k, Math.max(1, Math.round(AFFIX[k].v(il || d.lvl) * rnd(.75, 1.25) * (1 + r * .08)))]); return it;
  },
  // En del ur klassens set. Delar man saknar kommer alltid först
  setPiece(slots, tier, lvl, dup = 1) { // tier: 0 berättelsen, 1 Djupet, 2 Frozen Ruins, 3 Ashen Coast
    const p = this.p, id = Object.keys(SETS).find(k => SETS[k].of === p.cls && TIER(SETS[k]) === tier), own = i => p.inv.some(o => o.id === i) || Object.values(p.eq).some(o => o && o.id === i), all = slots.map(s => id + '_' + s), miss = all.filter(i => !own(i));
    if (!miss.length && Math.random() > dup) return null; const l = miss.length ? miss : all, k = l[rint(0, l.length - 1)], it = this.forgeLoot(k, 'set', lvl), m = MAIN[p.cls], L = it.il || ITEMS[k].lvl; it.af = [[m, Math.max(1, Math.round(AFFIX[m].v(L) * rnd(.95, 1.25)))], ...it.af.filter(a => a[0] !== m).slice(0, 2)]; return it;
  },
  randomGear(m) { // slumpad utrustning som passar monstrets nivå, oftast för din klass
    const t = WTYPE[this.p.cls], l = Object.keys(ITEMS).filter(k => { const d = ITEMS[k]; return SLOTS_EQ.includes(d.slot) && !d.set && d.lvl <= m.lvl + 1 && d.lvl >= Math.min(m.lvl, 17) - 6 && k !== 'runesword' && !d.uniq && k !== 'tunic' && (!d.type || d.type === t || Math.random() < .2); }); return l.length ? l[rint(0, l.length - 1)] : null;
  },

  // ---------- Karta ----------
  enter(id, x, y) {
    const p = this.p; if (id !== 'trial' && this.trRun()) { this.trStop(null); this.event && this.event('tend'); } this.map = this.maps[id]; if (this.map.ruin) { p.ruins = Math.max(p.ruins || 0, this.map.ship ? 3 : this.map.base ? 2 : 1); this.measure(this.map); } this.mons = []; this.occ.clear(); this.fx = []; this.texts = []; this.hazards = []; this.ground = new Map(); this.traps = []; this.rifts = []; this.nbM = null; this.later = []; this.proj = []; this.blood = [];
    Object.assign(p, {x, y, px:x, py:y, mv:null, path:null, tgt:null}); this.occ.set(this.map.i(x, y), p);
    for (const s of this.map.spawns) { s.a = null; if (!s.at || s.at < this.time) this.spawnAt(s); } this.wbPlace();
    this.zone = null; this.dirty = true; this.petSpawn(); this.event && this.event('map');
  },
  // Monstrets värden: grunden från data.js, uppräknad med nivå och eventuell elitegenskap
  tune(k, lvl, el) {
    const id = k + (lvl || '') + (el || ''), C = this.cache || (this.cache = {}); if (C[id]) return C[id];
    const b = MONSTERS[k], more = lvl ? 0 : this.rbUp(b.lvl), L = lvl || b.lvl + more, up = Math.max(0, L - b.lvl), d = {...b, lvl:L + (el ? 1 : 0)}, hp = BAL.hp(L) * Math.pow(1.13, up) * Math.pow(BAL.late(L), b.soft ?? 1), dm = BAL.dmg(L) * Math.pow(1.066, up) * BAL.bite(L);
    d.hp = b.hp * hp; d.dmg = b.dmg.map(v => v * dm); for (const a of ['slam', 'breath']) if (b[a]) d[a] = {...b[a], dmg:b[a].dmg * dm * BAL.heavy}; if (b.healer) d.healer = Math.round(b.healer * hp); if (b.regen) d.regen = b.regen * hp; if (b.summon) d.summon = {...b.summon, lvl:lvl ? Math.max(1, lvl - 2) : 0};
    if (b.night) this.nightTune(b, d, L); this.rbTune(d);
    if (lvl) { d.xp = Math.round(xpNeed(L) / (b.boss ? 3 : 30)); d.gold = b.boss ? [L * 45, L * 70] : [L * 2, L * 5]; }
    if (more) { d.xp = Math.round(b.xp * Math.pow(1.07, more)); d.gold = b.gold.map(v => Math.round(v * Math.pow(1.12, more))); }
    if (el) { d.el = el; d.n = ELITES[el].n + ' ' + b.n; d.hp *= 2; d.dmg = d.dmg.map(v => v * 1.15); d.xp = Math.round(d.xp * 3.5); d.gold = [Math.max(b.lvl * 3, d.gold[0] * 3), Math.max(b.lvl * 6, d.gold[1] * 3)]; d.sight++; ELITES[el].f(d); }
    d.hp = Math.round(d.hp); return C[id] = d;
  },
  // Elitmonster lottas fram per plats och finns kvar tills de dödas, så det lönar sig inte att gå ut och in
  eliteFor(s) {
    const b = MONSTERS[s.m]; if (b.boss || !this.map.spawns.includes(s) || this.p.lvl < 3) return null;
    if (s.el === undefined) { const c = this.map.depth ? Math.min(.25, .1 + this.map.depth * .01) : this.map.ruin ? .1 : Math.min(EL_OVER.max, .07 + Math.max(0, this.over(b) - EL_OVER.from + 1) * EL_OVER.step), ks = Object.keys(ELITES).filter(k => b.lvl > 3 || k !== 'storm' && k !== 'ember'); s.el = Math.random() < c ? ks[rint(0, ks.length - 1)] : null; } return s.el;
  },
  // Så många level hjälten är över ett monster ute i världen. I djupet och ruinerna följer monstren redan hjälten
  over(b) { return this.map.depth || this.map.ruin ? 0 : this.p.lvl - b.lvl - this.rbUp(b.lvl); },
  spawnAt(s, quiet) {
    const el = s.d ? null : this.eliteFor(s), ov = el && !s.lvl ? this.over(MONSTERS[s.m]) : 0, big = ov >= EL_OVER.from ? this.p.lvl - 2 : 0, d = s.d || (big ? this.refUp({...this.tune(s.m, big, el), xp:Math.round(this.tune(s.m, big, el).xp * EL_OVER.xp(ov))}, s.m, big, ...EL_OVER.ref) : this.tune(s.m, s.lvl, el)); let x = s.x, y = s.y;
    if (this.occ.has(this.map.i(x, y))) { const f = this.freeNear(x, y); if (!f) return; [x, y] = f; }
    const m = {k:s.m, d, x, y, px:x, py:y, mv:null, hp:d.hp, mhp:d.hp, atkCd:rnd(.3, 1), ab:{slam:rnd(2, 4), breath:rnd(1, 3), summon:rnd(5, 8), heal:2, call:rnd(2, 4)}, face:1, slow:0, frozen:0, aggro:false, idle:rnd(0, 3), flash:0, lunge:0, sp:s, seen:0};
    s.a = m; this.mons.push(m); this.occ.set(this.map.i(x, y), m);
    if (!quiet && this.time > 1) this.addFx('effect/cloud_magic_trail#', x, y, .5);
    return m;
  },
  freeNear(x, y) { for (let r = 0; r < 4; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.max(Math.abs(i), Math.abs(j)) === r && this.free(x + i, y + j)) return [x + i, y + j]; return null; },
  free(x, y) { return !this.map.solid(x, y) && !this.occ.has(this.map.i(x, y)) && !this.map.npcs.some(n => n.x === x && n.y === y); },
  safe(x, y) { return !!zoneAt(this.map, x, y).safe; },

  // ---------- Rörelse ----------
  step(a, dx, dy, spd) {
    const x = a.x + dx, y = a.y + dy;
    if (a.mv || !this.free(x, y)) return false; if (a.isP) a.ran = this.time;
    if (dx && dy && this.map.solid(a.x + dx, a.y) && this.map.solid(a.x, a.y + dy)) return false;
    if (!a.isP && this.safe(x, y)) return false;
    this.occ.delete(this.map.i(a.x, a.y)); this.occ.set(this.map.i(x, y), a);
    a.mv = {fx:a.x, fy:a.y, t:0, dur:(dx && dy ? 1.35 : 1) / spd}; if (a.left) { a.mv.t = a.left / a.mv.dur; a.px += dx * a.mv.t; a.py += dy * a.mv.t; a.left = 0; } a.x = x; a.y = y; if (dx) a.face = dx;
    return true;
  },
  glide(a, dt) {
    if (!a.mv) return true; const m = a.mv; m.t += dt / m.dur;
    if (m.t >= 1) { a.px = a.x; a.py = a.y; a.mv = null; a.left = Math.min(.04, (m.t - 1) * m.dur); return true; } // resten av tiden följer med in i nästa steg, så att gången flyter
    a.px = m.fx + (a.x - m.fx) * m.t; a.py = m.fy + (a.y - m.fy) * m.t; return false;
  },
  // A* med åtta riktningar. stop = hur nära målet det räcker att komma.
  findPath(a, tx, ty, stop, limit = 2500, ignoreMon = false) {
    const M = this.map, st = M.i(a.x, a.y), from = new Map([[st, -1]]), cost = new Map([[st, 0]]), heap = [[0, a.x, a.y]];
    const h = (x, y) => { const p = Math.abs(x - tx), q = Math.abs(y - ty); return Math.max(p, q) + .35 * Math.min(p, q); };
    const push = n => { heap.push(n); let i = heap.length - 1; while (i) { const q = i - 1 >> 1; if (heap[q][0] <= heap[i][0]) break; [heap[q], heap[i]] = [heap[i], heap[q]]; i = q; } };
    const pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return r; };
    let best = null;
    while (heap.length && limit-- > 0) {
      const [, x, y] = pop(), i = M.i(x, y);
      if (Math.max(Math.abs(x - tx), Math.abs(y - ty)) <= stop && (stop < 2 || M.los(x, y, tx, ty))) { best = i; break; }
      for (const [dx, dy] of DIR8) {
        const nx = x + dx, ny = y + dy; if (M.solid(nx, ny)) continue;
        if (!ignoreMon ? !this.free(nx, ny) : M.npcs.some(n => n.x === nx && n.y === ny)) continue;
        if (dx && dy && M.solid(x + dx, y) && M.solid(x, y + dy)) continue;
        if (!a.isP && this.safe(nx, ny)) continue;
        if (a.isP && (nx !== tx || ny !== ty) && M.portals.some(p => p.x === nx && p.y === ny)) continue;
        const c = cost.get(i) + (dx && dy ? 1.35 : 1) + (a.isP && this.ground.has(M.i(nx, ny)) ? 6 : 0), n = M.i(nx, ny); if (cost.has(n) && cost.get(n) <= c) continue;
        cost.set(n, c); from.set(n, i); push([c + h(nx, ny), nx, ny]);
      }
    }
    if (best === null) return null;
    const out = []; for (let i = best; i !== st; i = from.get(i)) out.push([i % M.w, i / M.w | 0]); return out.reverse();
  },
  walkTo(x, y, stop = 0) { const p = this.p, r = this.findPath(p, x, y, stop, 4000); p.path = r && r.length ? r : null; return !!r; },
  playerSpeed() { const p = this.p; return (4.1 + p.s.agi * .02) * (1 + p.move) * (p.slow > 0 ? .6 : this.wading(p) ? .75 : 1); },

  // ---------- Meddelanden och effekter ----------
  say(t, c = '#e8dfcf') { this.log.push({t, c, at:this.time}); if (this.log.length > 60) this.log.shift(); },
  juice(e) { this.jc.push(e); if (this.jc.length > 60) this.jc.shift(); }, // det som hänt i striden, för den som ritar
  text(t, x, y, c, big, dot) { // +12 xp och liknande som kommer tätt läggs ihop till en siffra
    t = String(t); const g = /^\+(\d+) (.+)$/.exec(t); if (g) { const o = this.texts.find(o => o.sum && o.w === g[2] && o.a < .6); if (o) { o.sum += +g[1]; o.t = `+${o.sum} ${o.w}`; o.a = Math.min(o.a, .12); return; } } this.texts.push({t, x:x + rnd(-.15, .15), y, c, big, dot, a:0, ...(g ? {sum:+g[1], w:g[2]} : {})});
  },
  addFx(s, x, y, dur = .4, delay = 0) { this.fx.push({s, x, y, dur, t:-delay}); },

  // ---------- Strid ----------
  stance() { return [{out:1.25, inn:1.25, n:'Attack'}, {out:1, inn:1, n:'Balanced'}, {out:.7, inn:.68, n:'Defense'}][this.p.stance]; },
  untouchable(m) { return m.air > 0 ? 'out of reach' : m.shield ? 'shielded' : null; },
  canHit(m, r) { const p = this.p; return m && m.hp > 0 && cheb(p, m) <= r && (r < 2 || this.map.los(p.x, p.y, m.x, m.y)); },
  hurt(m, amt, el, opt = {}) {
    if (m.hp <= 0) return 0; const no = this.untouchable(m); if (no) { if (!(m.noT > this.time)) { m.noT = this.time + .6; this.text(no, m.x, m.y - (m.air > 0 ? 1 : 0), '#b9d8ff'); } this.p.combat = 5; return 0; } const p = this.p, K = p.k, r0 = m.d.res[el] ?? 1, r = opt.mix ? (r0 + (m.d.res.fysisk ?? 1)) / 2 : r0, cold = m.slow > 0 || m.frozen > 0;
    if (!opt.dot) amt *= (1 + (el === 'eld' ? K.fire : el === 'is' ? K.ice : el === 'mork' ? K.dark : el === 'ljus' ? K.holy : 0) / 100) * (m.hp < m.mhp * .35 ? 1 + K.exec / 100 : 1) * (m.hp >= m.mhp ? 1 + K.open / 100 : 1) * (m.d.boss || m.d.el ? 1 + K.eb / 100 : 1) * (m.mark > this.time ? 1.35 : 1) * (cold ? 1 + K.chill / 100 : 1);
    if ((el === 'eld' && p.way === 'ember' || el === 'mork' && p.way === 'night') && !opt.dot) amt *= 1.25; if (el === 'ljus' && p.way === 'zeal') amt *= PAL.zeal; if (m.crs > this.time) amt *= 1.2; const lee = p.leech + (p.rage > 0 ? .12 : 0);
    let d = Math.round(amt * r * rnd(.85, 1.15)); if (r > 0) d = Math.max(1, d);
    m.hp -= d; const nx = m.d.phases && m.d.phases[m.ph || 0]; if (nx && m.hp <= m.mhp * nx.at) { m.hp = Math.ceil(m.mhp * nx.at); this.phase(m, nx); } const dot = opt.dot || opt.boom ? 0 : el === 'fysisk' ? K.bleed : el === 'eld' ? K.burn : el === 'mork' ? K.rot : 0; if (dot && d) m.dot = {n:3, t:1, el, a:Math.max(m.dot?.a || 0, amt * dot / 300)}; if (!opt.dot) m.flash = .12; if (d) { const q = opt.from || opt.pet && this.pet || p; this.juice({k:'hit', m, x:q.px, y:q.py, el, crit:opt.crit, n:d / m.mhp, dot:opt.dot}); } m.aggro = true; m.seen = 6; p.combat = 5;
    this.text(d ? d : 'immune', m.x, m.y, opt.c || (opt.crit ? '#ffe14d' : ELEM[el].c), opt.crit, opt.dot);
    if (m.d.pack) for (const o of this.mons) if (o.k === m.k && cheb(o, m) < 6) { o.aggro = true; o.seen = 6; }
    if (d && lee && !opt.pet) p.hp = Math.min(p.mhp, p.hp + Math.min(d * lee, p.mhp * (this.map.world || this.map.orch || this.map.dun && this.map.lvl >= 35 ? .03 : BAL.leech)));
    if (m.hp <= 0) { m.last = {el, crit:opt.crit, pow:opt.pow, by:opt.from}; this.kill(m); if (K.shatter && cold) { this.addFx('effect/cloud_cold#', m.x, m.y, .4); for (const o of this.mons.filter(o => cheb(o, m) <= 1)) this.hurt(o, 14 + p.lvl * 3.2, 'is', {boom:1}); } if (p.way === 'ember' && !opt.boom) { const near = this.mons.filter(o => cheb(o, m) <= 1); if (near.length) { this.addFx('effect/cloud_fire#', m.x, m.y, .4); for (const o of near) if (o.hp > 0) this.hurt(o, 8 + p.lvl * 2.2, 'eld', {boom:1}); } } } return d;
  },
  kill(m) {
    const p = this.p, d = m.d; this.juice({k:'dead', m}); this.occ.delete(this.map.i(m.x, m.y)); this.mons.splice(this.mons.indexOf(m), 1); snd(d.boss ? 'boss' : 'die');
    if (m.sp) { m.sp.a = null; m.sp.at = m.sp.once ? Infinity : this.time + (d.boss ? 600 : 50); if (m.sp.el !== undefined) m.sp.el = undefined; }
    this.evoKill(m); if (p.k.khp && p.hp > 0) p.hp = Math.min(p.mhp, p.hp + p.mhp * p.k.khp / 100); if (p.k.kmp) p.mp = Math.min(p.mmp, p.mp + p.mmp * p.k.kmp / 100); if (p.k.frenzy) { p.fr = Math.min(5, p.fr + 1); p.frT = 6; }
    if (d.boom) this.hazard(this.around(m.x, m.y, 1, true), .9, d.boom, 'eld', {hp:1, d, x:m.x, y:m.y}, 'effect/cloud_fire#'); if (d.el) { p.elites++; } if (d.boss) { this.ground.clear(); for (const o of [...(m.wards || [])]) if (o.hp > 0) { o.hp = 0; this.kill(o); } }
    if (p.tgt === m) { p.tgt = null; p.chase = false; }
    this.blood.push({x:m.x, y:m.y, s:['ghost','skel','lich'].includes(m.k) ? 'misc/blood/blood_green1' : 'misc/blood/blood_puddle_red', t:0});
    p.kills[m.k] = (p.kills[m.k] || 0) + 1;
    // Mindre erfarenhet för monster som är långt under din nivå
    const f = Math.max(.15, Math.min(1, 1 - (p.lvl - d.lvl - 4) * .15)); const gx = Math.max(1, Math.round((m.minion ? .3 : 1) * (this.map.base ? BAL.sea : 1) * d.xp * f * (1 + p.k.xp / 100) * (this.nightOut() ? NIGHT.xp : 1) * this.moonXp(m))); this.moonGot(m, gx); this.gainXp(gx, m); this.petKill(m, gx); const run = this.trRun(); if (run) { run.xp += gx; this.trKill(m); }
    const items = []; if (!m.minion) {
      const g = Math.round(rint(...d.gold) * (1 + (p.luck || 0) / 100) * (1 + p.k.gold / 100) * (this.nightOut() ? NIGHT.gold : 1)); if (g) items.push({id:'gold', n:g});
      for (const [id, c] of d.loot) if (Math.random() < c && !(ITEMS[id].slot === 'key' && this.has(id))) { const eq = !ITEMS[id].stack && ITEMS[id].slot !== 'key'; items.push(eq ? this.forgeLoot(id, d.boss ? 'boss' : '', d.lvl) : {id, n:1, up:0}); }
      if (m.k === 'architect' && (!p.ended || Math.random() < .35)) items.push(this.forgeLoot(RUIN_W[p.cls], 'set', d.lvl)); if (m.k === 'ymmr' && (!p.deepEnd || Math.random() < .35)) items.push(this.forgeLoot(COAST_W[p.cls], 'set', d.lvl)); if (m.k === 'captain' && (!p.shipEnd || Math.random() < .35)) items.push(this.forgeLoot(SHIP_W[p.cls], 'set', d.lvl)); for (let n = d.boss && this.map.lvl ? 2 : 1; n > 0; n--) if (Math.random() < (run && d.el ? TR.gearEl : d.boss || d.el ? 1 : m.night ? NIGHT.gearN : this.nightOut() ? NIGHT.gear : run ? TR.gear : .09)) { const id = this.randomGear(d); if (id) items.push(this.forgeLoot(id, d.boss ? 'boss' : d.el || m.night ? 'elite' : '', d.lvl)); }
      const deep = this.map.depth, tier = deep ? 1 : this.map.world ? this.worldTier(d.lvl) : this.map.ship ? 4 : this.map.base ? 3 : this.map.ruin ? 2 : 0, sp = d.boss ? deep ? this.setPiece(SET_SLOTS, 1, d.lvl) : SET_DROP[m.k] && this.setPiece(SET_DROP[m.k], tier, d.lvl, .5) : d.el && Math.random() < (tier ? .05 : d.lvl >= 9 ? .04 : 0) ? this.setPiece(SET_SLOTS, tier, d.lvl) : null; if (sp) items.push(sp);
      if (m.world) { items.push(...this.wbLoot(m)); this.wbDone(); } if (m.nb) items.push(...this.nbLoot(m)); if (m.nem) items.push(...this.nemLoot(m));
      const top = Math.max(0, ...items.map(i => i.r || 0)); if (top > 1) snd('quest');
    }
    if (items.length) { const [x, y] = [m.x, m.y], k = this.map.id + ':' + this.map.i(x, y); this.loot.set(k, {x, y, map:this.map.id, t:this.time, items:[...(this.loot.get(k)?.items || []), ...items]}); if (p.auto) this.pickup(this.loot.get(k)); }
    this.nightKill(m); this.card(m); this.spoils(m); this.recipeDrop(m); this.bountyKill(m); this.legKill(m);
    const q = QUESTS[p.q]; if (q && p.qa && !this.memo() && q.m === m.k && p.qn < q.n && !m.minion) { p.qn++; if (p.qn === q.n) { this.say('Quest complete. Return to Elder Birger for your reward.', '#ffe08a'); snd('quest'); } }
    if (d.boss) { p.killed[m.k] = 1; if (this.map.depth && m.sp.once) { p.deepW = Math.max(p.deepW, this.map.depth); this.sys('Warden defeated', [d.n, 'The way to floor ' + (this.map.depth + 1) + ' is open.', 'The Rift remembers this depth.']); } this.say(d.n + ' has been slain!', '#ffe08a'); this.shake = .6; for (let i = 0; i < 6; i++) this.addFx('effect/cloud_fire#', m.x + rnd(-1, 1), m.y + rnd(-1, 1), .6, i * .1); this.save(); }
    this.titles(m);
    if (m.k === 'architect' && !p.ended) { p.ended = true; this.save(); this.event && this.event('ended'); } if (m.k === 'dragon' && !p.won) { p.won = true; this.save(); this.event && this.event('won'); } this.coastKill(m);
    this.dirty = true;
  },
  gainXp(n, m) {
    const p = this.p; p.xp += n; if (m) this.text('+' + n + ' xp', m.x, m.y - .5, '#fff');
    while (p.xp >= xpNeed(p.lvl) && p.lvl < LVL_MAX) {
      p.xp -= xpNeed(p.lvl); p.lvl++; p.pts += 3; this.recalc(); p.hp = p.mhp; p.mp = p.mmp; snd('level');
      this.text('LEVEL ' + p.lvl, p.x, p.y - .6, '#ffe14d', true); for (let i = 0; i < 4; i++) this.addFx('effect/cloud_magic_trail#', p.x, p.y, .7, i * .12);
      this.sys('Level ' + p.lvl + ' reached', ['+3 attribute points, +1 talent point', ...this.kit().filter(s => s.of && s.lvl === p.lvl).map(q => 'New skill: ' + q.n), ...(p.lvl === 8 ? ['A new class awaits'] : this.evoStage() && p.lvl === this.evoLvl(this.evoStage()) ? ['Your class can evolve'] : p.lvl === 14 ? ['The System offers you a boon'] : [])]); this.titles(m);
      this.event && this.event('level');
    }
    this.dirty = true;
  },
  // Systemets meddelanden visas i en egen ruta
  sys(t, l) { this.event && this.event('sys', {t, l}); },
  titles(m) {
    const p = this.p; for (const t of TITLES) if (!p.titles.includes(t.id) && t.ok(p, m)) {
      p.titles.push(t.id); const at = this.real(t.at); for (const k in at) p.at[k] += at[k]; const h = p.mhp; this.recalc(); p.hp += Math.max(0, p.mhp - h); snd('quest');
      this.sys('Title earned: ' + t.n, [t.d, this.bonus(t)]);
    }
  },
  bonus(t) { return Object.entries(this.real(t.at)).map(([k, v]) => '+' + v + ' ' + ATTR[k].n).join(', '); },
  hurtP(amt, el, m) {
    const p = this.p; if (p.hp <= 0) return; if (m && m.weak > this.time) amt *= .75; if (m && !m.night && this.nightOut()) amt *= NIGHT.bite; let def = p.def; const n = this.mons.filter(o => o.aggro && cheb(o, p) <= 1).length; if (n > 2 && !p.k.flank) def *= Math.max(.5, 2 / n); // omringad: skölden räcker bara åt två håll
    if (!this.map.world && !this.map.orch) def = BAL.def(def); const k = el === 'fysisk' ? 45 / (45 + def) : 90 / (90 + def); let d = amt * k * this.stance().inn * BAL.tough[p.cls](p.lvl); if (p.resist[el]) d *= 1 - p.resist[el];
    if (p.way === 'guard') d *= .85; if (p.stand > 0) d *= .5; if (p.hp < p.mhp * .35) d *= 1 - p.k.low / 100; d = Math.max(1, Math.round(d)); const full = d; d -= this.petTake(d, m);
    if (p.ward > 0) { const w = Math.min(p.ward, d); p.ward -= w; d -= w; } if (p.way === 'rune') { const w = Math.min(p.mp, Math.round(d * .35)); p.mp -= w; d -= w; }
    if (d >= p.hp && p.gift === 'last' && this.time > p.lastT) { p.lastT = this.time + 90; d = 0; p.hp = Math.max(1, Math.round(p.mhp * .3)); this.sys('Unbroken', ['The System miscounted. Again.']); }
    if (p.undy > 0) d = Math.min(d, Math.max(0, Math.ceil(p.hp) - 1)); p.deeds.endure = (p.deeds.endure || 0) + d / p.mhp;
    p.hp -= d; if (m) this.legOuch(); this.juice({k:'ouch', m, el, n:d / p.mhp}); p.flash = .12; p.combat = 5; this.text(d, p.x, p.y, '#ff5a4d', d > p.mhp * .2); snd('hurt'); if (full > p.mhp * .18) this.shake = .25;
    if (m && m.d.leech && m.hp > 0) m.hp = Math.min(m.mhp, m.hp + d * m.d.leech); if (p.k.refl && m && m.mhp && m.hp > 0 && cheb(m, p) <= 1) this.hurt(m, amt * p.k.refl / 100, 'fysisk', {dot:1});
    if (p.hp <= 0) this.die(m); return d;
  },
  die(m) {
    const p = this.p; if (this.trRun()) return this.trSave() || this.trFall(m); if (this.map.orch) return this.orFall(m); p.hp = 0; p.deaths++; if (p.nt) p.nt.died = 1; const lx = Math.round(xpNeed(p.lvl) * .1), lg = Math.round(p.gold * .1), x = Math.min(p.xp, lx); p.xp -= x; p.gold -= lg; snd('dead');
    this.on = false; this.lastDeath = {by:m ? m.d.n : null, xp:x, gold:lg}; this.event && this.event('dead');
  },
  revive() { const s = this.maps.surface.start, p = this.p; p.hp = p.mhp; p.mp = p.mmp; p.poison = 0; p.slow = 0; p.combat = 0; this.enter('surface', s.x, s.y); this.on = true; this.save(); },
  shoot(s, a, b, cb, el) { const d = Math.hypot(b.x - a.x, b.y - a.y); this.proj.push({s, fx:a.px, fy:a.py, to:b, x:b.x, y:b.y, t:0, dur:Math.max(.08, d / 13), cb, el}); },
  lungeTo(a, b) { const l = Math.hypot(b.x - a.x, b.y - a.y) || 1; a.lunge = .18; a.lx = (b.x - a.x) / l; a.ly = (b.y - a.y) / l; if (b.x !== a.x) a.face = Math.sign(b.x - a.x); },
  roll(mult = 1) { const p = this.p, crit = p.sure || Math.random() * 100 < p.crit; p.sure = false; const b = p.way === 'berserk' ? 1 + .5 * (1 - p.hp / p.mhp) : 1; return {a:p.atk * rnd(.75, 1.15) * mult * b * (p.hearth > 0 ? 1.25 : 1) * this.stance().out * (crit ? (p.way === 'shadow' ? 2.2 : 1.8) + p.k.critd / 100 : 1), crit}; },
  weaponHit(m, mult, extra) {
    const p = this.p; if (p.way === 'storm' && p.wp.type === 'bow' && !extra) { const o = this.mons.find(o => o !== m && o.hp > 0 && cheb(o, m) <= 3 && this.canHit(o, p.rng)); if (o) this.weaponHit(o, mult * .5, true); }
    if (!extra) { if (p.k.run && this.time - p.ran < 1.2) { mult *= 1 + p.k.run / 100; p.ran = -9; } if (p.k.cleave && p.wp.type === 'melee') { const o = this.mons.find(o => o !== m && o.hp > 0 && cheb(o, p) <= 1); if (o) this.weaponHit(o, mult * p.k.cleave / 100, true); } if (p.k.volley && ++p.shots % 4 === 0) for (const o of this.mons.filter(o => o !== m && cheb(o, m) <= 1)) this.weaponHit(o, mult * p.k.volley / 100, true); if (Math.random() * 100 < p.k.slowhit) m.slow = 3; }
    const w = p.wp, r = this.roll(mult * this.legMult(m)), el = w.elem || 'fysisk'; r.mix = !!w.elem; /* halva skadan är alltid vapnets egen tyngd */ this.lungeTo(p, m);
    if (r.crit && !extra) this.shake = Math.max(this.shake, .09); if (w.type === 'melee') { this.juice({k:'swing', a:p, b:m, el, crit:r.crit}); snd('hit', 'melee', r.crit); this.hurt(m, r.a, el, r); if (!extra) this.legHit(m); }
    else { snd(w.type === 'bow' ? 'bow' : 'cast'); this.shoot(w.type === 'bow' ? 'arrow' : {is:'effect/frost#', eld:'effect/flame#', mork:'effect/drain#'}[el] || 'effect/magic_dart#', p, m, () => { snd('hit', w.type, r.crit); this.hurt(m, r.a, el, r); if (!extra) this.legHit(m); }, el); }
  },
  target(m, chase) { const p = this.p; p.tgt = m; p.chase = !!chase; p.again = false; p.path = null; this.dirty = true; },
  nextTarget() {
    const p = this.p, l = this.mons.filter(m => cheb(m, p) <= 8 && this.map.los(p.x, p.y, m.x, m.y)).sort((a, b) => cheb(a, p) - cheb(b, p)); if (!l.length) return;
    const i = l.indexOf(p.tgt); this.target(l[(i + 1) % l.length], false);
  },
  spellPow(k) { const p = this.p; return (k * (1 + p.mag * .055) + p.lvl * 1.1) * (CASTER(p.cls) ? BAL.cls[p.cls](p.lvl) : 1) * (p.hearth > 0 ? 1.25 : 1) * this.stance().out * (1 + p.k.spell / 100); },
  manaOf(s) { return this.p.k.free && (s.id === 'power' || s.id === 'whirl') ? 0 : s.mana; },
  cdOf(s) { return s.cd * (this.p.gift === 'time' ? .8 : 1) * (1 - this.p.k.cdr / 100); },
  jump(x, y) { const p = this.p; this.occ.delete(this.map.i(p.x, p.y)); Object.assign(p, {x, y, px:x, py:y, mv:null, path:null}); this.occ.set(this.map.i(x, y), p); },
  cast(id) {
    const p = this.p, s = SPELLS.find(s => s.id === id); if (!this.on || !s || !this.knows(s)) return false;
    if ((p.cds[id] || 0) > 0 || p.act > 0) return false;
    const cost = this.manaOf(s), K = p.k, sk = 1 + K.skill / 100; if (p.mp < cost) { this.say('Not enough mana.', '#9fb8ff'); return false; }
    let t = p.tgt; if (s.tgt) {
      const r = s.rng || p.rng; if (!t || !this.canHit(t, r)) { t = this.mons.filter(m => this.canHit(m, r)).sort((a, b) => cheb(a, p) - cheb(b, p))[0]; if (!t) { this.say('No target in range.', '#c9b9a0'); return false; } if (!p.tgt) this.target(t, false); }
    }
    p.mp -= cost; p.cds[id] = this.cdOf(s); if (K.echo && !s.heal && id !== 'ward' && Math.random() * 100 < K.echo) { p.mp += cost; p.cds[id] = 0; this.text('Echo', p.x, p.y - .3, '#d59bff'); } p.act = .35; this.dirty = true;
    const near = r => this.mons.filter(m => cheb(m, p) <= r && this.map.los(p.x, p.y, m.x, m.y));
    if (s.evo) this.evoCast(s, t);
    if (s.heal) { const h = this.healAmt(id); p.hp = Math.min(p.mhp, p.hp + h); p.poison = 0; this.text('+' + h, p.x, p.y, '#7dff8a', true); this.addFx('misc/halo', p.x, p.y, .5); snd('heal'); if (this.pet && !this.pet.down) this.pet.hp = Math.min(this.pet.mhp, this.pet.hp + this.pet.mhp * .35); }
    if (id === 'power' || id === 'aimed') { this.weaponHit(t, 2.1 * sk); if (K.stun && t.hp > 0) t.frozen = Math.max(t.frozen, t.d.boss ? .3 : 1); }
    if (id === 'fire') { snd('fire'); this.shoot('effect/flame#', p, t, () => { this.addFx('effect/cloud_fire#', t.x, t.y, .35); const {x, y} = t; this.hurt(t, this.spellPow(13), 'eld'); if (K.splash) for (const o of this.mons.filter(o => o !== t && cheb(o, {x, y}) <= 1)) { this.addFx('effect/cloud_fire#', o.x, o.y, .3); this.hurt(o, this.spellPow(13) * K.splash / 100, 'eld'); } }); }
    if (id === 'frost') { snd('ice'); this.shoot('effect/frost#', p, t, () => { this.addFx('effect/cloud_cold#', t.x, t.y, .35); t.slow = 4; if (K.freeze) t.frozen = Math.max(t.frozen, t.d.boss ? .3 : 1); this.hurt(t, this.spellPow(12), 'is'); }); }
    if (id === 'whirl') { snd('swing'); this.juice({k:'spin', a:p, r:K.free ? 2 : 1.35}); p.spin = .3; for (const m of near(K.free ? 2 : 1)) { const r = this.roll(1.3 * sk); r.mix = !!p.wp.elem; this.hurt(m, r.a, p.wp.elem || 'fysisk', r); } for (const [x, y] of DIR8) this.addFx('effect/cloud_grey_smoke', p.x + x, p.y + y, .2); }
    if (id === 'nova') { snd('ice'); for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (!this.map.opaque(p.x + x, p.y + y)) this.addFx('effect/cloud_cold#', p.x + x, p.y + y, .5, Math.max(Math.abs(x), Math.abs(y)) * .06); for (const m of near(2)) { m.frozen = m.d.boss ? .6 : 2; m.slow = 4; this.hurt(m, this.spellPow(13), 'is'); } }
    if (id === 'ball') { snd('fire'); this.shoot('effect/bolt04', p, t, () => { snd('boom'); const {x, y} = t; const R = 1 + K.ball; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (!this.map.opaque(x + i, y + j)) this.addFx('effect/cloud_fire#', x + i, y + j, .5); for (const m of this.mons.filter(m => cheb(m, {x, y}) <= R)) this.hurt(m, this.spellPow(24), 'eld'); }); }
    if (id === 'bash') { this.weaponHit(t, 1.6 * sk); if (t.hp > 0) t.frozen = t.d.boss ? .7 : 2; snd('boom'); }
    if (id === 'rage') { p.rage = 8; snd('boss'); for (let i = 0; i < 5; i++) this.addFx('effect/cloud_fire#', p.x, p.y, .5, i * .1); }
    if (id === 'blink') { let b = null, bs = -1; for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const a = p.x + x, c = p.y + y; if (!this.free(a, c) || !this.map.los(p.x, p.y, a, c)) continue; const q = Math.min(9, ...this.mons.filter(m => m.aggro).map(m => cheb(m, {x:a, y:c}))) + Math.max(Math.abs(x), Math.abs(y)) * .1; if (q > bs) { bs = q; b = [a, c]; } } if (b) { this.addFx('effect/cloud_black_smoke', p.x, p.y, .4); this.occ.delete(this.map.i(p.x, p.y)); Object.assign(p, {x:b[0], y:b[1], px:b[0], py:b[1], mv:null, path:null, chase:false}); this.occ.set(this.map.i(...b), p); this.addFx('effect/cloud_black_smoke', ...b, .4); } p.sure = true; snd('swing'); }
    // Pilregn: n skurar över alla rutor inom r från målet
    const volleys = (n, r, mult, gap) => { const {x, y} = t; for (let i = 0; i < n; i++) this.later.push({t:.15 + i * gap, f:() => { snd('bow'); for (const [a, b] of this.around(x, y, r, true)) if (!this.map.opaque(a, b)) this.addFx('effect/arrow4', a, b, .22, Math.random() * .1); for (const m of this.mons.filter(m => cheb(m, {x, y}) <= r)) if (m.hp > 0) { const q = this.roll(mult); this.hurt(m, q.a, 'fysisk', q); } }}); };
    // Slag som träffar allt inom r från hjälten
    const smash = (r, mult, f) => { for (const m of near(r)) { const q = this.roll(mult * sk); q.mix = !!p.wp.elem; if (m.hp > 0) this.hurt(m, q.a, p.wp.elem || 'fysisk', q); if (m.hp > 0) f && f(m); } };
    const dust = (r, fx) => { for (const [a, b] of this.around(p.x, p.y, r)) if (!this.map.opaque(a, b)) this.addFx(fx, a, b, .45, cheb({x:a, y:b}, p) * .07); };
    if (id === 'rain') volleys(3, 2, .65, .35);
    if (id === 'sky') { this.shake = .2; volleys(6, 3, .75, .3); }
    if (id === 'charge') {
      const l = this.around(t.x, t.y, 1).filter(([x, y]) => x === p.x && y === p.y || this.free(x, y) && this.map.los(p.x, p.y, x, y)).sort((a, b) => Math.hypot(a[0] - p.x, a[1] - p.y) - Math.hypot(b[0] - p.x, b[1] - p.y))[0];
      if (l) { this.addFx('effect/cloud_calc_dust#', p.x, p.y, .4); this.jump(l[0], l[1]); this.shake = .15; this.target(t, true); this.weaponHit(t, 1.2 * sk); if (t.hp > 0) t.frozen = Math.max(t.frozen, t.d.boss ? .3 : 1); snd('boom'); }
    }
    if (id === 'shout') { snd('boss'); this.shake = .2; dust(3, 'effect/cloud_grey_smoke'); for (const m of near(3)) { m.weak = this.time + 6; m.slow = 6; m.aggro = true; m.seen = 6; this.text('weakened', m.x, m.y, '#ffb469'); } }
    if (id === 'slam') { snd('boom'); this.juice({k:'spin', a:p, r:2.1}); this.shake = .3; dust(2, 'effect/cloud_calc_dust#'); smash(2, 1.8, m => { m.slow = 3; }); }
    if (id === 'world') { snd('boom'); this.shake = .6; dust(3, 'effect/cloud_calc_dust#'); for (const [a, b] of this.around(p.x, p.y, 1)) this.addFx('effect/cloud_fire#', a, b, .5, .1); smash(3, 3.2, m => { m.frozen = Math.max(m.frozen, m.d.boss ? .5 : 1.5); }); }
    if (id === 'bstorm') { p.bst = 4; p.bstT = 0; snd('swing'); }
    if (id === 'trap') { const q = this.mons.filter(m => m.hp > 0 && cheb(m, p) <= 9).sort((a, b) => cheb(a, p) - cheb(b, p))[0], dx = q ? Math.sign(q.x - p.x) : p.face, dy = q ? Math.sign(q.y - p.y) : 0, ok = this.map.solid(p.x + dx, p.y + dy); this.traps.push({x:ok ? p.x : p.x + dx, y:ok ? p.y : p.y + dy, t:30}); if (this.traps.length > 3) this.traps.shift(); snd('equip'); }
    if (id === 'multi') { const l = [t, ...this.mons.filter(m => m !== t && this.canHit(m, p.rng)).sort((a, b) => cheb(a, t) - cheb(b, t))].slice(0, 4); l.forEach((m, i) => this.weaponHit(m, 1.05 * sk, i > 0)); }
    if (id === 'roll') { for (const m of near(2)) m.slow = 4; const b = this.around(p.x, p.y, 4).filter(([x, y]) => this.free(x, y) && this.map.los(p.x, p.y, x, y) && !this.ground.has(this.map.i(x, y))).map(([x, y]) => [x, y, Math.min(8, ...this.mons.filter(m => m.aggro).map(m => Math.hypot(m.x - x, m.y - y))) + (this.mons.some(m => m.aggro) ? 0 : Math.hypot(x - p.x, y - p.y))]).sort((a, b) => b[2] - a[2])[0]; if (b) { this.addFx('effect/cloud_grey_smoke', p.x, p.y, .4); this.jump(b[0], b[1]); p.chase = false; } snd('swing'); }
    if (id === 'fan' || id === 'pierce') {
      const wide = id === 'fan', a0 = Math.atan2(t.y - p.y, t.x - p.x), len = p.rng + 1; let n = 0; snd('bow'); if (!wide) snd('zap'); this.lungeTo(p, t);
      for (const m of near(len)) { let q = Math.abs(Math.atan2(m.y - p.y, m.x - p.x) - a0); if (q > Math.PI) q = 2 * Math.PI - q; const d = Math.hypot(m.x - p.x, m.y - p.y); if (wide ? q > .62 : q > Math.PI / 2 || Math.sin(q) * d > .75) continue; n++; const r = this.roll((wide ? 1.7 : 2.2) * sk); this.shoot('arrow', p, m, () => { if (m.hp <= 0) return; this.hurt(m, r.a, 'fysisk', r); if (wide && m.hp > 0) m.dot = {n:4, t:1, el:'fysisk', a:Math.max(m.dot?.a || 0, r.a * .12)}; }, 'fysisk'); }
      if (!wide) this.fx.push({line:1, x:p.px, y:p.py, x2:p.px + Math.cos(a0) * len, y2:p.py + Math.sin(a0) * len, dur:.4, t:0});
    }
    if (id === 'lance') { snd('zap'); this.shoot('effect/magic_dart#', p, t, () => { this.addFx('misc/halo', t.x, t.y, .3); this.hurt(t, this.spellPow(20), 'energi'); }); }
    if (id === 'meteor') { const {x, y} = t; snd('warn'); for (let i = 0; i < 5; i++) this.addFx('effect/cloud_magic_trail#', x, y, .4, i * .18); this.later.push({t:.95, f:() => { snd('boom'); this.shake = .6; for (const [a, b] of this.around(x, y, 3, true)) if (!this.map.opaque(a, b)) this.addFx('effect/cloud_fire#', a, b, .8, cheb({x:a, y:b}, {x, y}) * .08); for (const m of this.mons.filter(m => cheb(m, {x, y}) <= 3)) if (m.hp > 0) this.hurt(m, this.spellPow(62), 'eld', {mix:1}); }}); }
    if (id === 'ash') { const {x, y} = t; snd('boom'); this.shake = .25; for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) if (!this.map.opaque(x + k, y + j)) this.addFx('effect/cloud_fire#', x + k, y + j, .7, Math.random() * .15); for (const m of this.mons.filter(m => cheb(m, {x, y}) <= 2)) this.hurt(m, this.spellPow(28), 'eld'); }
    if (id === 'ward') { p.ward = Math.round(35 + p.mag * 3.5); p.wardT = 10; snd('heal'); this.addFx('misc/halo', p.x, p.y, .6); }
    if (id === 'chain') { snd('zap'); let c = p, l = [t], cur = t; for (let i = 0; i < 3; i++) { const n = this.mons.filter(m => !l.includes(m) && cheb(m, cur) <= 4 && this.map.los(cur.x, cur.y, m.x, m.y)).sort((a, b) => cheb(a, cur) - cheb(b, cur))[0]; if (!n) break; l.push(n); cur = n; } for (const m of l) { this.fx.push({line:1, x:c.px, y:c.py, x2:m.px, y2:m.py, dur:.35, t:0}); c = m; } l.forEach((m, i) => this.hurt(m, this.spellPow(30) * (1 - i * .12), 'energi')); }
    return true;
  },

  // ---------- Föremål ----------
  // Vad skulle ändras om föremålet togs på? Provar på riktigt med spelets egna regler och tar sedan av det igen.
  dps() { const p = this.p; return p.atk * .95 / p.spd * (1 + Math.min(100, p.crit) / 100 * ((p.way === 'shadow' ? 1.2 : .8) + p.k.critd / 100)); }, // skada per sekund med vapnet, kritiska träffar inräknade
  statRead() { const p = this.p; return {dps:this.dps(), rng:p.rng, def:p.def, hp:p.mhp, mp:p.mmp, mag:p.mag, crit:p.crit, leech:p.leech * 100, move:p.move * 100, eld:(p.resist.eld || 0) * 100, luck:p.luck}; },
  statDiff(a, b) { return {diff:Object.keys(a).map(k => [k, Math.round((b[k] - a[k]) * 10) / 10]).filter(([, v]) => Math.abs(v) >= (v % 1 ? .5 : 1)), pct:Object.fromEntries(['dps', 'def', 'hp'].map(k => [k, a[k] ? (b[k] / a[k] - 1) * 100 : 0]))}; },
  compare(it) {
    const p = this.p, d = ITEMS[it.id]; if (!SLOTS_EQ.includes(d.slot)) return null; const keep = p.eq, hp = p.hp, mp = p.mp, dirty = this.dirty;
    const a = this.statRead(), eq = {...keep, [d.slot]:it}, off = [keep[d.slot]]; if (d.two && keep.shield) { eq.shield = null; off.push(keep.shield); } if (d.slot === 'shield' && keep.weapon && ITEMS[keep.weapon.id].two) { eq.weapon = null; off.push(keep.weapon); }
    p.eq = eq; this.recalc(); const b = this.statRead(); p.eq = keep; this.recalc(); p.hp = hp; p.mp = mp; this.dirty = dirty;
    const s0 = this.setCount(keep), s1 = this.setCount(eq), sets = []; for (const id of new Set([...Object.keys(s0), ...Object.keys(s1)])) for (const n of [2, 4]) { const x = (s0[id] || 0) >= n, y = (s1[id] || 0) >= n; if (x !== y) sets.push([y, SETS[id].n + ' bonus (' + n + ')']); }
    return {sets, off:off.filter(Boolean), ...this.statDiff(a, b)};
  },
  has(id) { return this.p.inv.some(i => i.id === id); },
  // Bara utrustning tar plats. Staplat (drycker, skinn) och nycklar ryms alltid.
  bagUsed() { return this.p.inv.reduce((n, it) => n + (this.bulky(it) ? 1 : 0), 0); },
  bulky(it) { const d = ITEMS[it.id]; return !d.stack && d.slot !== 'key'; },
  bagMax() { return BAG; },
  bagFull() { return this.bagUsed() >= this.bagMax(); },
  sortBag() {
    const order = it => { const d = ITEMS[it.id], s = SLOTS_EQ.indexOf(d.slot); return d.slot === 'use' ? 0 : s >= 0 ? 1 + s : d.slot === 'junk' ? 50 : 60; }, rank = it => (ITEMS[it.id].set ? 10 : 0) + (it.r || 0);
    this.p.inv.sort((a, b) => order(a) - order(b) || rank(b) - rank(a) || (ITEMS[b.id].lvl || 0) - (ITEMS[a.id].lvl || 0) || (b.il || 0) - (a.il || 0) || (b.up || 0) - (a.up || 0)); snd('equip'); this.dirty = true;
  },
  give(it) {
    const p = this.p; if (it.id === 'gold') { p.gold += it.n; this.trNote(it); return true; }
    if (ITEMS[it.id].stack) { const s = p.inv.find(i => i.id === it.id); if (s) { s.n += it.n; return true; } }
    if (this.bulky(it) && this.bagFull()) return false; this.trNote(it); p.inv.push({id:it.id, n:it.n, up:it.up || 0, ...(it.r ? {r:it.r, af:it.af} : {}), ...(it.il ? {il:it.il} : {}), ...(it.by ? {by:it.by} : {}), ...(it.from ? {from:it.from} : {}), ...(it.br ? {br:it.br} : {})}); return true;
  },
  pickup(l, quiet) {
    let got = false; l.items = l.items.filter(it => { const ok = this.give(it); if (ok) { got = true; if (it.id === 'gold') this.text('+' + it.n + ' gold', this.p.x, this.p.y - .3, '#ffd35a'); else this.say('You found ' + this.itemName(it) + '.', ITEMS[it.id]?.set ? SET_C : it.r ? RARITY[it.r].c : '#d8cdb8'); if (ok && it.r > 1) { const st = SETS[ITEMS[it.id].set]; this.sys(st ? 'Set piece found' : RARITY[it.r].n + ' find', [this.itemName(it), ...(st ? ['Part of ' + st.n] : [])]); } } return !ok; });
    if (got) { snd('coin'); this.dirty = true; } if (!l.items.length) this.loot.delete(l.map + ':' + this.maps[l.map].i(l.x, l.y)); else if (!quiet) this.say('Your bag is full. The rest is on the ground.', '#ff9a8a');
  },
  useItem(i) {
    const p = this.p, it = p.inv[i]; if (!it) return; const d = ITEMS[it.id];
    if (d.lvl > p.lvl) { this.say('Requires level ' + d.lvl + '.', '#ff9a8a'); return; }
    if (d.slot === 'use') return this.drink(it);
    if (d.slot === 'junk') return this.say(d.n + ' can be sold in Emberhold.');
    if (d.slot === 'key') return this.say(d.n + ' ' + (d.d || 'opens the Dragon Gate in the Troll Caves') + '.', '#ffe08a');
    const back = []; if (p.eq[d.slot]) back.push([d.slot, p.eq[d.slot]]);
    if (d.two && p.eq.shield) back.push(['shield', p.eq.shield]); if (d.slot === 'shield' && p.eq.weapon && ITEMS[p.eq.weapon.id].two) back.push(['weapon', p.eq.weapon]);
    if (this.bagUsed() - 1 + back.length > this.bagMax()) { this.say('Your bag is full.', '#ff9a8a'); return; }
    p.inv.splice(i, 1); for (const [s, b] of back) { p.eq[s] = null; p.inv.push(b); } p.eq[d.slot] = it; snd('equip'); this.recalc();
  },
  unequip(s) { const p = this.p; if (!p.eq[s]) return; if (this.bagFull()) return this.say('Your bag is full.', '#ff9a8a'); p.inv.push(p.eq[s]); p.eq[s] = null; snd('equip'); this.recalc(); },
  take(it, n = 1) { it.n -= n; if (it.n <= 0) this.p.inv.splice(this.p.inv.indexOf(it), 1); this.dirty = true; },
  drink(it) {
    const p = this.p, d = ITEMS[it.id]; if (d.elx) return this.sip(it); if (d.meal) return this.eat(it); if ((p.cds.potion || 0) > 0) return false;
    if (d.home) { if (p.combat > 0) { this.say('You cannot read a scroll in the middle of a fight.', '#ff9a8a'); return false; } this.take(it); const s = this.maps.surface.start; this.enter('surface', s.x, s.y); this.addFx('effect/cloud_magic_trail#', s.x, s.y, .8); snd('heal'); this.save(); return true; }
    if (d.heal && p.hp >= p.mhp || d.mana && p.mp >= p.mmp) return false;
    const heal = Math.round((d.heal || 0) * this.potMul()), mana = Math.round((d.mana || 0) * this.potMul()); if (heal) { p.hp = Math.min(p.mhp, p.hp + heal); this.text('+' + heal, p.x, p.y, '#7dff8a'); } if (mana) { p.mp = Math.min(p.mmp, p.mp + mana); this.text('+' + mana, p.x, p.y, '#8ab4ff'); }
    p.cds.potion = this.potCd(); snd('drink'); this.take(it); return true;
  },
  quick(kind) { // hp, mp eller home: välj den dryck som passar bäst
    const p = this.p, f = kind === 'home' ? 'home' : kind === 'hp' ? 'heal' : 'mana', miss = kind === 'hp' ? p.mhp - p.hp : p.mmp - p.mp;
    const l = p.inv.filter(i => ITEMS[i.id][f] && !(ITEMS[i.id].lvl > p.lvl)).sort((a, b) => ITEMS[a.id][f] - ITEMS[b.id][f]); if (!l.length) { this.say({hp:'You have no health potions.', mp:'You have no mana potions.', home:'You have no Scroll of Return.'}[kind], '#ff9a8a'); return false; }
    return this.drink(l.filter(i => ITEMS[i.id][f] <= miss * 1.3).pop() || l[0]);
  },
  count(f) { return this.p.inv.reduce((s, i) => s + (ITEMS[i.id][f] ? i.n : 0), 0); },
  sellPrice(it) { const d = ITEMS[it.id]; return Math.max(1, Math.round(d.price * (d.slot === 'junk' ? 1 : .35) * (1 + (it.up || 0) * .25) * (1 + (it.r || 0) * .5))); },
  sell(i, all) { const it = this.p.inv[i]; if (!it || ITEMS[it.id].slot === 'key') return; if (ITEMS[it.id].leg) { this.say('A legend is not for sale.', '#ff9a8a'); return; } const n = all ? it.n : 1; this.p.gold += this.sellPrice(it) * n; this.take(it, n); snd('coin'); },
  isCommon(it) { const d = ITEMS[it.id]; return d.slot === 'junk' || SLOTS_EQ.includes(d.slot) && !it.r && !it.up; },
  commonValue() { return this.p.inv.reduce((g, it) => g + (this.isCommon(it) ? this.sellPrice(it) * it.n : 0), 0); },
  sellCommon() { const p = this.p, g = this.commonValue(); p.inv = p.inv.filter(it => !this.isCommon(it)); p.gold += g; if (g) snd('coin'); this.dirty = true; return g; },
  price(id) { return ITEMS[id].price; }, // siege.js: billigare efter en seger vid muren
  buy(id, n = 1) { const p = this.p, c = this.price(id) * n; if (p.gold < c) { this.say('You cannot afford that.', '#ff9a8a'); return false; } if (!this.give({id, n, up:0})) { this.say('Your bag is full.', '#ff9a8a'); return false; } p.gold -= c; snd('coin'); this.dirty = true; return true; },
  forgeCost(it) { return Math.round((40 + ITEMS[it.id].price * .3) * ((it.up || 0) + 1) * this.ilm(it) * (it.up >= 5 ? it.up - 1 : 1) * (this.tl('smith') >= 4 ? .75 : 1)); },
  maxUp() { return (this.p.killed.dragon ? 10 : 5) + this.tl('smith'); },
  forge(slot) { const it = this.p.eq[slot]; if (!it || it.up >= this.maxUp()) return false; const c = this.forgeCost(it); if (this.p.gold < c) { this.say('You cannot afford that.', '#ff9a8a'); return false; } this.p.gold -= c; it.up = (it.up || 0) + 1; snd('forge'); this.say(this.itemName(it) + ' has been reforged.', '#9fd4ff'); this.recalc(); return true; },
  addAttr(k) { const p = this.p; if (p.pts < 1) return; p.pts--; p.at[k]++; const h = p.mhp, m = p.mmp; this.recalc(); p.hp += p.mhp - h; p.mp += p.mmp - m; snd('click'); },
  questXp(q) { return q.f ? Math.round(xpNeed(this.p.lvl) * q.f) : q.xp; },
  quest() { return QUESTS[this.p.q]; }, questN() { return this.p.qn; }, memo() { return false; }, // past.js: quests från ett tidigare liv
  questAction() {
    const p = this.p, q = QUESTS[p.q]; if (!q) return;
    if (!p.qa) { p.qa = true; p.qn = 0; if (q.n === 1 && p.killed[q.m]) p.qn = 1; snd('quest'); }
    else if (p.qn >= q.n) { const xp = this.questXp(q); p.gold += q.gold; if (q.item) { const it = {id:q.item[0], n:q.item[1], up:0}; if (!this.give(it)) { const k = this.map.id + ':' + this.map.i(p.x, p.y); this.loot.set(k, {x:p.x, y:p.y, map:this.map.id, t:this.time + 9999, items:[it]}); this.say('Your bag is full. The reward is on the ground.', '#ff9a8a'); } } p.q++; p.qa = false; p.qn = 0; snd('coin'); this.gainXp(xp); this.save(); }
    this.dirty = true;
  },

  // ---------- Bossfaser ----------
  phase(m, f) {
    m.ph = (m.ph || 0) + 1; m.phN = f.n; m.wind = 0; this.hazards = this.hazards.filter(h => h.m !== m); m.d = {...m.d}; const d = m.d, s = f.set || {}; if (s.spd) d.spd *= s.spd; if (s.int) d.int *= s.int; if (s.slamR && d.slam) d.slam = {...d.slam, r:s.slamR}; for (const k of ['s', 'n', 'big', 'arms']) if (s[k]) d[k] = s[k]; if (s.breath && d.breath) d.breath = {...d.breath, cd:d.breath.cd * s.breath};
    m.yell = {t:f.say, a:-1}; m.tip = f.t; m.tipT = this.time + 7; snd('boss'); this.shake = .5;
    if (f.do === 'fly') { m.air = f.sec; m.ab.bomb = .8; } if (f.do === 'wards') this.raiseWards(m, f.k); if (f.do === 'rage') m.rage = true; if (['quake', 'mist', 'rain', 'grid', 'flood', 'arms'].includes(f.do) || SPEC[f.do]) { m.do = f.do; m.ab.spec = 1.5; }
  },
  resetBoss(m) { for (const o of m.wards || []) if (o.hp > 0) { o.hp = 0; this.occ.delete(this.map.i(o.x, o.y)); this.mons.splice(this.mons.indexOf(o), 1); } Object.assign(m, {ph:0, phN:null, air:0, shield:false, wards:null, do:null, rage:false, d:m.sp.d || this.tune(m.k, m.sp.lvl)}); },
  raiseWards(m, k) {
    m.shield = true; m.wards = []; const spots = DIR8.map(([x, y]) => [m.x + x * 3, m.y + y * 3]).sort(() => Math.random() - .5);
    for (const [x, y] of spots) { if (m.wards.length >= k) break; if (!this.free(x, y) || !this.map.los(m.x, m.y, x, y)) continue; const o = this.spawnAt({m:'ward', lvl:this.map.lvl ? m.d.lvl - 1 : 0, x, y}); if (o) { o.minion = true; o.sp = {x, y}; o.aggro = true; o.seen = 99; m.wards.push(o); } }
    if (!m.wards.length) m.shield = false;
  },
  burn(x, y, t, dmg, el) { if (this.map.solid(x, y)) return; this.ground.set(this.map.i(x, y), {x, y, t, dmg, el}); },
  // Körs för bossar varje tidsruta. Svarar true när bossen är upptagen med annat än vanliga attacker
  special(m, dt) {
    const p = this.p, d = m.d, el = d.elem === 'is' ? 'is' : 'eld', fx = el === 'is' ? 'effect/cloud_cold#' : 'effect/cloud_fire#', hot = d.dmg[1];
    if (m.shield) { m.wards = m.wards.filter(o => o.hp > 0); if ((m.beam = (m.beam || 0) - dt) < 0) { m.beam = .45; for (const o of m.wards) this.fx.push({line:1, x:o.px, y:o.py, x2:m.px, y2:m.py, dur:.4, t:0}); } if (!m.wards.length) { m.shield = false; m.phN = null; m.frozen = 1.5; m.tip = 'The wards are broken. Strike now!'; m.tipT = this.time + 3; this.text('ward broken', m.x, m.y - .5, '#8fe88f', true); snd('boom'); } }
    if (m.air > 0) {
      m.air -= dt; if (m.ab.bomb < 0) { m.ab.bomb = 1.25; const spot = (x, y, r) => this.hazard(this.around(x, y, r, true), 1.05, hot * 1.25, el, m, fx, 7); spot(p.x, p.y, 1); for (let i = 0; i < 2; i++) spot(p.x + rint(-5, 5), p.y + rint(-4, 4), rint(0, 1)); }
      if (m.air <= 0) { m.phN = null; m.tip = 'Back on the ground. Strike now!'; m.tipT = this.time + 3; this.shake = .4; snd('boom'); m.frozen = 1.6; m.ab.breath = 3; m.ab.slam = 4; } return true;
    }
    if (m.do && m.ab.spec < 0 && cheb(m, p) <= 9) {
      if (m.do === 'quake') { m.ab.spec = 9; m.ab.slam = Math.max(m.ab.slam, 4); m.wind = 1; const {x, y} = m; for (let r = 1; r <= 5; r++) this.later.push({t:(r - 1) * .55, f:() => m.hp > 0 && this.hazard(this.around(x, y, r).filter(([a, b]) => cheb({x:a, y:b}, {x, y}) === r), .9, hot * 1.3, 'fysisk', m, 'effect/cloud_calc_dust#')}); }
      if (m.do === 'grid') { m.ab.spec = 6; m.ab.slam = Math.max(m.ab.slam, 3.6); this.grid(m, hot * 1.25); }
      if (m.do === 'flood') { m.ab.spec = 8; m.ab.slam = Math.max(m.ab.slam, 3); this.flood(m, hot * 1.7); }
      if (m.do === 'arms') { m.ab.spec = 5.5; m.ab.slam = Math.max(m.ab.slam, 3); this.arms(m, hot * 1.15); }
      if (SPEC[m.do]) { const q = SPEC[m.do]; m.ab.spec = q.cd; m.ab.slam = Math.max(m.ab.slam, q.slam); q.f(m, hot); }
      if (m.do === 'rain') { m.ab.spec = 2.6; this.hazard(this.around(p.x, p.y, 1, true), 1.05, hot * 1.2, el, m, fx, 6); }
      if (m.do === 'mist') { const l = this.around(p.x, p.y, 2).filter(([x, y]) => this.free(x, y) && this.map.los(x, y, p.x, p.y)); if (l.length) { m.ab.spec = 5; const [x, y] = l[rint(0, l.length - 1)]; this.addFx('effect/cloud_black_smoke', m.x, m.y, .5); this.occ.delete(this.map.i(m.x, m.y)); Object.assign(m, {x, y, px:x, py:y, mv:null}); this.occ.set(this.map.i(x, y), m); this.addFx('effect/cloud_black_smoke', x, y, .5); this.hazard(this.around(x, y, 1), .85, hot * 1.35, 'energi', m, 'effect/cloud_neg#'); m.wind = .85; } }
    }
    return false;
  },
  // ---------- Monster ----------
  around(x, y, r, mid) { const T = []; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (mid || i || j) T.push([x + i, y + j]); return T; },
  hazard(tiles, wind, dmg, el, m, fx, burn) { this.hazards.push({burn, tiles:tiles.filter(([x, y]) => !this.map.opaque(x, y)), t:0, wind, dmg, el, m, fx}); snd('warn'); },
  ai(m, dt) {
    const p = this.p, d = m.d; m.atkCd -= dt; m.frozen -= dt; m.slow -= dt; for (const k in m.ab) m.ab[k] -= dt; if (m.d.still) return; if (d.regen && m.hp < m.mhp) m.hp = Math.min(m.mhp, m.hp + d.regen * dt);
    const still = this.glide(m, dt), dist = cheb(m, p); if (still && d.phases && m.aggro && this.special(m, dt)) return; if (m.frozen > 0 || !still) return;
    const spd = d.spd * (m.slow > 0 ? .5 : 1), hid = this.safe(p.x, p.y);
    if (m.wind > 0) { m.wind -= dt; return; }
    if (!m.aggro) {
      if (!hid && dist <= d.sight && this.map.los(m.x, m.y, p.x, p.y)) { m.aggro = true; m.seen = 6; if (d.el) this.say(d.n + ' has noticed you. ' + ELITES[d.el].d + '.', d.nem ? NEM_C : ELITE_C); if (d.say && Math.random() < (d.boss || d.nem ? 1 : .35)) this.yell(m); }
      else { m.idle -= dt; if (m.idle < 0) { m.idle = rnd(1, 4); const [dx, dy] = DIR8[rint(0, 7)]; if (Math.max(Math.abs(m.x + dx - m.sp.x), Math.abs(m.y + dy - m.sp.y)) <= 3) this.step(m, dx, dy, spd * .6); } return; }
    }
    if (hid || dist > 14) m.seen -= dt * 4; else if (this.map.los(m.x, m.y, p.x, p.y)) m.seen = 6; else m.seen -= dt;
    if ((m.world || m.night || m.nem) && dist <= 14 && !this.safe(m.x, m.y)) { m.sp.x = m.x; m.sp.y = m.y; } // världsbossar har inget hem att gå tillbaka till
    if (m.seen < 0 || cheb(m, m.sp) > 22) { m.aggro = false; if (cheb(m, m.sp) > 3) { m.home = this.findPath(m, m.sp.x, m.sp.y, 1, 1200); } m.hp = Math.min(m.mhp, m.hp + m.mhp * (d.boss ? 1 : .3)); if (m.ph) this.resetBoss(m); return; }
    const see = this.map.los(m.x, m.y, p.x, p.y), rng = d.rng || 1;
    // Specialattacker varnar med röda rutor innan de träffar
    if (d.breath && m.ab.breath < 0 && see && dist <= d.breath.len) { const b = d.breath, a = Math.atan2(p.y - m.y, p.x - m.x), T = []; for (let j = -b.len; j <= b.len; j++) for (let i = -b.len; i <= b.len; i++) { const r = Math.hypot(i, j); if (r < .5 || r > b.len + .3) continue; let q = Math.abs(Math.atan2(j, i) - a); if (q > Math.PI) q = 2 * Math.PI - q; if (q < .48 && this.map.los(m.x, m.y, m.x + i, m.y + j)) T.push([m.x + i, m.y + j]); } this.hazard(T, b.wind, b.dmg, b.el || 'eld', m, b.fx || 'effect/cloud_fire#'); m.ab.breath = b.cd * rnd(.9, 1.2); m.wind = b.wind; return; }
    if (d.call && m.ab.call < 0 && see && dist <= 7) { this.hazard(this.around(p.x, p.y, 1, true), d.call.wind, d.call.dmg, 'eld', m, 'effect/cloud_fire#'); m.ab.call = d.call.cd * rnd(.9, 1.2); }
    if (d.slam && m.ab.slam < 0 && see && dist <= (d.slam.at ? rng : d.slam.r)) { const s = d.slam, c = s.at ? p : m, T = []; for (let j = -s.r; j <= s.r; j++) for (let i = -s.r; i <= s.r; i++) if (s.at || i || j) T.push([c.x + i, c.y + j]); this.hazard(T, s.wind, s.dmg, s.at ? d.elem : 'fysisk', m, s.fx || 'effect/cloud_calc_dust#'); m.ab.slam = s.cd * rnd(.9, 1.2); if (!s.at) m.wind = s.wind; return; }
    if (d.summon && m.ab.summon < 0 && this.mons.filter(o => o.minion).length < d.summon.n) { for (let i = 0; i < d.summon.n; i++) { const o = this.spawnAt({m:d.summon.m, lvl:d.summon.lvl, x:m.x, y:m.y}); if (o) { o.minion = true; o.sp = {x:o.x, y:o.y}; o.aggro = true; o.seen = 6; } } this.yell(m); m.ab.summon = d.summon.cd; return; }
    if (d.healer && m.ab.heal < 0) { const f = this.mons.find(o => o !== m && o.hp < o.mhp * .75 && cheb(o, m) <= 5); if (f) { f.hp = Math.min(f.mhp, f.hp + d.healer); this.text('+' + d.healer, f.x, f.y, '#7dff8a'); this.addFx('misc/halo', f.x, f.y, .4); m.ab.heal = 3.5; return; } }
    if (d.keep && dist < d.keep - 1 && Math.random() < .6) { const o = DIR8.filter(([x, y]) => cheb({x:m.x + x, y:m.y + y}, p) > dist).sort(() => Math.random() - .5); for (const [x, y] of o) if (this.step(m, x, y, spd * .8)) return; }
    if (dist <= rng && see) {
      if (m.atkCd <= 0) {
        m.atkCd = d.int * rnd(.9, 1.1) * (m.slow > 0 ? 1.4 : 1); this.lungeTo(m, p); const a = rnd(...d.dmg), el = d.elem || 'fysisk';
        const hit = () => { if (this.hurtP(a, el, m) && d.poison && Math.random() < d.poison && p.hp > 0) { if (p.poison <= 0) this.say('You have been poisoned.', '#9be04a'); p.poison = 6; p.pdmg = 1 + d.lvl * .6; } };
        const far = rng > 1 && dist > 1, miss = Math.random() * 100 < Math.min(50, (far ? 0 : Math.min(35, p.s.agi * .5)) + p.k.dodge); if (far) this.shoot(d.proj, m, p, miss ? () => this.text('miss', p.x, p.y, '#cfc6b4') : hit); else if (miss) this.text('miss', p.x, p.y, '#cfc6b4'); else hit();
      } return;
    }
    // Närma sig: rakt på om det går, annars letar monstret väg
    const o = DIR8.map(([x, y]) => [x, y, Math.hypot(m.x + x - p.x, m.y + y - p.y)]).sort((a, b) => a[2] - b[2]), cur = Math.hypot(m.x - p.x, m.y - p.y);
    if (see) for (const [x, y, c] of o.slice(0, 3)) if (c < cur && this.step(m, x, y, spd)) return;
    if ((m.think = (m.think || 0) - dt) > 0) return; const path = this.findPath(m, p.x, p.y, 1, 260);
    if (path && path.length) this.step(m, path[0][0] - m.x, path[0][1] - m.y, spd); else m.think = .5;
  },
  yell(m) { m.yell = {t:m.d.say[rint(0, m.d.say.length - 1)], a:0}; },

  // ---------- En tidsruta. dx, dy = spelarens styrning ----------
  tick(dt, dx = 0, dy = 0) {
    if (this.on) this.awayTick(); if (this.on && !this.paused) this.sim(dt, dx, dy);
    const age = (l, f) => { for (let i = l.length - 1; i >= 0; i--) if (f(l[i])) l.splice(i, 1); };
    age(this.texts, t => (t.a += dt) > 1.1); age(this.fx, f => (f.t += dt) > f.dur); age(this.blood, b => (b.t += dt) > 25);
    this.shake = Math.max(0, this.shake - dt);
    for (const a of [this.p, this.pet, ...this.dead, ...this.mons]) if (a) { a.flash -= dt; a.lunge -= dt; if (a.yell && (a.yell.a += dt) > 2.5) a.yell = null; }
  },
  sim(dt, dx, dy) {
    const p = this.p; this.time += dt; p.played += dt; if (p.elx && (p.elx.t -= dt) <= 0) { this.say(ITEMS[p.elx.id].n + ' has worn off.', '#ffb26b'); p.elx = null; this.recalc(); }
    for (const k in p.cds) p.cds[k] = Math.max(0, p.cds[k] - dt); p.act = Math.max(0, p.act - dt); p.combat -= dt; p.slow -= dt; p.rage -= dt; if ((p.frT -= dt) < 0) p.fr = 0; if ((p.wardT -= dt) < 0) p.ward = 0;
    for (let i = this.later.length - 1; i >= 0; i--) { const l = this.later[i]; if (l && (l.t -= dt) < 0) { this.later.splice(i, 1); l.f(); } }
    // Återhämtning
    const z = this.zone = zoneAt(this.map, p.x, p.y), town = z.safe && !this.sgR && !this.rvD ? 8 : p.combat > 0 ? 1 : 3;
    p.hp = Math.min(p.mhp, p.hp + (.3 + p.mhp * .004) * town * dt); p.mp = Math.min(p.mmp, p.mp + (.7 + p.mag * .09) * (z.safe && !this.sgR && !this.rvD ? 6 : p.combat > 0 ? 1 : 1.8) * dt);
    if (p.poison > 0) { const a = Math.ceil(p.poison); p.poison -= dt; if (Math.ceil(p.poison) < a) { const d = Math.round(p.pdmg); p.hp -= d; if (this.recAdd) this.recAdd({k:'poison', el:'gift', n:'Poison', a:d}); this.text(d, p.x, p.y, '#9be04a'); if (p.hp <= 0) return this.die(null); } }
    // Gå
    if (dx || dy) { p.path = null; if (p.chase) p.again = true; p.chase = false; p.talk = null; p.still = 0; }
    else if (p.again && (p.still += dt) > .4) { p.again = false; if (p.tgt && (p.aa || cheb(p, p.tgt) <= 3)) p.chase = true; } // tillbaka in i striden efter en snabb undanmanöver
    if (this.glide(p, dt)) {
      this.arrive(); if (!this.on) return; const sp = this.playerSpeed();
      if (dx || dy) { if (!this.step(p, dx, dy, sp) && dx && dy) this.step(p, dx, 0, sp) || this.step(p, 0, dy, sp); if (dx) p.face = dx; }
      else if (p.path) { const [x, y] = p.path[0]; if (this.step(p, x - p.x, y - p.y, sp)) { p.path.shift(); if (!p.path.length) p.path = null; } else { const e = p.path[p.path.length - 1]; p.path = null; if (!(p.x === e[0] && p.y === e[1]) && !p.retry) { p.retry = 1; this.walkTo(e[0], e[1]); } } if (p.mv) p.retry = 0; }
      else if (p.tgt && p.chase && !this.canHit(p.tgt, p.rng) && !(p.think > this.time)) { const r = this.findPath(p, p.tgt.x, p.tgt.y, p.rng, 1500); if (r && r.length) this.step(p, r[0][0] - p.x, r[0][1] - p.y, sp); else p.think = this.time + .4; }
    }
    this.digTick(dt, dx, dy); this.nightTick(dt); this.trTick(dt); this.tideTick();
    if (p.aa && !p.cast && !dx && !dy && !p.path && !p.again && !p.talk && !(p.autoT > this.time)) { p.autoT = this.time + .25; if (!p.tgt || this.untouchable(p.tgt)) this.autoTarget(); else if (!p.chase && !this.canHit(p.tgt, p.rng)) p.chase = true; }
    // Slå
    p.swing = Math.max(0, (p.swing || 0) - dt); if (p.tgt && (p.tgt.hp <= 0 || cheb(p, p.tgt) > 12)) { p.tgt = null; this.dirty = true; }
    if (p.tgt && p.swing <= 0 && this.canHit(p.tgt, p.rng)) { p.swing = p.spd / (p.rage > 0 ? 1.5 : 1) / (p.wings > 0 ? 1.25 : 1) / (p.reap > 0 ? 1.4 : 1) / (1 + p.fr * p.k.frenzy / 100); this.weaponHit(p.tgt, 1); }
    for (const m of [...this.mons]) if (m.dot && m.hp > 0 && (m.dot.t -= dt) <= 0) { const q = m.dot; q.t = 1; if (--q.n <= 0) m.dot = null; this.hurt(m, q.a, q.el, {dot:1}); }
    // Monster
    for (const m of [...this.mons]) { if (!this.on) return; const d = cheb(m, p); if (m.hp > 0 && (d < 16 || m.mv || m.sg || this.map.id === 'trial')) { if (m.home && !m.aggro) { if (this.glide(m, dt)) { const s = m.home.shift(); if (!s || !this.step(m, s[0] - m.x, s[1] - m.y, m.d.spd)) m.home = null; } } else this.ai(m, dt); } }
    if (!this.on) return; this.petTick(dt); this.deadTick(dt);
    for (let i = this.proj.length - 1; i >= 0; i--) { const q = this.proj[i]; if (!q) continue; q.x = q.to.px; q.y = q.to.py; if ((q.t += dt) >= q.dur) { this.proj.splice(i, 1); q.cb(); if (!this.on) return; } }
    for (let i = this.hazards.length - 1; i >= 0; i--) { const h = this.hazards[i]; if (!h) continue; if (h.m.hp <= 0) { this.hazards.splice(i, 1); continue; } if ((h.t += dt) >= h.wind) { this.hazards.splice(i, 1); snd('boom'); this.shake = .2; for (const [x, y] of h.tiles) { this.addFx(h.fx, x, y, .45, Math.random() * .1); if (h.burn) this.burn(x, y, h.burn, h.dmg * .22, h.el); } if (h.tiles.some(([x, y]) => x === p.x && y === p.y)) { this.recArea = true; this.hurtP(h.dmg * rnd(.9, 1.1), h.el, h.m); } if (!this.on) return; } }
    this.evoTick(dt); if (!this.on) return;
    // Bladestorm och fällor
    if (p.bst > 0) { p.bst -= dt; p.spin = .3; if ((p.bstT -= dt) <= 0) { p.bstT = .5; snd('swing'); this.juice({k:'spin', a:p, r:1.4}); for (const [x, y] of DIR8) this.addFx('effect/cloud_grey_smoke', p.x + x, p.y + y, .2); for (const m of this.mons.filter(m => cheb(m, p) <= 1)) if (m.hp > 0) { const r = this.roll(.65 * (1 + p.k.skill / 100)); r.mix = !!p.wp.elem; r.src = 'bstorm'; this.hurt(m, r.a, p.wp.elem || 'fysisk', r); } } }
    for (let i = this.traps.length - 1; i >= 0; i--) { const q = this.traps[i]; if ((q.t -= dt) <= 0) { this.traps.splice(i, 1); continue; } const near = this.mons.filter(m => m.hp > 0 && !this.untouchable(m) && !m.d.still && cheb(m, q) <= 1); if (near.length) { this.traps.splice(i, 1); snd('hit'); this.addFx('effect/cloud_calc_dust#', q.x, q.y, .4); for (const m of near) { const r = this.roll(1.5); this.hurt(m, r.a, 'fysisk', r); if (m.hp > 0) { m.frozen = Math.max(m.frozen, m.d.boss ? .7 : 3); this.text('trapped', m.x, m.y - .4, '#ffe08a'); } } } }
    // Brinnande eller frusen mark
    for (const [k, g] of this.ground) if ((g.t -= dt) <= 0) this.ground.delete(k); if ((p.gT = (p.gT || 0) - dt) <= 0) { const g = this.ground.get(this.map.i(p.x, p.y)); if (g) { p.gT = .5; if (g.el === 'is') p.slow = 1.2; this.hurtP(g.dmg, g.el, null); if (!this.on) return; } }
    // Monster kommer tillbaka när du inte ser på
    if ((this.slowT = (this.slowT || 0) - dt) < 0) { this.slowT = 1; this.wbTick(); this.petSlow(); this.rbSlow(); this.trSlow(); this.legSlow(); const q = [p.qa && this.questN() < this.quest()?.n && this.quest().m, ...(p.fol && this.folSpec && this.folSpec()?.mons || [])].filter(k => k && !this.map.spawns.some(s => s.m === k && s.a)); /* är alla uppdragets monster borta kommer de tillbaka fortare och närmare */ for (const s of this.map.spawns) if (!s.a && s.at && (s.at < this.time && cheb(s, p) > 11 || q.includes(s.m) && !s.once && s.at < this.time + 35 && cheb(s, p) > (s.at < this.time - 5 ? 2 : 6))) { s.at = 0; this.spawnAt(s, true); } for (const [k, l] of this.loot) if (this.time - l.t > 240) this.loot.delete(k); }
    if ((this.saveT = (this.saveT ?? 20) - dt) < 0) { this.saveT = 20; this.save(); }
    if (p.talk && !p.mv && !p.path) { const n = p.talk; p.talk = null; if (cheb(p, n) <= 2) this.event && this.event('talk', n); }
  },
  arrive() { // när spelaren står stilla på en ruta
    const p = this.p; if (p.ax === p.x && p.ay === p.y && p.am === this.map.id) { p.stood = true; } else { p.ax = p.x; p.ay = p.y; p.am = this.map.id; p.stood = false; }
    if (!p.stood) {
      const l = this.loot.get(this.map.id + ':' + this.map.i(p.x, p.y)); if (l) this.pickup(l);
      const q = this.map.notes && this.map.notes.find(q => q.x === p.x && q.y === p.y); if (q) this.readNote(q); const ch = this.chestAt(p.x, p.y); if (ch) this.openChest(ch); const cn = this.conAt(p.x, p.y); if (cn) this.conOn(cn);
      const t = this.map.portals.find(t => t.x === p.x && t.y === p.y && this.openPortal(t));
      if (t) { if (t.to === 'rift' || t.to === 'trials' || t.to === 'vault') this.event && this.event(t.to); else if (t.down) { if (this.warden()) this.say('The way down is sealed until the warden falls.', '#ff9a8a'); else this.descend(this.map.depth + 1); } else if (t.pow && this.deckOn(this.map.id) < t.pow) this.say(t.no, '#ff9a8a'); else if (t.need && !this.has(t.need)) this.say(t.no || 'The gate is sealed. It demands the Sigil of the Hollow King.', '#ff9a8a'); else { const M = this.maps[t.to]; this.enter(t.to, t.tx ?? M.start.x, t.ty ?? M.start.y); p.ax = p.x; p.ay = p.y; p.am = this.map.id; snd('door'); this.save(); } }
    }
  },
  openPortal(t) { return t.if === 'trials' ? this.trOpen() : !t.if || this.p.killed[t.if]; },
  // ---------- Djupet ----------
  warden() { return this.map.spawns.find(s => s.once && s.at !== Infinity); },
  riftTop() { return Math.max(this.p.deepW, this.p.deepR || 0); }, // deepW = djupaste väktaren i det här livet, deepR = i tidigare liv
  riftFloors() { const l = [1]; for (let d = 5; d <= this.riftTop(); d += 5) l.push(d + 1); return l; }, // Klyftan minns varje besegrad väktare, även efter en Rebirth
  enterRift(d) { if (!this.p.killed.dragon || !this.riftFloors().includes(d)) return false; this.p.run = rint(1, 1e6); this.descend(d); return true; },
  descend(d) {
    const p = this.p; for (const k of [...this.loot.keys()]) if (k.startsWith('deep:')) this.loot.delete(k);
    const M = this.maps.deep = buildDeep(d, p.run); this.enter('deep', M.start.x, M.start.y); p.ax = p.x; p.ay = p.y; p.am = 'deep'; snd('door');
    if (d > p.deep) { p.deep = d; this.sys('Floor ' + d + ' of the Deep', [d === 1 ? 'No one has mapped what lies below.' : 'Deeper than you have ever been.', 'Monsters here are level ' + M.lvl + '.', ...(M.spawns.some(s => s.once) ? ['A warden guards the way down.'] : [])]); } this.save();
  },
  grab() { const p = this.p; for (const l of [...this.loot.values()]) if (l.map === this.map.id && cheb(l, p) <= 1) this.pickup(l); },
  // Klick eller tryck på en ruta
  tap(x, y) {
    const p = this.p, m = this.mons.find(m => m.x === x && m.y === y) || this.mons.find(m => Math.abs(m.px - x) < .7 && Math.abs(m.py - y) < .7); p.talk = null; p.dig = null;
    if (m) return this.target(m, true); const v = this.veinAt(x, y); if (v) return this.dig(v);
    const n = this.map.npcs.find(n => n.x === x && n.y === y); if (n) { if (cheb(p, n) <= 2) this.event('talk', n); else if (this.walkTo(x, y, 1)) p.talk = n; return; }
    p.chase = p.again = false; if (x === p.x && y === p.y) return this.grab();
    if (!this.map.in(x, y)) return; this.walkTo(x, y, this.map.solid(x, y) ? 1 : 0);
  },
};
