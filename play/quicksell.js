// Sälj direkt från väskan: var som helst, för hälften av priset i Emberhold. Samma flik som i butiken, med lås, fråga och ångra.
// Säger också till när väskan nästan är full, och låter viktiga fynd ligga kvar på marken så länge den är full.
'use strict';
const QS = {half:.5, warn:.1, chip:.05, rare:3};
NPCS.bagsell = {n:'Sell from your bag', hi:''};
{
  const o = {}; for (const k of ['sellPrice', 'buyBack', 'wbTick', 'start']) o[k] = G[k];
  Object.assign(G, {
    qsOpen() { return typeof UI !== 'undefined' && UI.win === 'shop' && UI.data === 'bagsell'; },
    qsFar() { return this.qsOpen() && !this.home(); }, // utanför Emberhold gäller halva priset
    sellPrice(it) { const g = o.sellPrice.call(this, it); return this.qsFar() ? Math.max(1, Math.round(g * QS.half)) : g; },
    buyBack(i) { if (!this.qsFar()) return o.buyBack.call(this, i); const h = this.home; this.home = () => true; try { return o.buyBack.call(this, i); } finally { this.home = h; } },
    bagLeft() { return this.bagMax() - this.bagUsed(); },
    keeps(it) { const d = ITEMS[it.id]; return !!d && ((it.r || 0) >= QS.rare || !!(d.set || d.uniq || d.leg) || this.wants(it.id)); },
    start(d) { this.qsTold = 0; return o.start.call(this, d); },
    wbTick(...a) {
      const r = o.wbTick.apply(this, a), n = this.bagLeft(), M = this.bagMax(); if (n > M * QS.warn * 2) this.qsTold = 0; const st = n <= 0 ? 2 : n <= M * QS.warn ? 1 : 0;
      if (st > (this.qsTold || 0) && !this.home()) { this.qsTold = st; snd('warn'); this.sys(st > 1 ? 'Your bag is full' : 'Your bag is almost full', [st > 1 ? 'Gear you find now stays on the ground. The best of it waits for you.' : `Room for ${n} more ${n > 1 ? 'pieces' : 'piece'} of gear.`, 'You can sell straight from your bag for half the price.']); }
      if (n <= 0) for (const l of this.loot.values()) if (l.items.some(it => this.keeps(it))) l.t = this.time; return r;
    },
  });
}
if (typeof UI !== 'undefined') {
  const o = {}; for (const k of ['w_shop', 'act', 'refresh', 'bgDraw']) o[k] = UI[k];
  Object.assign(UI, {
    w_shop(...a) {
      if (this.data !== 'bagsell') return o.w_shop.apply(this, a); this.tab = 'sell'; const far = !G.home(), n = Math.max(0, G.bagLeft());
      let h = o.w_shop.apply(this, a).replace(/<p class="mut"><\/p><div class="tabs">.*?<\/div>/s, () => `<div class="qsh"><p>${far ? 'Out here you get <b>half the price</b>. In Emberhold you get all of it.' : 'You are in Emberhold, so you get the full price.'}</p><strong>${G.p.gold.toLocaleString('en-US')} g</strong></div><p class="mut">Room for ${n} more ${n === 1 ? 'piece' : 'pieces'} of gear.</p>`);
      return far ? h.replace(/<div class="row bagx">.*?<\/div>/s, '') : h;
    },
    bgDraw() { const was = this.bgHtml; o.bgDraw.call(this); if (this.bgHtml === was) return; const e = $('#bagq'); if (!e.querySelector('[data-a=qsell]')) e.lastElementChild.insertAdjacentHTML('beforebegin', '<button class="b" data-a="qsell">Sell</button>'); },
    refresh(...a) {
      const dirty = G.dirty; o.refresh.apply(this, a); if (!dirty || !G.p) return; const n = G.bagLeft(), hot = n <= G.bagMax() * QS.warn, b = document.querySelector('#bagq [data-a=qsell]'), e = $('#offer'), chip = G.on && !G.home() && n <= G.bagMax() * QS.chip && (e.hidden || e.dataset.a === 'qsell'); if (b) b.classList.toggle('hot', hot);
      e.classList.toggle('bagf', chip); if (chip) { e.dataset.a = 'qsell'; e.hidden = false; e.textContent = n > 0 ? `Bag almost full, ${n} left. Sell` : 'Bag full. Sell'; }
    },
    act(a, e) { if (a !== 'qsell') return o.act.call(this, a, e); if (!G.on) return; snd('click'); $('#side').classList.remove('open'); this.tab = 'sell'; this.open('shop', 'bagsell'); },
  });
}
