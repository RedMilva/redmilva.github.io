'use strict';
// ---------- Flytten till den nya kartan (Beta 11.0) ----------
// p.mapv = 2 när hjälten är sparad på den nya kartan. Äldre sparningar har platser från den gamla: de flyttas dit samma område ligger nu.
const MAP_V = 2;
// Från en plats på den gamla ytan till samma område på den nya
function oldSpot(x, y) {
  if (x >= 42 && x < 69 && y >= 50 && y < 71) return null; // inne i gamla Emberhold: husen har bytt plats
  if (x >= 78 && y > 47 && y < 71) return [Math.round(102 + (x - 90) * 1.05), Math.round(59 + (y - 59) * 1.05)];
  if (x > 76 && y > 73) return [x + 12, y + 8];
  if (y > 83 && x >= 36) return [x + 4, y + 13];
  if (y > 70 && x >= 36) return [Math.min(x, 56), y + 9];
  if (x >= 69 && y > 40) return [x + 10, y];
  return [x, y];
}
{
  const o = {}; for (const k of ['start', 'snap', 'enter']) o[k] = G[k];
  Object.assign(G, {
    // Närmaste ruta som går att nå till fots, eller torget
    mapSpot(q) {
      const m = this.maps.surface, s = m.start, seen = this.mvSeen || (this.mvSeen = m.reach(s.x, s.y)), t = q && Number.isFinite(q.x) && Number.isFinite(q.y) && oldSpot(q.x, q.y); if (!t) return [s.x, s.y];
      const [a, b] = t.map(Math.round); for (let r = 0; r < 12; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.max(Math.abs(i), Math.abs(j)) === r && m.in(a + i, b + j) && seen[m.i(a + i, b + j)] && !m.portals.some(p => p.x === a + i && p.y === b + j) && !m.npcs.some(p => p.x === a + i && p.y === b + j)) return [a + i, b + j];
      return [s.x, s.y];
    },
    mapMove(d) {
      if (d.mapv === MAP_V) return d; const at = q => { const [x, y] = this.mapSpot(q); return {...q, x, y}; }, r = {...d, mapv:MAP_V};
      if (r.map === 'surface') { const [x, y] = this.mapSpot(d); r.x = x; r.y = y; } if (r.ret && r.ret.m === 'surface') r.ret = at(r.ret); if (Array.isArray(r.pins)) r.pins = r.pins.map(q => q && q.m === 'surface' ? at(q) : q);
      if (r.wb && r.wb.k) r.wb = at(r.wb); if (r.nem && r.nem.a) r.nem = {...r.nem, a:at(r.nem.a)}; if (r.ev && r.ev.c && r.ev.c.m === 'surface') r.ev = {...r.ev, c:at(r.ev.c)};
      if (r.vis) { r.vis = {...r.vis}; for (const k in PLACE_AT) if (r.vis[k]) r.vis[k] = [...PLACE_AT[k]]; } return r;
    },
    start(d) { const old = d.mapv !== MAP_V && d.played > 0; d = this.mapMove(d); o.start.call(this, d); this.p.mapv = MAP_V; if (old) this.sys('Emberhold has grown', ['The town is twice as large, and every portal now stands in the Gate Court outside the south gate.', 'The woods and fields around it have moved apart.']); },
    snap() { const s = o.snap.call(this); s.mapv = MAP_V; return s; },
    enter(id, x, y, ...r) { // en plats mitt i fontänen eller ett träd blir närmaste fria ruta
      const m = id === 'surface' && this.maps.surface; if (m && Number.isFinite(x) && m.in(x, y) && m.solid(x, y)) { let b = null; for (let q = 1; q < 6 && !b; q++) for (let j = q; j >= -q && !b; j--) for (let i = -q; i <= q && !b; i++) if (Math.max(Math.abs(i), Math.abs(j)) === q && m.in(x + i, y + j) && !m.solid(x + i, y + j) && !m.npcs.some(n => n.x === x + i && n.y === y + j) && !m.portals.some(n => n.x === x + i && n.y === y + j)) b = [x + i, y + j]; if (b) [x, y] = b; }
      return o.enter.call(this, id, x, y, ...r); },
  });
}
