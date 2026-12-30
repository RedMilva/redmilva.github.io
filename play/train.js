'use strict';
// ---------- Träningsdockorna i Emberhold: mäter skada per sekund, och visar vad som gör den ----------
// p.dmy = de senaste försöken, nyast först: {d: skada per sekund, o: på ett mål, s: sekunder, l: level, u: uppsättning, w: vapen, b: [[källa, procent], ...]}
const DMY = {at:[[59, 70], [61, 70], [63, 70]], end:4, min:5, max:90, keep:6, hp:1e7}; // slut efter så många sekunder utan träff, kortaste försök som räknas, längsta
{
  const o = {}; for (const k of ['enter', 'hurt', 'cast', 'weaponHit', 'shoot', 'wbTick', 'tick', 'start', 'snap', 'rebirth']) o[k] = G[k];
  const DOT = {eld:'Burning', fysisk:'Bleeding', mork:'Rot', gift:'Poison'};
  Object.assign(G, {
    dmyPut() { if (this.map.id !== 'surface') return; for (const [x, y] of DMY.at) { if (this.mons.some(m => m.dum && m.x === x && m.y === y) || !this.free(x, y)) continue; const d = {n:'Training Dummy', s:'mon/statues/training_dummy', lvl:this.p.lvl, hp:DMY.hp, dmg:[0, 0], res:{}, spd:0, sight:0, xp:0, gold:[0, 0], still:1}; const m = {k:'ward', dum:1, minion:true, d, x, y, px:x, py:y, mv:null, hp:DMY.hp * .7, mhp:DMY.hp, atkCd:9, ab:{}, face:1, slow:0, frozen:0, aggro:false, idle:9, flash:0, lunge:0, sp:{x, y}, seen:0}; this.mons.push(m); this.occ.set(this.map.i(x, y), m); } },
    enter(id, x, y) { this.dmyEnd(true); const r = o.enter.call(this, id, x, y); this.dmyPut(); return r; },
    // Källan följer med det som händer senare: skott, regn av pilar och nedslag
    dmyRun(n, f) { const was = this.dmyS, a = new Set(this.later); this.dmyS = n; try { return f(); } finally { this.dmyS = was; for (const l of this.later) if (l && !a.has(l) && !l.dn) { const g = l.f; l.dn = n; l.f = () => this.dmyRun(n, g); } } },
    dmyOn() { return this.map && this.map.id === 'surface' && this.p.tgt && this.p.tgt.dum; },
    shoot(s, a, b, cb, el) { const n = this.dmyS; return o.shoot.call(this, s, a, b, n && cb ? () => this.dmyRun(n, cb) : cb, el); },
    cast(id) { if (!this.dmyOn()) return o.cast.call(this, id); const s = SPELLS.find(s => s.id === id); return s ? this.dmyRun(s.n, () => o.cast.call(this, id)) : false; },
    weaponHit(m, ...a) { return m && m.dum && !this.dmyS ? this.dmyRun('Weapon', () => o.weaponHit.call(this, m, ...a)) : o.weaponHit.call(this, m, ...a); },
    hurt(m, amt, el, opt = {}) {
      if (!m || !m.dum) return o.hurt.call(this, m, amt, el, opt); m.hp = DMY.hp * .7; const d = o.hurt.call(this, m, amt, el, opt), own = !opt.pet && !opt.dot; m.hp = DMY.hp * .7; if (!(d > 0)) return d;
      if (!this.dmyQ && !own) { m.aggro = false; return d; } // bara egna slag startar och förlänger ett försök
     
      const n = opt.pet ? opt.from ? 'Your undead' : 'Companion' : opt.br ? BRANDS[opt.br].n : opt.pow && LEG[opt.pow] ? ITEMS[LEG[opt.pow].id].n : opt.dot ? DOT[el] || 'Over time' : opt.src ? SPELLS.find(s => s.id === opt.src).n: this.dmyS || 'Other effects', q = this.dmyQ || (this.dmyQ = {t0:this.time, t:this.time, sum:0, by:{}, on:new Map()}); if (own) q.t = this.time; q.sum += d; q.by[n] = (q.by[n] || 0) + d; q.on.set(m, (q.on.get(m) || 0) + d); return d;
    },
    dmyNow() { const q = this.dmyQ; if (!q) return null; const s = Math.max(1, q.t - q.t0); return {s, d:Math.round(q.sum / s), o:Math.round(Math.max(...q.on.values()) / s), n:q.on.size}; },
    dmyEnd(cut) {
      const q = this.dmyQ, r = this.dmyNow(), p = this.p; if (!q) return; this.dmyQ = null; for (const m of this.mons) if (m.dum) { m.aggro = false; m.dot = null; m.hitE = null; } if (!cut || r.s >= DMY.min) p.combat = 0; if (r.s < DMY.min) return;
      const b = Object.entries(q.by).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([n, v]) => [n, Math.round(v / q.sum * 100)]).filter(b => b[1]), w = p.eq.weapon, was = p.dmy[0], x = {d:r.d, o:r.o, s:Math.round(r.s), l:p.lvl, u:p.ld && LOADS[p.ld.on] ? LOADS[p.ld.on].n : '', w:w ? this.itemName(w).slice(0, 50) : 'No weapon', b}; p.dmy.unshift(x); p.dmy.length = Math.min(p.dmy.length, DMY.keep); this.dmyT = this.time; this.dirty = true;
      const f = was && was.d ? Math.round((x.d / was.d - 1) * 100) : 0; if (!cut) this.event && this.event('sys', {t:`${x.d.toLocaleString('en-US')} damage per second`, l:[...(r.n > 1 ? [`${x.o.toLocaleString('en-US')} on one target`] : []), b.slice(0, 3).map(([n, v]) => `${n} ${v}%`).join(', '), ...(was ? [f ? `${Math.abs(f)}% ${f > 0 ? 'more' : 'less'} than your last try` : 'The same as your last try'] : ['See all your tries under Character, Progress'])], s:8000}); this.save();
    },
    tick(dt, ...a) { const r = o.tick.call(this, dt, ...a), q = this.dmyQ; if (q) { if (this.time - q.t > DMY.end || q.t - q.t0 >= DMY.max) this.dmyEnd(); else { const p = this.p; if (p.hp > 0 && this.zone && this.zone.safe) p.mp = Math.max(0, p.mp - (.7 + p.mag * .09) * 5 * dt * (p.mp < p.mmp ? 1 : 0)); } for (const m of this.mons) if (m.dum && (m.x !== m.sp.x || m.y !== m.sp.y) && this.free(m.sp.x, m.sp.y)) { this.occ.delete(this.map.i(m.x, m.y)); Object.assign(m, {x:m.sp.x, y:m.sp.y, px:m.sp.x, py:m.sp.y, mv:null}); this.occ.set(this.map.i(m.x, m.y), m); } } return r; }, // manan kommer tillbaka som ute i strid, annars blir siffran för hög
    wbTick() { o.wbTick.call(this); if (this.map.id === 'surface' && !this.dmyQ && this.mons.filter(m => m.dum).length < DMY.at.length) this.dmyPut(); },
    start(d) { this.dmyQ = null; const ok = n => Number.isFinite(n) && n >= 0, l = (Array.isArray(d.dmy) ? d.dmy : []).filter(x => x && [x.d, x.o, x.s, x.l].every(ok) && Array.isArray(x.b)).slice(0, DMY.keep).map(x => ({d:x.d, o:x.o, s:x.s, l:x.l, u:String(x.u || '').slice(0, 20), w:String(x.w || '').slice(0, 50), b:x.b.filter(b => Array.isArray(b) && typeof b[0] === 'string' && ok(b[1])).slice(0, 6).map(b => [b[0].slice(0, 50), b[1]])})); d.dmy = l; o.start.call(this, d); this.p.dmy = l; this.dmyPut(); },
    snap() { const s = o.snap.call(this); s.dmy = this.p.dmy || []; return s; },
    rebirth(c) { this.dmyQ = null; const r = o.rebirth.call(this, c); if (r) { this.p.dmy = []; this.dmyPut(); } return r; },
  });
}
if (typeof UI !== 'undefined' && typeof View !== 'undefined') {
  const prog = UI.progress, actor = View.actor;
  View.actor = function (a, s, time) {
    if (!a.dum) return actor.call(this, a, s, time); const h = a.hp; a.hp = a.mhp; actor.call(this, a, s, time); a.hp = h; if (a.sp.x !== DMY.at[1][0]) return; const T = this.T, X = (a.px + .5) * T - this.ox, Y = a.py * T - this.oy, q = G.dmyNow(); if (q) this.tag(`${q.d.toLocaleString('en-US')} per second`, X, Y - T * .42, '#ffe08a', 1.15); else if (cheb(a, G.p) < 6 && !(G.p.tgt && G.p.tgt.dum)) this.tag('Training Dummies', X, Y - 3 * this.k, '#c9b9a0');
  };
  UI.progress = function () {
    const l = G.p.dmy || [], n = x => x.toLocaleString('en-US'), x = l[0]; return prog.call(this) + `<h3>Training Dummies</h3>${x ? `<p class="mut">Your last try, ${x.s} seconds.</p><div class="recr">${x.b.map(([t, v]) => `<div><span>${esc(t)}</span><em></em><b>${v}%</b><i><u style="width:${v}%;background:#e08a4a"></u></i></div>`).join('')}</div><table class="ptb"><tr><th>Try</th><th>Per second</th><th>One target</th></tr>${l.map((q, i) => `<tr class="${q.d === Math.max(...l.map(q => q.d)) ? 'top' : ''}"><td>${i ? '' : 'Latest. '}${esc(q.w)}${q.u ? `, ${esc(q.u)}` : ''}</td><td>${n(q.d)}</td><td>${n(q.o)}</td></tr>`).join('')}</table>` : '<p class="mut">Hit the dummies in the training yard in Emberhold for a few seconds to see how much damage you do.</p>'}`;
  };
}
