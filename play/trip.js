'use strict';
// ---------- Hem till Emberhold: fyll på drycker med ett tryck, och en sammanfattning av turen ----------
// p.fill = {hp, mp, home, au}: hur många man vill ha, och om det sker av sig självt. p.trip = turen just nu, p.last = den förra, p.trs = visa inte
const FILL = {hp:[0, 10, 25, 50, 100], mp:[0, 10, 25, 50, 100], home:[0, 1, 2, 5]}, FILL_F = {hp:'heal', mp:'mana', home:'home'}, FILL_0 = {hp:25, mp:10, home:2, au:0}, FILL_MAX = .25; // av sig självt går högst en fjärdedel av guldet åt
const fillTxt = l => l.filter(q => q.n).map(q => `${q.n} ${q.k === 'home' && q.n > 1 ? 'Scrolls of Return' : ITEMS[q.id].n + (q.n > 1 ? 's' : '')}`).join(', ');
const TRIP = {t:90, k:5, gear:6}, TRIP_N = ['t', 'x', 'g', 'k', 'l0', 'n', 'c', 'd'];
{
  const o = {}; for (const k of ['gainXp', 'give', 'kill', 'die', 'addCard', 'wbTick', 'start', 'snap', 'rebirth', 'today']) o[k] = G[k];
  Object.assign(G, {
    // ---------- Påfyllning ----------
    fillId(k) { const l = this.sells('witch').filter(id => ITEMS[id][FILL_F[k]] && !(ITEMS[id].lvl > this.p.lvl)); return l.sort((a, b) => ITEMS[b].price - ITEMS[a].price)[0]; },
    fillList(max = this.p.gold) { // vad som köps för guldet: hälsa och skriftrullar först
      const l = []; let g = max; for (const k of ['hp', 'home', 'mp']) { const id = this.fillId(k); if (!id) continue; const s = this.p.inv.find(i => i.id === id), need = Math.max(0, this.p.fill[k] - (s ? s.n : 0)); if (!need) continue; const n = Math.min(need, Math.floor(g / this.price(id))); g -= n * this.price(id); l.push({k, id, need, n, c:n * this.price(id)}); } return l;
    },
    fillGo(max) { if (!this.atHome()) return 0; const l = this.fillList(max).filter(q => q.n), c = l.reduce((a, q) => a + q.c, 0); if (!c) return 0; for (const q of l) this.buy(q.id, q.n); this.say(`Restocked ${fillTxt(l)} for ${c.toLocaleString('en-US')} gold.`, '#7dff8a'); this.save(); return c; },
    // ---------- Turen ----------
    atHome() { return this.map.id === 'house' || this.home(); },
    tripNow() { const p = this.p; if (!p.trip && this.on && !this.atHome()) p.trip = {t:0, x:0, g:0, k:0, l0:p.lvl, n:0, c:0, d:0, w:[]}; return p.trip; },
    gainXp(n, m) { const t = this.on && n > 0 && this.tripNow(); if (t) t.x += n; return o.gainXp.call(this, n, m); },
    give(it) { const r = o.give.call(this, it); if (!r || !this.on) return r; const t = it.id === 'gold' ? this.tripNow() : this.nwOn && this.bulky(it) && this.tripNow(); if (t) { if (it.id === 'gold') t.g += it.n; else { t.n++; t.w.push([this.itemName(it).slice(0, 50), it.r || 0, it.id]); t.w.sort((a, b) => b[1] - a[1]); t.w.length = Math.min(t.w.length, TRIP.gear); } } return r; },
    kill(m) { const t = this.on && !m.minion && this.tripNow(); if (t) t.k++; return o.kill.call(this, m); },
    addCard(k, m) { const t = this.tripNow(); if (t) t.c++; return o.addCard.call(this, k, m); },
    die(m) { const p = this.p, n = p.deaths, r = o.die.call(this, m), t = this.p.trip; if (t && p.deaths > n) t.d++; return r; },
    wbTick() {
      o.wbTick.call(this); const p = this.p; if (!this.on || p.hp <= 0) return; if (!this.atHome()) { this.tripNow().t++; return; } const t = p.trip; if (!t) return; p.trip = null; this.dirty = true; const c = p.fill.au ? this.fillGo(Math.floor(p.gold * FILL_MAX)) : 0; if (t.t < TRIP.t || t.k < TRIP.k) return;
      p.last = {...t, l1:p.lvl, f:c}; const N = n => Math.round(n).toLocaleString('en-US'), up = p.lvl - t.l0, b = t.w[0]; if (!p.trs) this.event && this.event('sys', {t:'Welcome home', l:[`${N(t.x)} XP${up > 0 ? ` and ${up} ${up > 1 ? 'levels' : 'level'}` : ''} in ${mins(t.t)}`, `${N(t.g)} gold, ${N(t.k)} kills${t.c ? `, ${t.c} ${t.c > 1 ? 'cards' : 'card'}` : ''}`, ...(b ? [`${t.n} ${t.n > 1 ? 'pieces' : 'piece'} of gear, best: ${b[0]}`] : [])], s:8000}); this.save();
    },
    start(d) {
      const num = t => t && typeof t === 'object' && TRIP_N.every(k => Number.isFinite(t[k]) && t[k] >= 0) && Array.isArray(t.w) ? {...Object.fromEntries(TRIP_N.map(k => [k, t[k]])), w:t.w.filter(w => Array.isArray(w) && typeof w[0] === 'string' && RARITY[w[1]] && Object.hasOwn(ITEMS, w[2])).slice(0, TRIP.gear), ...(Number.isFinite(t.l1) ? {l1:t.l1, f:+t.f || 0} : {})} : null;
      const f = d.fill || {}, fill = Object.fromEntries([...Object.keys(FILL).map(k => [k, FILL[k].includes(f[k]) ? f[k] : FILL_0[k]]), ['au', f.au ? 1 : 0]]), trip = num(d.trip), last = num(d.last), trs = d.trs ? 1 : 0; d = {...d, fill, trip, last, trs}; this.p && (this.p.fill = fill); o.start.call(this, d); Object.assign(this.p, {fill, trip, last, trs});
    },
    snap() { const s = o.snap.call(this), p = this.p; return Object.assign(s, {fill:{...p.fill}, trip:p.trip ? {...p.trip} : null, last:p.last || null, trs:p.trs || 0}); },
    rebirth(c) { const {fill, trs} = this.p, r = o.rebirth.call(this, c); if (r) { Object.assign(this.p, {fill, trs, trip:null, last:null}); this.save(); } return r; },
    today() { const l = o.today.call(this); if (!this.atHome()) return l; const q = this.fillList(), n = q.reduce((a, b) => a + b.need, 0), c = q.reduce((a, b) => a + b.c, 0); if (c) l.unshift({g:'now', i:ITEMS[q[0].id].icon, t:'Restock for the next trip', s:`${fillTxt(q)}, ${c.toLocaleString('en-US')} gold`, a:['restock', 'Restock']}); return l; },
  });
}
if (typeof UI !== 'undefined') {
  const o = {act:UI.act, shop:UI.w_shop, progress:UI.progress, menu:UI.w_menu};
  Object.assign(UI, {
    fillBox() {
      const p = G.p, l = G.fillList(), c = l.reduce((a, q) => a + q.c, 0), full = !l.length, short = l.some(q => q.n < q.need), row = (k, n) => { const id = G.fillId(k), s = id && p.inv.find(i => i.id === id); return id ? `<div class="flr">${ic(ITEMS[id].icon, 28)}<p><b>${ITEMS[id].n}</b><span>You have ${s ? s.n : 0}. Keep this many:</span></p>${this.segs('fill', FILL[k].map(v => [k + '*' + v, v || 'Off']), k + '*' + p.fill[k], 'w' + FILL[k].length)}</div>` : ''; };
      return `<div class="fil">${btn(c ? 'restock' : 'none', full ? 'You are fully stocked' : c ? `Restock${short ? ' what you can afford' : ''}<small>${fillTxt(l)}: ${c.toLocaleString('en-US')} g</small>` : 'You cannot afford to restock', c ? 'go' : 'no')}<button class="b flt" data-a="fillopen" aria-expanded="${!!this.fOpen}">${this.fOpen ? 'Hide choices' : 'Choose how many'}</button>${this.fOpen ? row('hp') + row('mp') + row('home') + `<div class="flr"><p><b>Restock when I come home</b><span>Uses at most a quarter of your gold</span></p>${this.segs('fillau', [[1, 'On'], [0, 'Off']], p.fill.au, 'w2')}</div>` : ''}</div>`;
    },
    w_shop() { const h = o.shop.call(this); return this.data === 'witch' && !['sell'].includes(this.tab) ? h.replace(/<strong>[^<]*<\/strong><\/div>/, m => m + this.fillBox()) : h; },
    w_menu() { const h = o.menu.call(this); return this.mtab === 'set' ? h.replace(/(<h3>Drink a Health Potion on its own<\/h3>)/, m => `<h3>Summary when you come home</h3><p class="mut">What you earned since you left Emberhold.</p>${this.segs('trs', [[0, 'On'], [1, 'Off']], G.p.trs || 0, 'w2')}${m}`) : h; },
    progress() {
      const t = G.p.last, N = n => Math.round(n).toLocaleString('en-US'), h = o.progress.call(this); return (t ? `<h3>Your last trip</h3><p class="mut">${mins(t.t)} away from Emberhold.${t.l1 > t.l0 ? ` Level ${t.l0} to ${t.l1}.` : ''}${t.d ? ` You died ${t.d > 1 ? t.d + ' times' : 'once'}.` : ''}</p><div class="prg"><div><b>${N(t.x)}</b><span>XP</span></div><div><b>${N(t.g)}</b><span>Gold found</span></div><div><b>${N(t.k)}</b><span>Kills</span></div></div>${t.w.length ? `<div class="trw">${t.w.map(([n, r, id]) => `<span>${ic(ITEMS[id].icon, 24)}<b style="color:${RARITY[r].c}">${esc(n)}</b></span>`).join('')}${t.n > t.w.length ? `<span class="mut">and ${t.n - t.w.length} more</span>` : ''}</div>` : ''}` : '') + h;
    },
    act(a, e) {
      const [k, v] = a.split(':'), again = () => { const y = $('#win .body')?.scrollTop; this.refresh(); this.render(); if (y && $('#win .body')) $('#win .body').scrollTop = y; };
      if (k === 'restock') { G.fillGo(); return again(); } if (k === 'fillopen') { this.fOpen = !this.fOpen; snd('click'); return again(); } if (k === 'trs') { G.p.trs = +v; snd('click'); G.save(); return again(); }
      if (k === 'fillau') { G.p.fill.au = +v; snd('click'); G.save(); return again(); } if (k === 'fill') { const [q, n] = v.split('*'); if (FILL[q] && FILL[q].includes(+n)) G.p.fill[q] = +n; snd('click'); G.save(); return again(); } return o.act.call(this, a, e);
    },
  });
}
