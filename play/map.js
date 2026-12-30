// Världen: ytan, kryptan, trollgrottan och drakens håla. Samma frö ger samma värld varje gång.
'use strict';
const rngFrom = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hv = (x, y) => { let h = Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return (h ^ h >>> 16) >>> 0; };

// Marktyper: bild, färg på minikartan, blockerar gång
const GROUND = {
  g:{s:'dngn/floor/grass/grass#', c:'#3d4a2c'}, a:{s:'dngn/floor/grey_dirt#', c:'#4a4643'}, p:{s:'dngn/floor/grass/grass_full', c:'#b39457'},
  c:{s:'dngn/floor/pebble_brown#', c:'#6b5a48'}, f:{s:'dngn/floor/limestone#', c:'#a08a64'},
  w:{s:'dngn/water/shallow_water', c:'#2f6d86', block:1}, b:{s:'dngn/floor/sandstone_floor#', c:'#94702e'},
  m:{s:'dngn/floor/dirt#', c:'#7d5526'}, y:{s:'dngn/floor/moss#', c:'#2a3d22'},
  r:{s:'dngn/floor/pebble_brown#', c:'#5a4a3c'}, k:{s:'dngn/floor/tomb#', c:'#4c4c55'},
  i:{s:'dngn/floor/ice#', c:'#3a5566'},
  s:{s:'dngn/floor/sand#', c:'#a58a4e'},
  l:{s:'dngn/floor/volcanic_floor#', c:'#5c1f17'}, L:{s:'UNUSED/features/lava', c:'#e0641e', block:1},
};
const TREES = ['x/green1', 'x/green2', 'dngn/trees/mangrove1', 'dngn/trees/mangrove3'];
const BURNT = ['x/burnt1', 'x/burnt2', 'x/burnt3', 'x/burnt1', 'x/burnt2'];
const PILLARS = ['dngn/statues/crumbled_column_1','dngn/statues/crumbled_column_2','dngn/statues/crumbled_column_4','dngn/statues/crumbled_column_6'];

class GMap {
  constructor(id, n, w, h, base, dark) {
    Object.assign(this, {id, n, w, h, dark, ver:0});
    this.g = new Array(w * h).fill(base);
    this.o = new Array(w * h).fill('');          // föremål på rutan (bildnamn)
    this.b = new Uint8Array(w * h);              // 1 = blockerar gång, 2 = blockerar även sikt
    this.spawns = []; this.portals = []; this.npcs = [];
  }
  i(x, y) { return y * this.w + x; }
  in(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  gr(x, y) { return this.in(x, y) ? this.g[this.i(x, y)] : ''; }
  solid(x, y) { return !this.in(x, y) || this.b[this.i(x, y)] > 0; }
  opaque(x, y) { return !this.in(x, y) || this.b[this.i(x, y)] > 1; }
  set(x, y, g) { if (this.in(x, y)) { this.ver++; const i = this.i(x, y); this.g[i] = g; this.o[i] = ''; this.b[i] = GROUND[g].block || 0; } }
  put(x, y, s, b = 2) { if (this.in(x, y)) { this.ver++; const i = this.i(x, y); this.o[i] = s; this.b[i] = b; } }
  rect(x, y, w, h, f) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) f(i, j, i === x || j === y || i === x + w - 1 || j === y + h - 1); }
  spawn(m, x, y) { const s = {m, x, y, a:null, at:0}; this.spawns.push(s); return s; }
  los(x0, y0, x1, y1) {
    let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = Math.sign(x1 - x0), sy = Math.sign(y1 - y0), e = dx - dy;
    for (;;) {
      if (x0 === x1 && y0 === y1) return true;
      const e2 = 2 * e; if (e2 > -dy) { e -= dy; x0 += sx; } if (e2 < dx) { e += dx; y0 += sy; }
      if ((x0 !== x1 || y0 !== y1) && this.opaque(x0, y0)) return false;
    }
  }
  // Alla rutor som går att nå från en punkt
  reach(sx, sy) {
    const seen = new Uint8Array(this.w * this.h), q = [[sx, sy]]; seen[this.i(sx, sy)] = 1;
    while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1,0],[-1,0],[0,1],[0,-1]]) if (!this.solid(x + a, y + b) && !seen[this.i(x + a, y + b)]) { seen[this.i(x + a, y + b)] = 1; q.push([x + a, y + b]); } }
    return seen;
  }
}

