// Rivaler: fem andra äventyrare som levlar bredvid hjälten. De tävlar om världsbossarna, går att utmana på duell, hjälper till när staden anfalls och står på samma topplista.
// p.rv = {r:[{o:level jämfört med hjälten, w:världsbossar, t:snabbaste tiden, d:vunna dueller, y:dagen då hjälten senast slog dem}], w:hjältens världsbossar, t, d, nx:speltid då listan rör sig nästa gång, s:1 när de har presenterats}
// p.wb.r = {i:vilken rival, at:speltid då nästa sak händer, st:'go' på väg, 'fight' slåss själv, 'ask' ni står där båda, 'side' tillsammans, 'duel', 'won' hjälten vann platsen}
'use strict';
const RV = {wall:.12, pow:{warrior:[3.4, 9], hunter:[3, 6.5], mage:[3, 3.6], necro:[2.7, 4], paladin:[4, 9]}, sec:20, bite:.28, big:1.7, step:1.06, lvl:8, chance:.65, go:[210, 390], fight:90, near:16, far:26, lo:-3, hi:2, move:1500, pt:3, crown:5, hit:1.4, side:.0075, xp:.08, gold:25, ember:2, first:{xp:.1, gold:60, ember:6}, yard:[70, 70]}; // wall = hur stor del av en soldats hälsa rivalen slår bort per slag vid muren. Tider i sekunder, xp som andel av en level, guld per level. side = andelen av bossens hälsa som rivalen slår bort varje sekund
const RV_L = [
  {id:'rvkest', n:'Kestrel Vane', cls:'hunter', look:1, c:'#9be07a', x:67, y:71, hat:0, t:'Hunter. Fast, neat and hard to impress.', d:{hp:3, dmg:[.62, .92], int:1.25, spd:3.7, rng:6, keep:4, proj:'arrow', slam:{r:1, cd:7, wind:1.05, dmg:1.35, at:'player', fx:'effect/cloud_calc_dust#'}},
    hi:['I heard your boots from the north gate. So did everything else.', 'I never miss. Sometimes the target is simply somewhere else.', 'Buy better arrows. No, better than those.'], win:'Not bad. Your feet are still loud.', lose:'Good. Now do it again tomorrow.', got:'You can have the next one. Perhaps.', meet:'You are late, but you are here.'},
  {id:'rvbram', n:'Bram Oakhand', cls:'warrior', look:0, c:'#ff9a5a', x:69, y:72, hat:1, t:'Warrior. Hits first and asks for lunch later.', d:{hp:4.1, dmg:[.8, 1.15], int:1.65, spd:3.4, slam:{r:1, cd:6, wind:1.05, dmg:1.45}},
    hi:['I once wrestled a bear. We are still in touch.', 'You carry that thing like it is heavy. It is heavy, is it not?', 'Emberhold needs two things. Heroes and more soup.'], win:'HA! That one I will feel until winter.', lose:'You went down well. Very good falling.', got:'It fell on me at the end. Still counts!', meet:'HA! I knew you would come!'},
  {id:'rvisol', n:'Isolde Fenn', cls:'mage', look:3, c:'#8fc8ff', x:71, y:72, hat:0, t:'Mage. Has read the book, and corrected it.', d:{hp:2.7, dmg:[.68, 1], int:1.6, spd:3.2, rng:6, keep:3, elem:'is', proj:'effect/frost#', call:{cd:8, wind:1.1, dmg:1.35}},
    hi:['I measured the wall. It is exactly tall enough to disappoint.', 'Magic is only arithmetic with better lighting.', 'You smell of troll. It is a data point, not an insult.'], win:'An unlikely result. I will need to repeat the experiment.', lose:'As calculated.', got:'It took a little under two minutes. I had planned for one.', meet:'I calculated a small chance that you would be here.'},
  {id:'rvcorv', n:'Corvin Ash', cls:'necro', look:2, c:'#c79bff', x:73, y:71, hat:1, t:'Necromancer. Good company, if a little cold.', d:{hp:3, dmg:[.62, .9], int:1.5, spd:3.1, rng:5, elem:'mork', proj:'effect/drain#', leech:.5, slam:{r:1, cd:8, wind:1.15, dmg:1.3, at:'player', fx:'effect/cloud_black_smoke'}},
    hi:['My friends say hello. You cannot hear them, but they do.', 'People are always in such a hurry. It ends in the same place.', 'I water the graves here. They are coming along nicely.'], win:'Well struck. I felt something. How novel.', lose:'Do get up. It is so much more work when they do not.', got:'It is resting now. I promised to visit.', meet:'Ah. Somebody warm.'},
  {id:'rvhall', n:'Halla Dawnmark', cls:'paladin', look:1, c:'#ffe08a', x:72, y:69, hat:1, t:'Paladin. Kind, patient and very hard to move.', d:{hp:4.3, dmg:[.7, 1], int:1.75, spd:3.1, elem:'ljus', regen:.004, slam:{r:2, cd:8, wind:1.25, dmg:1.35, fx:'effect/cloud_magic_trail#'}},
    hi:['I will gladly race you. I will also gladly carry you home.', 'The light does not hurry. It arrives.', 'Eat something. You look like a skeleton, and I would know.'], win:'Beautifully done. Truly.', lose:'You were brave. Shall I help you up?', got:'It is done. Nobody was hurt, apart from the obvious.', meet:'I hoped it would be you.'},
];
for (const [i, r] of RV_L.entries()) { NPCS[r.id] = {n:r.n, tag:r.n.split(' ')[0], s:'mon/human', win:'rival', rv:i}; MONSTERS[r.id] = {n:r.n, lvl:10, trial:1, rv:i, s:'mon/human', xp:1, gold:[0, 0], sight:14, res:{}, say:[r.meet], loot:[], ...r.d}; }
NPCS.rvlist = {n:'The Hall of Heroes', tag:'Heroes', s:'dngn/statues/statue_ancient_hero', win:'rivals'};
TITLES.push({id:'rv1', n:'First in Emberhold', d:`Stand first among the heroes of Emberhold, with at least ${RV.crown} world bosses`, ok:p => !!p.rv && p.rv.w >= RV.crown && G.rvRank() === 1, at:{main:8, vit:6}}, {id:'rvall', n:'Good Company', d:'Win a duel against all five rivals', ok:p => !!p.rv && p.rv.r.every(r => r.y), at:{main:4, vit:4}});
{
  const o = {}; for (const k of ['start', 'snap', 'rebirth', 'wbTick', 'townLook', 'kill', 'hurt', 'die', 'ai', 'tick', 'safe', 'untouchable', 'sgStart', 'sgGuard', 'enter', 'today', 'nemFlee']) o[k] = G[k];
  const N = (v, a, b) => Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : a;
  Object.assign(G, {
    rvD:null, rvH:null, rvAsk:0,
    rvOpen() { return !!this.p && this.p.lvl >= RV.lvl; },
    rvNew() { const w = Object.keys(WB_K).reduce((n, k) => n + ((this.p && this.p.kills || {})[k] || 0), 0), a = [2, 1, 1, 0, 0].sort(() => Math.random() - .5); return {w, t:0, d:0, nx:0, s:0, r:RV_L.map((_, i) => ({o:rint(RV.lo, RV.hi), w:w + a[i], t:a[i] || w ? rint(85, 170) : 0, d:rint(0, 2), y:0}))}; },
    rvLvl(i) { return Math.max(1, this.p.lvl + this.p.rv.r[i].o); },
    // ---------- Topplistan ----------
    rvBoard() { const p = this.p, v = p.rv, l = [{me:1, n:p.name, l:p.lvl, w:v.w, t:v.t, d:v.d}, ...v.r.map((r, i) => ({i, n:RV_L[i].n, l:this.rvLvl(i), w:r.w, t:r.t, d:r.d}))]; for (const r of l) r.s = r.w * RV.pt + r.d; return l.sort((a, b) => b.s - a.s || (a.t || 1e9) - (b.t || 1e9) || (a.me ? -1 : 1)); },
    rvRank() { return this.rvBoard().findIndex(r => r.me) + 1; },
    rvToday(i) { return this.p.rv.r[i].y !== this.dlyNow().d; }, // full belöning en gång om dagen
    // ---------- Var de är ----------
    rvOut() { const w = this.p.wb && this.p.wb.r; return [w ? w.i : -1, this.rvD ? this.rvD.i : -1, this.rvH ? this.rvH.i : -1]; },
    rvPut() { const m = this.maps.surface, out = this.rvOpen() ? this.rvOut() : null; m.npcs = m.npcs.filter(n => !n.id.startsWith('rv')); if (!out) return; const p = this.p, there = (x, y) => this.map === m && this.occ.has(m.i(x, y)); RV_L.forEach((r, i) => { if (!out.includes(i) && !there(r.x, r.y)) m.npcs.push({id:r.id, x:r.x, y:r.y}); }); if (!there(...RV.yard)) m.npcs.push({id:'rvlist', x:RV.yard[0], y:RV.yard[1]}); },
    townLook() { o.townLook.call(this); if (this.p) this.rvPut(); },
    // ---------- Kapplöpningen ----------
    rvKeep(k) { // en boss som något i berättelsen eller ett uppdrag behöver tas aldrig av någon annan
      const p = this.p, W = p.dly && p.dly.w; return !p.killed[k] || !!W && W.k === 'world' && !W.got && !this.dlyDone(W) || this.legLive().some(q => (this.legStep(q) || {}).k === 'hunt');
    },
    rvNear(d = RV.near) { const w = this.p.wb; return this.map.id === 'surface' && this.p.hp > 0 && cheb(this.p, this.wbM && this.wbM.hp > 0 ? this.wbM : w) <= d; },
    wbTick(...a) {
      const was = this.p.wb && this.p.wb.k, r = o.wbTick.apply(this, a), p = this.p, w = p.wb; if (!this.rvOpen()) return r; const v = p.rv;
      if (!v.s) { if (this.mons.some(m => m.aggro) || this.sgR) return r; const b = this.rvNew(); Object.assign(v, b, {s:1, nx:p.played + RV.move}); this.rvPut(); this.sys('Other heroes have come to Emberhold', ['Five of them have made camp in the southeast corner of town.', 'They level like you do, and they want the world bosses too.']); this.save(); return r; }
      if (!this.maps.surface.npcs.some(n => n.id.startsWith('rv'))) this.rvPut(); if (p.played > v.nx) this.rvMove();
      if (!w || !w.k) return r; if (!was) { if (!this.rvKeep(w.k) && Math.random() < RV.chance) { const i = rint(0, RV_L.length - 1); w.r = {i, at:p.played + rint(...RV.go), st:'go'}; this.rvPut(); this.say(`${RV_L[i].n} has packed and left Emberhold. You are not the only one looking for ${MONSTERS[w.k].n}.`, RV_L[i].c); } return r; }
      const q = w.r; if (!q) return r; const L = RV_L[q.i], near = this.rvNear(), B = MONSTERS[w.k].n; if (['fight', 'ask', 'side', 'duel'].includes(q.st)) w.end = Math.max(w.end, p.played + 60);
      if ((q.st === 'go' || q.st === 'fight') && this.rvKeep(w.k)) { delete w.r; this.rvPut(); return r; }
      if (q.st === 'go' && p.played > q.at) { if (near) this.rvMeet(); else { q.st = 'fight'; q.at = p.played + RV.fight; this.say(`${L.n} has found ${B}. Hurry!`, L.c); snd('warn'); } }
      else if (q.st === 'fight') { if (near) this.rvMeet(1 - .5 * Math.max(0, 1 - (q.at - p.played) / RV.fight)); else if (p.played > q.at) this.rvTakes(); }
      else if (q.st === 'ask') { if (!this.rvNear(RV.far)) { q.st = 'fight'; q.at = p.played + RV.fight; } else if (p.hp > 0 && this.event) this.event('rvmeet'); }
      else if (q.st === 'side' && !this.rvNear(RV.far)) { this.rvH = null; q.st = 'fight'; q.at = p.played + RV.fight; }
      return r;
    },
    rvMeet(left = 1) { // båda är på plats
      const w = this.p.wb, q = w.r, L = RV_L[q.i], m = this.wbM; q.st = 'ask'; if (m && m.hp > 0 && left < 1) m.hp = Math.min(m.hp, Math.round(m.mhp * left)); snd('horn'); this.say(`${L.n}: ${L.meet}`, L.c); this.event && this.event('rvmeet'); this.dirty = true;
    },
    rvPick(how) { // tillsammans eller duell om platsen
      const w = this.p.wb, q = w && w.r; if (!q || q.st !== 'ask' || !this.rvNear(RV.far)) return false; const L = RV_L[q.i];
      if (how === 'side') { q.st = 'side'; this.rvSide(q.i, 'wb'); this.say(`${L.n} fights beside you. The gold is split between you.`, L.c); this.dirty = true; return true; }
      q.st = 'duel'; if (!this.rvDuel(q.i, 1)) { q.st = 'ask'; return false; } return true;
    },
    rvTakes() { // rivalen hann först, eller vann duellen
      const p = this.p, w = p.wb, q = w.r, r = p.rv.r[q.i], L = RV_L[q.i], n = MONSTERS[w.k].n, t = rint(70, 150); r.w++; r.t = r.t ? Math.min(r.t, t) : t; if (r.o < RV.hi) r.o++; if (this.wbM && this.wbM.hp > 0) this.wbRemove(this.wbM); this.hazards = []; this.wbDone(); this.rvPut();
      this.sys(`${L.n} defeated ${n}`, [L.got, 'It will be back, like it always is.']); this.dirty = true; this.save();
    },
    rvFirst(st, i) { // hjälten var först, eller vann platsen: något utöver bossens eget byte
      const p = this.p, F = RV.first, L = p.lvl, gold = Math.round(L * F.gold * (1 + p.k.gold / 100)), l = [`${rvF(gold)} gold`, `${F.ember} Ember Shards`]; this.give({id:'gold', n:gold}); this.addMat('ember', F.ember); if (L >= GEM_LVL) { const g = this.gemRoll(L); this.addGem(...g); l.push(gemName(...g)); }
      this.sys(st === 'won' ? 'You earned this one' : 'You got there first', [`${RV_L[i].n} arrives to find nothing but ash.`, l.join(', ') + '.'].slice(st === 'won' ? 1 : 0)); this.gainXp(Math.round(xpNeed(L) * F.xp));
    },
    rvMove() { // ibland händer något mellan rivalerna också
      const p = this.p, v = p.rv; v.nx = p.played + RV.move; const a = rint(0, 4), r = v.r[a], b = v.r[(a + rint(1, 4)) % 5]; r.o = N(r.o + (Math.random() < .5 ? -1 : 1), RV.lo, RV.hi); if (Math.random() < .5) b.d++; this.save();
    },
    // ---------- Duellen ----------
    rvNo(i) { return this.rvD ? 'You are already in a duel.' : this.sgR ? 'Not now. Emberhold is under attack!' : this.rvOut().includes(i) ? `${RV_L[i].n} is not here.` : this.map.id !== 'surface' ? 'Return to Emberhold first.' : null; },
    // En rival är alltid en jämn motståndare: hälsan räknas från vad hjälten slår och skadan från vad hjälten tål. Level och hur man slåss avgör.
    rvTune(i) {
      const p = this.p, R = RV_L[i], b = R.d, L = this.rvLvl(i), d = {...MONSTERS[R.id], lvl:L}, up = Math.pow(RV.step, p.rv.r[i].o), el = b.elem || 'fysisk', w = RV.pow[p.cls]; let a = 0; for (let n = 0; n < 60; n++) a += this.roll(1).a;
      d.hp = Math.max(60, Math.round(a / 60 / p.spd * (w[0] + (w[1] - w[0]) * N((p.lvl - 40) / 40, 0, 1)) * RV.sec * b.hp / 3.4 * up)); const D = BAL.def(p.def), k = (el === 'fysisk' ? 45 / (45 + D) : 90 / (90 + D)) * BAL.tough[p.cls](p.lvl) * (1 - (p.resist[el] || 0)), h = p.mhp * RV.bite * up / Math.max(.02, k);
      d.dmg = b.dmg.map(v => v * h); for (const q of ['slam', 'call']) if (b[q]) d[q] = {...b[q], dmg:b[q].dmg * h * RV.big}; if (b.regen) d.regen = d.hp * b.regen; d.xp = 1; return d;
    },
    rvDuel(i, boss) {
      const no = boss ? null : this.rvNo(i), p = this.p; if (no) { this.say(no, '#ff9a8a'); return false; } const R = RV_L[i], out = boss ? this.rvAt(p, 4) : [R.x, R.y]; if (!out) return false;
      this.rvD = {i, boss:boss ? 1 : 0, x:out[0], y:out[1], t:0, l:p.lvl}; this.rvPut(); const [x, y] = this.freeNear(...out) || out, m = this.spawnAt({m:R.id, x, y, once:1, d:this.rvTune(i)}, true); if (!m) { this.rvD = null; this.rvPut(); return false; }
      m.rv = i; m.sp = {x, y, once:1}; m.aggro = true; m.seen = 9; m.wind = 1; this.rvD.m = m; this.hazards = []; if (boss && this.wbM) { this.wbM.aggro = false; this.wbM.wind = 0; } p.poison = 0; p.tgt = m; p.chase = !!p.aa; p.hp = p.mhp; p.mp = p.mmp; p.path = null; p.talk = null; snd('horn'); this.text('DUEL', p.x, p.y - 1, '#ffe14d', true); this.say(`${R.n}: ${R.meet}`, R.c); this.dirty = true; return true;
    },
    rvAt(q, r) { const l = this.around(q.x, q.y, r).filter(([x, y]) => cheb({x, y}, q) >= Math.min(2, r) && this.free(x, y) && this.map.los(q.x, q.y, x, y)); return l.length ? l[rint(0, l.length - 1)] : this.freeNear(q.x, q.y); },
    rvGone() { const D = this.rvD; if (!D) return; this.rvD = null; const m = D.m, i = this.mons.indexOf(m); m.hp = 0; if (i >= 0) { this.occ.delete(this.map.i(m.x, m.y)); this.mons.splice(i, 1); } if (this.p.tgt === m) { this.p.tgt = null; this.p.chase = false; } this.hazards = this.hazards.filter(h => h.m !== m); this.proj = this.proj.filter(q => q.to !== m); },
    rvEnd(win, why) {
      const D = this.rvD, p = this.p; if (!D) return; const R = RV_L[D.i], r = p.rv.r[D.i], w = p.wb, q = w && w.r; this.rvGone(); p.poison = 0; p.slow = 0; p.combat = 0; this.addFx('effect/cloud_grey_smoke', D.m.x, D.m.y, .5);
      const L = []; if (win) {
        const full = this.rvToday(D.i); p.rv.d += full ? 1 : 0; r.y = this.dlyNow().d; snd('level'); for (let i = 0; i < 6; i++) this.addFx('effect/cloud_magic_trail#', p.x + rint(-1, 1), p.y + rint(-1, 1), .7, i * .1);
        L.push(`"${R.win}"`); if (full) { const g = Math.round(p.lvl * RV.gold * (1 + p.k.gold / 100)); this.give({id:'gold', n:g}); this.addMat('ember', RV.ember); L.push(`${rvF(g)} gold and ${RV.ember} Ember Shards.`); this.gainXp(Math.round(xpNeed(p.lvl) * RV.xp)); } else if (!D.boss) L.push('Full reward again tomorrow.');
      } else { p.hp = Math.max(p.hp, Math.round(p.mhp * .4)); r.d++; snd('dead'); L.push(why === 'left' ? 'You walked away from the duel.' : `"${R.lose}"`, 'It costs you nothing but pride.'); }
      this.sys(win ? `You beat ${R.n}` : `${R.n} won the duel`, L); if (D.boss && q) { if (win) { q.st = 'won'; if (this.wbM) this.wbM.hp = Math.max(this.wbM.hp, Math.round(this.wbM.mhp * .5)); } else this.rvTakes(); } this.rvPut(); this.titles(null); this.dirty = true; this.save();
    },
    hurt(m, ...a) { const r = o.hurt.call(this, m, ...a); if (m && m.world && !m.t0) m.t0 = this.time; return r; },
    kill(m) {
      if (m.rv !== undefined) { m.hp = 1; this.juice({k:'dead', m}); return this.rvEnd(true); } if (!m.world || !this.rvOpen() || !this.p.rv.s) return o.kill.call(this, m);
      const p = this.p, v = p.rv, q = p.wb && p.wb.r, st = q && q.st, t = Math.max(1, Math.round(this.time - (m.t0 || this.time))); v.w++; const best = !v.t || t < v.t; if (best) v.t = t;
      if (st === 'side') { m.d = {...m.d, gold:m.d.gold.map(g => Math.round(g / 2))}; const r = v.r[q.i]; r.w++; r.t = r.t ? Math.min(r.t, t) : t; this.rvH = null; } const r = o.kill.call(this, m); if (st === 'go' || st === 'won') this.rvFirst(st, q.i); if (st === 'side') this.say(`${RV_L[q.i].n}: Well fought. That one counts for both of us.`, RV_L[q.i].c); if (best) this.say(`Your fastest world boss so far: ${rvTime(t)}.`, '#ffe08a'); this.rvPut(); this.titles(null); return r;
    },
    die(m) { if (this.rvD) return this.rvEnd(false); return o.die.call(this, m); },
    untouchable(m) { return this.rvD && m.world ? 'waiting' : o.untouchable.call(this, m); },
    safe(x, y) { const D = this.rvD; return D && !D.boss && this.map.id === 'surface' && cheb(D, {x, y}) <= 12 ? false : o.safe.call(this, x, y); }, // i duellen är torget ingen frizon
    nemFlee(m) { return m.rv !== undefined ? false : o.nemFlee.call(this, m); },
    ai(m, dt) { if (this.rvD && m.world) return this.glide(m, dt); if (m.rv !== undefined) { m.aggro = true; m.seen = 9; m.sp.x = m.x; m.sp.y = m.y; } return o.ai.call(this, m, dt); },
    tick(dt, ...a) {
      const r = o.tick.call(this, dt, ...a), D = this.rvD, p = this.p; if (!this.on || this.paused || !p) return r;
      if (D) { D.t += dt; D.f = cheb(D, p) > 14 ? (D.f || 0) + dt : 0; if (D.f > 4 || cheb(D, p) > 24 || this.map.id !== 'surface' || D.t > 240) this.rvEnd(false, 'left'); } if (this.rvH) this.rvHelp(dt); return r;
    },
    enter(...a) { if (this.rvD) this.rvEnd(false, 'left'); this.rvH = null; const r = o.enter.apply(this, a), q = this.p && this.p.wb && this.p.wb.r; if (q && (q.st === 'side' || q.st === 'ask')) { q.st = 'fight'; q.at = this.p.played + RV.fight; } if (q && q.st === 'duel') q.st = 'won'; return r; },
    // ---------- Vid hjältens sida ----------
    rvSide(i, k, at) { const q = at || this.rvAt(this.p, 3) || [this.p.x, this.p.y], b = RV_L[i].d; this.rvH = {i, k, x:q[0], y:q[1], px:q[0], py:q[1], mv:null, face:1, flash:0, lunge:0, fg:1, cd:1, rng:b.rng || 1, d:{n:RV_L[i].n, s:'mon/human', rv:i}}; this.addFx('effect/cloud_grey_smoke', q[0], q[1], .4); this.rvPut(); },
    rvHelp(dt) {
      const h = this.rvH, p = this.p, sg = h.k === 'sg'; if (sg ? !this.sgR || this.sgR.end : !(this.wbM && this.wbM.hp > 0)) { this.rvH = null; this.rvPut(); return; } h.cd -= dt; h.lunge -= dt; if (!this.glide(h, dt)) return; if (h.x === p.x && h.y === p.y) return this.petAside(h, 5);
      const m = sg ? this.mons.filter(m => m.sg && m.hp > 0 && !this.untouchable(m)).sort((a, b) => cheb(a, h) - cheb(b, h))[0] : this.wbM; if (!m) { if (sg && cheb(h, p) > 3) this.petGo(h, p, 2, 5); return; }
      if (cheb(h, m) > h.rng || h.rng > 1 && !this.map.los(h.x, h.y, m.x, m.y)) return void this.petGo(h, m, h.rng, 5); if (h.cd > 0 || this.untouchable(m)) return; h.cd = RV.hit; this.lungeTo(h, m); if (m.x !== h.x) h.face = Math.sign(m.x - h.x);
      const v = (sg ? this.sgN() * RV.wall : m.mhp * RV.side * RV.hit) * rnd(.85, 1.15), hit = () => { if (m.hp <= 0) return; const c = p.combat; if (sg) this.sgHurt(m, v, h); else { this.hurt(m, v, 'fysisk', {dot:1, boom:1, pet:1, from:h, c:RV_L[h.i].c}); p.combat = c; } }; if (h.rng > 1) this.shoot(RV_L[h.i].d.proj, h, m, hit); else hit();
    },
    sgStart(...a) { if (this.rvD) return false; const r = o.sgStart.apply(this, a); if (r && this.rvOpen() && this.p.rv.s) { const l = RV_L.map((_, i) => i).filter(i => !this.rvOut().includes(i)), i = l[rint(0, l.length - 1)]; this.rvSide(i, 'sg', this.freeNear(this.p.x + 1, this.p.y + 1)); this.say(`${RV_L[i].n}: Not without me.`, RV_L[i].c); } return r; },
    // ---------- Sparning ----------
    start(d) {
      this.rvD = this.rvH = null; const s = d.rv && typeof d.rv === 'object' ? d.rv : {}, R = Array.isArray(s.r) ? s.r : [], I = (v, b = 1e6) => N(v, 0, b) | 0; d.rv = {w:I(s.w), t:I(s.t), d:I(s.d), nx:N(s.nx, 0, 1e9), s:s.s && R.length === 5 ? 1 : 0, r:RV_L.map((_, i) => { const r = R[i] || {}; return {o:Number.isFinite(r.o) ? N(r.o, RV.lo, RV.hi) | 0 : 0, w:I(r.w), t:I(r.t), d:I(r.d), y:I(r.y)}; })}; const rv = d.rv;
      const w = d.wb, q = w && w.r; if (q && (!RV_L[q.i] || !['go', 'fight', 'ask', 'side', 'duel', 'won'].includes(q.st))) delete w.r; else if (q) { q.at = N(q.at, 0, 1e9); if (['ask', 'side', 'duel'].includes(q.st)) { q.st = 'fight'; q.at = (d.played || 0) + RV.fight; } } o.start.call(this, d); this.p.rv = rv; this.rvPut();
    },
    snap() { const s = o.snap.call(this); s.rv = JSON.parse(JSON.stringify(this.p.rv)); return s; },
    rebirth(...a) { const v = this.p.rv; if (this.rvD) this.rvEnd(false, 'left'); this.rvH = null; const r = o.rebirth.apply(this, a); if (r) { this.p.rv = v; if (this.p.wb) delete this.p.wb.r; this.rvPut(); this.save(); } return r; }, // listan följer med, och rivalerna börjar om bredvid hjälten
    today() { const l = o.today.call(this); if (!this.rvOpen() || !this.p.rv.s) return l; const w = this.p.wb, q = w && w.k && w.r, n = RV_L.filter((_, i) => this.rvToday(i)).length; if (q && (q.st === 'go' || q.st === 'fight')) l.unshift({g:'now', i:MONSTERS[w.k].s, t:`${RV_L[q.i].n} is after ${MONSTERS[w.k].n}`, s:this.rvLine() + '. Get there first', a:['win:map', 'Map']}); if (n) l.push({g:'do', i:'item/weapon/long_sword1', t:'Duels', s:`${n} of 5 rivals to challenge today`, a:['win:rivals', 'Open']}); return l; },
    rvLine() { const w = this.p.wb, q = w && w.k && w.r; if (!q) return ''; const n = RV_L[q.i].n.split(' ')[0], s = Math.max(0, q.at - this.p.played); return q.st === 'go' ? `${n} arrives in ${s < 60 ? 'under a minute' : Math.ceil(s / 60) + ' min'}` : q.st === 'fight' ? `${n} is fighting it` : q.st === 'side' ? `${n} is with you` : q.st === 'duel' ? `Duel with ${n}` : ''; },
  });
}
const rvF = n => Math.round(n).toLocaleString('en-US');
const rvTime = s => s ? `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}` : '-';
// Utrustningen följer leveln: samma fynd som hjälten kan göra, så att de ser starkare ut med tiden
const rvEq = (i, L) => { const R = RV_L[i], e = {}; for (const s of ['weapon', 'shield', 'armor', 'helmet', 'boots']) { if (s === 'helmet' && !R.hat || s === 'shield' && !['warrior', 'paladin'].includes(R.cls)) continue; const l = Object.entries(ITEMS).filter(([, d]) => d.slot === s && d.doll && ATLAS[d.doll] && !d.set && !d.leg && !/animal_skin|loincloth/.test(d.doll) && (d.lvl || 1) <= L && (s !== 'weapon' || d.type === WTYPE[R.cls]) && (s !== 'armor' || /robe/.test(d.doll) === ['mage', 'necro'].includes(R.cls))).sort((a, b) => (b[1].lvl || 1) - (a[1].lvl || 1)).slice(0, 4); if (l.length) e[s] = {id:l[i % l.length][0]}; } if (e.weapon && ITEMS[e.weapon.id].two) delete e.shield; return e; };
