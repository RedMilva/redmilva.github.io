// Resa via kartan till platser man har hittat, och följa ett mål med en grön pil.
// p.vis = {<plats>:[x, y]} hittade platser i det här livet, p.fol = {k:'dly'|'leg'|'bty'|'nem', i} målet man följer
'use strict';
const TRV = {per:8, min:20, rest:5}, FOL_C = '#7dff8a';
const PLACE = {Emberhold:'askby', 'Troll Mountain':'mount', Orclands:'orcs', 'The Graveyard':'grave', 'Thieves\' Camp':'camp', 'The Deepwood':'deepw', Wolfwood:'wolfw', 'Adder Fields':'adder', 'South Meadow':'meadow', 'The Scorched Fields':'fields'};
const PLACE_N = Object.fromEntries(Object.entries(PLACE).map(([n, k]) => [k, n])), PLACE_AT = {askby:[55, 65], mount:[18, 15], orcs:[80, 16], grave:[98, 60], camp:[98, 86], deepw:[10, 66], wolfw:[27, 60], adder:[55, 104], meadow:[52, 88], fields:[80, 50]};
const placeOf = (M, x, y) => M.depth || M.world || M.dun || M.id === 'trial' || M.id === 'house' || M.id === 'deep' ? null : M.id === 'surface' ? PLACE[zoneOf(M, x, y).n] || null : M.id;
const placeName = k => PLACE_N[k] || (ZONES[k] || [k])[0];
{
  const o = {}; for (const k of ['start', 'wbTick', 'rebirth', 'snap']) o[k] = G[k];
  Object.assign(G, {
    // ---------- Platserna ----------
    visFill() { // en gammal hjälte har redan varit runt: platser där man har dödat något räknas som hittade
      const p = this.p, v = p.vis = {askby:PLACE_AT.askby}, S = this.maps.surface; for (const s of S.spawns) { const k = PLACE[zoneOf(S, s.x, s.y).n]; if (k && !v[k] && p.kills[s.m]) v[k] = PLACE_AT[k]; }
      for (const id of this.opened()) if (id !== 'surface') { const M = this.maps[id]; if (id === 'base' ? p.sw : M.spawns.some(s => p.kills[s.m])) v[id] = [M.start.x, M.start.y]; }
    },
    opened() { // kartor vars portar är upplåsta i det här livet
      const p = this.p, K = p.killed, l = ['surface', 'crypt', 'cave']; if (K.lich) l.push('lair'); if (K.dragon) l.push('snow'); if (K.colossus) l.push('core'); if (K.architect) l.push('coast'); if (K.cinderbeard) l.push('sunk'); if (K.maren) l.push('trench'); if (K.ymmr) l.push('hull'); if (K.ymmr && this.deckOn('hull') > 1) l.push('garden'); if (K.oriel) l.push('engine'); if (K.foreman) l.push('bridge'); if (K.captain || p.sw) l.push('base'); return l;
    },
    found(k) { return !!(this.p.vis && this.p.vis[k]) && (PLACE_N[k] ? true : this.opened().includes(k)); },
    travelCost() { return Math.max(TRV.min, this.p.lvl * TRV.per); },
    travelNo(k) { // varför det inte går, eller null
      const p = this.p, M = this.map; if (!this.found(k)) return 'You have not been there yet.'; if (M.id === 'trial' || M.depth || M.world) return 'There is no road from here.'; if (placeOf(M, p.x, p.y) === k) return 'You are here.';
      if (p.hp <= 0 || p.combat > 0 || p.poison > 0 || this.mons.some(m => m.aggro && m.hp > 0)) return 'Not in the middle of a fight.'; if (p.gold < this.travelCost()) return 'You cannot afford the trip.'; return null;
    },
    wayTo(M, [x, y]) { // närmaste ruta med väg ut: en instängd glänta får aldrig bli slutstation
      const s = M.reach(M.start.x, M.start.y); for (let r = 0; r < 30; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.max(Math.abs(i), Math.abs(j)) === r && M.in(x + i, y + j) && s[M.i(x + i, y + j)]) return [x + i, y + j]; return [x, y];
    },
    travel(k) {
      const no = this.travelNo(k), p = this.p; if (no) { this.say(no, '#ff9a8a'); return false; } p.gold -= this.travelCost(); const id = PLACE_N[k] ? 'surface' : k, M = this.maps[id], [x, y] = this.wayTo(M, p.vis[k]), at = !M.solid(x, y) && !M.npcs.some(n => n.x === x && n.y === y) && !M.portals.some(t => t.x === x && t.y === y) ? [x, y] : null;
      p.cast = null; if (at) this.enter(id, ...at); else { this.enter(id, M.start.x, M.start.y); const f = this.freeNear(x, y); if (f) this.jump(...f); } snd('door'); this.say('You travel to ' + placeName(k) + '.', '#ffe08a'); this.dirty = true; this.save(); return true;
    },
    start(d) { o.start.call(this, d); const p = this.p; if (!d.vis || typeof d.vis !== 'object') this.visFill(); if (p.fol && !this.folSpec()) p.fol = null; },
    rebirth(c) { const r = o.rebirth.call(this, c); if (r) { this.p.vis = {askby:PLACE_AT.askby}; this.p.fol = null; this.save(); } return r; },
    snap() { const s = o.snap.call(this), p = this.p; s.vis = p.vis; s.fol = p.fol || null; return s; },
    wbTick() { o.wbTick.call(this); const p = this.p; if (!p.vis || p.hp <= 0) return; const k = placeOf(this.map, p.x, p.y); if (k && !p.vis[k]) { p.vis[k] = [p.x, p.y]; if (Object.keys(p.vis).length > 2) this.say(placeName(k) + ' found. You can travel here from the map.', '#ffe08a'); } if (p.fol) { const s = this.folSpec(); if (!s) { p.fol = null; this.dirty = true; } } },
    // ---------- Målet man följer ----------
    folSpec(f = this.p.fol) { // {t:text, s:läget, mons | elite | at}. null när det är klart eller borta
      const p = this.p; if (!f) return null; const at = (map, x, y) => ({at:{map, x, y}}), birger = at('surface', 58, 62), port = to => { const t = this.maps.surface.portals.find(o => o.to === to && this.openPortal(o)); return t && at('surface', t.x, t.y); }, wb = () => p.wb && p.wb.k && at('surface', (this.wbM || p.wb).x, (this.wbM || p.wb).y);
      if (f.k === 'nem') { const a = p.nem && p.nem.a; return a && this.nemReady() ? {t:a.n, s:'Nemesis', ...at('surface', (this.nemM || a).x, (this.nemM || a).y)} : null; }
      if (f.k === 'bty') { const b = p.bty[f.i], n = b && b.on && this.maps.surface.npcs.find(n => n.id === f.i); if (!n) return null; const h = {t:this.bountyText(f.i, b), s:`${b.n} of ${b.need}`}; return b.n >= b.need ? {...h, s:'Claim your reward', ...at('surface', n.x, n.y)} : f.i === 'signe' ? {...h, mons:[b.m]} : f.i === 'torvald' ? {...h, elite:1} : b.deep ? {...h, ...port('rift')} : {...h, min:b.min}; }
      if (f.k === 'dly') {
        const D = p.dly, b = D && (f.i === 'w' ? D.w : D.l[f.i]); if (!b || b.got || this.dlyDone(b)) return null; const h = {t:BK[b.k].t(b), s:`${b.n} of ${b.need}`}, water = id => { const l = {river:'surface', ice:'snow', sea:'coast'}, M = this.maps[l[id]], q = this.opened().includes(l[id]) && (M.spots || [])[0]; return q && {...at(l[id], q.x, q.y), spots:1}; };
        const w = {kill:() => ({mons:[b.a]}), elite:() => ({elite:1}), elites:() => ({elite:1}), slay:() => ({min:1}), deep:() => port('rift'), warden:() => port('rift'), wave:() => port('trials'), wave10:() => port('trials'), fish:() => water(FISH[b.a].at), pull:() => water('river'), world:wb, lord:() => this.nbM && this.nbM.hp > 0 && at('surface', this.nbM.x, this.nbM.y) || {none:1}, grudge:() => { const s = this.folSpec({k:'nem'}); return s && {at:s.at}; }}[b.k], v = w && w(); return b.k === 'world' && !v ? {...h, none:1} : v ? {...h, ...v} : null;
      }
      if (f.k === 'leg') {
        const w = p.leg && p.leg.w[f.i], q = w && this.legStep(f.i); if (!q) return null; const h = {t:ITEMS[LEG[f.i].id].n, s:q.k === 'pay' ? this.legReady(f.i) ? 'Return to Runa' : 'Gather what Runa needs' : `${q.u} ${w.n} of ${q.n}`}; if (q.k === 'pay') { const n = this.maps.surface.npcs.find(n => n.id === 'runa'); return n ? {...h, ...at('surface', n.x, n.y)} : h; }
        if (q.k === 'clear' || q.k === 'wel') return {...h, ...(port('base') || {none:1})}; if (q.k === 'kill') return {...h, mons:q.l}; if (q.k === 'el') return {...h, elite:1}; if (q.k === 'trial') return {...h, ...(port('trials') || {none:1})}; if (q.k === 'hunt') return {...h, ...(wb() || {none:1})};
        if (q.k === 'boss' || q.k === 'wboss') { const gone = s => !s.a && s.at > this.time ? Math.min(1e9, s.at) : 0 /* en boss som är borta en stund kommer sist */, l = this.opened().flatMap(id => this.maps[id].spawns).filter(s => MONSTERS[s.m].boss && this.monLvl(s.m) >= q.min).sort((a, b) => gone(a) - gone(b) || MONSTERS[a.m].lvl - MONSTERS[b.m].lvl); return {...h, ...(l.length ? {mons:[l[0].m]} : {none:1})}; } return {...h, none:1};
      } return null;
    },
    follow(k, i) { const p = this.p, f = {k, ...(i === undefined ? {} : {i})}; p.fol = this.folIs(k, i) ? null : this.folSpec(f) ? f : null; snd('click'); this.dirty = true; this.save(); },
    folIs(k, i) { const f = this.p.fol; return !!f && f.k === k && String(f.i) === String(i); },
    folAt(M = this.map) { // punkten på kartan M: målet självt, eller porten på väg dit
      const p = this.p, s = this.folSpec(); if (!s || s.none || M.depth || M.world || M.dun || M.id === 'trial') return null; const here = M === this.map, near = l => l.sort((a, b) => cheb(a, p) - cheb(b, p))[0], live = f => here ? near(this.mons.filter(m => m.hp > 0 && !m.minion && !m.d.nem && f(m)).map(m => ({x:m.x, y:m.y}))) : null, door = id => { const d = id && doorTo(M, id); return d && this.openPortal(d) ? {x:d.x, y:d.y} : null; };
      if (s.at) { if (s.at.map !== M.id) return door(s.at.map); if (s.spots) return near((M.spots || []).map(q => ({x:q.x, y:q.y}))) || null; return {x:s.at.x, y:s.at.y}; }
      if (s.elite) return live(m => m.d.el) || null; if (s.min) return live(m => m.d.lvl >= s.min) || null;
      const l = live(m => s.mons.includes(m.k)); if (l) return l; const sp = M.spawns.find(q => s.mons.includes(q.m)); if (sp && !here) return {x:sp.x, y:sp.y}; if (sp) { const q = View.nextOf(M, sp.m); return q.map !== M.id ? door(q.map) : q.x == null ? null : {x:q.x, y:q.y}; } const op = this.opened(), id = op.find(id => this.maps[id].spawns.some(q => s.mons.includes(q.m))); return door(id);
    },
  });
}
if (typeof UI !== 'undefined') {
  const act = UI.act, map = UI.w_map, draw = WorldMap.draw, marks = WorldMap.marks, show = WorldMap.show, bind = WorldMap.bind;
  Object.assign(UI, {
    folBtn(k, i, c = '') { const f = {k, ...(i === undefined ? {} : {i})}; const s = G.folSpec(f); return s && (!s.none || G.folIs(k, i)) ? btn(`fol:${k}${i === undefined ? '' : '*' + i}`, G.folIs(k, i) ? 'Following' : 'Follow', G.folIs(k, i) ? 'on fol' : c) : ''; },
    folLine() { const s = G.p.fol && G.folSpec(); return s ? `<span class="lgl" style="--c:${FOL_C}"><b>${s.t}</b> ${s.s}</span>` : ''; },
    trvFoot() {
      const k = WorldMap.pick, M = G.maps[WorldMap.id]; if (!k) return `<p class="mut">${M && M.id === 'surface' ? 'Tap a marked place to travel there.' : M === G.map ? 'You are here.' : 'You have not been here yet.'}</p>`; const no = G.travelNo(k); return no === 'You are here.' ? '<p class="mut">You are here.</p>' : `<p><b>${placeName(k)}</b><span>${no || G.travelCost() + ' gold'}</span></p>${btn(no ? 'none' : 'travel:' + k, 'Travel', no ? 'no' : 'go')}`;
    },
    w_map() { return map.call(this).replace(/<div class="foot"><p class="mut">.*?<\/p>/, () => `<div class="foot trv"><div id="trv">${this.trvFoot()}</div>`); },
    act(a, e) {
      const [k, v] = a.split(':'); if (k === 'travel') { if (G.travelNo(v)) { snd('warn'); $('#trv').innerHTML = this.trvFoot(); return; } this.close(); G.travel(v); return; }
      if (k === 'fol') { const [q, i] = v.split('*'); G.follow(q, i); const y = $('#win .body')?.scrollTop; this.refresh(); this.render(); if (y) $('#win .body').scrollTop = y; return; } return act.call(this, a, e);
    },
  });
  Object.assign(WorldMap, {
    pickFor(id) { return id !== 'surface' && G.found(id) ? id : null; },
    show(id) { const r = show.call(this, id); this.pick = this.pickFor(this.id); return r; },
    spots() { // platserna på ytans karta: namnen, och portar till ställen man har varit på
      if (this.id !== 'surface') return []; const M = G.maps.surface; return [...(MAP_ZONES.surface).map(([x, y]) => ({k:PLACE[zoneOf(M, x, y).n], x, y:y - .5})), ...M.portals.filter(t => t.to && G.maps[t.to] && G.openPortal(t) && !['deep', 'trial', 'house'].includes(t.to)).map(t => ({k:t.to, x:t.x + .5, y:t.y + .5}))].filter(s => s.k && G.found(s.k));
    },
    marks(M) { const l = marks.call(this, M), g = G.p.fol && G.folAt(M); if (g && !l.some(q => Math.hypot(q.x - g.x, q.y - g.y) < 2)) l.push({x:g.x, y:g.y, r:2, c:FOL_C, t:'Following'}); return l; },
    draw() {
      draw.call(this); const cv = $('#wmap'), M = G.maps[this.id]; if (!cv || !M || !this.s) return; const d = Math.min(2, devicePixelRatio || 1), s = this.s * d, c = cv.getContext('2d');
      for (const q of this.spots()) { if (M.portals.some(t => t.to === q.k)) { if (this.pick !== q.k) continue; } const on = this.pick === q.k, x = (q.x - this.cx) * s + cv.width / 2, y = (q.y - this.cy) * s + cv.height / 2 - (PLACE_N[q.k] ? 22 : 0) * d, r = (on ? 7 : 5) * d; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); c.fillStyle = on ? '#ffd84a' : '#f3e2b0'; c.strokeStyle = '#000'; c.lineWidth = 2.5 * d; c.stroke(); c.fill(); }
    },
    tapAt(cx, cy) {
      const cv = $('#wmap'), r = cv.getBoundingClientRect(), k = r.width / cv.width, d = Math.min(2, devicePixelRatio || 1), s = this.s * d; let b = null, bd = 46; for (const q of this.spots()) { const x = r.left + ((q.x - this.cx) * s + cv.width / 2) * k, y = r.top + ((q.y - this.cy) * s + cv.height / 2) * k, w = PLACE_N[q.k] ? Math.hypot((cx - x) * .6, cy - y + 6) : Math.hypot(cx - x, cy - y) + 6; if (w < bd) { bd = w; b = q.k; } }
      if (this.id === 'surface') { this.pick = b; if (b) snd('click'); $('#trv').innerHTML = UI.trvFoot(); this.draw(); }
    },
    bind() {
      bind.call(this); const cv = $('#wmap'); if (!cv) return; let a = null, n = 0; cv.addEventListener('pointerdown', e => { n++; a = n > 1 ? null : [e.clientX, e.clientY]; }); cv.addEventListener('pointerup', e => { n = Math.max(0, n - 1); if (a && Math.hypot(e.clientX - a[0], e.clientY - a[1]) < 10) this.tapAt(e.clientX, e.clientY); a = null; }); cv.addEventListener('pointercancel', () => { n = 0; a = null; });
    },
  });
  const open = UI.open; UI.open = function (w, d) { if (w === 'map') WorldMap.pick = WorldMap.pickFor(WorldMap.id); return open.call(this, w, d); };
}