// ---------- Ytan ----------
// Emberhold ligger runt (55, 60) med en port åt varje håll. Portalerna står på en egen gård utanför södra porten.
// Skogen växer i täta dungar med minst tre rutor fri väg emellan, så att det alltid går att slåss och ta sig fram.
const TOWN = {x:36, y:46, w:39, h:29}, FNT = {x:55, y:60}, SURF = {w:130, h:120, crypt:[110, 59]};
const COURT = {x:60, y:78, w:16, h:9, p:[[62, 80], [65, 80], [68, 80], [71, 80], [65, 84], [68, 84], [71, 84], [74, 84]]}; // platserna för portalerna: norra raden, sedan södra
const inCourt = (x, y) => x >= COURT.x && y >= COURT.y && x < COURT.x + COURT.w && y < COURT.y + COURT.h;
function buildSurface() {
  const m = new GMap('surface', 'Surface', SURF.w, SURF.h, 'g', false), R = rngFrom(7), pick = a => a[R() * a.length | 0], W = m.w, H = m.h;
  const inTown = (x, y, p = 0) => x >= TOWN.x - p && x < TOWN.x + TOWN.w + p && y >= TOWN.y - p && y < TOWN.y + TOWN.h + p;
  const noise = (() => { const gr = []; for (let i = 0; i < 40 * 40; i++) gr.push(R()); return (x, y, s) => { x /= s; y /= s; const X = x | 0, Y = y | 0, fx = x - X, fy = y - Y, a = (i, j) => gr[(j % 40) * 40 + i % 40], S = t => t * t * (3 - 2 * t), l = (p, q, t) => p + (q - p) * t; return l(l(a(X, Y), a(X + 1, Y), S(fx)), l(a(X, Y + 1), a(X + 1, Y + 1), S(fx)), S(fy)); }; })();
  // Gläntor där det inte växer något alls: byn, lägren, gården och öppna platser att jaga på
  const glade = [[56,16,14], [98,92,10], [102,59,16], [68,82,11], [27,60,8], [24,46,6], [12,72,7], [13,54,6], [24,76,6], [12,92,8], [28,96,7], [52,86,11], [72,98,8], [54,104,10], [38,108,6], [84,18,9], [106,16,10], [38,20,6], [84,50,7], [84,72,7], [112,80,7], [80,110,7], [100,110,8]];
  const open = (x, y) => inTown(x, y, 4) || glade.some(([a, b, r]) => Math.hypot(x - a, y - b) < r + noise(x, y, 3) * 2 - 1);
  const wood = new Uint8Array(W * H), at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 1 : wood[y * W + x];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const edge = Math.min(x, y, W - 1 - x, H - 1 - y), n = noise(x + 3, y + 7, 7) * .7 + noise(x + 11, y + 2, 3.5) * .3; let lim = .69; // ju lägre gräns, desto mer skog
    if (x < 35 && y > 38) lim = .585; if (y < 31) lim = .62; if (y > 76 && x > 36 && x < 84) lim = .72;
    wood[y * W + x] = edge < 2 || edge < 5 && n > .4 || !open(x, y) && n > lim ? 1 : 0;
  }
  for (let k = 0; k < 3; k++) { // städa: smala springor växer igen, ensamma träd försvinner
    const free = new Uint8Array(W * H); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { let s = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) s += at(x + i, y + j); if (!s) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) free[(y + j) * W + x + i] = 1; }
    for (let i = 0; i < free.length; i++) if (!free[i]) wood[i] = 1; const seen = new Uint8Array(W * H);
    for (let s = 0; s < wood.length; s++) if (wood[s] && !seen[s]) { const l = [s]; seen[s] = 1; for (let n = 0; n < l.length; n++) { const x = l[n] % W, y = l[n] / W | 0; for (const [a, b] of [[1,0],[-1,0],[0,1],[0,-1]]) { const i = (y + b) * W + x + a; if (x + a >= 0 && y + b >= 0 && x + a < W && y + b < H && wood[i] && !seen[i]) { seen[i] = 1; l.push(i); } } } if (l.length < 6) for (const i of l) wood[i] = 0; }
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { // branden: aska breder ut sig ju längre från byn man kommer, och träden där är förkolnade
    const far = Math.hypot((x - 55) / 65, (y - 66) / 58), ash = noise(x + 9, y + 3, 9) * .6 + far * .55 > .7; if (ash) m.set(x, y, 'a'); if (at(x, y)) m.put(x, y, pick(ash || R() < .25 ? BURNT : TREES));
  }
  // Berget i nordväst
  for (let y = 0; y < 26; y++) for (let x = 0; x < 34; x++) { const d = Math.hypot((x - 14) / 1.25, y - 9) + noise(x, y, 4) * 5; if (d < 14) m.put(x, y, 'dngn/wall/orc#', 2); }
  // Floden
  const ry = x => Math.round(35 + Math.sin(x / 9) * 2.6 + Math.sin(x / 4.1) * .8);
  for (let x = 0; x < W; x++) for (let k = -2; k <= 2; k++) m.set(x, ry(x) + k, 'w');
  // Stigar: tre rutor breda, och en ruta gräs på var sida
  const path = (pts, w = 1) => { for (let i = 1; i < pts.length; i++) { let [x, y] = pts[i - 1]; const [tx, ty] = pts[i]; for (let n = 0; n < 400; n++) { for (let a = -w - 1; a <= w + 1; a++) for (let b = -w - 1; b <= w + 1; b++) { const q = Math.abs(a) + Math.abs(b), g = m.gr(x + a, y + b); if (q <= w) m.set(x + a, y + b, g === 'w' || g === 'b' ? 'b' : 'p'); else if (g !== 'w' && m.b[m.i(x + a, y + b)]) m.set(x + a, y + b, g); } if (x === tx && y === ty) break; if (Math.abs(tx - x) > Math.abs(ty - y) || (Math.abs(tx - x) === Math.abs(ty - y) && R() < .5)) x += Math.sign(tx - x); else y += Math.sign(ty - y); if (R() < .22 && Math.abs(tx - x) + Math.abs(ty - y) > 4 && (y < 28 || y > 43)) { if (Math.abs(tx - x) > Math.abs(ty - y)) y += R() < .5 ? 1 : -1; else x += R() < .5 ? 1 : -1; } } } };
  path([[55,45],[55,30],[56,24],[56,17]]); path([[55,75],[55,88],[54,103]]); path([[55,82],[60,82]]); path([[55,90],[70,95],[84,94],[98,92]]);
  path([[35,60],[27,60],[13,70]]); path([[75,60],[84,60],[92,59]]); path([[55,28],[40,24],[24,19],[20,16]]); path([[56,24],[72,22],[84,18],[106,16]]);
  path([[27,60],[24,76],[14,90],[28,96]]); path([[84,60],[84,50],[88,44],[88,28],[84,18]]); path([[84,60],[84,72],[98,86]]); path([[28,96],[38,108],[54,104],[72,98]]);
  // Byn: gator från fyra portar som möts på torget med fontänen
  m.rect(TOWN.x, TOWN.y, TOWN.w, TOWN.h, (x, y, e) => { m.set(x, y, 'c'); if (e) m.put(x, y, 'dngn/wall/brick_gray#', 2); });
  for (const [x, y, dx, dy] of [[55,46,1,0],[55,74,1,0],[36,60,0,1],[74,60,0,1]]) for (let k = -1; k <= 1; k++) m.set(x + dx * k, y + dy * k, 'p');
  m.rect(54, 47, 3, 27, (x, y) => m.set(x, y, 'p')); m.rect(37, 59, 37, 3, (x, y) => m.set(x, y, 'p'));
  m.rect(48, 54, 15, 13, (x, y) => { const d = Math.hypot((x - 55) / 7.6, (y - 60) / 6.6); if (d < 1) m.set(x, y, d > .84 ? 'p' : 'f'); });
  m.rect(FNT.x - 2, FNT.y - 2, 5, 5, (x, y) => { if (Math.abs(x - FNT.x) + Math.abs(y - FNT.y) < 4) m.b[m.i(x, y)] = 1; }); m.put(FNT.x, FNT.y, 'dngn/sparkling_fountain', 1);
  const house = (x, y, w, h, door) => { m.rect(x, y, w, h, (i, j, e) => { m.set(i, j, 'f'); if (e) m.put(i, j, 'dngn/wall/brick_brown#', 2); }); m.set(door[0], door[1], 'f'); m.put(door[0], door[1], 'dngn/doors/open_door', 0); };
  house(40, 48, 8, 6, [45, 53]); house(62, 48, 8, 6, [64, 53]); house(40, 65, 8, 6, [45, 65]);
  m.npcs.push({id:'smith', x:43, y:50}, {id:'witch', x:66, y:50}, {id:'elder', x:58, y:62}); m.start = {x:55, y:65};
  m.put(41, 49, 'dngn/altars/okawaru', 1); m.put(42, 49, 'item/armour/plate1', 1); m.put(46, 49, 'item/weapon/greatsword1', 1);
  m.put(63, 49, 'item/potion/bubbly', 1); m.put(64, 49, 'item/potion/magenta', 1); m.put(68, 49, 'item/book/dark_blue', 1);
  m.put(41, 69, 'item/misc/misc_box', 1); m.put(42, 69, 'item/misc/misc_box', 1); m.put(46, 67, 'item/misc/misc_lamp', 1);
  // Statyerna står längs kanten av torget, träden längs gatorna
  for (const [x, y, s] of [[49,54,'statue_sword'],[61,54,'statue_ancient_hero'],[49,66,'statue_dragon'],[61,66,'statue_angel']]) m.put(x, y, 'dngn/statues/' + (s === 'statue_ancient_hero' ? 'statue_sword' : s === 'statue_dragon' ? 'statue_angel' : s), 1);
  for (const [x, y, s] of [[52,49,'dngn/trees/tree1_yellow'],[58,49,'dngn/trees/tree1_red'],[52,72,'dngn/trees/tree1_red'],[57,72,'dngn/trees/tree1_yellow'],[38,55,'x/green1'],[72,55,'x/green2'],[38,48,'x/green2'],[72,48,'x/green1'],[38,64,'x/green1'],[65,56,'dngn/trees/tree1_yellow'],[72,57,'x/green1'],[72,62,'dngn/trees/tree1_red']]) m.put(x, y, s, 1);
  m.put(40, 57, 'x/crate', 1); m.put(42, 57, 'x/crate', 1); m.put(44, 57, 'x/stall', 1); m.put(41, 57, 'x/stall', 1);
  // Träningsplatsen har ett eget staket med öppning åt norr
  m.rect(58, 67, 8, 6, (x, y, e) => { m.set(x, y, 'm'); if (e && !(y === 67 && x > 60 && x < 64)) m.put(x, y, 'x/fence', 1); });
  // Portalgården
  m.rect(COURT.x, COURT.y, COURT.w, COURT.h, (x, y, e) => { m.set(x, y, 'f'); if (e && Math.abs(y - 82) > 1) m.put(x, y, 'dngn/wall/stone_gray#', 1); else if (e && x > COURT.x) m.put(x, y, 'dngn/wall/stone_gray#', 1); });
  const P = COURT.p, port = (i, o) => m.portals.push({x:P[i][0], y:P[i][1], ...o});
  port(2, {sign:'Rift', to:'rift', if:'dragon', s:'dngn/gateways/zig_portal', n:'The Rift'}); port(4, {sign:'Coast', to:'coast', if:'architect', s:'dngn/gateways/stone_arch', n:'The Salt Door'}); port(3, {sign:'Ruins', to:'snow', if:'dragon', s:'dngn/gateways/transit_pandemonium', n:'The Maker\'s Arch'});
  port(1, {sign:'Trials', to:'trials', if:'trials', s:'dngn/gateways/bailey_portal', n:'The Trials'}); port(5, {sign:'Lantern', to:'hull', if:'ymmr', not:'base', s:'dngn/gateways/portal_rotated', n:'The Lantern'}); port(5, {sign:'Lantern', to:'base', if:'base', s:'dngn/gateways/portal_rotated', n:'The Lantern'});
  // Orchlägret
  m.rect(46, 9, 21, 15, (x, y, e) => { m.set(x, y, 'm'); if (e && hv(x, y) % 9) m.put(x, y, 'dngn/wall/stone2_brown#', 2); });
  m.rect(55, 22, 3, 3, (x, y) => m.set(x, y, 'm')); m.rect(65, 15, 3, 3, (x, y) => m.set(x, y, 'm')); m.put(52, 13, 'dngn/statues/orcish_idol', 1); m.put(61, 13, 'dngn/statues/orcish_idol', 1);
  for (const [x, y] of [[50,18],[63,18],[49,12],[64,12]]) m.put(x, y, 'dngn/statues/crumbled_column_1', 1);
  m.put(56, 16, 'x/fire#', 1); m.spawn('chief', 56, 12);
  for (const [k, x, y] of [['orcwar',53,14],['orcwar',60,14],['shaman',62,11],['orc',50,20],['orc',62,20],['orc',48,15],['orc',64,14]]) m.spawn(k, x, y);
  // Tjuvarnas läger
  m.rect(89, 84, 19, 17, (x, y) => { if (Math.hypot(x - 98, (y - 92) * 1.15) < 8.5) m.set(x, y, 'm'); });
  for (const [x, y] of [[94,88],[102,89],[93,96],[103,96]]) m.put(x, y, 'item/misc/misc_box', 1); m.put(98, 89, 'dngn/statues/statue_imp', 1); m.put(98, 93, 'x/fire#', 1);
  // Kyrkogården: breda gångar mellan raderna
  m.rect(91, 48, 23, 23, (x, y, e) => { m.set(x, y, 'y'); if (e && hv(x, y) % 11) m.put(x, y, 'dngn/wall/catacombs#', 2); });
  m.rect(90, 58, 3, 3, (x, y) => m.set(x, y, 'p')); for (let y = 51; y < 69; y += 4) for (let x = 95; x < 111; x += 4) if (y !== 59) m.put(x, y, R() < .2 ? 'dngn/statues/statue_angel' : pick(PILLARS), 1);
  m.portals.push({x:SURF.crypt[0], y:SURF.crypt[1], to:'crypt', s:'dngn/gateways/enter_crypt', n:'The Crypt'});
  m.set(20, 15, 'm'); m.rect(17, 15, 7, 5, (x, y) => m.set(x, y, 'm')); m.portals.push({x:20, y:15, to:'cave', s:'dngn/gateways/enter_depths', n:'Troll Caves'});
  // Små lägerplatser ute i markerna
  for (const [x, y, s] of [[24,45,'x/crate'],[23,46,'x/fire#'],[12,71,'dngn/statues/orcish_idol'],[12,92,'dngn/statues/crumbled_column_2'],[14,94,'dngn/statues/crumbled_column_4'],[72,97,'x/crate'],[73,99,'x/hay'],[38,107,'dngn/statues/crumbled_column_1'],[112,79,'x/fire#'],[113,81,'x/crate'],[106,15,'dngn/statues/orcish_idol'],[107,18,'x/fire#'],[100,110,'dngn/statues/statue_imp'],[80,110,'dngn/statues/crumbled_column_6']]) m.put(x, y, s, 1);
  // Fickor som ingen når fylls med skog, så att inget ser öppet ut men är stängt
  let seen = m.reach(m.start.x, m.start.y); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!m.solid(x, y) && !seen[m.i(x, y)] && !inTown(x, y) && (m.gr(x, y) === 'g' || m.gr(x, y) === 'a')) m.put(x, y, pick(m.gr(x, y) === 'a' ? BURNT : TREES));
  const near = (x, y, r, rx = r) => { for (let n = 0; n < 60; n++) { const a = x + Math.round((R() * 2 - 1) * rx), b = y + Math.round((R() * 2 - 1) * r); if (!m.solid(a, b) && !m.portals.some(p => p.x === a && p.y === b)) return [a, b]; } return null; };
  // Inget monster börjar där man landar när man reser via kartan (PLACE_AT i travel.js)
  const many = (k, n, x, y, r, rx) => { for (let i = 0, g = 0; i < n && g < 900; g++) { const p = near(x, y, r, rx); if (p && seen[m.i(...p)] && !inTown(p[0], p[1], 3) && !(Math.abs(p[0] - 67.5) < 11 && Math.abs(p[1] - 82) < 7) && !Object.values(PLACE_AT).some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 10) && !m.spawns.some(s => Math.abs(s.x - p[0]) + Math.abs(s.y - p[1]) < 4)) { m.spawn(k, ...p); i++; } } };
  many('rat', 16, 50, 87, 7, 13); many('rat', 4, 80, 82, 5); many('adder', 15, 56, 105, 8, 20);
  many('goblin', 11, 98, 92, 9, 11); many('slinger', 7, 98, 93, 8, 10); many('goblin', 3, 114, 80, 5);
  many('wolf', 18, 26, 60, 17, 8); many('spider', 14, 11, 70, 18, 8); many('bear', 7, 20, 96, 14, 14); many('bear', 2, 10, 48, 6);
  many('orc', 10, 56, 16, 14, 18); many('orcwar', 4, 38, 20, 9); many('orc', 7, 90, 20, 10, 14); many('orcwar', 5, 106, 16, 9, 12); many('shaman', 3, 104, 15, 8, 11);
  many('skel', 14, 102, 59, 9); many('ghoul', 5, 104, 58, 8); many('troll', 2, 26, 21, 4);
  return m;
}

