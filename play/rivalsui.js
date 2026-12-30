// Rivalernas fönster och utseende: samtalet, mötet vid världsbossen, topplistan och figurerna på kartan
'use strict';
{
  const rows = View.abRows;
  Object.assign(View, {
    rvDoll(i) { // sys ihop en gång per level
      const L = G.p ? G.rvLvl(i) : 1, D = this.rvD || (this.rvD = []), d = D[i] || (D[i] = {c:Object.assign(document.createElement('canvas'), {width:32, height:32})}); if (d.l !== L && atlasImg.complete) { d.l = L; d.p = {look:RV_L[i].look, eq:rvEq(i, L)}; this.dressUp(d.p, d.c); } return d.c;
    },
    rvFig(i, X, Y, pic) { const c = this.c, T = this.T, cv = this.rvDoll(i); this.blob(X + T / 2, Y + T * .94, T * .3, T * .08, 'rgba(0,0,0,.3)'); c.drawImage(typeof pic === 'string' ? this.figFrame(cv, pic, -1) : pic, 0, 0, 32, 32, X, Y, T, T); }, // pic = riktning eller en färdig ruta
    abRows(put, ya, yb, time, dt) {
      rows.call(this, put, ya, yb, time, dt); const h = G.rvH; if (!h) return; put(Math.max(ya, Math.min(yb, Math.round(h.py))), () => { const T = this.T, P = this.pose(h, time), X = Math.round(h.px * T - this.ox + P.x), Y = Math.round(h.py * T - this.oy + P.y); this.rvFig(h.i, X, Y, this.figNow(h, this.rvDoll(h.i))); this.tag(RV_L[h.i].n.split(' ')[0], X + T / 2, Y - 3 * this.k, RV_L[h.i].c); });
    },
  });
}
{
  const o = {}; for (const k of ['on', 'act', 'render', 'w_menu', 'refresh']) o[k] = UI[k];
  const fig = (i, z = 64) => `<canvas class="rvc" data-rv="${i}" width="32" height="32" style="width:${z}px;height:${z}px"></canvas>`, nth = n => n + (['th', 'st', 'nd', 'rd'][n % 10 > 3 || n > 10 && n < 14 ? 0 : n % 10]);
  Object.assign(UI, {
    on(n, d) { if (n === 'rvmeet') { if (!this.win) { this.rvAt = performance.now(); this.open('rvmeet'); } return; } return o.on.call(this, n, d); },
    rvPaint() { for (const c of document.querySelectorAll('#win [data-rv]')) { const x = c.getContext('2d'); x.clearRect(0, 0, 32, 32); x.drawImage(View.rvDoll(+c.dataset.rv), 0, 0); } for (const c of document.querySelectorAll('#win [data-me]')) { const x = c.getContext('2d'); x.clearRect(0, 0, 32, 32); x.drawImage(View.doll, 0, 0); } },
    render(...a) { const r = o.render.apply(this, a); if (['rival', 'rivals', 'rvmeet'].includes(this.win)) this.rvPaint(); return r; },
    rvRew(i) { const p = G.p; return G.rvToday(i) ? `Win for ${rvF(p.lvl * RV.gold)} gold, ${RV.ember} Ember Shards and ${Math.round(RV.xp * 100)}% of a level.` : 'You have beaten them today. You can still duel for the fun of it.'; },
    w_rival() {
      const i = RV_L.findIndex(r => r.id === this.data), R = RV_L[i]; if (!R || !G.rvOpen()) return this.box('Nobody here', '<p>They have already left.</p>'); const r = G.p.rv.r[i], n = this.rvs = (this.rvs || 0) + 1, no = G.rvNo(i), me = G.rvBoard(), at = me.findIndex(q => q.i === i) + 1;
      return this.box(R.n, `<div class="chat">${fig(i)}<p>${R.hi[n % R.hi.length]}</p></div><section class="wld" style="--c:${R.c}"><div class="bh"><div><h3>Level ${G.rvLvl(i)}, ${nth(at)} in Emberhold</h3><p class="mut">${R.t}</p></div></div><p>${r.w} world ${r.w === 1 ? 'boss' : 'bosses'}, ${r.d} ${r.d === 1 ? 'duel' : 'duels'} won.</p></section><h3>Duel</h3><p>${this.rvRew(i)}</p><p class="mut">Nobody dies in a duel. If you lose, it costs you nothing.</p>${no ? `<p class="warn">${no}</p>` : ''}`, btn('close', 'Close') + btn('win:rivals', 'Leaderboard') + btn(no ? 'none' : 'rvduel:' + i, 'Challenge', no ? 'no' : 'go'));
    },
    w_rivals() {
      const p = G.p; if (!G.rvOpen() || !p.rv.s) return this.box('Heroes of Emberhold', `<p>From level ${RV.lvl}, other heroes come to Emberhold. They level like you do, and they race you to the world bosses.</p>`); const l = G.rvBoard(), t = this.rvtab || 'l', out = G.rvOut(), tabs = this.segs('rvtab', [['l', 'Leaderboard'], ['d', 'Duels']], t, 'w2'), line = G.rvLine(), top = p.titles.includes('rv1');
      if (t === 'd') return this.box('Heroes of Emberhold', `${tabs}<p class="mut">Each rival pays in full once a day. Speak with them in the southeast corner of Emberhold, or challenge them from here when you are in town.</p>${RV_L.map((R, i) => { const no = G.rvNo(i) || (G.home() ? '' : 'Return to Emberhold first.'); return `<div class="row tdr rvr">${fig(i, 44)}<p><b style="color:${R.c}">${R.n}</b><span>Level ${G.rvLvl(i)}. ${out.includes(i) ? 'Out in the world.' : G.rvToday(i) ? 'Full reward today.' : 'Beaten today.'}</span></p><span class="tdb">${btn(no ? 'none' : 'rvduel:' + i, 'Challenge', no ? 'no' : G.rvToday(i) ? 'go' : '')}</span></div>`; }).join('')}`);
      return this.box('Heroes of Emberhold', `${tabs}${line ? `<p class="warn">${line}.</p>` : ''}<div class="rvb"><div class="rvh"><span></span><span></span><span></span><span>World bosses</span><span>Fastest</span><span>Duels won</span></div>${l.map((r, n) => `<div class="${r.me ? 'me' : ''}"><b>${n + 1}</b>${r.me ? '<canvas class="rvc" data-me width="32" height="32" style="width:40px;height:40px"></canvas>' : fig(r.i, 40)}<span><b${r.me ? '' : ` style="color:${RV_L[r.i].c}"`}>${esc(r.n)}</b><small>Level ${r.l}</small></span><span>${r.w}</span><span>${rvTime(r.t)}</span><span>${r.d}</span></div>`).join('')}</div>
        <p class="mut">A world boss counts as ${RV.pt} points and a duel as 1. With equal points, the fastest world boss decides.</p><div class="rbr"><h3>First in Emberhold</h3><p>${top ? 'The title is yours, forever.' : `Stand first with at least ${RV.crown} world bosses to earn the title: ${G.bonus(TITLES.find(q => q.id === 'rv1'))}.`}</p></div>`);
    },
    w_rvmeet() {
      const w = G.p.wb, q = w && w.r; if (!q || !w.k) return this.box('Too late', '<p>The place is empty.</p>'); const R = RV_L[q.i], b = MONSTERS[w.k];
      return this.box(`${R.n} is here`, `<div class="chat">${fig(q.i)}<p>${R.meet}</p></div><p>You both want <b>${b.n}</b>. How do you settle it?</p><section class="wld" style="--c:#7dff8a"><h3>Fight together</h3><p>${R.n.split(' ')[0]} fights beside you, and it counts for both of you. You keep all gear and XP, but the gold is split.</p></section><section class="wld" style="--c:#ffb26b"><h3>Duel for it</h3><p>Win and the boss is yours alone, with an extra reward. Lose and ${R.n.split(' ')[0]} takes it this time.</p></section>`, btn('rvgo:duel', 'Duel') + btn('rvgo:side', 'Together', 'go'));
    },
    act(a, e) {
      const [k, v] = a.split(':'); if (k === 'rvtab') { this.rvtab = v; snd('click'); return this.render(); } if (k === 'rvduel') { const i = +v; if (G.rvNo(i)) return; this.close(); const p = G.p, R = RV_L[i]; if (!G.home()) return; if (cheb(p, R) > 6) { const f = G.freeNear(R.x - 1, R.y - 3); if (f) G.jump(...f); } this.sq = []; G.rvDuel(i); return; }
      if (k === 'rvgo') { if (performance.now() - (this.rvAt || 0) < 500) return; this.close(); G.rvPick(v); return; } return o.act.call(this, a, e);
    },
    refresh(...a) { const r = o.refresh.apply(this, a), e = document.querySelector('#wb'); if (e && !e.hidden && G.p) { const t = G.rvLine(); let s = e.querySelector('i.rvl'); if (t && !s) { s = document.createElement('i'); s.className = 'rvl'; e.append(s); } if (s && s.textContent !== t) { if (t) s.textContent = t; else s.remove(); } } return r; },
    w_menu() { return o.w_menu.call(this).replace(/(<button class="b[^"]*" data-a="win:bosses">Bosses<\/button>)/, '$1' + (G.rvOpen() ? btn('win:rivals', 'Rivals') : '')); },
  });
}
if (typeof TEST_PLACES !== 'undefined') TEST_PLACES.splice(TEST_PLACES.findIndex(t => t.id === 'events') + 1, 0, {id:'rivals', n:'Rivals, with a world boss on the way', lvl:20, k:3, f:() => { const p = G.p; for (const k in WB_K) p.killed[k] = 1; if (p.dly) p.dly.w = null; p.wb = {next:p.played + 3}; G.enter('surface', 66, 66); }});
