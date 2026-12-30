// Hämta allt: alla färdiga belöningar med ett tryck. Zoom: hur nära spelplanen visas, sparas per enhet.
'use strict';
Object.assign(G, {
  // [{t:text, f:hämta, h:måste hämtas i Emberhold}]. Belöningar som kräver ett val (Runa, evolutioner, ägg) är aldrig med
  claims(all) {
    const p = this.p, D = p.dly, l = [], q = QUESTS[p.q];
    if (q && p.qa && !this.memo() && p.qn >= q.n) l.push({t:q.t, h:1, f:() => { this.questAction(); return true; }}); if (this.deepQ() === 'done') l.push({t:DEEPQ.t, h:1, f:() => this.deepAct()});
    for (const [who, b] of Object.entries(p.bty || {})) if (b && b.on && b.n >= b.need) l.push({t:NPCS[who].n, h:1, f:() => this.claimBounty(who)});
    if (D) { for (const b of [...D.l, D.w]) if (b && !b.got && this.dlyDone(b)) l.push({t:BK[b.k].t(b), f:() => this.dlyPay(b)}); if (this.dlyAll()) l.push({t:'All daily bounties', f:() => this.dlyBonus()}); }
    return all || this.home() ? l : l.filter(c => !c.h);
  },
  claimAll() { // hämtar allt som går och berättar vad det blev
    const p = this.p, tot = () => { let x = p.xp; for (let i = 1; i < p.lvl; i++) x += xpNeed(i); return x; }, x0 = tot(), g0 = p.gold, l0 = p.lvl, had = new Set(p.inv), names = [], tried = new Set(), N = n => n.toLocaleString('en-US');
    for (let i = 0; i < 20; i++) { const c = this.claims().find(c => !tried.has(c.t)); if (!c) break; tried.add(c.t); if (c.f()) names.push(c.t); } // dagens bonus blir klar först när de tre är hämtade
    if (!names.length) return 0; const it = p.inv.filter(i => !had.has(i) && SLOTS_EQ.includes(ITEMS[i.id].slot)), left = this.claims().length;
    this.sys(`${names.length} ${names.length > 1 ? 'rewards' : 'reward'} collected`, [`${N(tot() - x0)} XP and ${N(p.gold - g0)} gold.`, ...(p.lvl > l0 ? [`You are now level ${p.lvl}.`] : []), ...it.slice(0, 4).map(i => this.itemName(i)), ...(left ? ['Make room in your bag for the rest.'] : [])]); this.dirty = true; this.save(); return names.length;
  },
});
if (typeof UI !== 'undefined') {
  const ZOOM_KEY = 'askheim-zoom', ZOOM_N = ['Farthest', 'Far', 'Normal', 'Close', 'Closest'], o = {}; for (const k of ['act', 'key', 'refresh', 'w_today', 'w_town', 'w_menu', 'w_help']) o[k] = UI[k]; const size = View.resize;
  Object.assign(View, {
    zoomLoad() { let v = 2; try { const s = localStorage.getItem(ZOOM_KEY); if (s !== null && ZOOM_N[+s]) v = +s; } catch (e) {} this.zm = v; },
    zoomK(z) { // skalan för ett steg. Hela steg ger skarpast bild, halva används på vanliga skärmar där hela blir för stora
      const b = this.k0, st = b >= 4 ? 1 : .5, W = this.cv.width / 32, H = this.cv.height / 32, lo = Math.max(1, W / 33, H / 26), hi = Math.min(W, H) / 5.5; return z === 2 ? b : z < 2 ? Math.min(b, Math.max(b + (z - 2) * st, Math.ceil(lo * 2) / 2)) : Math.max(b, Math.min(b + (z - 2) * st, Math.floor(hi * 2) / 2));
    },
    resize(...a) { size.apply(this, a); if (this.zm === undefined) this.zoomLoad(); this.k0 = this.k; this.k = this.zoomK(this.zm); this.T = Math.round(this.k * 32); },
    zoom(z) { z = Math.max(0, Math.min(ZOOM_N.length - 1, z)); if (z === this.zm) return false; this.zm = z; try { localStorage.setItem(ZOOM_KEY, String(z)); } catch (e) {} this.resize(); return true; },
    zoomBy(d) { for (let z = this.zm + d; ZOOM_N[z]; z += d) if (this.zoomK(z) !== this.k) return this.zoom(z); return false; }, // hoppar över steg som inte syns på skärmen
  });
  Object.assign(UI, {
    clBtn() { const n = G.claims().length; return n ? `<div class="all">${btn('claimall', n > 1 ? `Collect all ${n} rewards` : 'Collect 1 reward', 'go')}</div>` : ''; },
    w_today(...a) { return o.w_today.apply(this, a).replace(/(<div class="body"[^>]*>)/, m => m + this.clBtn()); },
    w_town(...a) { return o.w_town.apply(this, a).replace(/(<div class="body"[^>]*>)/, m => m + this.clBtn()); },
    refresh(...a) { // samma knapp som för val: när inget val väntar visar den belöningarna, men bara hemma
      const dirty = G.dirty; o.refresh.apply(this, a); if (!dirty || !G.p) return; const e = $('#offer'), of = G.offer(), n = !of && G.on && G.home() ? G.claims().length : 0; e.classList.toggle('clm', !!n); e.dataset.a = n ? 'claimall' : 'offer'; if (n) { e.hidden = false; e.textContent = n > 1 ? `Collect ${n} rewards` : 'Collect your reward'; }
    },
    w_menu(...a) { const h = o.w_menu.apply(this, a); return this.mtab === 'set' ? h.replace('<h3>', () => `<h3>Zoom</h3>${this.segs('zoom', ZOOM_N.map((n, i) => [i, n]), View.zm, 'w5 wrs')}<p class="mut">${this.touch ? 'You can also pinch with two fingers on the game.' : 'You can also use the mouse wheel, or plus and minus.'}</p><h3>`) : h; },
    w_help(...a) { return o.w_help.apply(this, a).replace('</dl>', () => `<dt>Zoom</dt><dd>${this.touch ? 'Pinch with two fingers' : 'Mouse wheel, or plus and minus'}</dd></dl>`); },
    key(e) { const d = {'+':1, '-':-1, '=':1}[e.key] || {NumpadAdd:1, NumpadSubtract:-1}[e.code]; if (d && G.on && !this.win && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA/.test(e.target.tagName)) { View.zoomBy(d); return e.preventDefault(); } return o.key.call(this, e); },
    act(a, e) {
      const [k, v] = a.split(':'); if (k === 'claimall') { if (!G.p) return; G.claimAll(); G.dirty = true; this.refresh(); return this.win && this.render(); }
      if (k === 'zoom') { View.zoom(+v); snd('click'); const y = $('#win .body').scrollTop; this.render(); $('#win .body').scrollTop = y; return; } return o.act.call(this, a, e);
    },
    zoomBind() {
      const cv = View.cv, P = new Map(); let gap = 0, at = 0, roll = 0, wait = null, tm = 0; const fire = () => { clearTimeout(tm); const f = wait; wait = null; if (f && G.on && !this.win) G.tap(...f); }; cv.addEventListener('wheel', e => { e.preventDefault(); if (!G.on || this.win) return; roll += e.deltaY; if (Math.abs(roll) < 60 || performance.now() - at < 140) return; View.zoomBy(roll < 0 ? 1 : -1); roll = 0; at = performance.now(); }, {passive:false});
      const len = () => { const [a, b] = [...P.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
      // Två fingrar på spelplanen inom en halv sekund är ett nyp. Styrspaken plus ett tryck senare är det inte
      cv.addEventListener('pointerdown', e => {
        if (e.pointerType === 'mouse' || !G.on || this.win) return; const now = performance.now(); if (!P.size) at = now; P.set(e.pointerId, [e.clientX, e.clientY]); const two = P.size === 2 && now - at <= 500;
        if (!two) { if (this.joySide(e.clientX) && e.clientY > innerHeight * .55) return; fire(); e.stopImmediatePropagation(); SFX.unlock(); wait = View.toTile(e.clientX, e.clientY); tm = setTimeout(fire, 90); return; } // trycket väntar ett ögonblick, så att hjälten inte går när man nyper
        e.stopImmediatePropagation(); clearTimeout(tm); wait = null; gap = len(); this.jid = null; this.joy = [0, 0]; $('#joy').classList.remove('on'); $('#nub').style.transform = ''; const p = G.p; p.path = null; p.chase = false; G.dirty = true;
      }, true);
      addEventListener('pointermove', e => { if (!P.has(e.pointerId)) return; P.set(e.pointerId, [e.clientX, e.clientY]); if (!gap || P.size !== 2) return; const n = len(); if (n > gap * 1.22 || n < gap / 1.22) { View.zoomBy(n > gap ? 1 : -1); gap = n; } });
      for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (P.delete(e.pointerId)) { gap = 0; if (n === 'pointerup') fire(); } });
    },
  });
  const init = UI.init; UI.init = function (...a) { const r = init.apply(this, a); this.zoomBind(); return r; };
}
