// Reroll hos Hjalma: slumpa om en bonus på ett föremål. Man ser den nya bonusen och väljer sedan gammal eller ny. Priset stiger för varje försök på samma föremål.
// På föremålet: ro = antal försök, rp = [plats, sort, värde] som väntar på ett val
'use strict';
const RR = {smith:2, per:60, up:1.25, cap:400};
Object.assign(G, {
  rrCan(it) { return !!it && !!it.af && it.af.length > 0 && !ITEMS[it.id].leg && SLOTS_EQ.includes(ITEMS[it.id].slot); },
  rrList() { const p = this.p; return [...Object.keys(SLOTS).map(s => p.eq[s]), ...p.inv].filter(it => this.rrCan(it)); },
  rrLvl(it) { return Math.max(8, it.il || ITEMS[it.id].lvl || 1); },
  rrCost(it) { return Math.round(this.rrLvl(it) * RR.per * Math.min(RR.cap, Math.pow(RR.up, it.ro || 0)) / 10) * 10; },
  rrKinds(it, i) { const d = ITEMS[it.id], m = MAIN[this.p.cls], own = it.af.filter((_, j) => j !== i).map(a => a[0]); return Object.keys(AFFIX).filter(k => !own.includes(k) && (k !== 'haste' || d.slot === 'weapon' || d.slot === 'boots') && (!['str', 'agi', 'mag'].includes(k) || k === m) && (k !== 'mp' || CASTER(this.p.cls))); },
  rrRange(it, k) { const f = AFFIX[k].v(it.il || ITEMS[it.id].lvl) * (1 + (it.r || 0) * .08); return [Math.max(1, Math.round(f * .9)), Math.max(1, Math.round(f * 1.25))]; },
  reroll(it, i) {
    const p = this.p; if (!this.home() || this.tl('smith') < RR.smith || !this.rrList().includes(it) || !it.af[i] || it.rp) return false; const c = this.rrCost(it); if (p.gold < c) { this.say('You cannot afford that.', '#ff9a8a'); return false; }
    const l = this.rrKinds(it, i), [k0, v0] = it.af[i]; let k, v; for (let n = 0; n < 9 && (!k || k === k0 && v === v0); n++) { k = l[rint(0, l.length - 1)]; const [a, b] = this.rrRange(it, k); v = rint(a, b); }
    p.gold -= c; it.ro = (it.ro || 0) + 1; it.rp = [i, k, v]; snd('forge'); this.dirty = true; this.save(); return true;
  },
  rrTake(it, yes) { if (!it || !it.rp) return false; const [i, k, v] = it.rp; delete it.rp; if (yes && it.af[i]) { it.af[i] = [k, v]; const p = this.p, h = p.mhp; this.recalc(); p.hp = Math.min(p.mhp, p.hp + Math.max(0, p.mhp - h)); snd('equip'); } else snd('click'); this.dirty = true; this.save(); return true; },
});
if (typeof UI !== 'undefined') {
  const act = UI.act, bon = (k, v) => k === MAIN[G.p.cls] ? `<strong class="ms">${AFFIX[k].t(v)}</strong>` : AFFIX[k].t(v);
  Object.assign(UI, {
    rerollTab() {
      const p = G.p; if (G.tl('smith') < RR.smith) return `<p class="mut">Hjalma can swap one bonus on your gear for another. The Smithy must be level ${RR.smith} first.</p>${btn('win:town', 'Rebuild Emberhold', 'go')}`;
      const l = G.rrList(), it = l.includes(this.rr) ? this.rr : null; if (!it) return `<p class="mut">Pick a piece, then the bonus you want to replace. Each try on the same piece costs a little more.</p>${l.map((q, i) => `<div class="row">${ic(ITEMS[q.id].icon, 32)}<p><b style="color:${col(q)}">${G.itemName(q)}</b><span>${q.af.map(([k, v]) => bon(k, v)).join(', ')}</span></p>${btn('rrpick:' + i, q.rp ? 'Decide' : 'Choose', q.rp ? 'go' : '')}</div>`).join('') || '<p>You have no gear with bonuses yet.</p>'}`;
      const c = G.rrCost(it), ok = p.gold >= c, head = `<div class="made" style="--c:${col(it)}">${ic(ITEMS[it.id].icon, 48)}<div><b style="color:${col(it)}">${G.itemName(it)}</b><p class="mut">${it.ro ? `Rerolled ${it.ro} ${it.ro > 1 ? 'times' : 'time'}` : 'Never rerolled'}</p></div></div>`;
      if (it.rp) { const [i, k, v] = it.rp, o = it.af[i]; return `${head}<h3>Which one do you keep?</h3><div class="rrc"><button class="b" data-a="rrtake:0"><small>Old</small>${bon(...o)}</button><button class="b go" data-a="rrtake:1"><small>New</small>${bon(k, v)}</button></div><p class="mut">The other bonuses stay as they are.</p>`; }
      return `${head}<p>Each try costs <b class="${ok ? 'up' : 'dn'}">${c} gold</b> right now. You see the new bonus before you decide.</p>${it.af.map(([k, v], i) => { const [a, b] = G.rrRange(it, k); return `<div class="row"><p><b>${bon(k, v)}</b><span>${v >= b ? 'As good as it gets' : `Can be ${a} to ${b}`}</span></p>${btn(ok ? 'rrgo:' + i : 'none', 'Reroll', ok ? 'go' : 'no')}</div>`; }).join('')}<div class="all">${btn('rrpick:-1', 'Back to your gear')}</div>`;
    },
    act(a, e) {
      const [k, v] = a.split(':'); if (k === 'rrpick') { this.rr = +v < 0 ? null : G.rrList()[+v]; snd('click'); this.render(); $('#win .body').scrollTop = 0; return; } if (k === 'rrgo') { G.reroll(this.rr, +v); this.refresh(); return this.render(); } if (k === 'rrtake') { G.rrTake(this.rr, v === '1'); this.refresh(); return this.render(); }
      if (k === 'tab') this.rr = null; return act.call(this, a, e);
    },
  });
}
