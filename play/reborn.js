// Rebirth-seten: ett per klass, bäst i spelet, kan bara smidas. Inget levelkrav. De är svaga på level 1 och växer med hjälten till full styrka.
// Värdena i ITEMS och SETS är getters som läser hjältens level. it.rb = {l:level bonusarna är räknade för, r:[[sort, tur]]} på själva föremålet.
// it.up är antalet steg (+1 till +5), köpta med fjädrar. Hjalmas vanliga omsmidning är inräknad från början. it.rb.u = stegen bonusarna är räknade för.
// p.rbn = {b:{boss:1} tagna fjädrar det här livet, w:vecka, t:speltid då räddningen är redo, k:1 när gamla liv är räknade, s:1 när hjälten vet om dem}
'use strict';
const RBN = {full:80, laps:1, smith:5, feather:{life:3, dire:1, lord:.1, lordLvl:45, boss:{architect:1, ymmr:1, captain:1, first:2}}, wait:600, back:[.2, .6],
  shard:{per:10, wb:3, varn:10, siege:4}, // skärvor: tio blir en fjäder. En vunnen strid i Emberhold ger siege, och en till för varje bättre kista
  up:{max:5, own:.4, all:.01, aff:.04, phoenix:[1, 1, 2, 2, 3], gold:[40000, 60000, 80000, 100000, 120000]}, // varje steg: delen +own av en omsmidning (10 %), dess bonusar +aff, hela setet +all
  cost:{boots:{gold:100000, phoenix:3, starmetal:10, emberite:10, ember:25}, helmet:{gold:150000, phoenix:4, starmetal:14, emberite:14, ember:35}, amulet:{gold:150000, phoenix:4, starmetal:14, emberite:14, ember:35}, armor:{gold:250000, phoenix:6, starmetal:22, emberite:22, ember:55}},
  // hur stor del av full styrka setet har på en viss level. Kurvan följer de bästa seten på samma level, med lite marginal
  curve:[[1, .08], [10, .2], [16, .37], [20, .43], [26, .52], [31, .61], [36, .71], [52, .84], [76, .98], [80, 1]]};
