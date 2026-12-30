// Daily och Weekly Bounties: tre små uppdrag om dagen och ett stort i veckan. Allt räknas av sig självt och hämtas i menyn. Missar man en dag händer inget annat än att den dagens belöning uteblir.
// p.dly = {d:dagens nummer, l:[tre uppdrag], all:om dagens bonus är hämtad, sw:om bytet är använt, k:veckans nummer, w:veckans uppdrag, wsw, n:klara dagliga, wn:klara veckouppdrag, pt:poäng}
'use strict';
const DLY = {lvl:3, xp:.08, gold:20, ember:1, allGold:30, wxp:.5, wgold:140, wember:8, wpt:5}; // guld per level, xp som andel av en level
const HUNTER = [{n:'Rookie', at:0}, {n:'Tracker', at:10}, {n:'Hunter', at:30}, {n:'Veteran', at:75}, {n:'Master Hunter', at:150}, {n:'Legend of the Board', at:300}], HUNT_K = {main:2, gold:3};
const plural = k => k === 'wolf' ? 'Wolves' : MONSTERS[k].n + (/s$/.test(MONSTERS[k].n) ? '' : 's');
// can = går att göra nu, need = hur många, t = texten, i = bilden, s = vilken av dagens tre platser
const BK = {
  kill:  {s:0, can:() => true, need:p => p.lvl < 8 ? 10 : 15, arg:() => G.dlyPrey(), t:b => `Kill ${b.need} ${plural(b.a)}`, i:b => MONSTERS[b.a].s},
  elite: {s:1, can:() => true, need:p => p.lvl < 6 ? 1 : 2, t:b => b.need > 1 ? `Kill ${b.need} elite monsters` : 'Kill an elite monster', i:() => MONSTERS.knight.s},
  night: {s:1, can:p => p.lvl >= 6, need:() => 5, t:b => `Kill ${b.need} creatures of the night`, i:() => MONSTERS.wisp.s},
  deep:  {s:1, can:p => !!p.killed.dragon, need:() => 20, t:b => `Kill ${b.need} monsters in the Deep`, i:() => MONSTERS.bonelord.s},
  wave:  {s:1, can:p => p.lvl >= 10, need:() => 5, t:b => `Clear ${b.need} waves in one run of The Trials`, i:() => 'item/amulet/celtic_yellow'},
  fish:  {s:2, can:() => true, need:() => 6, arg:() => { const l = G.idleWater(); return l[rint(0, l.length - 1)]; }, t:b => `Catch ${b.need} ${FISH[b.a].n}`, i:b => 'x/fish_' + b.a},
  pull:  {s:2, can:() => true, need:() => 3, t:b => `Make ${b.need} perfect pulls while fishing`, i:() => 'x/rod'},
  cook:  {s:2, can:() => true, need:() => 3, t:b => `Cook ${b.need} meals`, i:() => 'x/pan'},
  mine:  {s:2, can:p => Object.keys(p.ores).length > 0, need:() => 3, t:b => `Break ${b.need} veins of ore`, i:() => 'x/ore_copper'},
  // Veckans
  slay:  {w:1, can:p => p.lvl < 12, need:() => 120, t:b => `Kill ${b.need} monsters`, i:() => MONSTERS.orcwar.s},
  elites:{w:1, can:p => p.lvl >= 6, need:() => 12, t:b => `Kill ${b.need} elite monsters`, i:() => MONSTERS.knight.s},
  world: {w:1, can:p => p.lvl >= WB.lvl, need:() => 1, t:() => 'Defeat a world boss', i:() => MONSTERS.aurgrim.s, d:'World bosses come and go in Askheim. The pink arrow on your map shows the way.'},
  lord:  {w:1, can:p => p.lvl >= 9, need:() => 1, t:() => 'Defeat Old Harrow or Vesper', i:() => MONSTERS.vesper.s, d:'They hunt outside Emberhold on dark nights.'},
  warden:{w:1, can:p => !!p.killed.dragon, need:() => 2, t:b => `Defeat ${b.need} wardens of the Deep`, i:() => MONSTERS.titan.s, d:'A warden holds every fifth floor.'},
  wave10:{w:1, can:p => p.lvl >= 14, need:() => 10, t:b => `Clear ${b.need} waves in one run of The Trials`, i:() => 'item/amulet/celtic_yellow'},
  grudge:{w:1, can:() => !!G.nem() && G.nemReady(), need:() => 1, t:() => 'Take revenge on your Nemesis', i:() => G.nem() ? MONSTERS[G.nem().k].s : MONSTERS.orc.s, d:'Your map of Askheim shows where it hides.'},
};
TITLES.push({id:'dly10', n:'Dependable', d:'Complete 10 daily bounties', ok:p => p.dly && p.dly.n >= 10, at:{main:2, vit:2}}, {id:'wk4', n:'Word Gets Around', d:'Complete 4 weekly bounties', ok:p => p.dly && p.dly.wn >= 4, at:{main:4, vit:3}});
Object.assign(G, {
  dlyNow() { const d = new Date(), t = Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); return {d:t, k:Math.floor((t + 3) / 7)}; }, // hjältens egen kalender. Veckan börjar på måndag
  dlyLeft(week) { const d = new Date(), n = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (week ? 7 - (d.getDay() + 6) % 7 : 1)); return Math.max(0, (n - d) / 1000); }, // sekunder till nästa
  dlyPrey(L = this.p.lvl) {
    const p = this.p, l = Object.values(COLLECT).filter((c, i) => !c.el && !c.night && c !== COLLECT.world && (c.wk ? false : c.ship ? p.ruins > 2 : c.coast ? p.ruins > 1 : c.ruin ? p.ruins : !c.deep || (p.deep || 0) > (i - 6) * 5)).flatMap(c => c.m).filter(k => MONSTERS[k] && !MONSTERS[k].boss && MONSTERS[k].lvl <= L), top = Math.max(...l.map(k => MONSTERS[k].lvl)), f = l.filter(k => MONSTERS[k].lvl >= top - 4); return f[rint(0, f.length - 1)];
  },
  dlyMake(k) { const p = this.p, B = BK[k], b = {k, n:0, need:B.need(p), lvl:p.lvl, got:0}; if (B.arg) b.a = B.arg(); return b; },
  dlyRoll(pick, not = []) { const l = Object.keys(BK).filter(k => pick(BK[k]) && BK[k].can(this.p)), f = l.filter(k => !not.includes(k)), o = f.length ? f : l; return this.dlyMake(o[rint(0, o.length - 1)]); },
  weekRoll(not = []) { return BK.grudge.can(this.p) && !not.includes('grudge') && Math.random() < .5 ? this.dlyMake('grudge') : this.dlyRoll(B => B.w, not); },
  dlyDone(b) { return !!b && b.n >= b.need; },
  dlyBad(b) { const B = BK[b.k], p = this.p; return !b.got && !this.dlyDone(b) && (!B || !B.can(p) || b.k === 'kill' && MONSTERS[b.a].lvl > p.lvl + 2 || b.k === 'fish' && FISH[b.a].lvl > this.jobL('fish')); }, // går inte att göra längre, till exempel efter Rebirth eller när någon annan tog hämnden
  dlyTick() { // en gång i sekunden: ny dag, ny vecka och uppdrag som blivit omöjliga
    const p = this.p; if (p.lvl < DLY.lvl) return; const t = this.dlyNow(), first = !p.dly, D = p.dly || (p.dly = {d:-9, l:[], k:-9, w:null, n:0, wn:0, pt:0}); let news = 0;
    if (t.d > D.d || D.d - t.d > 2) { for (const b of D.l) if (this.dlyDone(b) && !b.got) this.dlyPay(b); if (this.dlyAll()) this.dlyBonus(); const old = D.l.map(b => b.k), a = D.l[0] && D.l[0].a; D.d = t.d; D.all = D.sw = 0; D.l = [0, 1, 2].map(s => this.dlyRoll(B => B.s === s, s ? old : [])); for (let i = 0; i < 9 && D.l[0].a === a; i++) D.l[0] = this.dlyMake('kill'); news = 1; }
    if (t.k > D.k || D.k - t.k > 1) { if (this.dlyDone(D.w) && !D.w.got) this.dlyPay(D.w); const o = D.w; D.k = t.k; D.wsw = 0; D.w = this.weekRoll(o ? [o.k] : []); news = 2; }
    D.l = D.l.map((b, i) => this.dlyBad(b) ? this.dlyRoll(B => B.s === i, D.l.map(o => o.k)) : b); if (this.dlyBad(D.w)) D.w = this.weekRoll([D.w.k]);
    if (news) { if (first) this.sys('Bounties', ['Three small bounties every day, and a big one every week.', 'You find them under Bounties in the menu.']); else this.say(news > 1 ? 'A new weekly bounty and three daily bounties are waiting.' : 'Three new daily bounties are waiting.', '#ffe08a'); this.dirty = true; this.save(); }
  },
  // ---------- Räkna ----------
  dlyAdd(f, n = 1, set) { // f avgör vilka uppdrag som räknas. set = ett bästa värde i stället för en summa
    const D = this.p.dly; if (!D) return; for (const b of [...D.l, D.w]) if (b && !b.got && b.n < b.need && f(b)) { b.n = Math.min(b.need, set ? Math.max(b.n, n) : b.n + n); if (b.n >= b.need) { snd('quest'); this.say(`${b === D.w ? 'Weekly' : 'Daily'} bounty complete: ${BK[b.k].t(b)}. Claim it in the menu.`, '#ffe08a'); this.dirty = true; } }
  },
  dlyKill(m) { if (m.minion) return; const d = m.d, w = d.boss && this.map.depth && m.sp && m.sp.once; this.dlyAdd(b => ({kill:m.k === b.a, elite:d.el, elites:d.el, night:m.night, deep:this.map.depth, slay:1, world:m.world, lord:m.nb, warden:w, grudge:m.nem})[b.k]); },
  // ---------- Belöning ----------
  dlyRew(b) { const L = Math.min(b.lvl, this.p.lvl), w = BK[b.k].w; return {xp:Math.round(xpNeed(L) * (w ? DLY.wxp : DLY.xp)), gold:Math.round(L * (w ? DLY.wgold : DLY.gold)), ember:(w ? DLY.wember : DLY.ember) + Math.floor(L / (w ? 4 : 12)), pt:w ? DLY.wpt : 1, gear:w ? 'set' : ''}; },
  dlyGear(src) { const p = this.p, own = WTYPE[p.cls]; let id; for (let i = 0; i < 20 && (!id || ITEMS[id].type && ITEMS[id].type !== own); i++) id = this.randomGear({lvl:p.lvl}); const it = this.forgeLoot(id, src, p.lvl), k = MAIN[p.cls]; if (it.af.length && !it.af.some(a => a[0] === k)) it.af[0] = [k, Math.max(1, Math.round(AFFIX[k].v(it.il || ITEMS[id].lvl) * rnd(1, 1.3)))]; return it; },
  dlyPut(it) { if (!this.give(it)) this.p.inv.push(it); this.say('You received ' + this.itemName(it) + '.', RARITY[it.r || 0].c); }, // en belöning får alltid plats
  dlyPay(b) {
    const p = this.p, D = p.dly, r = this.dlyRew(b), a = this.hunterRank(); if (!this.dlyDone(b) || b.got) return false; b.got = 1; p.gold += r.gold; this.addMat('ember', r.ember); if (r.gear) this.dlyPut(this.dlyGear(r.gear)); D.pt += r.pt; if (BK[b.k].w) D.wn++; else D.n++; snd('coin'); this.gainXp(r.xp);
    const z = this.hunterRank(); if (z > a) { this.recalc(); snd('quest'); this.sys('Bounty rank: ' + HUNTER[z].n, [`Forever: +${z * HUNT_K.main} main stat`.replace('main stat', ATTR[MAIN[p.cls]].n) + ` and +${z * HUNT_K.gold}% gold.`]); } this.titles(null); this.dirty = true; this.save(); return true;
  },
  dlyAll() { const D = this.p.dly; return !!D && D.l.length === 3 && !D.all && D.l.every(b => b.got); }, // dagens bonus väntar
  dlyBonus() { const p = this.p; if (!this.dlyAll()) return false; p.dly.all = 1; p.gold += Math.round(p.lvl * DLY.allGold); this.dlyPut(this.dlyGear('boss')); snd('coin'); this.dirty = true; this.save(); return true; },
  dlySwap(i) { const D = this.p.dly, w = i === 'w', b = w ? D.w : D.l[i]; if (!b || b.got || this.dlyDone(b) || (w ? D.wsw : D.sw)) return false; if (w) { D.wsw = 1; D.w = this.weekRoll([b.k]); } else { D.sw = 1; let n; for (let j = 0; j < 12 && (!n || n.k === b.k && n.a === b.a); j++) n = this.dlyRoll(B => B.s === +i, D.l.map(o => o.k)); D.l[i] = n; } snd('click'); this.save(); return true; }, // ett byte om dagen och ett i veckan
  dlyReady() { const D = this.p.dly; return !!D && ([...D.l, D.w].some(b => this.dlyDone(b) && !b.got) || this.dlyAll()); },
  hunterRank() { const n = this.p.dly ? this.p.dly.pt : 0; return HUNTER.filter(h => n >= h.at).length - 1; },
});
// Inkopplingen i resten av spelet
{ const o = {}; for (const k of ['wbTick', 'bountyKill', 'evoPerks', 'landFish', 'cook', 'jobXp']) o[k] = G[k];
  Object.assign(G, {
    wbTick() { o.wbTick.call(this); this.dlyTick(); const r = this.trRun(); if (r && r.st === 'pick') this.dlyAdd(b => b.k === 'wave' || b.k === 'wave10', r.w - 1, 1); },
    bountyKill(m) { o.bountyKill.call(this, m); this.dlyKill(m); },
    evoPerks(K) { o.evoPerks.call(this, K); const r = this.hunterRank(); K.main += r * HUNT_K.main; K.gold += r * HUNT_K.gold; },
    landFish(fast) { const F = this.p.fsh.n, was = {...F}; o.landFish.call(this, fast); this.dlyAdd(b => b.k === 'fish' && F[b.a] > (was[b.a] || 0), 1); if (fast) this.dlyAdd(b => b.k === 'pull'); },
    cook(k, n) { const m = Math.min(n || 1, this.canCook(k)), g = o.cook.call(this, k, n); if (g) this.dlyAdd(b => b.k === 'cook', m); return g; },
    jobXp(k, n, quiet, bg) { if (k === 'mine' && !quiet && !bg) this.dlyAdd(b => b.k === 'mine'); return o.jobXp.call(this, k, n, quiet, bg); },
  });
}
