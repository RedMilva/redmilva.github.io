'use strict';
// ---------- Vad som dödade dig: de sista sekundernas skada, och de råd som passar just det ----------
const REC_T = 12; // så många sekunder bakåt
const REC_G = {eld:'Burning ground', is:'Frozen ground', gift:'Poisoned ground', mork:'Cursed ground', energi:'Charged ground', fysisk:'The ground'};
{
  const o = {}; for (const k of ['hurtP', 'die', 'drink', 'tick', 'start', 'enter']) o[k] = G[k];
  Object.assign(G, {
    recAdd(q) { const l = this.recL || (this.recL = []); q.t = this.time; l.push(q); while (l.length > 400 || l.length && l[0].t < this.time - REC_T) l.shift(); },
    hurtP(amt, el, m) {
      const p = this.p, area = this.recArea, was = p.hp; this.recArea = null; const q = {el, k:area ? 'area' : !m ? 'ground' : 'hit', n:m && m.d ? m.d.n : REC_G[el] || REC_G.fysisk, m:m && m.k ? m : null, a:0, w:was, c:this.mons.filter(m => m.hp > 0 && m.aggro).length}; if (was > 0) this.recAdd(q);
      const r = o.hurtP.call(this, amt, el, m); q.a = typeof r === 'number' ? r : Math.max(0, was - p.hp); return r;
    },
    drink(it) { const r = o.drink.call(this, it); if (r && it && ITEMS[it.id] && ITEMS[it.id].heal) this.recPot = this.time; return r; },
    start(d) { this.recL = []; this.recPot = -99; this.recap = null; return o.start.call(this, d); },
    die(m) { const L = this.recMake(m), r = o.die.call(this, m); if (L) { this.recap = L; if (this.map.dun && L.tips[0]) this.say(L.tips[0], '#ffe08a'); } this.recL = []; return r; },
    recMake(m) {
      const p = this.p, l = (this.recL || []).filter(q => q.t >= this.time - REC_T && q.k); if (p.hp > 0) return null; const last = l[l.length - 1]; if (last && !last.a) last.a = Math.max(1, Math.round(last.w - p.hp)); // slaget som dödar är inte färdigräknat än: hälsan är under noll här
      const hits = l.filter(q => q.a > 0), sum = hits.reduce((a, q) => a + q.a, 0) || 1, by = new Map(), part = f => hits.filter(f).reduce((a, q) => a + q.a, 0) / sum; for (const q of hits) { const id = q.n + '|' + q.k, b = by.get(id) || by.set(id, {n:q.n, k:q.k, el:q.el, a:0, c:0, top:0}).get(id); b.a += q.a; b.c++; b.top = Math.max(b.top, q.a); }
      const rows = [...by.values()].sort((a, b) => b.a - a.a).slice(0, 4).map(b => ({...b, p:Math.max(1, Math.round(b.a / sum * 100))})), tips = [], T = (w, t) => tips.push([w, t]), foe = m && m.k ? m : (hits.filter(q => q.m).pop() || {}).m, crowd = Math.max(0, ...hits.map(q => q.c || 0)), pots = this.count('heal'), best = Math.max(0, ...hits.map(q => q.a)) / p.mhp;
      if (foe && foe.d.lvl >= p.lvl + 4) T(9, `${foe.d.n} is level ${foe.d.lvl}, ${foe.d.lvl - p.lvl} above you. Gain a few levels first.`);
      if (part(q => q.k === 'area') > .3) T(10, 'Much of this came from marked attacks. Step off the red tiles before they fill.'); if (part(q => q.k === 'ground') > .2) T(8.5, 'Move off burning or frozen ground right away. It hurts as long as you stand on it.'); if (part(q => q.k === 'poison') > .2) T(8, 'Poison did a lot of this. A healing skill removes it.');
      if (pots && this.time - (this.recPot ?? -99) > REC_T) T(p.ap ? 6 : 9.5, `You had ${pots} Health ${pots > 1 ? 'Potions' : 'Potion'} left.${p.ap ? ' Drink one yourself when a big hit is coming.' : ' Settings can make you drink one on your own when health is low.'}`); else if (!pots) T(9.2, 'You were out of Health Potions. Ragna in Emberhold sells them.');
      if (crowd >= 4) T(7.5, `${crowd} enemies were after you at once. Pull fewer, or use skills that hit an area.`); if (best > .4 && part(q => q.k === 'area') <= .3) T(7, `One hit took ${Math.round(best * 100)}% of your health. More armor or Vitality helps against that.`);
      const pts = p.pts + (this.skPts ? this.skPts() : 0); if (pts > 2) T(8.8, `You have ${pts} points to spend. Today has a button that spends them all.`); try { const g = this.bestGear && this.bestGear(1); if (g && g.swaps.some(s => s[1])) T(8.6, 'You carry better gear than you wear. Try Best gear in your bag.'); } catch (e) {}
      if (p.stance === 0) T(7.2, 'You fought in Attack stance, where you take 25% more damage.'); else if (p.stance === 1 && foe && foe.d.boss) T(4, 'Defense stance takes away about a third of the damage.');
      const w = foe && foe.d.res && Object.entries(foe.d.res).filter(([k, v]) => v > 1.1 && ELEM[k] && (k !== 'ljus' || this.isPal())).sort((a, b) => b[1] - a[1])[0]; if (w) T(5, `${foe.d.n} takes ${Math.round((w[1] - 1) * 100)}% more damage from ${ELEM[w[0]].n}.`); if (!tips.length) T(1, 'A close fight. Keep moving, and use your skills as soon as they are ready.');
      return {rows, s:Math.max(1, Math.min(REC_T, Math.round(this.time - (hits[0] ? hits[0].t : this.time)))), sum:Math.round(sum), tips:tips.sort((a, b) => b[0] - a[0]).slice(0, 3).map(t => t[1])};
    },
  });
}
if (typeof UI !== 'undefined') {
  const dead = UI.w_dead, W = {area:'marked attack', poison:'', ground:'', hit:''};
  UI.recBox = function (R = G.recap) { return R ? `${R.rows.length ? `<h3>Your last ${R.s > 1 ? R.s + ' seconds' : 'second'}</h3><div class="recr">${R.rows.map(b => `<div><span>${esc(b.n)}${W[b.k] ? `<small>${W[b.k]}</small>` : ''}</span><em>${b.k === 'poison' ? '' : (ELEM[b.el] || ELEM.fysisk).n}</em><b>${b.p}%</b><i><u style="width:${b.p}%;background:${(ELEM[b.el] || ELEM.fysisk).c}"></u></i></div>`).join('')}</div>` : ''}<h3>Next time</h3><ul class="rect">${R.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''; };
  UI.w_dead = function () { return dead.call(this).replace('<div class="foot">', () => '<div class="foot">').replace(/<\/div>(?=<div class="foot">)/, () => this.recBox() + '</div>'); };
}
