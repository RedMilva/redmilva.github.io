// Väskan: fler platser att köpa, filter, och en fråga innan något ovanligt säljs.
// p.bx = antal köpta utbyggnader, följer med genom Rebirth
'use strict';
const BAG_ADD = 25, BAG_GOLD = [5000, 25000, 100000, 300000];
const BAG_F = [['', 'All'], ['w', 'Weapons'], ['a', 'Armor'], ['s', 'Sets'], ['o', 'Other']];
{
  const o = {}; for (const k of ['start', 'snap']) o[k] = G[k];
  Object.assign(G, {
    bagMax() { return BAG + BAG_ADD * (this.p.bx || 0); },
    bagCost() { return BAG_GOLD[this.p.bx || 0] || null; },
    bagBuy() { const p = this.p, c = this.bagCost(); if (!c || !this.home() || p.gold < c) return false; p.gold -= c; p.bx = (p.bx || 0) + 1; snd('coin'); snd('equip'); this.say(`Your bag now holds ${this.bagMax()} pieces of gear.`, '#ffe08a'); this.dirty = true; this.save(); return true; },
    bagKind(it) { const d = ITEMS[it.id]; return !this.bulky(it) ? 'o' : d.slot === 'weapon' ? 'w' : SLOTS_EQ.includes(d.slot) ? 'a' : 'o'; },
    sellAsk(it) { const d = it && ITEMS[it.id]; return !!d && !it.lk && !d.leg && !!(d.set || d.uniq); }, // det som är svårt att få tag på igen
    start(d) { o.start.call(this, d); this.p.bx = Math.max(0, Math.min(BAG_GOLD.length, Math.floor(+d.bx) || 0)); this.dirty = true; },
    snap() { const s = o.snap.call(this); s.bx = this.p.bx || 0; return s; },
  });
}
if (typeof UI !== 'undefined') {
  const act = UI.act, refresh = UI.refresh, render = UI.render, close = UI.close, open = UI.open;
  Object.assign(UI, {
    bagF:'', ask:null,
    bagShow() { const f = this.bagF; return G.p.inv.map((_, i) => i).filter(i => { const it = G.p.inv[i]; return !f || (f === 's' ? !!ITEMS[it.id].set : G.bagKind(it) === f); }); },
    bagChips() { return `<div class="bagf">${BAG_F.map(([k, n]) => `<button class="${this.bagF === k ? 'on' : ''}" data-a="bagf:${k}">${n}</button>`).join('')}</div>`; },
    bagMore() { const c = G.bagCost(); return c ? `<div class="row bagx">${ic('item/armour/animal_skin3', 32)}<p><b>Bigger bag</b><span>Room for ${BAG_ADD} more pieces of gear, ${G.bagMax() + BAG_ADD} in all. Follows you through Rebirth.</span></p>${btn(G.p.gold >= c ? 'bagbuy' : 'none', c.toLocaleString('en-US') + ' g', G.p.gold >= c ? 'go' : 'no')}</div>` : ''; },
    refresh() { refresh.call(this); const f = $('#bagf'), h = G.p && G.p.inv.length > 12 ? this.bagChips() : ''; if (!h && this.bagF) { this.bagF = ''; G.dirty = true; } if (f && h !== this.bagfH) { this.bagfH = h; f.innerHTML = h; } },
    // ---------- Frågan före försäljning. k = sell eller vault ----------
    askSell(k, i, all) { const it = k === 'vault' ? (G.p.vault || [])[i] : G.p.inv[i]; if (!G.sellAsk(it)) return false; this.ask = {k, it, all}; this.sel = -1; $('#tip').hidden = true; snd('click'); this.render(); $('#win .askbox .b')?.focus?.({preventScroll:true}); return true; },
    askHtml() {
      const it = this.ask.it, d = ITEMS[it.id]; return `<div class="askbg"><div class="askbox" role="alertdialog" aria-label="Sell this item?"><h3>Sell this ${d.set ? 'set piece' : 'unique item'}?</h3><div class="row">${ic(d.icon, 32)}<p><b style="color:${col(it)}">${G.itemName(it)}</b><span>${d.set ? `${SETS[d.set].n}, for ${CLASSES[SETS[d.set].of].n}s` : 'There is only one way to get it'}</span></p></div>${d.set ? `<p class="${G.sbHas(it.id) ? 'up' : 'bad'}">${G.sbHas(it.id) ? 'It stays in your set collection even if you sell it.' : 'It is not in your set collection yet.'}</p>` : ''}<div class="askb">${btn('askno', 'Keep it', 'go')}${btn('askyes', `Sell for ${G.sellPrice(it) * (this.ask.all ? it.n || 1 : 1)} g`)}</div></div></div>`;
    },
    render() { render.call(this); const b = this.ask && ['shop', 'chest'].includes(this.win) && $('#win .box'); if (b) b.insertAdjacentHTML('beforeend', this.askHtml()); else this.ask = null; },
    open(w, d) { this.ask = null; return open.call(this, w, d); },
    close(...a) { this.ask = null; return close.apply(this, a); },
    act(a, e) {
      const [k, v] = a.split(':'), q = this.ask;
      if (q) { this.ask = null; if (k === 'askyes') { const l = q.k === 'vault' ? G.p.vault || [] : G.p.inv, i = l.indexOf(q.it); if (i >= 0) q.k === 'vault' ? G.vaultSell(i) : G.sell(i, q.all); this.refresh(); return this.render(); } this.render(); if (k === 'askno' || k === 'close') { snd('click'); return; } }
      if (k === 'bagf') { this.bagF = v; this.sel = -1; $('#tip').hidden = true; snd('click'); G.dirty = true; this.refresh(); if (this.win === 'shop') this.render(); return; }
      if (k === 'bagbuy') { if (G.bagBuy()) { this.refresh(); this.render(); } return; }
      if (k === 'inv' && this.win === 'shop' && this.askSell('sell', +v, false) || k === 'sellto' && this.askSell('sell', +v, e && e.shiftKey) || k === 'vsell' && this.askSell('vault', +v)) return; return act.call(this, a, e);
    },
  });
}