MATS.pshard = {n:'Phoenix Shard', icon:'solar/item/misc/misc_crystal', c:'#ffd98a', from:'world bosses, the Blood Moon boss and victories when Emberhold is attacked, once you have been reborn. Ten become a Phoenix Feather'};
MATS.phoenix = {n:'Phoenix Feather', icon:'x/phoenix', c:'#ffc04a', from:'ten Phoenix Shards, every Rebirth, the last bosses of a life, bosses of Shattered Worlds from level 45 and the weekly Dire dungeon'};
let RBN_S = 0; // alla steg på de delar hjälten bär, 0 till 20
const rbnMul = () => 1 + RBN.up.all * RBN_S, rbnForge = () => G.p ? 1 + .1 * G.maxUp() * Math.min(1, 2 * rbnAt(rbnLvl())) : 1; // delarna är alltid så vassa som Hjalmas bästa omsmidning
const rbnLvl = () => G.p ? G.p.lvl : RBN.full, rbnAt = l => { const C = RBN.curve; if (l >= RBN.full) return 1; let i = 0; while (i < C.length - 2 && l > C[i + 1][0]) i++; const [a, x] = C[i], [b, y] = C[i + 1]; return x + (y - x) * Math.max(0, l - a) / (b - a); };
const RBN_T = {def:'+#% armor', hp:'+#% maximum health', dmg:'+#% weapon damage', spell:'+#% spell damage', crit:'+#% critical chance', haste:'+#% attack speed', cleave:'attacks hit a second enemy for #% damage', volley:'every fourth attack bursts for #% damage around the target', echo:'#% chance that an attack spell is free and ready again', khp:'each kill restores #% of your health', mdmg:'your dead hit #% harder', mcap:'room for # more servant, meal or soul', lmax:'you can hold # more Light', lheal:'each Light you spend heals #% more', asc:'skills from your evolutions deal #% more damage', formt:'your final form lasts # seconds longer'};
const rbnBonus = f => { const s = rbnAt(rbnLvl()) * rbnMul(), o = {}; for (const k in f) { const v = Math.round(f[k] * s); if (v) o[k] = v; } return o; };
const rbnText = (b, x) => { const l = [...Object.entries(b).map(([k, v]) => RBN_T[k].replace('#', v)), ...(x ? [x] : [])], s = l.join(', ').replace(/, ([^,]*)$/, ' and $1'); return s[0].toUpperCase() + s.slice(1); };
for (const [id, of, n, b2, b4, l] of [
  ['pyre', 'warrior', 'Pyreborn', {def:34, hp:28}, {dmg:98, cleave:65, asc:30, formt:5}, [['Sabatons', 'pyre/item/armour/boots2_jackboots', 'pyre/player/boots/middle_brown', {def:22, move:.24}], ['Warhelm', 'pyre/^player/head/full_gold!bull', 'pyre/player/head/full_gold!bull', {def:42}], ['Heartcoal', 'pyre/item/amulet/stone3_magenta', '', {def:20, crit:12}], ['Aegis', 'pyre/item/armour/plate1', 'pyre/player/body/plate_black', {def:101}]]],
  ['cometb', 'hunter', 'Cometborn', {crit:15, haste:17}, {dmg:98, volley:100, asc:30, formt:5}, [['Striders', 'comet/item/armour/boots4_green', 'comet/player/boots/middle_brown', {def:18, move:.35}], ['Hood', 'comet/^player/head/hood_red2', 'comet/player/head/hood_red2', {def:33, crit:12}], ['Tail', 'comet/item/amulet/stone2_blue', '', {crit:23}], ['Longcoat', 'comet/item/armour/robe_art1', 'comet/player/legs/pants_black+player/body/aragorn', {def:84, move:.12}]]],
  ['novaw', 'mage', 'Novaborn', {spell:34, hp:20}, {spell:95, echo:18, asc:30, formt:5}, [['Slippers', 'nova/item/armour/boots3_stripe', 'nova/player/boots/middle_brown', {def:13, mag:20, move:.23}], ['Halo', 'nova/^player/head/etheric_cage', 'nova/player/head/etheric_cage', {def:22, mag:35}], ['Core', 'nova/item/amulet/crystal_white', '', {mag:34}], ['Vestment', 'nova/item/armour/robe_art2', 'nova/player/body/robe_misfortune', {def:60, mag:46}]]],
  ['cinder', 'necro', 'Cinderborn', {spell:30, khp:5}, {spell:92, mdmg:18, mcap:1, asc:30, formt:5}, [['Wraps', 'cinder/item/armour/boots1_brown', 'cinder/player/boots/middle_gray', {def:14, mag:20, move:.23}], ['Horns', 'cinder/item/armour/headgear/helmet4', 'cinder/player/head/horn_evil', {def:23, mag:34}], ['Skull', 'cinder/item/amulet/face2', '', {mag:34}], ['Shroud', 'cinder/item/armour/robe_ego2', 'cinder/player/body/robe_of_night', {def:61, mag:45}]]],
  ['solar', 'paladin', 'Solarborn', {def:34, hp:28}, {dmg:98, lheal:1, lmax:1, asc:30, formt:5}, [['Greaves', 'solar/item/armour/boots2_jackboots', 'solar/player/boots/mesh_white', {def:22, move:.24}], ['Wings', 'solar/item/armour/headgear/helmet_ego1', 'solar/player/head/yellow_wing', {def:42}], ['Disc', 'solar/item/amulet/celtic_yellow', '', {def:20, crit:12}], ['Plate', 'solar/item/armour/pearl_dragon_armour', 'solar/player/legs/leg_armour02+player/body/dragonarm_pearl', {def:101}]]],
]) {
  SETS[id] = {of, rb:1, n, get b() { return {2:rbnBonus(b2), 4:rbnBonus(b4)}; }, get t() { const s = rbnAt(rbnLvl()); return {2:rbnText(rbnBonus(b2)), 4:rbnText(rbnBonus(b4), `once every ${RBN.wait / 60} minutes a killing blow burns away and you rise with ${Math.round((RBN.back[0] + (RBN.back[1] - RBN.back[0]) * s) * 100)}% health`)}; }};
  ['boots', 'helmet', 'amulet', 'armor'].forEach((sl, i) => {
    const [a, icon, doll, st] = l[i]; setItem(id, sl, n + ' ' + a, 1, icon, doll, {look:RBN.full, rb:1}); const d = ITEMS[id + '_' + sl]; d.price = 20000;
    for (const k in st) Object.defineProperty(d, k, {enumerable:true, get:() => { const v = st[k] * rbnAt(rbnLvl()) * (k === 'move' ? 1 : rbnMul()) * (k === 'def' || k === 'mag' ? rbnForge() : 1); return k === 'move' ? Math.round(v * 100) / 100 : Math.max(1, Math.round(v)); }});
    Object.defineProperty(d, 'perkT', {enumerable:true, get:() => { const s = rbnAt(rbnLvl()); return s < 1 ? `Reborn: at ${Math.round(s * 100)}% of its full strength. It grows with you until level ${RBN.full}` : 'Reborn: at full strength'; }});
  });
}
const RBN_SET = c => Object.keys(SETS).find(k => SETS[k].rb && SETS[k].of === c), RBN_C = '#ffb347', RBN_GL = {pyre:['255,140,40', '#ff9a3a', '#ffe9a0'], cometb:['70,170,255', '#5cc4ff', '#e2fbff'], novaw:['200,90,255', '#cf7bff', '#ffe0ff'], cinder:['255,100,30', '#ff7a2c', '#8a7c88'], solar:['255,225,130', '#ffd873', '#fffbe6']};
TITLES.push({id:'ashfive', n:'Brighter Than the Fire', d:`Raise all four pieces of a Rebirth set to +${RBN.up.max}`, ok:() => SET_SLOTS.every(s => { const it = G.rbnIt(s); return it && it.up >= RBN.up.max; }), at:{main:20, vit:12}});
TITLES.push({id:'ashset', n:'Out of the Ashes', d:'Forge all four pieces of a Rebirth set', ok:p => !!p.sb && Object.keys(CLASSES).some(c => G.sbFull(RBN_SET(c))), at:{main:12, vit:8}});
{
  const o = {}; for (const k of ['recalc', 'rebirth', 'start', 'snap', 'die', 'kill', 'dgNext', 'today', 'rbSlow', 'sgChest', 'forge']) o[k] = G[k]; const wk = () => dweek();
  Object.assign(G, {
    // ---------- Styrkan följer leveln ----------
    rbnFit(it) { // räknar om bonusarna för hjältens level och delens steg. Turen i varje bonus sparas, så att de blir desamma efter en Rebirth
      const L = this.p.lvl, ok = it.rb && Array.isArray(it.rb.r) && it.rb.l >= 1 && Number.isInteger(it.rb.l), old = ok ? it.rb : {l:L, r:[]}, m = 1 + (it.r || 0) * .08; it.il = L; it.af = it.af || []; it.up = ok && Number.isInteger(old.u) && Number.isInteger(it.up) ? Math.max(0, Math.min(RBN.up.max, it.up)) : 0; // utan u är delen från tiden före stegen
      const U = u => 1 + RBN.up.aff * (u || 0), V = (k, l, q, u) => Math.max(1, Math.round(AFFIX[k].v(l) * rbnAt(l) ** .5 * m * q * U(u)));
      const r = it.af.map(([k, v], i) => { const w = old.r[i]; return w && w[0] === k && V(k, old.l, w[1], old.u) === v ? w : [k, Math.round(v / (AFFIX[k].v(old.l) * rbnAt(old.l) ** .5 * m) * 1e4) / 1e4]; }); // en bonus som bytts hos Hjalma får ny tur
      it.rb = {l:L, u:it.up, r}; it.af = r.map(([k, q]) => [k, V(k, L, q, it.up)]);
    },
    rbnAll() {
      const p = this.p; for (const it of [...Object.values(p.eq), ...p.inv, ...(p.vault || [])]) if (it && ITEMS[it.id] && ITEMS[it.id].rb && !it.rp && (!it.rb || !Array.isArray(it.rb.r) || it.rb.l !== p.lvl || it.il !== p.lvl || it.rb.u !== it.up || it.rb.r.length !== (it.af || []).length || it.af.some((a, i) => !it.rb.r[i] || it.rb.r[i][0] !== a[0]))) this.rbnFit(it);
      RBN_S = 0; for (const it of Object.values(p.eq)) if (it && ITEMS[it.id].rb) RBN_S += it.up || 0;
    },
    recalc() { if (this.p) this.rbnAll(); return o.recalc.call(this); },
    // ---------- Fjädrarna ----------
    rbnAdd(n, why, m) { this.p.mat.phoenix = (this.p.mat.phoenix || 0) + n; snd('quest'); if (m) this.text(`+${n} Phoenix Feather${n > 1 ? 's' : ''}`, m.x, m.y - 1.2, RBN_C, true); this.sys(n > 1 ? `${n} Phoenix Feathers` : 'A Phoenix Feather', [why, `You have ${this.p.mat.phoenix}. ${this.laps() ? 'Hjalma can forge them into your Rebirth set.' : 'After a Rebirth, Hjalma knows what to do with them.'}`]); this.dirty = true; },
    rbnShard(n, m) { // tio skärvor blir en fjäder av sig själva
      const p = this.p; if (!n || !p.rbn || !this.rbnOpen()) return 0; const a = (p.mat.pshard || 0) + n, f = Math.floor(a / RBN.shard.per); p.mat.pshard = a % RBN.shard.per; this.dirty = true; if (m) this.text(`+${n} Phoenix Shards`, m.x, m.y - .8, MATS.pshard.c, true);
      if (f) this.rbnAdd(f, `${RBN.shard.per} shards have grown together.`); else this.say(`${p.mat.pshard} of ${RBN.shard.per} Phoenix Shards.`, MATS.pshard.c); return n;
    },
    sgChest(T, L, R, ...a) { const r = o.sgChest.call(this, T, L, R, ...a), n = this.rbnShard(RBN.shard.siege + Math.max(0, SG_T.indexOf(T))); if (n) R.l.push(n + ' Phoenix Shards'); return r; },
    kill(m) {
      const r = o.kill.call(this, m), p = this.p, F = RBN.feather, n = F.boss[m.k]; if (m.minion || !p.rbn) return r; const sh = m.k === 'varn' ? RBN.shard.varn : m.world && WB_K[m.k] ? RBN.shard.wb : 0; if (sh) { this.rbnShard(sh, m); this.save(); }
      if (n && !p.rbn.b[m.k]) { p.rbn.b[m.k] = 1; this.rbnAdd(n, `${MONSTERS[m.k].n} leaves this once in every life.`, m); this.save(); } else if (WORLDS_BOSS.includes(m.k) && m.k !== 'first' && m.d.lvl >= F.lordLvl && Math.random() < F.lord) { this.rbnAdd(1, 'The boss of this world had been carrying it.', m); this.save(); } return r;
    },
    dgNext(...a) { const g = this.p.dg, was = g && g.wk, r = o.dgNext.apply(this, a); if (g && g.wk !== was && this.p.rbn && this.p.rbn.w !== g.wk) { this.p.rbn.w = g.wk; this.rbnAdd(RBN.feather.dire, 'Your reward for the Dire dungeon of the week.'); this.save(); } return r; },
    // ---------- Smidet ----------
    rbnOpen() { return this.laps() >= RBN.laps; },
    rbnHave(id) { const p = this.p; return [...Object.values(p.eq), ...p.inv, ...(p.vault || [])].some(it => it && it.id === id); },
    rbnNo(sl) { const c = RBN.cost[sl], id = RBN_SET(this.p.cls) + '_' + sl; return !c ? 'x' : !this.rbnOpen() ? 'You must be reborn first.' : this.rbnHave(id) ? 'You already have it.' : this.tl('smith') < RBN.smith ? `The Smithy must be level ${RBN.smith}.` : !this.affords(c) ? 'You cannot afford that.' : this.bagFull() ? 'Your bag is full.' : ''; },
    rbnCraft(sl) {
      if (!this.home()) return null; const p = this.p, no = this.rbnNo(sl); if (no) { this.say(no, '#ff9a8a'); return null; } this.pay(RBN.cost[sl]); const M = MAIN[p.cls], id = RBN_SET(p.cls) + '_' + sl, r = 4, pick = ['vit', 'hp', 'crit', 'leech', ...(CASTER(p.cls) ? ['mp'] : []), ...(sl === 'boots' ? ['haste'] : [])].sort(() => Math.random() - .5).slice(0, 3);
      const it = {id, n:1, up:0, r, af:[], by:p.name}, q = [M, ...pick].map((k, i) => [k, Math.round(rnd(i ? 1 : 1.15, 1.3) * 1e4) / 1e4]); it.af = q.map(([k]) => [k, 1]); it.rb = {l:p.lvl, u:0, r:q}; const L = p.lvl, m = 1 + r * .08; it.af = q.map(([k, t]) => [k, Math.max(1, Math.round(AFFIX[k].v(L) * rbnAt(L) ** .5 * m * t))]); it.il = L;
      p.inv.push(it); this.sbAdd(id); if (this.wrFind) this.wrFind(id); snd('forge'); snd('level'); this.fx.push({ring:RBN_C, x:p.x, y:p.y, r:4, dur:.9, t:0}); this.sys(ITEMS[id].n, ['Forged from the ashes of your earlier lives.', rbnAt(L) < 1 ? `It is at ${Math.round(rbnAt(L) * 100)}% of its strength and grows with you until level ${RBN.full}.` : 'It is at full strength.']); this.titles(null); this.dirty = true; this.save(); return it;
    },
    // ---------- Stegen, +1 till +5 ----------
    rbnIt(sl) { const p = this.p, id = RBN_SET(p.cls) + '_' + sl; return [...Object.values(p.eq), ...p.inv, ...(p.vault || [])].find(it => it && it.id === id); },
    rbnUpCost(sl) { const it = this.rbnIt(sl), u = it && it.up || 0; return !it || u >= RBN.up.max ? null : {gold:RBN.up.gold[u], phoenix:RBN.up.phoenix[u]}; },
    rbnUpNo(sl) { const c = this.rbnUpCost(sl); return !c ? 'x' : this.tl('smith') < RBN.smith ? `The Smithy must be level ${RBN.smith}.` : !this.affords(c) ? 'You cannot afford that.' : ''; },
    rbnUp(sl) {
      if (!this.home()) return false; const no = this.rbnUpNo(sl); if (no) { this.say(no, '#ff9a8a'); return false; } const it = this.rbnIt(sl), p = this.p; this.pay(this.rbnUpCost(sl)); it.up = (it.up || 0) + 1; this.recalc(); snd('forge'); if (it.up >= RBN.up.max) snd('level'); this.fx.push({ring:RBN_C, x:p.x, y:p.y, r:2 + it.up * .5, dur:.7, t:0}); this.say(`${this.itemName(it)}. The whole set burns brighter.`, RBN_C); this.titles(null); this.save(); return true;
    },
    forge(sl, ...a) { const it = this.p.eq[sl]; return it && ITEMS[it.id].rb ? false : o.forge.call(this, sl, ...a); }, // Rebirth-setet får sina steg av fjädrar
    // ---------- Räddningen med hela setet ----------
    rbnOn() { return (this.p.sets && this.p.sets[RBN_SET(this.p.cls)] || 0) >= 4; },
    die(m) {
      const p = this.p; if (!this.rbnOn() || !p.rbn || p.played < (p.rbn.t || 0)) return o.die.call(this, m); p.rbn.t = Math.round(p.played) + RBN.wait; const s = rbnAt(p.lvl); p.hp = Math.max(1, Math.round(p.mhp * (RBN.back[0] + (RBN.back[1] - RBN.back[0]) * s))); p.poison = 0; p.slow = 0;
      for (const q of this.mons) if (q.hp > 0 && cheb(q, p) <= 3) q.frozen = Math.max(q.frozen || 0, q.d.boss ? .8 : 2); this.hazards = this.hazards.filter(h => !h.tiles.some(([x, y]) => x === p.x && y === p.y)); this.fx.push({ring:RBN_C, x:p.x, y:p.y, r:4, dur:.8, t:0}, {ring:'#ff5a2a', x:p.x, y:p.y, r:3, dur:.7, t:-.12}); for (const [x, y] of this.around(p.x, p.y, 1, true)) this.addFx('effect/cloud_fire#', x, y, .6, Math.random() * .15); snd('boom'); snd('heal'); this.shake = .5; this.text('Reborn', p.x, p.y - .6, RBN_C, true); this.say(`Your set burned the blow away. It is ready again in ${RBN.wait / 60} minutes.`, RBN_C); this.dirty = true;
    },
    // ---------- Rebirth och sparning ----------
    rebirth(c, ...a) { // setet stannar på hjälten om klassen är densamma
      const id = RBN_SET(c), on = Object.values(this.p.eq).filter(it => it && ITEMS[it.id].set === id).map(it => ITEMS[it.id].slot), r = o.rebirth.call(this, c, ...a); if (!r) return r; const p = this.p; p.rbn.b = {}; p.rbn.t = 0;
      for (const s of on) { const i = p.vault.findIndex(it => it.id === id + '_' + s); if (i >= 0) { if (p.eq[s]) p.inv.push(p.eq[s]); p.eq[s] = p.vault.splice(i, 1)[0]; } } this.recalc(); p.hp = p.mhp; p.mp = p.mmp; this.rbnAdd(RBN.feather.life, 'They were lying in the ashes where you woke up.'); this.save(); return r;
    },
    start(d) {
      o.start.call(this, d); const p = this.p, s = d.rbn && typeof d.rbn === 'object' && !Array.isArray(d.rbn) ? d.rbn : null, B = RBN.feather.boss, b = {}; if (s && s.b && typeof s.b === 'object') for (const k in B) if (s.b[k]) b[k] = 1; const T = s && Number.isFinite(s.t) ? Math.min(s.t, p.played + RBN.wait) : 0; p.rbn = {b, w:s && Number.isInteger(s.w) ? s.w : -1, t:T, k:1, s:s && s.s ? 1 : 0};
      if (!s) { let n = this.laps() * RBN.feather.life; for (const k in B) if (p.killed[k] || k === 'architect' && p.ended) { b[k] = 1; n += B[k]; } if (n) this.rbnAdd(n, 'For the lives you have already lived and the bosses you have beaten.'); } // en äldre hjälte får räkna det den redan har gjort
      this.recalc();
    },
    snap() { const s = o.snap.call(this); if (this.p.rbn) s.rbn = JSON.parse(JSON.stringify(this.p.rbn)); return s; },
    rbSlow(...a) { const r = o.rbSlow.apply(this, a), p = this.p; if (p.rbn && !p.rbn.s && this.rbnOpen() && this.home() && !this.mons.some(m => m.aggro)) { p.rbn.s = 1; snd('quest'); this.sys('Hjalma has an old pattern', [`${SETS[RBN_SET(p.cls)].n}, the Rebirth set of the ${CLASSES[p.cls].n}.`, 'Talk to Hjalma and open Craft.']); } return r; },
    today() { const l = o.today.call(this), p = this.p; if (this.rbnOpen()) { const s = SET_SLOTS.filter(s => !['x', 'You already have it.', 'You cannot afford that.'].includes(this.rbnNo(s)) && this.affords(RBN.cost[s])); if (s.length) l.unshift({g:'now', i:ITEMS[RBN_SET(p.cls) + '_' + s[0]].icon, t:'Your Rebirth set', s:`You can pay for ${ITEMS[RBN_SET(p.cls) + '_' + s[0]].n}`, ...(this.home() ? {a:['shopat:craft', 'Open']} : {f:['npc', 'smith']})}); } return l; },
  });
}
if (typeof UI !== 'undefined') {
  const o = {}; for (const k of ['craftTab', 'act', 'w_rebirth']) o[k] = UI[k];
  Object.assign(UI, {
    rbnBox() {
      const p = G.p, S = RBN_SET(p.cls), s = SETS[S], pc = Math.round(rbnAt(p.lvl) * 100), open = G.rbnOpen(), have = SET_SLOTS.filter(sl => G.rbnHave(S + '_' + sl)).length; if (!open && !p.mat.phoenix) return '';
      return `<section class="rbn"><h3>${ic(MATS.phoenix.icon, 24)}<span>${s.n}</span><em>${have} of 4</em></h3><p>The Rebirth set of the ${CLASSES[p.cls].n}, the best there is. No level needed. At your level it has ${pc}% of its strength${pc < 100 ? `, and it is complete at level ${RBN.full}` : ''}. It stays on you through Rebirth.</p>${open ? '' : '<p class="bad">You must be reborn once before Hjalma can forge it.</p>'}${open && G.tl('smith') < RBN.smith ? `<p class="bad">The Smithy must be level ${RBN.smith}.</p>` : ''}
        ${SET_SLOTS.map(sl => { const i = S + '_' + sl, d = ITEMS[i], it = G.rbnIt(sl), own = !!it, u = own ? it.up || 0 : 0, c = own ? G.rbnUpCost(sl) : RBN.cost[sl], no = own ? G.rbnUpNo(sl) : G.rbnNo(sl); return `<div class="row" data-t="item:${i}">${ic(d.icon, 40)}<p><b>${d.n}${u ? ' +' + u : ''}</b><span>${this.short(d, u, 4, p.lvl)}</span>${c ? this.cost(c) : ''}</p>${!c ? `<em class="ok">+${RBN.up.max}</em>` : this.rbnAsk === sl ? btn('rbn:' + sl, 'Sure?', 'go') : btn(no ? 'none' : 'rbnask:' + sl, own ? `To +${u + 1}` : 'Forge', no ? 'no' : 'go')}</div>`; }).join('')}
        <p><b>2 pieces:</b> ${s.t[2]}.</p><p><b>4 pieces:</b> ${s.t[4]}.</p>${have ? `<p><b>Up to +${RBN.up.max}:</b> each step makes the piece about ${Math.round(RBN.up.own * 10)}% better, and every bonus of the set you wear ${Math.round(RBN.up.all * 100)}% stronger. The pieces are always as sharp as Hjalma's best reforging.</p>` : ''}<p><b>${p.mat.phoenix || 0} Phoenix Feather${p.mat.phoenix === 1 ? '' : 's'}</b> and ${p.mat.pshard || 0} of ${RBN.shard.per} shards for the next one.</p><p class="mut">Shards: ${RBN.shard.wb} from a world boss, ${RBN.shard.varn} from the Blood Moon boss, and ${RBN.shard.siege} to ${RBN.shard.siege + SG_T.length - 1} when you hold Emberhold against an army. Feathers: ${RBN.feather.life} for each Rebirth, one each from the Architect, Ymmr and the Captain in every life, two from The First, one from the weekly Dire dungeon, and one in ten bosses of Shattered Worlds from level ${RBN.feather.lordLvl} carries one.</p></section>`;
    },
    craftTab(...a) { const one = this.rec && G.p.rec.includes(this.rec) || this.done, h = o.craftTab.apply(this, a); return one ? h : this.rbnBox() + h; },
    w_rebirth(...a) { this.rcls = null; const p = G.p, c = CLASSES[p.cls].n; return o.w_rebirth.apply(this, a).replace(/<h3>Who will you be\?<\/h3><div class="cls">.*?<\/div>/s, '').replace('becomes a <b>', 'is a <b>').replace(`Be reborn as a ${c}`, 'Be reborn').replace('Class, boon and evolutions', `Path, boon and evolutions. You stay a ${c}`).replace('</li></ul><h3>Starts over</h3>', () => '</li><li>Your Rebirth set stays on you</li></ul><h3>Starts over</h3>'); }, // klassen är för alltid
    act(a, e) {
      const [k, v] = a.split(':'); if (k !== 'rbn' && k !== 'rbnask') { this.rbnAsk = null; return k === 'rbcls' ? undefined : o.act.call(this, a, e); }
      const y = $('#win .body')?.scrollTop; if (k === 'rbnask') { this.rbnAsk = v; snd('click'); } else if (this.rbnAsk === v) { this.rbnAsk = null; if (G.rbnIt(v)) G.rbnUp(v); else G.rbnCraft(v); } this.refresh(); this.render(); if (y) $('#win .body').scrollTop = y;
    },
  });
  // Glöd kring en hjälte som bär hela setet
  const asc = View.ascGround; View.ascGround = function (t, ox, oy) {
    asc.call(this, t, ox, oy); const p = G.p; if (!p || !G.rbnOn()) return; const [R, C1, C2] = RBN_GL[RBN_SET(p.cls)], c = this.c, T = this.T, k = this.k, u = RBN_S / 20, s = .35 + .65 * rbnAt(p.lvl), X = (p.px + .5) * T - ox, Y = (p.py + .85) * T - oy, g = c.createRadialGradient(X, Y, 0, X, Y, T * (.75 + .35 * u)); g.addColorStop(0, `rgba(${R},${(.34 + .2 * u) * s})`); g.addColorStop(1, `rgba(${R},0)`); c.fillStyle = g; c.fillRect(X - T, Y - T, T * 2, T * 2);
    this.bars.push(() => { for (let i = 0; i < 9 + 11 * u; i++) { const q = (t * .55 + i * .37) % 1, a = i * 2.4 + Math.sin(t * 1.6 + i) * .5; c.globalAlpha = (1 - q) * .9 * s; c.fillStyle = i % 3 ? C1 : C2; c.fillRect(Math.round(X + Math.cos(a) * T * .42), Math.round(Y - q * T * (1.15 + .35 * u)), k * (i % 2 ? 1 : 1.5), k * (i % 2 ? 1 : 1.5)); } c.globalAlpha = 1; });
  };
  if (typeof TEST_PLACES !== 'undefined') TEST_PLACES.splice(TEST_PLACES.findIndex(t => t.id === 'house'), 0, {id:'reborn', n:'The Rebirth set', lvl:30, k:3, f:() => { const p = G.p; p.rb = p.rb || {n:0, main:0, xp:0}; p.rb.n = Math.max(1, p.rb.n); p.town.smith = RBN.smith; p.gold = Math.max(p.gold, 2e6); for (const k of ['phoenix', 'starmetal', 'emberite', 'ember']) p.mat[k] = Math.max(p.mat[k] || 0, 200); G.townLook(); G.enter('surface', 48, 57); }});
}
