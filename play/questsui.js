// Fönstret hos Signe och Torvald, samtalen längs vägen, spåren i marken och utropstecknen.
'use strict';
if (typeof UI !== 'undefined') {
  const o = {act:UI.act, questMore:UI.questMore}, num = n => n.toLocaleString('en-US'), HI = {signe:'People come here with their troubles. I write them down, and I pay for the answers.', torvald:NPCS.torvald.hi};
  Object.assign(UI, {
    qsRep(who) { // ryktet: hur långt det är till nästa steg och vad det ger
      const q = G.p.qs, r = G.qsRep(who), n = q.r[who], a = r ? QST.rep[r - 1] : 0, b = QST.rep[r]; return `<div class="qsr" style="--c:${QS_C[who]}"><b>${QS_RANK[r]}</b><div class="bar q"><i style="width:${b ? (n - a) / (b - a) * 100 : 100}%"></i><span>${b ? `${n} of ${b} reputation` : 'You are family here'}</span></div><small>${r ? `Forever: ${G.qsBonus(who, r)}.` : ''}${b ? ` Next: ${G.qsBonus(who, r + 1)}.` : ''}</small></div>`;
    },
    qsRewT(who, d) { const R = G.qsRew(who, d), L = xpNeed(G.p.lvl), s = Math.round(R.xp / L * 100); return `<p class="rew">Reward: ${num(R.xp)} XP (${s}% of a level), ${num(R.gold)} gold, ${R.ember} Ember Shard${R.ember > 1 ? 's' : ''}, ${{elite:'a piece of gear', boss:'a Rare or better piece of gear', set:'an Epic or better piece of gear'}[R.src]} for your class${R.gem ? `, ${R.gem > 1 ? R.gem + ' gems' : 'a gem'}` : ''}${R.shard ? `, ${R.shard} Phoenix Shards` : ''}${R.piece ? ', and sometimes a set piece' : ''}.</p>`; },
    w_qs() {
      const who = QS_W.includes(this.data) ? this.data : 'signe', n = NPCS[who], p = G.p, q = p.qs, a = q.a[who], left = G.qsLeft(who), head = `<div class="chat">${ic(n.s, 64)}<p>${HI[who]}</p></div>${this.qsRep(who)}`;
      if (a) {
        const D = qsDef(who, a.k), row = D.q.map((c, i) => i > a.st && !a.dn ? '<li class="mut">?</li>' : `<li class="${a.dn || i < a.st ? 'ok' : 'on'}">${c.t}${i === a.st && c.k === 'many' && !a.dn ? `, ${a.got.length} of ${c.m}` : ''}${(a.dn || i < a.st) && c.k === 'look' ? `<small>${c.x}</small>` : ''}</li>`).join('');
        return this.box(n.n, `${head}<h3>${D.n}<em class="qsd d${a.d}">${QS_D[a.d]}</em></h3><p>${D.d}</p><ol class="qsl">${row}</ol>${this.qsRewT(who, a.d)}`, btn('close', 'Close') + (a.dn ? btn(G.home() ? 'qspay:' + who : 'none', G.home() ? 'Claim reward' : 'Return to Emberhold', G.home() ? 'go' : 'no') : (this.sure === 'qs' + who ? btn('qsdrop:' + who, 'Yes, give up', 'bad') : btn('qssure:' + who, 'Abandon')) + this.folBtn('qs', who)));
      }
      const d = this.qd = Math.min(2, this.qd || 0), T = ['For a hero with ordinary gear.', 'More of them, and the leader knows one more trick. Good gear needed.', 'For heroes with the best gear they can get. Everything hits hard, and nothing waits for you.'];
      return this.box(n.n, `${head}<div class="tabs" role="group" aria-label="Difficulty">${QS_D.map((t, i) => btn('qsd:' + i, t, i === d ? 'on' : '')).join('')}</div><p class="mut">${T[d]}</p>${this.qsRewT(who, d)}<p class="${left ? 'mut' : 'warn'}">${left ? `${left} of ${QST.full} left today with the full reward.` : `You have had today's full rewards. More quests give ${Math.round(QST.less * 100)}% as much until tomorrow, but the same reputation.`}</p>${G.qsOffer(who).map(k => { const D = qsDef(who, k), b = q.p[k]; return `<div class="dly qso">${ic(D.i, 48)}<div><b>${D.n}</b><p>${D.d}</p>${b ? `<small>Defeated on ${QS_D[b - 1]}</small>` : ''}</div>${btn('qstake:' + who + '*' + k, 'Accept', 'go')}</div>`; }).join('')}`);
    },
    w_qslook() { return this.box('Look closer', '<p>Walk up to it.</p>'); },
    w_qstalk() { const who = /torvald/.test(this.data) ? 'torvald' : 'signe', c = G.qsStep(who); if (!c || c.k !== 'talk') return this.box('', '<p>They have nothing more to say.</p>'); return this.box(c.n, `<div class="chat">${ic(c.s, 64)}<p>${c.l}</p></div>`, btn('close', 'Not yet') + btn('qstalk:' + who, c.b, 'go')); },
    act(a, e) {
      const [k, v] = a.split(':'); if (k !== 'qssure' && this.sure && String(this.sure).startsWith('qs')) this.sure = null; if (k === 'qsopen') { this.close(); return this.open('qs', v); } if (k === 'qsd') { this.qd = +v; snd('click'); return this.render(); } if (k === 'qssure') { this.sure = 'qs' + v; return this.render(); } if (k === 'qsdrop') { G.qsDrop(v); this.refresh(); return this.render(); }
      if (k === 'qstake') { const [w, id] = v.split('*'); if (G.qsTake(w, id, this.qd || 0)) { this.close(); const D = qsDef(w, id); G.say(`${D.n}: ${D.q[0].t}. The green arrow shows the way.`, QS_C[w]); } return; } if (k === 'qspay') { if (G.qsPay(v)) { this.refresh(); this.render(); } return; } if (k === 'qstalk') { this.close(); G.qsTalked(v); return; }
      return o.act.call(this, a, e);
    },
    questMore(...a) { // pågående uppdrag syns under Quests
      const q = G.p.qs, l = q ? QS_W.filter(w => q.a[w]).map(w => { const x = q.a[w], D = qsDef(w, x.k); return `<div class="bty"><b>${D.n}</b><span>${x.dn ? `Return to ${NPCS[w].n}` : D.q[x.st].t}</span><em>${x.dn ? 'Done' : `${x.st + 1}/${D.q.length}`}</em></div>${x.dn ? '' : `<p>${this.folBtn('qs', w)} ${btn('qsopen:' + w, 'Details')}</p>`}`; }).join('') : ''; return (l ? `<h3>Signe and Torvald</h3>${l}` : '') + o.questMore.apply(this, a);
    },
  });
}
if (typeof View !== 'undefined') {
  const o = {rows:View.abRows, meadow:View.meadow}, seen = v => cheb(v, G.p) < 14;
  Object.assign(View, {
    meadow(M, x0, y0, x1, y1, time) { // spåren som leder till nästa ledtråd
      o.meadow.call(this, M, x0, y0, x1, y1, time); const p = G.p; if (!p || !p.qs) return; const c = this.c, T = this.T, k = this.k; for (const w of QS_W) { const a = p.qs.a[w], r = G.qsR[w]; if (!a || a.m !== M.id || !r || !r.way) continue; for (const [i, [x, y, t]] of r.way.entries()) { if (x < x0 - 1 || y < y0 - 1 || x > x1 || y > y1) continue; const X = (x + .5) * T - this.ox, Y = (y + .5) * T - this.oy; c.save(); c.translate(X, Y); c.rotate(t); c.globalAlpha = .75 + .2 * Math.sin(time * 3 - i * .6); c.fillStyle = '#20110a'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 3.4 * k, s * 3.6 * k, 4 * k, 2.6 * k, 0, 0, 7); c.fill(); } c.fillStyle = '#ffb48a'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 3.4 * k, s * 3.6 * k, 2.6 * k, 1.5 * k, 0, 0, 7); c.fill(); } c.restore(); } } c.globalAlpha = 1;
    },
    abRows(put, ya, yb, time, dt) {
      o.rows.call(this, put, ya, yb, time, dt); const T = this.T; for (const n of G.map.npcs) if (n.qs && n.y >= ya && n.y <= yb && seen(n)) put(n.y, () => this.tag('!', (n.x + .5) * T - this.ox, n.y * T - this.oy - 12 * this.k + Math.sin(time * 4) * 2 * this.k, QS_C[n.qs], 2));
      for (const w of QS_W) { const a = G.p.qs && G.p.qs.a[w], c = a && G.qsStep(w); if (!c || a.m !== G.map.id || c.k !== 'boss' && c.k !== 'hold') continue; const n = NPCS['qs_' + w + 0]; if (n) n.tag = c.k === 'hold' ? 'Hold here' : 'Camp'; }
    },
  });
}