function buildCrypt() {
  const m = new GMap('crypt', 'The Crypt', 58, 58, 'k', true), R = rngFrom(23);
  for (let i = 0; i < m.g.length; i++) { m.o[i] = 'dngn/wall/catacombs#'; m.b[i] = 2; }
  const rooms = [[4,46,9,8],[20,45,10,9],[38,46,12,8],[42,31,11,9],[24,31,11,8],[5,30,11,9],[4,15,10,9],[20,16,10,8],[36,16,13,8],[20,2,18,10]];
  const mid = r => [r[0] + (r[2] >> 1), r[1] + (r[3] >> 1)];
  const dig = (x, y) => m.set(x, y, 'k');
  rooms.forEach(r => m.rect(...r, dig));
  for (let i = 1; i < rooms.length; i++) { let [x, y] = mid(rooms[i - 1]); const [tx, ty] = mid(rooms[i]); while (x !== tx) { dig(x, y); dig(x, y + 1); x += Math.sign(tx - x); } while (y !== ty) { dig(x, y); dig(x + 1, y); y += Math.sign(ty - y); } }
  rooms.forEach((r, i) => { if (!i) return; for (const [x, y] of [[r[0] + 1, r[1] + 1], [r[0] + r[2] - 2, r[1] + 1], [r[0] + 1, r[1] + r[3] - 2], [r[0] + r[2] - 2, r[1] + r[3] - 2]]) if (R() < .6) m.put(x, y, PILLARS[R() * 4 | 0], 1); });
  m.start = {x:8, y:50}; m.portals.push({x:6, y:50, to:'surface', tx:SURF.crypt[0] - 1, ty:SURF.crypt[1] + 1, s:'dngn/gateways/return_depths', n:'Up to the graveyard'});
  const pop = (i, l) => { const r = rooms[i]; for (const k of l) for (let g = 0; g < 50; g++) { const x = r[0] + 1 + (R() * (r[2] - 2) | 0), y = r[1] + 1 + (R() * (r[3] - 2) | 0); if (!m.solid(x, y) && !m.spawns.some(s => s.x === x && s.y === y)) { m.spawn(k, x, y); break; } } };
  pop(1, ['skel','skel','skel']); pop(2, ['skel','skel','ghoul','ghoul']); pop(3, ['ghoul','ghoul','skel','ghost']); pop(4, ['ghost','ghost','skel','skel']);
  pop(5, ['ghoul','ghoul','ghoul','ghost']); pop(6, ['vampire','skel','skel']); pop(7, ['vampire','ghost','ghost']); pop(8, ['vampire','vampire','ghoul','ghoul']);
  m.put(28, 3, 'dngn/altars/yredelemnul', 1); m.spawn('lich', 28, 5); m.rect(21, 3, 1, 1, () => {});
  return m;
}

