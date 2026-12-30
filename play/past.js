// Quests från ett tidigare liv. Efter en Rebirth räknas quests som redan är klarade av sig själva, och bara bossarna leder berättelsen vidare.
// p.rb.q = så många quests är klarade i tidigare liv (de första i QUESTS). p.old = {nummer: antal dödade, -1 = belönad} i det här livet.
'use strict';
const PAST = {near:2, min:16}; // near = så många level under bossen pilen börjar peka på den, min = Rebirth kräver The Architect, alltså minst så många quests
{
  const o = {}; for (const k of ['start', 'snap', 'rebirth', 'kill', 'openPortal', 'enterRift', 'questAction', 'quest', 'questN', 'memo', 'enter', 'today']) o[k] = G[k];
  Object.assign(G, {
    past() { const r = this.p.rb; return r && r.n ? Math.min(QUESTS.length, Math.max(PAST.min, r.q || 0)) : 0; },
    pastOf(p, was = 0) { return Math.max(PAST.min, was, p.q, QUESTS.findLastIndex(q => q.n === 1 && (p.kills[q.m] || 0) > (p.killed[q.m] ? 1 : 0)) + 1); }, // äldre sparningar: läses ur bossarna som fallit förr
    knew(k) { return this.laps() > 0 && (this.p.kills[k] || 0) > 0; },
    memo() { return !!this.p.old && this.p.q < this.past(); }, // leds berättelsen av quests från ett tidigare liv?
    // Flyttar berättelsen till nästa boss. En boss som ligger före en redan besegrad boss hoppas över, men räknas fortfarande om den faller
    story() {
      const p = this.p, P = this.past(), was = p.q; if (!P || !p.old) return; const last = QUESTS.findLastIndex((q, i) => i < P && q.n === 1 && p.killed[q.m]);
      while (p.q < P && (QUESTS[p.q].n > 1 || p.q <= last)) p.q++; if (p.q < P) { p.qa = true; p.qn = 0; } else if (p.q !== was) { p.qa = false; p.qn = 0; }
    },
    // Det som pilen, kartan och raden på skärmen visar: jakt som passar hjältens level, och sedan bossen
    quest() {
      if (!this.memo()) return o.quest.call(this); const p = this.p, b = QUESTS[p.q], L = k => this.monLvl(k); if (p.lvl >= L(b.m) - PAST.near) return b;
      const l = QUESTS.slice(0, p.q).map((q, i) => ({q, i, l:L(q.m), left:p.old[i] !== -1})).filter(c => c.q.n > 1).sort((a, b) => b.l - a.l), fit = l.filter(c => c.l <= p.lvl + 1), c = fit.find(c => c.left && c.l >= p.lvl - 4) || fit[0] || l[l.length - 1]; return c ? {...c.q, i:c.i, hunt:1, left:c.left} : b;
    },
    questN() { if (!this.memo()) return o.questN.call(this); const q = this.quest(); return q.hunt ? Math.max(0, this.p.old[q.i] || 0) : 0; },
    questAction() { if (!this.memo()) return o.questAction.call(this); },
    pastPay(i) { // belöningen kommer direkt, utan att gå hem till Birger
      const p = this.p, q = QUESTS[i], xp = this.questXp(q); p.old[i] = -1; p.gold += q.gold; if (q.item) { const it = {id:q.item[0], n:q.item[1], up:0}; if (!this.give(it)) { const k = this.map.id + ':' + this.map.i(p.x, p.y), l = this.loot.get(k); this.loot.set(k, {x:p.x, y:p.y, map:this.map.id, t:this.time + 9999, items:[...(l ? l.items : []), it]}); } }
      this.say(`${q.t}, done again. ${xp.toLocaleString('en-US')} XP and ${q.gold.toLocaleString('en-US')} gold.`, '#ffe08a'); snd('quest'); this.gainXp(xp); this.dirty = true;
    },
    kill(m) {
      const r = o.kill.call(this, m), p = this.p; if (!p.old || m.minion) return r; const P = this.past(); let paid = 0;
      for (let i = 0; i < P; i++) if (QUESTS[i].m === m.k && p.old[i] !== -1) { p.old[i] = (p.old[i] || 0) + 1; if (p.old[i] >= QUESTS[i].n) { this.pastPay(i); paid = 1; } } this.story(); if (paid) this.save(); return r;
    },
    // Portalerna i Emberhold som har varit öppna förut är öppna från början. Dörrar längre in kräver fortfarande sin boss
    openPortal(t) { if (o.openPortal.call(this, t)) return true; if (!t.sign || !MONSTERS[t.if] || !this.knew(t.if)) return false; return !(t.not && o.openPortal.call(this, {if:t.not})); },
    enterRift(d) { const p = this.p; if (p.killed.dragon || !this.knew('dragon')) return o.enterRift.call(this, d); if (!this.riftFloors().includes(d)) return false; p.run = rint(1, 1e6); this.descend(d); return true; },
    signLvl(t) { // level på skylten till en portal som är öppen tack vare ett tidigare liv
      if (!t.sign || !MONSTERS[t.if] || this.p.killed[t.if] || !this.knew(t.if)) return 0; if (t.to === 'rift') return 16; const M = this.maps[t.to]; return M ? Math.min(...M.spawns.filter(s => !MONSTERS[s.m].boss).map(s => this.monLvl(s.m))) : 0;
    },
    enter(id, ...a) { const from = this.map, r = o.enter.apply(this, [id, ...a]), t = from && from.id === 'surface' && id !== 'surface' && from.portals.find(t => t.to === id), l = t && this.signLvl(t); if (l && this.p.lvl < l - 2) this.say(`You remember this place. It is made for level ${l}, and you are level ${this.p.lvl}.`, '#ff9a8a'); return r; },
    today() { // berättelsens nästa steg överst bland det som går att göra
      const l = o.today.call(this), p = this.p, q = this.quest(); if (!q) return l; const b = QUESTS[p.q], M = MONSTERS[q.m], a = ['win:quests', 'Open'], done = !this.memo() && p.qa && p.qn >= q.n;
      const r = this.memo() ? {i:MONSTERS[b.m].s, t:'Next boss: ' + MONSTERS[b.m].n, s:`Level ${this.monLvl(b.m)}. ${q.hunt ? `Until then, hunt: ${M.n}${q.left ? `, ${this.questN()} of ${q.n}` : ''}` : 'You are ready'}`} : {i:p.qa ? M.s : NPCS.elder.s, t:p.qa ? q.t : 'A new quest', s:done ? 'Done, return to Elder Birger' : p.qa ? `${M.n}, ${p.qn} of ${q.n}` : 'Speak with Elder Birger'}; const at = l.findIndex(x => x.g === 'do'); l.splice(at < 0 ? l.length : at, 0, {g:done ? 'now' : 'do', ...r, a}); return l;
    },
    // Djupaste väktaren i tidigare liv. En hjälte från före Beta 10.0 får tillbaka det som går att läsa ur titlar, besegrade väktare och hittad malm
    riftOld(d) { const p = this.p, K = p.kills || {}, T = p.titles || []; if (Number.isInteger(d.deepR)) return Math.max(0, Math.min(500, d.deepR - d.deepR % 5)); return this.laps() ? Math.max(0, ...DEEP.map((q, i) => K[q.boss] ? (i + 1) * 5 : 0), T.includes('deep20') || p.ores && p.ores.starmetal ? 20 : T.includes('deep10') || p.ores && p.ores.emberite ? 10 : T.includes('deep5') ? 5 : 0) : 0; },
    start(d) {
      o.start.call(this, d); this.p.deepR = this.riftOld(d); const p = this.p; if (!this.laps()) { p.old = null; return; } p.rb.q = Math.min(QUESTS.length, Number.isInteger(p.rb.q) ? p.rb.q : this.pastOf(p)); const P = this.past(), s = d.old && typeof d.old === 'object' && !Array.isArray(d.old) ? d.old : null, was = p.old = {};
      for (let i = 0; i < P; i++) { if (s) { const n = s[i]; if (Number.isInteger(n) && n >= -1 && n < 1e4 && n) was[i] = n; } else if (i < p.q) was[i] = -1; else if (i === p.q && p.qa && p.qn > 0) was[i] = p.qn; } // en hjälte mitt i livet när uppdateringen kommer behåller det som redan är gjort
      for (let i = 0; i < P; i++) if (was[i] !== -1 && (was[i] >= QUESTS[i].n || !s && QUESTS[i].n === 1 && p.killed[QUESTS[i].m])) this.pastPay(i); this.story();
    },
    snap() { const s = o.snap.call(this); s.old = this.p.old || null; return s; },
    rebirth(c) {
      const q = this.pastOf(this.p, this.p.rb && this.p.rb.q || 0), r = o.rebirth.call(this, c); if (!r) return r; const p = this.p; p.rb.q = Math.min(QUESTS.length, q); p.old = {}; p.q = 0; p.qa = false; p.qn = 0; this.story();
      this.sys('You know this story', ['Quests you have finished before count on their own while you fight, and pay at once.', 'Only the bosses matter for the story. The arrow shows where to hunt until you are ready.', 'Portals in Emberhold that you have opened before are open.']); this.dirty = true; this.save(); return r;
    },
  });
}
if (typeof UI !== 'undefined') {
  const wq = UI.w_quests;
  UI.w_quests = function () {
    if (!G.memo()) return wq.call(this) + ''; const p = G.p, el = this.data === 'elder', b = QUESTS[p.q], c = G.quest(), P = G.past(), rw = q => `${G.questXp(q).toLocaleString('en-US')} XP, ${q.gold.toLocaleString('en-US')} gold${q.item ? `, ${ITEMS[q.item[0]].n}${q.item[1] > 1 ? ' × ' + q.item[1] : ''}` : ''}`;
    const row = i => { const q = QUESTS[i], n = Math.max(0, p.old[i] || 0); return `<div class="row pq">${ic(MONSTERS[q.m].s, 32)}<p><b>${q.t}</b><span>${q.n > 1 ? `${MONSTERS[q.m].n}, ${n} of ${q.n}` : MONSTERS[q.m].n}. Level ${G.monLvl(q.m)}</span><span class="mut">${rw(q)}</span></p></div>`; }, left = QUESTS.map((_, i) => i).filter(i => i < P && i !== p.q && p.old[i] !== -1), done = P - left.length - 1;
    return this.box(el ? 'Elder Birger' : 'Quests', `<h3>Next boss: ${b.t}</h3><p>${MONSTERS[b.m].n}, level ${G.monLvl(b.m)}. ${c.hunt ? `You are level ${p.lvl}. The yellow arrow shows good hunting until you are ready: ${MONSTERS[c.m].n}.` : 'You are ready. The yellow arrow shows the way.'}</p><p class="rew">Reward: ${rw(b)}</p>
      <h3>Quests you know</h3><p class="mut">You finished these in an earlier life. They count on their own while you fight and pay at once, and you can skip any of them.${done ? ` ${done} done in this life.` : ''}</p>${left.map(row).join('')}${this.questMore(el)}`, btn('close', 'Close'));
  };
}
