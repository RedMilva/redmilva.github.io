'use strict';
// ---------- Vägen tillbaka efter en Scroll of Return, och egna markeringar på kartan ----------
// p.ret = {m, x, y, d?, r?} dit portalen leder (d och r: våning och runda i Djupet), p.pins = [{i, m, x, y, k, n}]
const RET_AT = COURT.p[6], PIN_MAX = 40, PIN_N = 18, PINS = [['!', 'Danger', '#ff6a55'], ['$', 'Treasure', '#ffd84a'], ['x', 'Hunting ground', '#7dff8a'], ['B', 'Boss', '#d59bff'], ['~', 'Water', '#8fd8ff'], ['?', 'Look here', '#f2ece0']];
const pinText = s => String(s).replace(/[<>"'&]/g, '').replace(/\s+/g, ' ').trim().slice(0, PIN_N);
{
  const o = {}; for (const k of ['drink', 'arrive', 'start', 'snap', 'rebirth', 'folSpec', 'wbTick', 'openPortal']) o[k] = G[k];
  Object.assign(G, {
    // ---------- Portalen ----------
    retFrom() { // platsen man lämnar, eller null där det inte finns någon väg tillbaka
      const p = this.p, M = this.map, a = p.dg && p.dg.at; if (M.id === 'dun') return a && !a.done ? {m:'dun', x:p.x, y:p.y} : null; if (M.id === 'deep') return {m:'deep', x:p.x, y:p.y, d:M.depth, r:p.run}; if (M.world || M.id === 'trial' || M.id === 'house' || !this.opened().includes(M.id) || M.id === 'surface' && placeOf(M, p.x, p.y) === 'askby') return null; return {m:M.id, x:p.x, y:p.y};
    },
    retOk(r = this.p.ret) {
      if (!r) return false; const a = this.p.dg && this.p.dg.at; if (r.m === 'dun') return !!a && !a.done && (!a.w || (this.dgDire() || {}).w === a.w); if (r.m === 'deep') return !!this.p.killed.dragon; return this.opened().includes(r.m);
    },
    retName(r = this.p.ret) { return r.m === 'dun' ? DUN[this.p.dg.at.k].n : r.m === 'deep' ? 'The Deep, floor ' + r.d : r.m === 'surface' ? zoneOf(this.maps.surface, r.x, r.y).n : ZONES[r.m][0]; },
    retPut() { // portalen vid torget finns bara när den leder någonstans
      const m = this.maps.surface; m.portals = m.portals.filter(t => !t.ret); if (this.p.ret && !this.retOk()) this.p.ret = null; if (this.p.ret) m.portals.push({x:RET_AT[0], y:RET_AT[1], to:'back', ret:1, sign:'Way back', s:'dngn/gateways/portal_rotated', n:'Way back'});
    },
    retGo() {
      const r = this.p.ret, p = this.p; if (!r || !this.retOk()) { this.p.ret = null; this.retPut(); this.say('The way back has closed.', '#ff9a8a'); return false; } const n = this.retName(r); p.ret = null; p.cast = null; this.retPut();
      if (r.m === 'dun') this.dgGo(p.dg.at.k, !!p.dg.at.w); else { if (r.m === 'deep') { p.run = r.r; this.maps.deep = buildDeep(r.d, r.r); } const M = this.maps[r.m]; this.enter(r.m, M.start.x, M.start.y); const s = !M.solid(r.x, r.y) && !this.occ.has(M.i(r.x, r.y)) && !M.portals.some(t => t.x === r.x && t.y === r.y) ? [r.x, r.y] : this.freeNear(r.x, r.y); if (s) this.jump(...s); snd('door'); }
      Object.assign(p, {ax:p.x, ay:p.y, am:this.map.id, stood:true}); this.addFx('effect/cloud_magic_trail#', p.x, p.y, .8); this.say(`You are back in ${n.replace(/^The /, 'the ')}. The portal closes behind you.`, '#ffe08a'); this.dirty = true; this.save(); return true;
    },
    openPortal(t) { return t.ret ? !!this.p.ret : o.openPortal.call(this, t); },
    drink(it) {
      const home = it && ITEMS[it.id] && ITEMS[it.id].home, r = home ? this.retFrom() : null, ok = o.drink.call(this, it); if (!home || !ok || this.map.id !== 'surface') return ok;
      if (r) { this.p.ret = r; this.retPut(); this.say(`A portal in the Gate Court leads back to ${this.retName().replace(/^The /, 'the ')}. It works once.`, '#9fe8ff'); this.save(); } return ok;
    },
    arrive() { const p = this.p; if (this.map.id === 'surface' && p.ret && p.x === RET_AT[0] && p.y === RET_AT[1] && !(p.ax === p.x && p.ay === p.y && p.am === 'surface')) { this.retGo(); return; } return o.arrive.call(this); },
    // ---------- Markeringarna ----------
    pinAdd(m, x, y, k = 5) { const p = this.p, M = this.maps[m]; if (!M || !M.in(x, y) || p.pins.length >= PIN_MAX) return null; const q = {i:p.pins.reduce((a, b) => Math.max(a, b.i), 0) + 1, m, x, y, k, n:''}; p.pins.push(q); this.save(); return q; },
    pinCut(i) { const p = this.p; p.pins = p.pins.filter(q => q.i !== i); if (p.fol && p.fol.k === 'pin' && +p.fol.i === i) p.fol = null; this.dirty = true; this.save(); },
    pinName(q) { return q.n || PINS[q.k][1]; },
    folSpec(f = this.p.fol) { if (!f || f.k !== 'pin') return o.folSpec.call(this, f); const q = (this.p.pins || []).find(q => q.i === +f.i); return q && this.opened().includes(q.m) ? {t:this.pinName(q), s:'Your marker', at:{map:q.m, x:q.x, y:q.y}} : null; },
    wbTick() { o.wbTick.call(this); const p = this.p, f = p.fol; if (!f || f.k !== 'pin') return; const q = p.pins.find(q => q.i === +f.i); if (q && q.m === this.map.id && cheb(q, p) <= 1) { p.fol = null; this.dirty = true; this.say(`You have reached your marker: ${this.pinName(q)}.`, '#7dff8a'); } },
    start(d) {
      const num = (...l) => l.every(Number.isInteger), r = d.ret, seen = new Set(), pins = (Array.isArray(d.pins) ? d.pins : []).filter(q => q && num(q.i, q.x, q.y, q.k) && PINS[q.k] && this.maps[q.m] && !seen.has(q.i) && seen.add(q.i) && this.maps[q.m].in(q.x, q.y)).slice(0, PIN_MAX).map(q => ({i:q.i, m:q.m, x:q.x, y:q.y, k:q.k, n:pinText(q.n || '')})); this.pinsNew = pins;
      const ret = r && num(r.x, r.y) && (r.m === 'deep' ? num(r.d, r.r) && r.d > 0 : r.m === 'dun' || Object.hasOwn(this.maps, r.m) && this.maps[r.m].in(r.x, r.y)) ? {...r} : null; o.start.call(this, {...d, ret, pins}); this.p.ret = ret; this.p.pins = pins; this.retPut(); this.dirty = true;
    },
    snap() { const s = o.snap.call(this), p = this.p; s.pins = (p.pins || []).map(q => ({...q})); s.ret = p.ret ? {...p.ret} : null; return s; },
    rebirth(c) { const pins = this.p.pins, r = o.rebirth.call(this, c); if (r) { this.p.ret = null; this.p.pins = pins; this.retPut(); this.save(); } return r; }, // markeringarna finns kvar, världen är densamma
  });
}
if (typeof UI !== 'undefined' && typeof WorldMap !== 'undefined') {
  const o = {map:UI.w_map, act:UI.act, open:UI.open, trv:UI.trvFoot}, W = {draw:WorldMap.draw, tapAt:WorldMap.tapAt, show:WorldMap.show}, mini = View.mini;
  const pin = (c, x, y, k, r, on) => { const [g, , col] = PINS[k]; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - r * .3, y - r * .9, x - r, y - r * 1.1, x - r, y - r * 1.9); c.arc(x, y - r * 1.9, r, Math.PI, 0); c.bezierCurveTo(x + r, y - r * 1.1, x + r * .3, y - r * .9, x, y); c.closePath(); c.lineWidth = r * .36; c.strokeStyle = on ? '#fff' : '#000'; c.stroke(); c.fillStyle = col; c.fill(); c.fillStyle = '#17100c'; c.font = `700 ${Math.round(r * 1.7)}px "Fira Sans",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(g, x, y - r * 1.85); c.textBaseline = 'alphabetic'; };
  const can = id => G.opened().includes(id);
  Object.assign(WorldMap, {
    putting:false, sel:null,
    show(id) { this.putting = false; this.sel = null; return W.show.call(this, id); },
    pinXY(q) { const cv = $('#wmap'), d = Math.min(2, devicePixelRatio || 1), s = this.s * d; return [(q.x + .5 - this.cx) * s + cv.width / 2, (q.y + .5 - this.cy) * s + cv.height / 2, d]; },
    draw() { W.draw.call(this); const cv = $('#wmap'); if (!cv || !this.s || !G.p.pins) return; const c = cv.getContext('2d'), l = G.p.pins.filter(q => q.m === this.id).sort((a, b) => a.y - b.y); for (const q of l) { const [x, y, d] = this.pinXY(q), on = q.i === this.sel; pin(c, x, y, q.k, (on ? 13 : 10) * d, on); if (q.n || on) { c.font = `700 ${12 * d}px "Fira Sans",sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 3.5 * d; c.strokeStyle = 'rgba(0,0,0,.85)'; c.strokeText(G.pinName(q), x, y + 13 * d); c.fillStyle = PINS[q.k][2]; c.fillText(G.pinName(q), x, y + 13 * d); } } },
    tapAt(cx, cy) {
      const cv = $('#wmap'), r = cv.getBoundingClientRect(), k = r.width / cv.width; let b = null, bd = 26; for (const q of G.p.pins.filter(q => q.m === this.id)) { const [x, y, d] = this.pinXY(q), w = Math.hypot(cx - r.left - x * k, cy - r.top - (y - 17 * d) * k); if (w < bd) { bd = w; b = q.i; } }
      if (this.putting) { const d = Math.min(2, devicePixelRatio || 1), s = this.s * d, x = Math.floor(((cx - r.left) / k - cv.width / 2) / s + this.cx), y = Math.floor(((cy - r.top) / k - cv.height / 2) / s + this.cy), q = G.pinAdd(this.id, x, y); if (!q) return; this.putting = false; this.sel = q.i; snd('equip'); return UI.pinDraw(); }
      if (b !== null) { this.sel = b; snd('click'); return UI.pinDraw(); } if (this.sel !== null) { this.sel = null; return UI.pinDraw(); } return W.tapAt.call(this, cx, cy);
    },
  });
  Object.assign(UI, {
    open(w, d) { if (w === 'map') { WorldMap.putting = false; WorldMap.sel = null; } return o.open.call(this, w, d); },
    pinBox() {
      const M = WorldMap, q = G.p.pins.find(q => q.i === M.sel); if (M.putting) return `<div class="pinp"><p>${this.touch ? 'Tap' : 'Click'} where you want your marker.</p>${btn('pinput', 'Cancel')}</div>`; if (!q) return '';
      return `<div class="pinp ed"><div class="pink">${PINS.map(([g, n, c], i) => `<button class="${i === q.k ? 'on' : ''}" style="--c:${c}" data-a="pink:${i}" aria-label="${n}" aria-pressed="${i === q.k}">${g}</button>`).join('')}</div><input id="pinn" maxlength="${PIN_N}" value="${esc(q.n)}" placeholder="${PINS[q.k][1]}" aria-label="Marker name" autocomplete="off"><div class="pinb">${btn('fol:pin*' + q.i, G.folIs('pin', q.i) ? 'Following' : 'Follow', G.folIs('pin', q.i) ? 'on fol' : '')}${btn('pincut:' + q.i, 'Remove')}${btn('pinok', 'Done', 'go')}</div></div>`;
    },
    pinDraw() { const e = $('#pinbox'); if (!e) return; e.innerHTML = this.pinBox(); const b = $('[data-a="pinput"].pinnew'); if (b) b.classList.toggle('on', WorldMap.putting); const t = $('#pinn'); if (t) t.addEventListener('input', () => { const q = G.p.pins.find(q => q.i === WorldMap.sel); if (q) { q.n = pinText(t.value); G.dirty = true; WorldMap.draw(); } }); WorldMap.draw(); },
    w_map() { const h = o.map.call(this); if (!can(WorldMap.id)) return h; setTimeout(() => this.pinDraw(), 0); return h.replace('<div class="mz">', () => `<div id="pinbox"></div><div class="mz"><button class="b pinnew" data-a="pinput" aria-label="Add a marker"><svg viewBox="0 0 20 24" width="20" height="24" aria-hidden="true"><path d="M10 23C8 16 2 15 2 9a8 8 0 0 1 16 0c0 6-6 7-8 14z" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M10 5.5v7M6.5 9h7" stroke="currentColor" stroke-width="2.2"/></svg></button>`); },
    act(a, e) {
      const [k, v] = a.split(':'), q = G.p && G.p.pins && G.p.pins.find(q => q.i === WorldMap.sel);
      if (k === 'pinput') { if (!WorldMap.putting && G.p.pins.length >= PIN_MAX) { snd('warn'); $('#pinbox').innerHTML = `<div class="pinp"><p>You can keep ${PIN_MAX} markers. Remove one first.</p></div>`; return; } WorldMap.putting = !WorldMap.putting; WorldMap.sel = null; snd('click'); return this.pinDraw(); }
      if (k === 'pink') { if (q) { q.k = +v; snd('click'); } return this.pinDraw(); } if (k === 'pincut') { G.pinCut(+v); WorldMap.sel = null; snd('click'); this.refresh(); return this.pinDraw(); } if (k === 'pinok') { WorldMap.sel = null; snd('click'); G.save(); return this.pinDraw(); }
      if (k === 'fol' && v.startsWith('pin*')) { G.follow('pin', +v.slice(4)); G.dirty = true; this.refresh(); return this.pinDraw(); } return o.act.call(this, a, e);
    },
  });
  View.mini = function (cv) { mini.call(this, cv); const M = G.map, p = G.p; if (!cv || !M || !p || !p.pins || !can(M.id)) return; const c = cv.getContext('2d'), n = 44, s = cv.width / n, ox = p.x - n / 2 + .5, oy = p.y - n / 2 + .5; for (const q of p.pins) if (q.m === M.id && Math.max(Math.abs(q.x - p.x), Math.abs(q.y - p.y)) < n / 2 - 1) pin(c, (q.x - ox + .5) * s, (q.y - oy + .5) * s, q.k, s * 1.3, false); };
}
