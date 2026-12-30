// Black Market: en främling i ett mörkt hörn av Emberhold med tre mycket dyra saker varje vecka.
// p.bm = {k:veckan, r:gånger man köpt nytt sortiment den veckan, l:[{t:'gear',it}|{t:'gem',k,l}|{t:'elx',id}|{t:'rec',r}|{t:'card',k}|{t:'ember',n}, alla med c:pris och s:såld]}
'use strict';
const BM = {lvl:15, gear:70, gem:[0, 6, 14, 40, 90], elx:14, rec:22, card:45, ember:9, again:12};
elixir('elxb', 'Midnight Bottle', 9, 9000, 1, 'item/potion/black', {xp:25, gold:50, dmg:15, spell:15}, '+25% XP, +50% gold, +15% weapon and spell damage'); ITEMS.elxb.t = 1800;
NPCS.shade = {n:'The Stranger', s:'mon/deep_elf_death_mage', win:'market', hi:'You did not see me, and I did not see how much gold you are carrying. Both of us are lying.'};
FOLK.push({id:'shade', tot:0, bm:1, x:40, y:72});
{
  const o = {}; for (const k of ['start', 'snap', 'townLook', 'wbTick', 'sip']) o[k] = G[k]; const w = n => Math.max(100, +n.toPrecision(2));
  Object.assign(G, {
    bmOpen() { const p = this.p; return !!p && (p.lvl >= BM.lvl || this.laps() > 0 && p.lvl >= 5); },
    bmTier() { const p = this.p, K = p.killed; return p.sw || K.captain && p.lvl >= WLVL ? this.worldTier(p.lvl) : K.ymmr ? 4 : K.architect ? 3 : K.dragon ? 2 : 0; },
    bmStock() { // en set-del, en gem över det man hittar själv, och något tredje
      const p = this.p, L = p.lvl, Q = L * L, l = [], g = this.setPiece(SET_SLOTS, this.bmTier(), L); if (g) { delete g.gm; l.push({t:'gear', it:g, c:w(Q * BM.gear)}); }
      const gl = Math.min(4, (L >= 45 ? 3 : L >= 30 ? 2 : L >= 18 ? 1 : 0) + 1); l.push({t:'gem', k:GEM_K[rint(0, GEM_K.length - 1)], l:gl, c:w(Q * BM.gem[gl])});
      const rec = RECIPES.filter(r => CRAFT.smed[+r[0]] <= this.tl('smith') + 1 && !p.rec.includes(r)), card = Object.values(COLLECT).flatMap(c => c.m || []).filter(k => MONSTERS[k]?.boss && p.kills[k] && this.cardRank(k) < 3), any = [{t:'elx', id:'elxb', c:w(Q * BM.elx)}, {t:'ember', n:10 + L, c:w(Q * BM.ember)}];
      if (rec.length) any.push({t:'rec', r:rec[rint(0, rec.length - 1)], c:w(Q * BM.rec)}); if (card.length) any.push({t:'card', k:card[rint(0, card.length - 1)], c:w(Q * BM.card)}); l.push(any[rint(0, any.length - 1)]); return l;
    },
    bmNow() { const p = this.p, k = this.dlyNow().k; if (!p.bm || p.bm.k !== k && !(p.bm.k > k)) p.bm = {k, r:0, l:this.bmStock()}; return p.bm; },
    bmAgain() { return w(this.p.lvl * this.p.lvl * BM.again * Math.pow(2, this.bmNow().r)); },
    bmMore() { const p = this.p, b = this.bmNow(), c = this.bmAgain(); if (!this.home() || p.gold < c) return false; p.gold -= c; b.r++; b.l = this.bmStock(); snd('coin'); this.dirty = true; this.save(); return true; },
    bmBuy(i) {
      const p = this.p, q = this.bmNow().l[i]; if (!q || q.s || !this.home()) return false; if (p.gold < q.c) { this.say('You cannot afford that.', '#ff9a8a'); return false; }
      if (q.t === 'gear' && !this.give(q.it)) { this.say('Your bag is full.', '#ff9a8a'); return false; } if (q.t === 'elx') this.give({id:q.id, n:1}); if (q.t === 'gem') this.addGem(q.k, q.l); if (q.t === 'ember') this.addMat('ember', q.n); if (q.t === 'rec') { if (p.rec.includes(q.r)) return false; p.rec.push(q.r); } if (q.t === 'card') this.addCard(q.k, p);
      p.gold -= q.c; q.s = 1; snd('coin'); snd('quest'); this.recalc(); this.titles(null); this.dirty = true; this.save(); return true;
    },
    townLook() { o.townLook.call(this); const m = this.maps.surface; if (!this.bmOpen()) m.npcs = m.npcs.filter(n => n.id !== 'shade'); },
    sip(it) { const t = ITEMS[it.id].t, r = o.sip.call(this, it); if (t && this.p.elx && this.p.elx.id === it.id) this.p.elx.t = t; return r; },
    wbTick() {
      o.wbTick.call(this); const p = this.p; if (!this.bmOpen()) return; if (!this.maps.surface.npcs.some(n => n.id === 'shade')) { this.townLook(); this.sys('A stranger in the corner', ['Somebody is standing in the southwest corner of Emberhold.', 'They sell three things a week, and none of them are cheap.']); }
      const was = p.bm && p.bm.k; if (was !== this.bmNow().k && was) this.say('The Black Market has new goods this week.', '#c9a0ff');
    },
    start(d) { o.start.call(this, d); const b = d.bm, ok = q => q && Number.isFinite(q.c) && (q.t === 'gear' ? q.it && ITEMS[q.it.id] : q.t === 'gem' ? GEMS[q.k] && q.l >= 0 && q.l < 5 : q.t === 'elx' ? ITEMS[q.id] : q.t === 'rec' ? RECIPES.includes(q.r) : q.t === 'card' ? MONSTERS[q.k] : q.t === 'ember'); this.p.bm = b && Array.isArray(b.l) && b.l.every(ok) ? b : null; this.townLook(); },
    snap() { const s = o.snap.call(this); s.bm = this.p.bm ? JSON.parse(JSON.stringify(this.p.bm)) : null; return s; },
  });
}
if (typeof UI !== 'undefined') {
  const act = UI.act;
  Object.assign(UI, {
    w_market() {
      const p = G.p, b = G.bmNow(), n = NPCS.shade, T = G.dlyNow().d, days = 7 - (T + 3) % 7, num = c => c.toLocaleString('en-US'), more = G.bmAgain();
      const row = (q, i) => { const d = q.t === 'gear' || q.t === 'elx' ? ITEMS[q.it ? q.it.id : q.id] : null, [icon, name, c, txt] = q.t === 'gear' ? [d.icon, G.itemName(q.it), col(q.it), this.short(d, q.it.up, q.it.r, q.it.il) + this.af(q.it, ', ', ', ', '') + ` <em>${SETS[d.set].n}${G.sbHas(q.it.id) ? '' : ', new for your collection'}</em>`] : q.t === 'gem' ? [`x/gem_${q.k}${q.l + 1}`, `${GEM_L[q.l]} ${GEMS[q.k].n}`, GEMS[q.k].c, 'Better than anything you find on your own right now'] : q.t === 'elx' ? [d.icon, d.n, '#ffb26b', d.d + ', for 30 minutes'] : q.t === 'rec' ? [ITEMS[G.recItem(q.r)].icon, 'Recipe: ' + ITEMS[G.recItem(q.r)].n, ORES[ORE_K[q.r[0]]].c, 'Hjalma can make it once the Smithy is good enough'] : q.t === 'card' ? [MONSTERS[q.k].s, 'Card: ' + MONSTERS[q.k].n, '#ffd35a', 'One more card for your collection'] : [MATS.ember.icon, q.n + ' Ember Shards', MATS.ember.c, 'Do not ask where they were burning'];
        return `<div class="row ${q.s ? 'low' : ''}">${ic(icon, 32)}<p><b style="color:${c}">${name}</b><span>${txt}</span>${q.t === 'gear' && !q.s ? this.cmpRow(q.it) : ''}</p>${q.s ? '<em class="ok">Sold</em>' : btn(p.gold >= q.c ? 'bmbuy:' + i : 'none', num(q.c) + ' g', p.gold >= q.c ? 'go' : 'no')}</div>`; };
      return this.box('Black Market', `<div class="chat">${ic(n.s, 64)}<p>${n.hi}</p></div><div class="tabs"><span class="mut">New goods in ${days} ${days > 1 ? 'days' : 'day'}</span><strong>${num(p.gold)} gold</strong></div>${b.l.map(row).join('')}`, btn('close', 'Close') + btn(p.gold >= more ? 'bmmore' : 'none', `Other goods, ${num(more)} g`, p.gold >= more ? '' : 'no'));
    },
    act(a, e) { const [k, v] = a.split(':'); if (k === 'bmbuy' ? G.bmBuy(+v) : k === 'bmmore' && G.bmMore()) { this.refresh(); return this.render(); } if (k === 'bmbuy' || k === 'bmmore') return; return act.call(this, a, e); },
  });
}