function buildCave() {
  const m = new GMap('cave', 'Troll Caves', 64, 60, 'r', true);
  for (let seed = 5; ; seed++) {
    const R = rngFrom(seed); let a = new Uint8Array(m.w * m.h).map((_, i) => { const x = i % m.w, y = i / m.w | 0; return x < 2 || y < 2 || x > m.w - 3 || y > m.h - 3 || R() < .44 ? 1 : 0; });
    for (let n = 0; n < 5; n++) a = a.map((_, i) => { const x = i % m.w, y = i / m.w | 0; if (x < 2 || y < 2 || x > m.w - 3 || y > m.h - 3) return 1; let c = 0; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) c += a[i + q * m.w + p]; return c > 4 ? 1 : 0; });
    a.forEach((v, i) => { m.o[i] = v ? 'dngn/wall/lair#' : ''; m.b[i] = v ? 2 : 0; m.g[i] = 'r'; });
    const S = [6, 52], E = [55, 7]; for (const [cx, cy] of [S, E]) m.rect(cx - 3, cy - 3, 7, 7, (x, y) => m.set(x, y, 'r'));
    const seen = m.reach(...S), open = [...seen].reduce((s, v) => s + v, 0); if (!seen[m.i(...E)] || open < 1300) continue;
    m.start = {x:S[0] + 1, y:S[1]};
    m.portals.push({x:S[0] - 1, y:S[1], to:'surface', tx:20, ty:17, s:'dngn/gateways/return_depths', n:'Out into the daylight'});
    m.portals.push({x:E[0], y:E[1], to:'lair', s:'dngn/gateways/enter_gehenna1', need:'sigil', n:'The Dragon Gate'});
    const put = (k, n, lo, hi) => { for (let i = 0, g = 0; i < n && g < 3000; g++) { const x = R() * m.w | 0, y = R() * m.h | 0, d = Math.hypot(x - S[0], y - S[1]); if (seen[m.i(x, y)] && d > lo && d < hi && !m.portals.some(p => Math.hypot(p.x - x, p.y - y) < 3) && !m.spawns.some(s => Math.abs(s.x - x) + Math.abs(s.y - y) < 4)) { m.spawn(k, x, y); i++; } } };
    put('troll', 16, 9, 60); put('cyclops', 9, 28, 90); put('drake', 7, 44, 90); return m;
  }
}

