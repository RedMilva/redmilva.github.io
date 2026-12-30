// Små bekvämligheter: köp flera, automatisk mana-dryck och en knapp för alla poäng.
// p.amp = drick mana under så här många procent, 0 = av. Hälsan går alltid före, eftersom dryckerna delar väntetid.
'use strict';
const BUY_FILL = 50;
{
  const o = {}; for (const k of ['tick', 'start', 'snap', 'buy']) o[k] = G[k];
  Object.assign(G, {
    tick(dt, ...a) {
      const r = o.tick.call(this, dt, ...a), p = this.p; if (p && p.amp && this.on && !this.vowOn('dry') && !this.dmyQ && p.hp > 0 && p.combat > 0 && p.mp < p.mmp * p.amp / 100 && !(p.cds.potion > 0) && this.count('mana') && !(this.count('heal') && p.hp < p.mhp * Math.max(.35, ((p.ap || 0) + 15) / 100))) this.quick('mp'); return r;
    },
    fillN(id) { const s = this.p.inv.find(i => i.id === id); return Math.max(0, BUY_FILL - (s ? s.n : 0)); },
    spendAll() { const a = this.p.pts, t0 = this.skPts(); if (a) this.spendRec(); const t = t0 ? this.learnRec() : 0; if (a || t) { snd('quest'); this.say(`Spent ${[a && `${a} attribute`, t && `${t} talent`].filter(Boolean).join(' and ')} ${a + t > 1 ? 'points' : 'point'}.`, '#ffe08a'); this.save(); } return a + t; },
    start(d) { o.start.call(this, d); this.p.amp = AUTOP.includes(d.amp) ? d.amp : 0; }, snap() { const s = o.snap.call(this); s.amp = this.p.amp || 0; return s; },
  });
}
if (typeof UI !== 'undefined') {
  const act = UI.act, shop = UI.w_shop, menu = UI.w_menu, char = UI.w_char, tree = UI.w_tree, row = UI.tdRow, both = () => G.p.pts > 0 && G.skPts() > 0;
  Object.assign(UI, {
    w_shop() { // drycker och annat som staplas kan köpas flera åt gången
      return shop.call(this).replace(/<button class="b[^"]*" data-a="buy:([\w]+)"[^>]*>.*?<\/button>/g, (m, id) => { const d = ITEMS[id]; if (!d || !d.stack || d.slot !== 'use') return m; const g = G.p.gold, f = G.fillN(id), b = (n, t) => btn(g >= G.price(id) * n ? `buyn:${id}*${n}` : 'none', `${t}<small>${(G.price(id) * n).toLocaleString('en-US')} g</small>`, g >= G.price(id) * n ? 'go' : 'no'); return `<span class="bym">${b(1, 'Buy 1')}${b(10, 'Buy 10')}${f && f !== 1 && f !== 10 ? b(f, `Fill to ${BUY_FILL}`) : ''}</span>`; });
    },
    w_menu() { const h = menu.call(this); return h.replace(/(<h3>Drink a Health Potion on its own<\/h3>.*?<div class="seg.*?<\/div>)/s, (m) => `${m}<h3>Drink a Mana Potion on its own</h3><p class="mut">In a fight, when your mana falls below this. Health always comes first.</p>${this.segs('am', AUTOP.map(n => [n, n ? n + '%' : 'Off']), G.p.amp || 0, 'w5')}`); },
    allBtn() { return both() ? `<div class="ofl"><span>${G.p.pts} attribute and ${G.skPts()} talent points</span>${btn('recall', 'Spend them all', 'go')}</div>` : ''; },
    w_char() { return char.call(this).replace(/(<p class="pts">.*?<\/p>)/, m => m + this.allBtn()); }, w_tree() { return tree.call(this).replace(/(<p class="pts">.*?<\/p>)/, m => m + this.allBtn()); },
    tdRow(r) { return r.a && r.t === 'Points to spend' ? `<div class="row tdr">${ic(r.i, 32)}<p><b>${r.t}</b><span>${r.s}</span></p><span class="tdb">${btn('recall', 'Spend all', 'go')}${btn(r.a[0], 'Choose')}</span></div>` : row.call(this, r); },
    act(a, e) {
      const [k, v] = a.split(':'); if (k === 'buyn') { const [id, n] = v.split('*'), y = $('#win .body')?.scrollTop; if (Object.hasOwn(ITEMS, id) && +n > 0) G.buy(id, Math.min(BUY_FILL, +n | 0)); this.refresh(); this.render(); if (y) $('#win .body').scrollTop = y; return; }
      if (k === 'am') { G.p.amp = +v; snd('click'); G.save(); return this.render(); } if (k === 'recall') { G.spendAll(); this.node = null; this.refresh(); return this.render(); } return act.call(this, a, e);
    },
  });
}
