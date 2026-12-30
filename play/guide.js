// Vägen framåt: åtta kapitel från level 1 till The Orchard, vad som är klart, nästa steg med en knapp dit, och vad som öppnas på vilken level.
// Avslöjar aldrig berättelsen: kapitel och steg som hjälten inte har mött heter ingenting förrän det är dags. Inget sparas, allt läses ur hjälten.
'use strict';
const ROAD = [ // q = första och sista questens monster. w = var det ligger
  {n:'The Wilds', q:['rat', 'chief'], w:'The land around Emberhold'},
  {n:'The Crypt', q:['skel', 'lich'], w:'Below the graveyard, east of Emberhold'},
  {n:'The Troll Caves', q:['troll', 'dragon'], w:'Under the mountain in the northwest'},
  {n:'The Frozen Ruins', q:['sentry', 'architect'], w:'The Ruins gate in the Gate Court'},
  {n:'The Ashen Coast', q:['corsair', 'ymmr'], w:'The Coast gate in the Gate Court'},
  {n:'The Lantern', q:['loader', 'captain'], w:'The Lantern gate in the Gate Court'},
  {n:'The Shattered Worlds', sp:'w', w:'The Star Map on the Lantern'},
  {n:'The Orchard', sp:'o', w:'The last door on the Star Map deck'},
];
{
  const o = {}; for (const k of ['folSpec']) o[k] = G[k];
  Object.assign(G, {
    // Ett kapitel: {st:'done'|'now'|'later', known, steps:[{t, st:'done'|'now'|'later', m}], lo, hi}
    roadAt(i) {
      const p = this.p, c = ROAD[i], old = this.past ? this.past() : 0; if (c.sp === 'w') {
        const b = p.sw ? p.sw.b : 0, won = !!p.killed.first, open = !!p.killed.captain || !!p.sw; return {done:won, open, known:open || (p.kills.first || 0) > 0, lo:WLVL, hi:WLVL + W_END - 1, steps:[{t:`Travel further out, distance ${Math.min(b, W_END)} of ${W_END}`, done:b >= W_END - 1 || won}, {t:'Whoever is waiting at the far end', done:won, boss:1}]};
      }
      if (c.sp === 'o') { const open = this.orOpen(), n = p.or ? OR_ROWS.filter(r => orB(p, r.k)).length : 0, last = !!p.or && orB(p, 'oroot') > 0; return {done:last, open, known:open || !!p.or, lo:OR.lvl, hi:OR.top, steps:[{t:`Defeat the keepers, ${n} of ${OR_ROWS.length}`, done:n >= OR_ROWS.length}, {t:'What the tree is hiding', done:last, boss:1}]}; }
      const a = QUESTS.findIndex(q => q.m === c.q[0]), z = QUESTS.findIndex(q => q.m === c.q[1]), l = QUESTS.slice(a, z + 1), at = this.p.q, fin = j => { const q = QUESTS[j]; return j < old && p.old ? p.old[j] === -1 || q.n === 1 && !!p.killed[q.m] : at > j; };
      return {done:!!p.killed[c.q[1]] || at > z, open:at >= a || !!i && !!p.killed[ROAD[i - 1].q[1]] || !i, known:at >= a || old > a, lo:Math.min(...l.map(q => this.monLvl(q.m))), hi:Math.max(...l.map(q => this.monLvl(q.m))), steps:l.map((q, j) => ({t:q.t, m:q.m, i:a + j, lvl:this.monLvl(q.m), done:fin(a + j), seen:a + j <= at || a + j < old, free:a + j < old && q.n > 1}))};
    },
    road() { const l = ROAD.map((_, i) => this.roadAt(i)), now = l.findIndex(c => !c.done); return l.map((c, i) => ({...c, i, st:c.done ? 'done' : i === now ? 'now' : 'later', known:c.known || c.done || i === now})); },
    // Vad som öppnas på vilken level. on = redan öppet
    roadUp() {
      const p = this.p, evo = ['First', 'Second', 'Third', 'Fourth', 'Final'], num = ['first', 'second', 'third', 'fourth', 'fifth'], gate = k => this.maps.surface.portals.some(t => t.if === k && this.openPortal(t)), l = [
        [8, 'Your class path', 'Decide what kind of hero you are', !!p.way], [RV.lvl, 'Rivals', 'Other heroes settle in Emberhold'], [GEM_LVL, 'Gems', 'Set them in your gear', this.gemOpen()], [BR.lvl, 'Brands', 'Rare finds can carry a power that changes a skill. Hjalma can move it', this.brOpen()], [9, 'A house of your own', 'Speak with Edda in Emberhold', this.hsL() > 0],
        [TR.lvl, 'The Trials', 'Wave after wave, with gear of its own', gate('trials')], [SG.lvl, 'Attacks on Emberhold', 'Defend the wall for chests and thanks'], [LEG_LVL, 'Legendary weapons', 'Skald Runa knows how they are made', !!p.leg], [14, 'A boon', 'A permanent gift, one of three', !!p.gift]];
      evo.forEach((n, i) => l.push([this.evoLvl(i + 1), `${n} evolution`, 'Your class grows into something new', !!p['evo' + (i + 1)]])); DUN_K.forEach((k, i) => l.push([i ? DUN[k].lvl : DUN[k].lvl - 1, `The ${num[i]} dungeon`, 'The Dungeons gate in the Gate Court, twelve rooms and a boss', !!(p.dg && p.dg.n[k])]));
      l.push([this.rbLvl(), 'Rebirth', 'When chapter 4 is finished as well', this.rbReady()]); return l.map(([lvl, n, d, on]) => ({lvl, n, d, on:!!on || p.lvl >= lvl && n !== 'Rebirth'})).sort((a, b) => a.lvl - b.lvl);
    },
    folSpec(f = this.p.fol) { // stjärnkartan på The Lantern
      if (!f || f.k !== 'road') return o.folSpec.call(this, f); if (!this.p.sw && !this.p.killed.captain || this.p.killed.first) return null; const n = this.map.id === 'base' && this.map.npcs.find(n => n.id === 'starmap'), s = this.maps.surface.portals.find(t => t.to === 'base'); return {t:'The Shattered Worlds', s:'The Star Map', at:n ? {map:'base', x:n.x, y:n.y} : {map:'surface', x:s.x, y:s.y}};
    },
  });
}
if (typeof UI !== 'undefined') {
  const o = {}; for (const k of ['w_menu', 'w_today', 'w_quests', 'goWin']) o[k] = UI[k];
  Object.assign(UI, {
    rdNow(c) { // nästa steg: vad, hur stark man bör vara, och knappen dit
      const p = G.p, C = ROAD[c.i], q = !C.sp && G.quest(), s = c.steps.find(s => !s.done), L = C.sp ? c.lo : q ? G.monLvl(q.m) : c.lo, low = L - p.lvl;
      const go = C.sp === 'w' ? c.open ? this.folBtn('road', 0, 'go') : '' : C.sp === 'o' ? this.folBtn('or', undefined, 'go') : (this.goBtn('quest') || '') + btn('win:quests', 'Quests'), done = q && !G.memo() && p.qa && p.qn >= q.n;
      const t = C.sp ? s ? s.t : '' : !q ? '' : G.memo() ? q.hunt ? `Hunt ${MONSTERS[q.m].n}, ${G.questN()} of ${q.n}` : `Defeat ${MONSTERS[q.m].n}` : !p.qa ? 'Speak with Elder Birger for the next task' : done ? `${q.t}: return to Elder Birger` : `${q.t}: ${MONSTERS[q.m].n}, ${p.qn} of ${q.n}`;
      const why = C.sp === 'w' ? 'Pick a world on the Star Map. It starts with one that fits your level.' : C.sp === 'o' && !c.open ? `The door opens at level ${OR.lvl}.` : C.sp === 'o' && G.orMiss() ? 'It is made for a hero in a whole Rebirth set.' : low > 2 ? `Made for level ${L}, and you are level ${p.lvl}. Take bounties, tasks from Signe and Torvald, or a dungeon first.` : low < -8 ? 'You are far stronger than you need to be here.' : 'You are strong enough for this.';
      return `<div class="rdn"><p><b>Next: ${esc(t)}</b><span class="${low > 2 ? 'warn' : ''}">${why}</span></p><div class="rdb">${go}</div></div>`;
    },
    w_road() {
      const p = G.p, l = G.road(), done = l.filter(c => c.done).length, up = G.roadUp(), later = up.filter(u => !u.on), all = this.rdAll, on = up.filter(u => u.on);
      const card = c => {
        const C = ROAD[c.i], k = c.known, n = c.steps.filter(s => s.done).length, hid = c.steps.filter(s => !s.done && !s.seen && !C.sp).length, rows = c.st === 'now' ? c.steps.filter(s => C.sp || s.done || s.seen) : [];
        return `<section class="rdc ${c.st}"><i>${c.done ? '✓' : c.i + 1}</i><div><h3>${k ? C.n : 'Not yet known'}<em>Level ${c.lo} to ${c.hi}</em></h3>${c.done ? '' : `<p class="mut">${k ? C.w + '.' : ''}${!k || c.st === 'later' && !c.open ? ` Opens when chapter ${c.i} is finished.` : ''}</p>`}${c.st === 'now' ? `<div class="bar q"><i style="width:${n / c.steps.length * 100}%"></i><span>${n} of ${c.steps.length} steps</span></div><ul>${rows.map(s => `<li class="${s.done ? 'ok' : ''}">${s.done ? '✓ ' : ''}${s.t}${s.free && !s.done ? ' <small>known from before, can be skipped</small>' : ''}</li>`).join('')}${hid ? `<li class="mut">${hid} more ${hid > 1 ? 'steps' : 'step'} ahead</li>` : ''}</ul>${this.rdNow(c)}` : ''}</div></section>`;
      };
      return this.box('The Road Ahead', `<p class="mut">${done === l.length ? 'You have walked the whole road.' : `${done} of ${l.length} chapters finished${G.laps() ? ' in this life' : ''}. You are level ${p.lvl}.`}</p>${l.map(card).join('')}
        <h3>What opens with your level</h3>${(all ? later : later.slice(0, 4)).map(u => `<div class="row rdu"><b>${u.lvl}</b><p><b>${u.n}</b><span>${u.d}</span></p></div>`).join('') || '<p class="mut">Everything is open.</p>'}${later.length > 4 ? btn('rdall', all ? 'Show less' : `${later.length - 4} more`) : ''}${on.length ? `<p class="mut">Already open: ${on.map(u => u.n).join(', ')}.</p>` : ''}`, btn('win:today', 'Today') + btn('close', 'Close', 'go'));
    },
    w_today(...a) { return o.w_today.apply(this, a).replace(/<div class="foot">/, m => m + btn('win:road', 'The Road Ahead')); },
    w_menu(...a) { const h = o.w_menu.apply(this, a); return this.mtab === 'world' ? h.replace(/<button class="b[^"]*" data-a="win:quests"[^>]*>.*?<\/button>/, m => m + btn('win:road', `The Road Ahead<small>Chapter ${Math.min(ROAD.length, G.road().filter(c => c.done).length + 1)} of ${ROAD.length}</small>`)) : h; },
    goWin(id) { return id === 'fol' && G.p.fol && G.p.fol.k === 'road' && !G.trRun() && !G.sgR ? 'road' : o.goWin.call(this, id); },
  });
  const act = UI.act; UI.act = function (a, e) { if (a === 'rdall') { this.rdAll = !this.rdAll; snd('click'); const y = $('#win .body').scrollTop; this.render(); $('#win .body').scrollTop = y; return; } return act.call(this, a, e); };
}
