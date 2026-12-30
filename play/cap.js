// Taket: LVL_MAX i data.js. Höj den där när spelet får mer innehåll, inget annat behöver ändras.
// Vid taket går all erfarenhet till en mätare, p.cx. Full mätare ger guld och en Phoenix Shard. Hjältar som redan är över taket behåller sin level.
// Här bor också de perfekta Rebirths: p.pf = hur många gånger hjälten har fötts på nytt med full bonus.
'use strict';
const CAP = {levels:12, gold:50000, all5:5}; // mätaren är så många levels XP lång, och växer med XP-bonusen från Rebirth så att den tar lika lång tid i varje liv
{ const all = v => Object.fromEntries(Object.keys(ATTR).map(k => [k, v]));
  TITLES.push({id:'top', n:'Nowhere Left to Climb', d:`Reach level ${LVL_MAX}`, ok:p => p.lvl >= LVL_MAX, at:{main:10, vit:10}},
    {id:'full1', n:'A Full Life', d:'Be reborn with the full bonus', ok:p => p.pf >= 1, at:all(5)}, {id:'full5', n:'Nothing Left Undone', d:`Be reborn with the full bonus ${['', '', '', '', '', 'five'][CAP.all5]} times`, ok:p => p.pf >= CAP.all5, at:all(10)}); }
{
  const o = {}; for (const k of ['gainXp', 'rebirth', 'rbGain', 'rbLvl', 'start', 'snap', 'bonus', 'roadUp']) o[k] = G[k];
  const int = v => Number.isInteger(v) && v > 0 ? v : 0;
  Object.assign(G, {
    capped() { return !!this.p && this.p.lvl >= LVL_MAX; },
    capNeed() { return Math.round(xpNeed(LVL_MAX) * CAP.levels * (1 + (this.p.rb ? this.p.rb.xp : 0) / 100)); },
    xpBar() { return this.capped() ? [this.p.cx || 0, this.capNeed()] : [this.p.xp, xpNeed(this.p.lvl)]; },
    gainXp(n, m) {
      const p = this.p, was = p.lvl, r = o.gainXp.call(this, n, m); if (p.lvl < LVL_MAX) return r; p.cx = (p.cx || 0) + p.xp; p.xp = 0;
      if (was < LVL_MAX) { snd('boss'); this.shake = .6; for (let i = 0; i < 4; i++) this.fx.push({ring:'#ffe14d', x:p.x, y:p.y, r:1.5 + i * 1.4, dur:.8, t:-i * .18}); for (const [x, y] of this.around(p.x, p.y, 2)) this.addFx('effect/cloud_fire#', x, y, .9, Math.random() * .5); this.sys(`Level ${LVL_MAX}`, ['This is as high as the System counts.', 'From here your XP becomes gold and Phoenix Shards.']); }
      while (p.cx >= this.capNeed()) { p.cx -= this.capNeed(); this.capPay(); } return r;
    },
    capPay() {
      const p = this.p, a = (p.mat.pshard || 0) + 1, f = a >= RBN.shard.per; p.gold += CAP.gold; p.mat.pshard = f ? a - RBN.shard.per : a; snd('quest'); this.text('Phoenix Shard', p.x, p.y - .8, MATS.pshard.c, true);
      this.sys('Beyond the last level', [`${CAP.gold.toLocaleString('en-US')} gold and a Phoenix Shard.`]); if (f) this.rbnAdd(1, `${RBN.shard.per} shards have grown together.`); this.dirty = true; this.save();
    },
    // ---------- Perfekt Rebirth ----------
    rbLvl() { return Math.min(LVL_MAX, o.rbLvl.call(this)); },
    rbTop() { return Math.min(LVL_MAX, this.rbLvl() + RB.cap); }, // härifrån är bonusen full
    rbGain(l = this.p.lvl) { return o.rbGain.call(this, l >= LVL_MAX ? this.rbLvl() + RB.cap : l); }, // taket ger alltid full bonus, även i sena liv
    rebirth(...a) { const full = this.p.lvl >= this.rbTop(), n = this.p.pf || 0, r = o.rebirth.apply(this, a); if (!r) return r; const p = this.p; p.pf = n + (full ? 1 : 0); p.cx = 0; this.titles(null); this.save(); return r; },
    pfOld(d) { // perfekta liv från före uppdateringen: historiken säger level, och för äldre liv räcker den samlade XP-bonusen till en säker undre gräns
      const n = d.rb ? int(d.rb.n) : 0, L = (Array.isArray(d.lives) ? d.lives : []).filter(q => q && int(q.l) && int(q.n) && q.n <= n), over = q => Math.max(0, Math.min(RB.cap, q.l - (RB.lvl + RB.step * (q.n - 1)))), full = q => q.l >= Math.min(LVL_MAX, RB.lvl + RB.step * (q.n - 1) + RB.cap);
      if (!n) return 0; const rest = Math.max(0, n - L.length), xp = (d.rb.xp || 0) - L.reduce((a, q) => a + RB.xp + Math.floor(over(q) * RB.overXp), 0), most = RB.xp + RB.cap * RB.overXp; return Math.min(n, L.filter(full).length + Math.max(0, rest - Math.max(0, rest * most - xp)));
    },
    start(d) {
      const pf = d.pf === undefined ? this.pfOld(d) : Math.min(int(d.pf), d.rb ? int(d.rb.n) : 0), cx = Number.isFinite(d.cx) && d.cx > 0 ? d.cx : 0; o.start.call(this, d); const p = this.p; p.pf = pf; p.cx = cx; if (p.lvl >= LVL_MAX && p.xp > 0) { p.cx += p.xp; p.xp = 0; } if (TITLES.some(t => ['top', 'full1', 'full5'].includes(t.id) && !p.titles.includes(t.id) && t.ok(p))) this.titles(null);
    },
    snap() { const s = o.snap.call(this); s.pf = this.p.pf || 0; s.cx = Math.round(this.p.cx || 0); return s; },
    bonus(t) { const v = Object.values(t.at || {}); return v.length === Object.keys(ATTR).length && !t.at.main && v.every(x => x === v[0]) ? `+${v[0]} to all stats` : o.bonus.call(this, t); },
  });
  if (o.roadUp) G.roadUp = function () { const l = o.roadUp.call(this); l.push({lvl:LVL_MAX, n:'The last level', d:'After this, XP becomes gold and Phoenix Shards', on:this.capped()}); return l.sort((a, b) => a.lvl - b.lvl); };
}
if (typeof UI !== 'undefined') {
  const w = UI.w_rebirth; UI.w_rebirth = function (...a) {
    const h = w.apply(this, a), p = G.p, L = G.rbTop(), n = p.pf || 0, ok = p.lvl >= L; return h.includes('class="rbc"') ? h.replace('<div class="rbc">', () => `<div class="rbr"><h3>A perfect Rebirth</h3><p>${ok ? `<b>You are ready.</b> You get the full bonus.` : `Reach <b>level ${L}</b> before you are reborn, and you get the full bonus.`}</p><p class="mut">${n >= CAP.all5 ? `You have done it ${n} times. Both titles are yours.` : `The first one gives a title with +5 to all stats, the fifth one a title with +10. So far: ${n} of ${CAP.all5}.`}</p></div><div class="rbc">`) : h;
  };
}
