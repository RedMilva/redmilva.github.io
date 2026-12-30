// Sök i spelet: material, monster, bossar, personer, platser, fisk, gems och utrustning. Visar var det finns, och Follow leder dit.
// Mål man kan följa får tre sorter till: 'go' (en plats eller en port), 'fsh' (ett fiskevatten) och 'el' (närmaste elit).
'use strict';
const FIND_MAX = 30, FIND_DOOR = {deep:'rift', base:'base', trial:'trials'}, FIND_MAP = {copper:'cave'};
{
  const o = {}; for (const k of ['folSpec', 'wbTick']) o[k] = G[k];
  Object.assign(G, {
    folSpec(f = this.p.fol) {
      if (f && f.k === 'go') {
        const i = f.i, S = this.maps.surface; if (typeof i !== 'string') return null; if (Object.hasOwn(PLACE_N, i)) return this.found(i) ? {t:placeName(i), s:'On your way', at:{map:'surface', x:PLACE_AT[i][0], y:PLACE_AT[i][1]}} : null;
        if (Object.hasOwn(FIND_DOOR, i)) { const t = S.portals.find(q => (q.to === i || q.to === FIND_DOOR[i]) && this.openPortal(q)); return t ? {t:FIND_N[i], s:'On your way', at:{map:'surface', x:t.x, y:t.y}} : null; }
        const M = Object.hasOwn(this.maps, i) && this.opened().includes(i) && this.maps[i]; return M ? {t:placeName(i), s:'On your way', at:{map:i, x:M.start.x, y:M.start.y}} : null;
      }
      if (f && f.k === 'fsh') { const id = {river:'surface', ice:'snow', sea:'coast'}[f.i], q = id && this.opened().includes(id) && (this.maps[id].spots || [])[0]; return q ? {t:WATER[f.i].n, s:'Good fishing', at:{map:id, x:q.x, y:q.y}, spots:1} : null; }
      if (f && f.k === 'el') return {t:'The nearest elite', s:'Hunting', elite:1}; return o.folSpec.call(this, f);
    },
    wbTick(...a) { const r = o.wbTick.apply(this, a), p = this.p, f = p.fol; if (f && f.k === 'go' && (placeOf(this.map, p.x, p.y) === f.i || (f.i === 'deep' && this.map.depth) || this.map.id === f.i)) { p.fol = null; this.dirty = true; snd('quest'); this.say(`You have arrived. ${PLACE_N[f.i] || Object.hasOwn(ZONES, f.i) ? placeName(f.i) : FIND_N[f.i]}.`, '#7dff8a'); } return r; },
    findNear(l) { // av de monster man har mött: det som passar levelen bäst
      const p = this.p, q = l.filter(k => !MONSTERS[k].boss && this.folSpec({k:'mon', i:k})).map(k => [k, this.monLvl(k)]); if (!q.length) return null; const fit = q.filter(([, v]) => v <= p.lvl + 2).sort((a, b) => b[1] - a[1])[0]; return (fit || q.sort((a, b) => a[1] - b[1])[0])[0];
    },
    findAll() { // [{n:namn, i:bild, c:färg, g:sort, d:text, f:[mål], a:[knapp, text], w:extra sökord}]
      const p = this.p, l = [], op = this.opened(), add = (g, i, n, d, x = {}) => l.push({g, i, n, d, ...x});
      for (const [k, m] of Object.entries(MATS)) { const mon = Object.keys(MAT_OF).filter(q => MAT_OF[q] === k), b = mon.length && this.findNear(mon), f = b ? ['mon', b] : k === 'ember' ? ['el'] : m.ore ? k === 'copper' && this.folSpec({k:'go', i:'cave'}) ? ['go', 'cave'] : ['go', 'deep'] : null; add('Material', m.icon, m.n, `From ${m.from}. You have ${(p.mat[k] || 0).toLocaleString('en-US')}.${b ? ` Good for you now: ${MONSTERS[b].n}.` : ''}`, {c:m.c, f, w:m.ore ? 'ore mining' : ''}); }
      if (this.gemOpen()) for (const k of GEM_K) add('Gem', gemIcon(k, 2), GEMS[k].n, `Gives ${GEMS[k].t}. ${this.gemWhereT(k)}`, {c:GEMS[k].c, w:'gem ' + GEMS[k].t, a:['win:gems', 'Open']});
      for (const b of this.bosses()) if (b.st !== 'shut') add('Boss', MONSTERS[b.k].s, b.n, `Level ${b.lvl}, ${placeName(b.at)}. ${b.s}.${b.miss.length ? ` You are missing ${b.miss.length} of its set pieces.` : ''}`, {f:['boss', b.k], w:'boss'});
      if (p.wb && p.wb.k && this.wbLeft()) add('World boss', MONSTERS[p.wb.k].s, MONSTERS[p.wb.k].n, `Here for ${mins(this.wbLeft())}.`, {a:['win:map', 'Map'], w:'boss'});
      for (const n of this.maps.surface.npcs) if (NPCS[n.id] && NPCS[n.id].n && !n.wild) add('Person', NPCS[n.id].s, NPCS[n.id].n, 'In Emberhold.', {f:['npc', n.id], w:FIND_W[n.id] || ''});
      const at = k => { const id = op.find(id => this.maps[id].spawns.some(s => s.m === k)); if (!id) return ''; if (id !== 'surface') return placeName(id); const M = this.maps.surface; return [...new Set(M.spawns.filter(s => s.m === k).map(s => zoneOf(M, s.x, s.y).n))].slice(0, 2).join(' and '); };
      const B = new Set(BOSS_L); for (const k of BOOK_M()) if (this.bkMet(k) && !B.has(k)) { const L = this.bkLvl(k), w = at(k), h = this.bkHome(k); add('Monster', MONSTERS[k].s, MONSTERS[k].n, [L && L + '.', w ? w + '.' : h ? h.w + '.' : '', MAT_OF[k] ? `Drops ${MATS[MAT_OF[k]].n}.` : ''].filter(Boolean).join(' '), {f:['mon', k], a:['beast:' + k, 'Read'], w:'monster ' + (MAT_OF[k] || '')}); }
      for (const [n, k] of Object.entries(PLACE)) if (this.found(k)) add('Place', 'item/scroll/scroll-blue', n, k === 'askby' ? 'Safe haven.' : 'You have been here.', {f:['go', k], w:'place'});
      for (const id of op) if (id !== 'surface' && this.found(id)) add('Place', 'item/scroll/scroll-blue', placeName(id), `${ZONES[id] && ZONES[id][1] ? ZONES[id][1][0].toUpperCase() + ZONES[id][1].slice(1) + '. ' : ''}You have been here.`, {f:['go', id], w:'place'});
      for (const id in FIND_DOOR) if (this.folSpec({k:'go', i:id}) && !l.some(q => q.n === FIND_N[id])) add('Place', 'item/scroll/scroll-blue', FIND_N[id], id === 'deep' ? `Endless floors with ore. Your deepest is ${p.deep || 0}.` : 'Through a portal in the Gate Court.', {f:['go', id], w:'place portal ore'});
      if (this.dgOpen()) for (const k of DUN_K) if (p.lvl >= DUN[k].lvl - 5) add('Dungeon', DUN[k].icon, DUN[k].n, `Level ${DUN[k].lvl}. Down the stair in the Gate Court.`, {a:['win:vault', 'Open'], w:'dungeon'});
      for (const k of FISH_K) { const f = FISH[k]; if (this.folSpec({k:'fsh', i:f.at}) || f.at === 'river') add('Fish', 'x/fish_' + k, f.n, `${WATER[f.at].w}, from Fishing level ${f.lvl}.${f.when ? ` ${WHEN[f.when]}.` : ''} You have ${this.foodN(k)}.`, {f:['fsh', f.at], w:'fish fishing'}); }
      for (const [id, d] of Object.entries(ITEMS)) { if (!SLOTS_EQ.includes(d.slot) || d.leg) continue; const my = !(d.slot === 'weapon' && d.type !== WTYPE[p.cls]) && setFits(d, p.cls); if (!my) continue; const s = d.set, src = s && setFrom(s, id.slice(s.length + 1)), b = src && SRC_BOSS[src], from = this.bkFrom(id); add(d.set ? 'Set piece' : 'Gear', d.icon, d.n, `From ${from.replace(/^(Something|Gear) /, m => m.toLowerCase())}.${s && this.sbHas(id) ? ' You have found it.' : ''}`, {it:id, f:b ? ['boss', b] : null, w:s ? SETS[s].n + ' set' : ''}); }
      return l;
    },
    find(q) { // namnet först, sedan sökord och text
      const w = String(q || '').toLowerCase().trim().split(/\s+/).filter(Boolean); if (!w.length) return [];
      return this.findAll().map(e => { const n = e.n.toLowerCase(), x = `${n} ${e.g} ${e.w || ''} ${e.d}`.toLowerCase(); if (!w.every(t => x.includes(t))) return null; const s = n === w.join(' ') ? 0 : n.startsWith(w[0]) ? 1 : w.every(t => n.split(/[\s']+/).some(a => a.startsWith(t))) ? 2 : w.every(t => n.includes(t)) ? 3 : w.every(t => `${e.g} ${e.w || ''}`.toLowerCase().includes(t)) ? 4 : 5; return [s, e]; }).filter(Boolean).sort((a, b) => a[0] - b[0]).map(a => a[1]);
    },
  });
}
const FIND_N = {deep:'The Deep', base:'The Lantern', trial:'The Trials'};
const FIND_W = {smith:'forge craft sell blacksmith weapons armor', witch:'potions elixir herbalist', signe:'quests inn', torvald:'hunt quests', runa:'legendary legends weapons', shade:'black market', edda:'house', tove:'stable animals', elder:'quests rest night'};
if (typeof UI !== 'undefined') {
  const o = {}; for (const k of ['open', 'key', 'w_menu', 'render', 'init', 'w_map']) o[k] = UI[k];
  Object.assign(UI, {
    fq:'',
    fRow(e) { const f = e.f && this.folBtn(e.f[0], e.f[1]); return `<div class="row tdr">${e.it ? `<i data-t="item:${e.it}">${ic(e.i, 32)}</i>` : ic(e.i, 32)}<p><b${e.c ? ` style="color:${e.c}"` : ''}>${esc(e.n)}<small class="fdg">${e.g}</small></b><span>${esc(e.d)}</span></p>${f || e.a || e.it && markable(e.it) ? `<span class="tdb">${f || ''}${e.a ? btn(e.a[0], e.a[1]) : ''}${e.it && markable(e.it) ? this.mkBtn(e.it) : ''}</span>` : ''}</div>`; },
    fHtml() {
      if (!this.fq.trim()) { const l = G.findAll(), pick = g => l.filter(e => e.g === g); return `<h3>Materials</h3>${pick('Material').map(e => this.fRow(e)).join('')}<h3>Bosses</h3>${pick('World boss').concat(pick('Boss')).map(e => this.fRow(e)).join('') || '<p class="mut">You have not reached any yet.</p>'}`; }
      const l = G.find(this.fq); return l.length ? l.slice(0, FIND_MAX).map(e => this.fRow(e)).join('') + (l.length > FIND_MAX ? `<p class="mut">${l.length - FIND_MAX} more. Write a little more to narrow it down.</p>` : '') : '<p class="mut">Nothing you know of by that name. Monsters and places show up here once you have met them.</p>';
    },
    w_find() { return this.box('Search', `<input id="findq" type="search" enterkeyhint="search" autocomplete="off" spellcheck="false" maxlength="30" placeholder="Iron, Ruby, a boss, a person" aria-label="Search the game" value="${esc(this.fq)}"><div id="fres" aria-live="polite">${this.fHtml()}</div>`, btn('close', 'Close', 'go')); },
    init(...a) { document.addEventListener('input', e => { if (e.target.id !== 'findq') return; this.fq = e.target.value; $('#fres').innerHTML = this.fHtml(); const b = $('#win .body'); if (b) b.scrollTop = 0; }); return o.init.apply(this, a); },
    open(w, d) { if (w === 'find') this.fq = ''; const r = o.open.call(this, w, d); if (w === 'find' && !this.touch) $('#findq')?.focus(); return r; },
    key(e) {
      if (e.target.id === 'findq' && e.key === 'Escape') { e.preventDefault(); return this.close(); }
      if (e.code === 'KeyG' && G.on && !e.repeat && !/INPUT|TEXTAREA/.test(e.target.tagName) && !e.ctrlKey && !e.metaKey && !e.altKey) { if (this.win === 'find') return this.close(); if (!this.win) { e.preventDefault(); return this.open('find'); } } return o.key.call(this, e);
    },
    w_menu() { return o.w_menu.call(this).replace(/(<button class="b[^"]*" data-a="win:bosses">Bosses<\/button>)/, '$1' + btn('win:find', 'Search')); },
  });
}
