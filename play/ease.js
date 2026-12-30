// Bekvämlighet: ångra försäljning och textstorlek.
// p.sold = [{it, g}] med det senast sålda först, högst tio. Samma pris tillbaka. Stenar i utrustningen har redan gått till påsen.
'use strict';
const SOLD_MAX = 10, TEXT_KEY = 'askheim-text', TEXT_SIZE = [1, 1.15, 1.3, .88], MENU = {k:.82, min:.92}; // MENU: på dator är fönster och sidopanel mindre än spelplanens egen skala
{
  const o = {}; for (const k of ['sell', 'sellCommon', 'vaultSell', 'start', 'snap']) o[k] = G[k];
  Object.assign(G, {
    // Jämför väskan och kistan före och efter, så att alla sätt att sälja räknas
    noteSale(f) {
      const p = this.p, all = () => [...p.inv, ...(p.vault || [])], had = all().map(it => ({it, n:it.n, c:JSON.parse(JSON.stringify(it)), g:this.sellPrice(it)})), r = f(), left = new Set(all()), gone = [];
      for (const h of had) { const n = left.has(h.it) ? h.n - h.it.n : h.n; if (n > 0) { delete h.c.gm; gone.push({it:{...h.c, n}, g:h.g * n}); } }
      gone.sort((a, b) => a.g - b.g); // säljs mycket på en gång är det de dyraste sakerna som går att få tillbaka
      for (const s of gone) { const q = ITEMS[s.it.id].stack && p.sold.findIndex(x => x.it.id === s.it.id); if (q !== false && q >= 0) { const [x] = p.sold.splice(q, 1); s.it.n += x.it.n; s.g += x.g; } p.sold.unshift(s); }
      p.sold.length = Math.min(p.sold.length, SOLD_MAX); if (gone.length) this.dirty = true; return r;
    },
    sell(i, all) { return this.noteSale(() => o.sell.call(this, i, all)); }, sellCommon() { return this.noteSale(() => o.sellCommon.call(this)); }, vaultSell(i) { return this.noteSale(() => o.vaultSell.call(this, i)); },
    buyBack(i) {
      const p = this.p, s = p.sold[i]; if (!s || !this.home()) return false;
      if (p.gold < s.g) { this.say('You need more gold.', '#ff9a8a'); return false; } if (this.bulky(s.it) && this.bagFull()) { this.say('Your bag is full.', '#ff9a8a'); return false; }
      p.gold -= s.g; p.sold.splice(i, 1); const l = ITEMS[s.it.id].stack && p.inv.find(x => x.id === s.it.id); if (l) l.n += s.it.n; else p.inv.push(s.it); snd('coin'); this.say(`You bought back ${this.itemName(s.it)}.`, '#ffe08a'); this.dirty = true; this.save(); return true;
    },
    start(d) { o.start.call(this, d); this.p.sold = (Array.isArray(d.sold) ? d.sold : []).filter(s => s && s.it && Object.hasOwn(ITEMS, s.it.id) && s.it.n > 0 && Number.isFinite(s.g) && s.g > 0).slice(0, SOLD_MAX); },
    snap() { const s = o.snap.call(this); s.sold = JSON.parse(JSON.stringify(this.p.sold || [])); return s; },
  });
}
if (typeof UI !== 'undefined') {
  const shop = UI.w_shop, chest = UI.w_chest, menu = UI.w_menu, act = UI.act, layout = UI.layout, open = UI.open;
  Object.assign(UI, {
    soldAll:false,
    soldBox() {
      const l = G.p.sold; if (!l.length) return ''; const s = this.soldAll ? l : l.slice(0, 1);
      return `<section class="sold"><h3>Sold by mistake?</h3>${s.map(({it, g}, i) => `<div class="row">${ic(ITEMS[it.id].icon, 32)}<p><b style="color:${col(it)}">${G.itemName(it)}${it.n > 1 ? ' × ' + it.n : ''}</b><span>${this.short(ITEMS[it.id], it.up, it.r, it.il)}${this.af(it, ', ', ', ', '')}</span></p>${btn('buyback:' + i, `Buy back ${g} g`, G.p.gold >= g ? 'go' : 'no')}</div>`).join('')}${l.length > 1 ? btn('soldall', this.soldAll ? 'Show only the latest' : `Show ${l.length - 1} more`) : ''}</section>`;
    },
    w_shop() { const h = shop.call(this); return this.tab === 'sell' ? h.replace('<div class="bagf">', () => this.soldBox() + '<div class="bagf">') : h; },
    w_chest() { const h = chest.call(this); return G.home() ? h.replace('</p>', () => '</p>' + this.soldBox()) : h; },
    // ---------- Textstorlek ----------
    // --w är fönstrens storlek, --h texten på spelplanen och --s sidopanelen. --z är skärmens egen och rör inte knapparna man spelar med.
    textLoad() { let v = 0; try { v = +localStorage.getItem(TEXT_KEY) || 0; } catch (e) {} this.txt = TEXT_SIZE[v] ? v : 0; },
    layout() {
      layout.call(this); if (this.txt === undefined) this.textLoad(); const t = TEXT_SIZE[document.body.classList.contains('mob') && this.txt === 3 ? 0 : this.txt], R = document.documentElement.style, z = parseFloat(R.getPropertyValue('--z')) || 1, mob = document.body.classList.contains('mob'), W = innerWidth, H = innerHeight, m = Math.max(MENU.min, z * MENU.k);
      R.setProperty('--w', mob ? Math.max(1, Math.min(t, W / 300)) : Math.min(m * t, W / 640, H / 480));
      R.setProperty('--h', z * t); R.setProperty('--s', mob ? 1 : Math.min(m * t, H / 740, W / 1000)); View.txt = t; document.body.classList.toggle('txl', mob && t > 1);
    },
    w_menu() { const h = menu.call(this); return this.mtab === 'set' ? h.replace('<h3>', () => `<h3>Text size</h3>${this.segs('txt', [...(document.body.classList.contains('mob') ? [] : [[3, 'Small']]), [0, 'Normal'], [1, 'Large'], [2, 'Largest']], document.body.classList.contains('mob') && this.txt === 3 ? 0 : this.txt, document.body.classList.contains('mob') ? 'w3' : 'w4')}<h3>`) : h; },
    open(w, d) { this.soldAll = false; return open.call(this, w, d); },
    act(a, e) {
      const [k, v] = a.split(':');
      if (k === 'buyback') { G.buyBack(+v); this.refresh(); return this.render(); } if (k === 'soldall') { this.soldAll = !this.soldAll; snd('click'); return this.render(); }
      if (k === 'txt') { this.txt = TEXT_SIZE[+v] ? +v : 0; try { localStorage.setItem(TEXT_KEY, String(this.txt)); } catch (e) {} snd('click'); this.layout(); View.resize?.(); return this.render(); }
      return act.call(this, a, e);
    },
  });
}