function buildLair() {
  const m = new GMap('lair', 'The Dragon\'s Lair', 34, 34, 'l', true);
  m.rect(0, 0, 34, 34, (x, y) => { const d = Math.hypot(x - 17, (y - 14) * 1.05) + (hv(x, y) % 10) / 9; const hall = Math.abs(x - 17) < 3 && y > 20 && y < 32; if (d > 12.5 && !hall) m.put(x, y, 'dngn/wall/volcanic_wall#', 2); });
  for (const [x, y] of [[10,9],[24,9],[10,18],[24,18]]) m.rect(x - 1, y - 1, 3, 3, (i, j) => { if (hv(i, j) % 5) m.set(i, j, 'L'); });
  m.start = {x:17, y:29}; m.portals.push({x:17, y:31, to:'cave', tx:55, ty:9, s:'dngn/gateways/return_vestibule', n:'Back to the caves'});
  m.spawn('dragon', 17, 10); m.spawn('drake', 12, 22); m.spawn('drake', 22, 22);
  return m;
}

// En våning i Djupet. Samma djup och frö ger samma våning, så att ett sparat spel hittar tillbaka.
function buildDeep(depth, run) {
  const th = DEEP[((depth - 1) / 5 | 0) % DEEP.length], boss = depth % 5 === 0, W = 46, H = 42, m = new GMap('deep', th.n, W, H, th.ground, true), lvl = deepLevel(depth);
  Object.assign(m, {depth, lvl, th});
  for (let seed = run * 131 + depth * 7919; ; seed++) {
    const R = rngFrom(seed), solid = new Uint8Array(W * H).fill(1), at = (x, y) => solid[y * W + x], dig = (x, y) => { if (x > 1 && y > 1 && x < W - 2 && y < H - 2) solid[y * W + x] = 0; };
    const S = [6, H - 7], E = [W - 8, 8];
    if (th.rooms) { // salar i ett rutnät som binds ihop av gångar
      const c = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const w = 6 + (R() * 4 | 0), h = 6 + (R() * 4 | 0), x = 3 + i * 10 + (R() * 2 | 0), y = 3 + j * 13 + (R() * 3 | 0); m.rect(x, y, w, h, dig); c.push([x + (w >> 1), y + (h >> 1)]); }
      const link = (a, b) => { let [x, y] = c[a]; const [tx, ty] = c[b]; while (x !== tx) { dig(x, y); dig(x, y + 1); x += Math.sign(tx - x); } while (y !== ty) { dig(x, y); dig(x + 1, y); y += Math.sign(ty - y); } };
      for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const n = j * 4 + i; if (i < 3 && R() < .75) link(n, n + 1); if (j < 2 && R() < .75) link(n, n + 4); }
    } else { // naturliga grottor
      let a = solid.map((_, i) => { const x = i % W, y = i / W | 0; return x < 2 || y < 2 || x > W - 3 || y > H - 3 || R() < .43 ? 1 : 0; });
      for (let n = 0; n < 5; n++) a = a.map((_, i) => { const x = i % W, y = i / W | 0; if (x < 2 || y < 2 || x > W - 3 || y > H - 3) return 1; let c = 0; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) c += a[i + q * W + p]; return c > 4 ? 1 : 0; });
      solid.set(a);
    }
    m.rect(S[0] - 2, S[1] - 2, 5, 5, dig); const br = boss ? 6 : 2; m.rect(E[0] - br, E[1] - br, br * 2 + 1, br * 2 + 1, dig);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { m.set(x, y, th.ground); if (at(x, y)) m.put(x, y, th.wall, 2); }
    const seen = m.reach(...S), open = seen.reduce((s, v) => s + v, 0); if (!seen[m.i(...E)] || open < 520) continue;
    m.start = {x:S[0] + 1, y:S[1]}; m.portals = [{x:S[0] - 1, y:S[1], to:'surface', s:'dngn/gateways/return_depths', n:'Back to Emberhold'}, {x:E[0] + (boss ? 4 : 0), y:E[1] - (boss ? 4 : 0), to:'deep', down:1, s:'dngn/gateways/enter_depths', n:'Deeper'}]; m.spawns = [];
    for (let i = 0; i < 14; i++) { const x = R() * W | 0, y = R() * H | 0; if (seen[m.i(x, y)] && Math.hypot(x - S[0], y - S[1]) > 5 && Math.hypot(x - E[0], y - E[1]) > 8 && [-1, 0, 1].every(j => [-1, 0, 1].every(k => !m.solid(x + k, y + j)))) m.put(x, y, PILLARS[R() * 4 | 0], 1); }
    if (boss) Object.assign(m.spawn(th.boss, E[0], E[1] + 1), {lvl:lvl + 1, once:1});
    const n = 15 + Math.min(7, depth / 3 | 0) - (boss ? 5 : 0); for (let i = 0, g = 0; i < n && g < 4000; g++) { const x = R() * W | 0, y = R() * H | 0; if (!seen[m.i(x, y)] || m.solid(x, y) || Math.hypot(x - S[0], y - S[1]) < 9 || boss && Math.hypot(x - E[0], y - E[1]) < 10 || m.portals.some(p => Math.hypot(p.x - x, p.y - y) < 2) || m.spawns.some(s => Math.abs(s.x - x) + Math.abs(s.y - y) < 4)) continue; m.spawn(th.mons[R() * th.mons.length | 0], x, y).lvl = lvl + (R() < .3 ? 1 : 0); i++; }
    return deepVeins(m, depth, run);
  }
}

