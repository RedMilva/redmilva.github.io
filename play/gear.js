// Utrustning: ta på det bästa, egen utrustning per spelluppsättning och automatisk försäljning.
// p.ofs = 1 när Crowds och Bosses har var sin utrustning. it.o = bitar för de uppsättningar föremålet hör till (1 = Crowds, 2 = Bosses).
// p.nask = 1 när set-delar och unika säljs utan fråga.
// p.as = 0 av, annars säljs fynd upp till kvalitet p.as - 1 direkt när de plockas upp.
'use strict';
const GOALS = [{n:'Balanced', a:1, b:.8}, {n:'Damage', a:1, b:.25}, {n:'Tough', a:.4, b:1}], AUTOS = ['Off', ...SELLQ];
// Vad en procent av seriernas särskilda bonusar ungefär är värd i skada (a) och i seghet (b)
const GEAR_W = {a:{fire:.3, ice:.25, dark:.3, skill:.5, cdr:.6, exec:.35, eb:.5, open:.1, chill:.2, cleave:.25, volley:.2, splash:.25, frenzy:2, echo:.8, bleed:.2, burn:.2, rot:.2, mdmg:.4, mcap:12, mspd:.15, mburst:.1, range:3, asc:.3, formt:1}, b:{dodge:1, low:.35, khp:2, mhp:.2, refl:.1, kmp:.3}};
{
  const o = {}; for (const k of ['ldSwap', 'pickup', 'start', 'snap', 'rebirth', 'isCommon', 'simple', 'sellAsk', 'useItem']) o[k] = G[k];
  Object.assign(G, {
    // ---------- Det bästa i väskan ----------
    gearScore(goal) { // efter recalc: logaritmen av skada gånger seghet
      const p = this.p, K = p.k, g = GOALS[goal] || GOALS[0], cr = Math.min(100, p.crit) / 100 * ((p.way === 'shadow' ? 1.2 : .8) + K.critd / 100), base = this.up0 || (this.up0 = Object.fromEntries(PERKS.map(k => [k, 0])));
      let a = Math.log(CASTER(p.cls) ? this.spellPow(24) * (1 + p.haste / 400) + p.atk / p.spd * .15 : p.atk / p.spd) + Math.log(1 + cr), def = this.map.world ? p.def : BAL.def(p.def), el = 0; for (const e of ['eld', 'is', 'mork', 'energi']) el += (1 - (p.resist[e] || 0)) / 4;
      let b = Math.log(p.mhp) - Math.log(.65 * 45 / (45 + def) + .35 * 90 / (90 + def) * el) + p.leech * 1.5; for (const k in GEAR_W.a) a += (K[k] || 0) * GEAR_W.a[k] / 100; for (const k in GEAR_W.b) b += (K[k] || 0) * GEAR_W.b[k] / 100;
      if (p.eq.weapon && ITEMS[p.eq.weapon.id].leg) a += .25; // legendarens egen kraft syns inte i siffrorna
      return a * g.a + b * g.b + p.move * .3 + p.luck * .001 + p.mmp / 4e4;
    },
    canWear(it) { const p = this.p, d = ITEMS[it.id]; return SLOTS_EQ.includes(d.slot) && !((d.lvl || 1) > p.lvl) && !(d.slot === 'weapon' && d.type !== WTYPE[p.cls]) && setFits(d, p.cls); },
    gearTry(f) { // räknar med spelets egna regler och ställer sedan tillbaka allt
      const p = this.p, keep = p.eq, hp = p.hp, mp = p.mp, dirty = this.dirty, had = []; try { return f(keep, eq => { for (const s in eq) { const it = eq[s], w = keep[s]; if (it && it !== w && !it.gm && w && w.gm) { const n = this.sockets(it); if (n) { it.gm = this.socketed(w).filter(Boolean).slice(0, n); had.push(it); } } } p.eq = eq; this.recalc(); for (const it of had) delete it.gm; had.length = 0; }); } finally { p.eq = keep; this.recalc(); p.hp = hp; p.mp = mp; this.dirty = dirty; }
    },
    // Vad hela setet skulle ge mot det som bärs nu. Egna delar räknas som de är, de som saknas som vanliga delar av samma sort
    setWhole(it) {
      const p = this.p, id = ITEMS[it.id].set, S = id && SETS[id]; if (!S || !setFits(ITEMS[it.id], p.cls) || (this.setCount(p.eq)[id] || 0) >= 4) return null; const own = [it, ...Object.values(p.eq), ...p.inv, ...(p.vault || [])].filter(q => q && ITEMS[q.id].set === id && !q.rp), miss = [], M = MAIN[p.cls], m = 1 + (it.r || 0) * .08, L = it.il || ITEMS[it.id].lvl || p.lvl;
      const part = sl => { const l = own.filter(q => ITEMS[q.id].slot === sl), q = l.includes(it) ? it : l.sort((a, b) => (b.r || 0) + (b.up || 0) - (a.r || 0) - (a.up || 0))[0]; if (q) return q; miss.push(sl); const ks = [M, 'vit', 'hp', 'crit'].slice(0, Math.max(0, it.r || 0)); return {id:id + '_' + sl, n:1, up:0, r:it.r || 0, il:S.rb ? p.lvl : L, af:ks.map(k => [k, Math.max(1, Math.round(AFFIX[k].v(S.rb ? p.lvl : L) * (S.rb ? rbnAt(p.lvl) ** .5 : 1) * m))])}; };
      return this.gearTry((keep, wear) => { const a = this.statRead(), eq = {...keep}; for (const sl of SET_SLOTS) eq[sl] = part(sl); wear(eq); return {n:S.n, miss:miss.length, sets:[], ...this.statDiff(a, this.statRead())}; });
    },
    bestGear(goal = 0, skip = []) { // {eq, swaps:[[plats, nytt, gammalt]], diff, sets} eller null när inget är bättre
      const p = this.p, two = it => it && ITEMS[it.id].two, by = {}; for (const it of p.inv) if (this.canWear(it)) { const s = ITEMS[it.id].slot; if (!skip.includes(s)) (by[s] = by[s] || []).push(it); } if (!Object.keys(by).length) return null;
      return this.gearTry((keep, wear) => {
        const val = eq => { if (keep.weapon && !eq.weapon) return -1e9; wear(eq); return this.gearScore(goal); }, put = (eq, it) => { const s = ITEMS[it.id].slot, n = {...eq, [s]:it}; if (two(it) && n.shield) { if (skip.includes('shield')) return null; n.shield = null; } if (s === 'shield' && two(n.weapon)) { if (skip.includes('weapon')) return null; n.weapon = null; } return n; };
        const v0 = val(keep), climb = (eq, no2) => { let v = val(eq); for (let r = 0; r < 5; r++) { let ch = false; for (const s in by) for (const it of by[s]) { if (eq[s] === it || no2 && two(it)) continue; const n = put(eq, it); if (!n) continue; const x = val(n); if (x > v + 1e-9) { eq = n; v = x; ch = true; } } if (!ch) break; } return [eq, v]; };
        const sets = {}; for (const l of Object.values(by)) for (const it of l) { const id = ITEMS[it.id].set; if (id) sets[id] = 1; } const starts = [keep]; for (const id in sets) { let eq = keep; for (const s in by) { const it = by[s].filter(i => ITEMS[i.id].set === id).sort((a, b) => (b.r || 0) + (b.up || 0) - (a.r || 0) - (a.up || 0))[0]; if (it && !(eq[s] && ITEMS[eq[s].id].set === id)) eq = put(eq, it) || eq; } starts.push(eq); }
        let best = [keep, v0]; const alt = two(keep.weapon) && by.weapon && !skip.includes('weapon') && !skip.includes('shield'); for (const st of starts) for (const no2 of alt || by.weapon && by.weapon.some(two) ? [false, true] : [false]) { const r = climb(no2 && two(st.weapon) ? {...st, weapon:null} : st, no2); if (r[1] > best[1]) best = r; }
        if (best[1] < v0 + .008) return null; const eq = best[0]; wear(keep); const a = this.statRead(), s0 = this.setCount(keep); wear(eq); const b = this.statRead(), s1 = this.setCount(eq), ss = []; for (const id of new Set([...Object.keys(s0), ...Object.keys(s1)])) for (const n of [2, 4]) { const x = (s0[id] || 0) >= n, y = (s1[id] || 0) >= n; if (x !== y) ss.push([y, `${SETS[id].n} bonus (${n})`]); }
        return {eq, gain:best[1] - v0, sets:ss, swaps:Object.keys(SLOTS).filter(s => (eq[s] || null) !== (keep[s] || null)).map(s => [s, eq[s], keep[s]]), ...this.statDiff(a, b)};
      });
    },
    gemFollow(a, b) { // stenarna följer med till det nya föremålet. De som inte får plats sitter kvar, så inget försvinner
      if (!a || !b || a === b || !a.gm) return; const n = this.sockets(b), x = this.socketed(a), y = this.socketed(b); for (let i = 0; i < x.length; i++) if (x[i]) { const j = y.findIndex((g, q) => !g && q < n); if (j < 0) break; y[j] = x[i]; x[i] = null; } if (y.some(Boolean)) b.gm = y; if (x.some(Boolean)) a.gm = x; else delete a.gm;
    },
    wearAll(eq) { // byter hela uppsättningen på en gång, även när väskan är full
      const p = this.p, was = p.eq, q = p.hp / p.mhp, out = [], now = new Set(Object.values(eq).filter(Boolean)); for (const s in SLOTS) if (was[s] && !now.has(was[s])) out.push(was[s]); const n = p.inv.length; p.inv = p.inv.filter(it => !now.has(it)); const got = n - p.inv.length; p.inv.push(...out); p.eq = Object.fromEntries(Object.keys(SLOTS).map(s => [s, eq[s] || null]));
      for (const s in SLOTS) if (was[s] && p.eq[s]) this.gemFollow(was[s], p.eq[s]); this.recalc(); p.hp = Math.max(1, Math.round(p.mhp * q)); this.dirty = true; return got;
    },
    wearBest(goal, skip) { const r = this.p.combat > 0 && !this.ldCalm() ? (this.ldBusy(), null) : this.bestGear(goal, skip); if (!r) return 0; this.wearAll(r.eq); snd('equip'); this.say(`You put on ${r.swaps.filter(x => x[1]).length} better ${r.swaps.filter(x => x[1]).length > 1 ? 'pieces' : 'piece'} of gear.`, '#ffe08a'); this.save(); return r.swaps.length; },
    // ---------- En utrustning för varje spelluppsättning ----------
    ofBit(it) { return this.p.ofs ? (it.o || 0) & (this.p.ld.on ? 1 : 2) : 0; }, // hör till den uppsättning som inte används nu
    ofMark(i) { const p = this.p, b = 1 << i, on = new Set(Object.values(p.eq).filter(Boolean)); for (const it of [...p.inv, ...(p.vault || []), ...on]) { const n = on.has(it) ? (it.o || 0) | b : (it.o || 0) & ~b; if (n) it.o = n; else delete it.o; } },
    ofClear() { const p = this.p; for (const it of [...p.inv, ...(p.vault || []), ...Object.values(p.eq)]) if (it) delete it.o; },
    ofSet(v) { const p = this.p; if (!this.manySkills()) return false; p.ofs = v ? 1 : 0; this.ofClear(); if (v) { this.ofMark(0); this.ofMark(1); } snd('equip'); this.dirty = true; this.save(); return true; },
    ofGear(i) { // det som bärs i uppsättning i, och hur mycket av det som ligger i kistan
      const p = this.p, b = 1 << i; if (i === p.ld.on) return {eq:{...p.eq}, gone:0}; const eq = {...p.eq}, get = l => l.filter(it => it && it.o & b && this.canWear(it)), own = [...get(Object.values(p.eq)), ...get(p.inv)]; for (const s in SLOTS) { const it = own.find(x => ITEMS[x.id].slot === s); if (it) eq[s] = it; }
      if (eq.weapon && ITEMS[eq.weapon.id].two && eq.shield) { if (own.includes(eq.weapon)) eq.shield = null; else eq.weapon = null; } return {eq, gone:get(p.vault || []).length};
    },
    ldSwap(i) {
      const p = this.p, was = p.ld.on; if (!o.ldSwap.call(this, i)) return false; if (!p.ofs) return true; p.ld.on = was; const g = this.ofGear(i); this.ofMark(was); p.ld.on = i; const n = this.wearAll(g.eq); this.ofMark(i);
      if (n) this.say(`You changed ${n} ${n > 1 ? 'pieces' : 'piece'} of gear.`, '#ffe08a'); if (g.gone) this.say(`${g.gone} of your ${LOADS[i].n} pieces ${g.gone > 1 ? 'are' : 'is'} in your chest.`, '#ff9a8a'); this.save(); return true;
    },
    useItem(i) { // stenar i något som även hör till den andra uppsättningen flyttas utan att hamna i påsen
      const p = this.p, it = p.inv[i], s = it && ITEMS[it.id].slot, w = s && p.eq[s]; if (!w || !w.gm || !this.ofBit(w)) return o.useItem.call(this, i); const gm = w.gm; delete w.gm; o.useItem.call(this, i); w.gm = gm; if (p.eq[s] === it) { this.gemFollow(w, it); this.recalc(); }
    },
    isCommon(it) { return !this.ofBit(it) && o.isCommon.call(this, it); }, simple(it) { return !this.ofBit(it) && o.simple.call(this, it); }, sellAsk(it) { return !!it && !it.lk && !!this.ofBit(it) || !this.p.nask && o.sellAsk.call(this, it); },
    // ---------- Automatisk försäljning ----------
    autoSells(it) { const p = this.p; if (!p.as || !ITEMS[it.id] || it.id === 'gold') return false; const q = p.sq; p.sq = p.as - 1; try { return this.isCommon(it); } finally { p.sq = q; } },
    pickup(l, quiet) {
      const p = this.p; let g = 0, n = 0; if (p.as) { l.items = l.items.filter(it => { if (!this.autoSells(it)) return true; g += this.sellPrice(it) * (it.n || 1); n++; return false; }); if (n) { this.give({id:'gold', n:g}); snd('coin'); this.text(`+${g} gold`, p.x, p.y - .3, '#ffd35a'); this.dirty = true; const last = this.log[this.log.length - 1], S = this.asSum; if (S && last === S.l && this.time - S.t < 6) { S.n += n; S.g += g; S.t = this.time; last.t = `Sold ${S.n} finds for ${S.g} gold.`; last.at = this.time; } else { this.say(`Sold ${n} ${n > 1 ? 'finds' : 'find'} for ${g} gold.`, '#ffe08a'); this.asSum = {n, g, t:this.time, l:this.log[this.log.length - 1]}; } } }
      return o.pickup.call(this, l, quiet);
    },
    start(d) { o.start.call(this, d); const p = this.p; p.as = [0, 1, 2, 3, 4].includes(d.as) ? d.as : 0; p.ofs = d.ofs === 1 ? 1 : 0; p.nask = d.nask === 1 ? 1 : 0; for (const it of [...p.inv, ...(p.vault || []), ...Object.values(p.eq)]) if (it && it.o !== undefined && ![1, 2, 3].includes(it.o)) delete it.o; this.dirty = true; },
    snap() { const s = o.snap.call(this); s.as = this.p.as || 0; s.ofs = this.p.ofs || 0; s.nask = this.p.nask || 0; return s; },
    rebirth(c) { const r = o.rebirth.call(this, c); if (r) { this.ofClear(); this.p.ofs = 0; this.save(); } return r; },
  });
}
if (typeof UI !== 'undefined') {
  const act = UI.act, refresh = UI.refresh, tip = UI.tip, skills = UI.w_skills, menu = UI.w_menu;
  Object.assign(UI, {
    bgGoal:0, bgSkip:[],
    bgNews() { // finns något bättre? Räknas en stund efter ändringen, och bara när väskan syns och ingen slåss
      const p = G.p, e = $('#bagq'); if (!p || p.combat > 0 || !e.offsetParent) return; const sig = [p.lvl, p.at.str, p.at.agi, p.at.mag, p.at.vit, ...Object.values(p.eq).map(it => it ? it.id + it.up + it.r : ''), ...p.inv.map(it => G.bulky(it) ? it.id + (it.r || 0) + (it.up || 0) : '')].join(); if (sig === this.bgSig) return; this.bgSig = sig; this.bgHas = !!G.bestGear(0); this.bgDraw();
    },
    bgDraw() { const h = `<button class="b" data-a="win:best">Best gear${this.bgHas ? '<i class="bgd"></i>' : ''}</button><button class="b" data-a="win:gear">Gear settings</button>`; if (h !== this.bgHtml) { this.bgHtml = h; $('#bagq').innerHTML = h; } },
    refresh() { const was = G.dirty; refresh.call(this); if (!was || !$('#bagq') || !G.p) return; if (!this.bgHtml) this.bgDraw(); clearTimeout(this.bgT); this.bgT = setTimeout(() => this.bgNews(), 350); },
    w_best() {
      const p = G.p, r = G.bestGear(this.bgGoal, this.bgSkip), sk = this.bgSkip, line = (it, none) => it ? `<b style="color:${col(it)}">${G.itemName(it)}</b>` : `<b class="mut">${none}</b>`;
      return this.box('Best gear', `<p class="mut">The best you can wear from your bag${p.ofs ? `, for ${LOADS[p.ld.on].n}` : ''}. Set bonuses and gems are counted.</p>${this.segs('bgoal', GOALS.map((g, i) => [i, g.n]), this.bgGoal, 'w3')}${r ? `<div class="vs bgt">${this.diff(r).join('') || '<span>Better bonuses</span>'}</div>${r.swaps.map(([s, a, b]) => `<div class="row bgr">${a ? ic(ITEMS[a.id].icon, 32) : ''}<p>${line(a, 'Empty')}<span>${SLOTS[s]}, instead of ${b ? G.itemName(b) : 'nothing'}</span></p>${btn('bskip:' + s, 'Keep mine')}</div>`).join('')}` : `<p class="on bgn">${sk.length ? 'Nothing else in your bag is better.' : 'You are already wearing the best you have.'}</p>`}${sk.length ? `<div class="bgk"><span class="mut">Left as they are: ${sk.map(s => SLOTS[s]).join(', ')}</span>${btn('bskip:', 'Reset')}</div>` : ''}`, btn('close', 'Close') + (r ? btn('bwear', r.swaps.length > 1 ? 'Wear it all' : 'Wear it', 'go') : ''));
    },
    ofRow() { const p = G.p; return G.manySkills() ? `<h3>Gear for each skill set</h3><p class="mut">Crowds and Bosses each remember what you wore last, and your gear changes together with your skills. Your gems follow along.</p>${this.segs('ofs', [[0, 'Same gear'], [1, 'Separate gear']], p.ofs, 'jt')}${p.ofs ? `<p>You are now wearing your gear for <b>${LOADS[p.ld.on].n}</b>. Change between them with ${this.touch ? `the ${LOADS[p.ld.on].n} button` : '<b>R</b>'} next to your skills.</p>` : ''}` : ''; },
    asRow() { const p = G.p; return `<h3>Sell finds on their own</h3><p class="mut">Hides and gear up to this quality turn into gold as you pick them up. Set pieces, unique items, locked gear, brands you still need and anything better than what you wear are always kept.</p>${this.segs('asl', AUTOS.map((n, i) => [i, n]), p.as || 0, 'w5 asq')}${p.as > 1 ? '<p class="mut">What is sold this way cannot be bought back.</p>' : ''}`; },
    askRow() { return `<h3>Ask before you sell set pieces and unique items</h3><p class="mut">Turn it off and they are sold with one tap. Locked gear can never be sold, and you can always buy back your latest sales.</p>${this.segs('nask', [[0, 'Ask me'], [1, 'Sell right away']], G.p.nask ? 1 : 0, 'jt')}`; },
    w_gear() { return this.box('Gear settings', this.asRow() + this.askRow() + this.ofRow(), btn('win:best', 'Best gear') + btn('close', 'Close', 'go')); },
    w_menu() { const h = menu.call(this); return (this.mtab || 'hero') === 'set' ? h.replace(/<button class="b[^"]*" data-a="code"/, m => btn('win:gear', 'Gear settings') + m) : h; },
    w_skills() { const p = G.p; return skills.call(this).replace(/(<h3>Passive<\/h3>|<h3>Active<\/h3>)/, m => (G.manySkills() ? `<div class="ofl"><span>${p.ofs ? `Your gear for ${LOADS[p.ld.on].n} changes with your skills.` : 'Want different gear for each set?'}</span>${btn('win:gear', p.ofs ? 'Change' : 'Set it up')}</div>` : '') + m); },
    act(a, e) {
      const [k, v] = a.split(':'), p = G.p; if (k === 'win' && v === 'best') this.bgSkip = []; if (k === 'bag') G.dirty = true;
      if (k === 'bgoal') { this.bgGoal = +v; snd('click'); return this.render(); } if (k === 'bskip') { this.bgSkip = v ? [...this.bgSkip, v] : []; snd('click'); return this.render(); } if (k === 'bwear') { G.wearBest(this.bgGoal, this.bgSkip); this.refresh(); return this.render(); }
      if (k === 'ofs') { G.ofSet(+v); this.refresh(); return this.render(); } if (k === 'nask') { p.nask = +v ? 1 : 0; snd('click'); G.save(); return this.render(); } if (k === 'asl') { p.as = +v; snd('click'); G.save(); this.refresh(); return this.render(); } return act.call(this, a, e);
    },
    tip(el, stick) { tip.call(this, el, stick); const t = $('#tip'); if (t.hidden || !el || !el.dataset.t || !G.p) return; const [k, v] = el.dataset.t.split(':'), it = k === 'inv' ? G.p.inv[+v] : k === 'eq' ? G.p.eq[v] : null; if (it && G.ofBit(it)) t.insertAdjacentHTML('beforeend', `<p class="on">Part of your gear for ${LOADS[1 - G.p.ld.on].n}</p>`); },
  });
  TIPS.push({id:'best', t:'Better gear', m:'Open your bag and tap Best gear to put on the best of what you have found.', k:'Click Best gear above your bag to put on the best of what you have found.', on:() => G.p.lvl >= 5 && !G.mons.some(m => m.aggro) && UI.bgHas, off:() => UI.win === 'best'});
}