// Vilken karta man kommer ifrån. Används av pilen, världskartan och testroboten
const PARENT = {crypt:'surface', cave:'surface', lair:'cave', snow:'surface', core:'snow', coast:'surface', sunk:'coast', trench:'sunk', base:'surface'};
const mapOf = k => (Object.values(G.maps).find(m => m.id !== 'trial' && m.id !== 'deep' && m.id !== 'world' && m.id !== 'dun' && m.spawns.some(s => s.m === k)) || {}).id;
const doorTo = (M, to) => { if (M.id === to) return null; if (M.id === 'base' && ['hull', 'garden', 'engine', 'bridge'].includes(to)) return M.portals.find(o => o.to === 'hull' && G.openPortal(o)) || null; let k = to; while (PARENT[k] && PARENT[k] !== M.id) k = PARENT[k]; if (PARENT[k] !== M.id) k = PARENT[M.id]; return M.portals.find(o => o.to === to && G.openPortal(o)) || M.portals.find(o => o.to === k) || null; };
const ZONES = {crypt:['The Crypt','level 9 to 14'], cave:['Troll Caves','level 11 to 15'], lair:['The Dragon\'s Lair','level 16 and up']};
function zoneAt(m, x, y) { const z = zoneOf(m, x, y); if (m.depth || m.world || m.dun || m.ruin || m.orch || z.safe || typeof G === 'undefined' || !G.p || !G.p.rb) return z; return {...z, l:z.l.replace(/\d+/g, n => +n + G.rbUp(+n))}; } // efter Rebirth börjar de första områdena högre
function zoneOf(m, x, y) {
  if (m.zone) return m.zone(x, y);
  if (m.depth) return {n:m.n, l:`the Deep, floor ${m.depth}, level ${m.lvl}`};
  if (m.dun) return {n:m.n, l:`${m.dun.w ? 'Dire, level' : 'level'} ${m.lvl}`};
  if (m.world) return {n:m.n, l:`${WORLDS[m.world.k].n}, level ${m.lvl}`};
  if (m.ruin) return {n:ZONES[m.id][0], l:`level ${m.lvl} and up`};
  if (ZONES[m.id]) return {n:ZONES[m.id][0], l:ZONES[m.id][1], safe:m.safe};
  if (x >= TOWN.x && y >= TOWN.y && x < TOWN.x + TOWN.w && y < TOWN.y + TOWN.h) return {n:'Emberhold', l:'safe haven', safe:1};
  if (inCourt(x, y)) return {n:'The Gate Court', l:'safe haven', safe:1};
  if (y < 32) return x < 34 ? {n:'Troll Mountain', l:'level 8 to 11'} : {n:'Orclands', l:'level 6 to 11'};
  if (x >= 89 && y > 45 && y < 73) return {n:'The Graveyard', l:'level 7 to 9'};
  if (x > 84 && y > 78) return {n:'Thieves\' Camp', l:'level 3 to 4'};
  if (x < 36 && y > 39) return x < 17 || y > 82 ? {n:'The Deepwood', l:'level 5 to 7'} : {n:'Wolfwood', l:'level 4 to 5'};
  if (y > 74) return y > 94 ? {n:'Adder Fields', l:'level 2'} : {n:'South Meadow', l:'level 1'};
  return {n:'The Scorched Fields', l:'level 2 to 5'};
}
