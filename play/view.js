// Ritar världen på en canvas. Alla bilder ritas i hela pixelmultiplar så att de håller sig skarpa.
'use strict';
const atlasImg = new Image();
const sprite = (k, v = 0) => { const a = ATLAS[k]; return a[v % a.length]; };
const time0 = t => t === undefined ? 9 : G.time - t; // sekunder sedan något hände
const View = {
  init(cv) { this.cv = cv; this.c = cv.getContext('2d', {alpha:false}); this.doll = document.createElement('canvas'); this.doll.width = this.doll.height = 32; this.white = document.createElement('canvas'); this.white.width = this.white.height = 32; },
  resize() {
    const r = this.cv.getBoundingClientRect(), d = Math.min(this.fast === 0 ? 2 : 3, devicePixelRatio || 1); this.dpr = d;
    this.cv.width = Math.max(1, Math.round(r.width * d)); this.cv.height = Math.max(1, Math.round(r.height * d));
    const small = Math.min(innerWidth, innerHeight) < 560, k = small ? Math.min(this.cv.width / 9.5, this.cv.height / 9.5) : Math.min(this.cv.width / 15, this.cv.height / 11);
    this.k = Math.max(1, Math.round(k / 32)); this.T = this.k * 32;
  },
  spr(k, x, y, v = 0, w = this.T) { const i = sprite(k, v); this.c.drawImage(atlasImg, i % ATLAS_COLS * 32, (i / ATLAS_COLS | 0) * 32, 32, 32, x, y, w, w); },
  // Spelarens figur sätts ihop av kroppen och utrustningen
  dressUp(p, cv = this.doll) {
    const c = cv.getContext('2d'), L = LOOKS[p.look] || LOOKS[0], e = p.eq, d = s => G.wrDoll(p, s); c.clearRect(0, 0, 32, 32); // garderoben kan ha låst utseendet
    const robe = /robe_/.test(d('armor') || '');
    const E2 = DEEDS[p.evo5 || p.evo4 || p.evo3 || p.evo2], E1 = DEEDS[p.evo4 || p.evo1]; for (const k of [E2 && E2.wing, E1 && E1.cape, L.base, !robe && LEGS, d('boots'), d('armor'), !d('helmet') && L.hair, d('helmet'), d('weapon'), d('shield')]) if (k && ATLAS[k]) { const i = sprite(k); c.drawImage(atlasImg, i % ATLAS_COLS * 32, (i / ATLAS_COLS | 0) * 32, 32, 32, 0, 0, 32, 32); }
  },
  toTile(cx, cy) { const r = this.cv.getBoundingClientRect(); return [Math.floor(((cx - r.left) * this.dpr + this.ox) / this.T), Math.floor(((cy - r.top) * this.dpr + this.oy) / this.T)]; },
  board(t, x, y) { // liten träskylt i kedjor under en portal
    this.bars.unshift(() => { const c = this.c, k = this.k, H = G.p; if (Math.abs((H.px + .5) * this.T - this.ox - x) < this.T * .9 && Math.abs(H.py * this.T - this.oy - y) < this.T * .7) c.globalAlpha = .3; const s = Math.round(Math.max(10.5 * this.dpr, 5 * k)); c.font = `700 ${s}px "Fira Sans",sans-serif`; const w = Math.max(this.T * .95, c.measureText(t).width + 7 * k), h = s * 1.45, X = Math.round(x - w / 2), Y = Math.round(y + 2.5 * k); c.fillStyle = '#17110c'; for (const d of [.18, .82]) c.fillRect(Math.round(X + w * d), y - k, Math.max(1, k), 4 * k); c.fillRect(X - k, Y - k, w + 2 * k, h + 2 * k); c.fillStyle = '#6d4526'; c.fillRect(X, Y, w, h); c.fillStyle = '#8c5c34'; c.fillRect(X, Y, w, k); c.fillStyle = '#4b2e18'; c.fillRect(X, Y + h - k, w, k); c.fillRect(X, Math.round(Y + h * .5), w, Math.max(1, k * .5)); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = Math.max(2, s / 5); c.strokeStyle = 'rgba(20,10,4,.9)'; c.strokeText(t, x, Y + h * .54); c.fillStyle = '#ffe9b8'; c.fillText(t, x, Y + h * .54); c.textBaseline = 'alphabetic'; c.globalAlpha = 1; });
  },
  tag(t, x, y, col, size = 1) { this.bars.push(() => { const s = (this.txt || 1) * Math.max(11 * this.dpr, 5.6 * this.k) * size, w = t.length * s * .54, B = this.bx; let n = 0; while (n < 6 && B.some(b => Math.abs(b[0] - x) < (b[2] + w) / 2 && Math.abs(b[1] - y) < s * .95)) { y -= s * .5; n++; } B.push([x, y, w]); this.label(t, x, y, col, size); }); }, // text som ska ligga ovanpå ljuset
  draw(time) {
    const c = this.c, W = this.cv.width, H = this.cv.height, T = this.T, p = G.p, M = G.map; c.imageSmoothingEnabled = false; c.fillStyle = '#0b0a09'; c.fillRect(0, 0, W, H); if (!p || !M) return;
    const vt = Math.min(.1, Math.max(0, time - (this.vt ?? time))); this.vt = time; this.pace(vt); this.drain(vt); if (G.on ? !G.paused : true) this.step(vt); this.bars = [];
    // Kameran glider efter spelaren; på mobil lämnas plats för knapparna nedtill
    const F = G.camAt && G.camAt(W / T); if (F) this.pan = 1; if (this.camM !== M || !this.pan && Math.hypot((this.cx ?? 1e9) - p.px, this.cy - p.py) > 3.5) { this.camM = M; this.pan = 0; this.cx = p.px; this.cy = p.py; } else { const q = 1 - Math.exp(-vt * 13), [x, y] = F || [p.px, p.py]; this.cx += (x - this.cx) * q; this.cy += (y - this.cy) * q; if (!F && Math.hypot(this.cx - p.px, this.cy - p.py) < .5) this.pan = 0; }
    let ox = Math.round((this.cx + .5) * T - W / 2), oy = Math.round((this.cy + .5) * T - H / 2 + (this.lift || 0) * this.dpr);
    if (G.shake > 0) { const s = G.shake * 14 * this.k / 2; ox += Math.round(rnd(-s, s)); oy += Math.round(rnd(-s, s)); }
    this.ox = ox; this.oy = oy; const x0 = Math.floor(ox / T), y0 = Math.floor(oy / T), x1 = Math.ceil((ox + W) / T), y1 = Math.ceil((oy + H) / T);
    const wave = Math.floor(time * 1.5) % 2;
    // Marken ligger sparad i bitar. Bara vattnet ritas om, lavans glöd ligger i bitarna (ground)
    this.ground(M, x0, y0, x1, y1);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (M.gr(x, y) === 'w') this.water(M, x, y, x * T - ox, y * T - oy, wave);
    this.tides(M, x0, y0, x1, y1, time);
    this.meadow(M, x0, y0, x1, y1, time); if (this.abWalls) this.abWalls();
    for (const b of G.blood) { c.globalAlpha = Math.min(1, (25 - b.t) / 5); this.spr(b.s, b.x * T - ox, b.y * T - oy); } c.globalAlpha = 1;
    for (const g of G.ground.values()) { c.globalAlpha = Math.min(1, g.t) * .8; const X = g.x * T - ox, Y = g.y * T - oy; c.fillStyle = g.el === 'is' ? 'rgba(90,170,230,.35)' : 'rgba(230,90,20,.4)'; c.fillRect(X, Y, T, T); const f = g.el === 'is' ? 'effect/cloud_cold#' : 'effect/cloud_fire#'; this.spr(f, X, Y, (time * 5 | 0) + g.x * 3 + g.y); } c.globalAlpha = 1;
    for (const q of G.traps) this.spr('dngn/traps/blade', q.x * T - ox, q.y * T - oy);
    this.ascGround(time, ox, oy); for (const q of G.rifts) this.pxl((q.x - 2.2) * T - ox, (q.y - 2.2) * T - oy, T * 5.4, T * 5.4, c => { const X = (q.x + .5) * T - ox, Y = (q.y + .5) * T - oy, R = T * 2.5 * Math.min(1, (5 - q.t) * 4, q.t * 3), g = c.createRadialGradient(X, Y, 0, X, Y, R + 1); g.addColorStop(0, 'rgba(4,0,12,.95)'); g.addColorStop(.7, 'rgba(40,8,80,.75)'); g.addColorStop(1, 'rgba(150,80,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(X, Y, R, 0, 7); c.fill(); for (let i = 0; i < 14; i++) { const a = i * 2.4 + time * 2, r = R * (1 - (time * .7 + i / 14) % 1); c.fillStyle = 'rgba(200,150,255,.8)'; c.fillRect(X + Math.cos(a) * r, Y + Math.sin(a) * r, 2 * this.k, 2 * this.k); } });
    // Varningsrutor
    for (const h of G.hazards) { const q = h.t / h.wind; for (const [x, y] of h.tiles) { const X = x * T - ox, Y = y * T - oy, i = this.k; c.fillStyle = `rgba(230,40,20,${.22 + .3 * q})`; c.fillRect(X, Y, T, T); c.strokeStyle = `rgba(255,120,70,${.5 + .5 * q})`; c.lineWidth = i; c.strokeRect(X + i / 2, Y + i / 2, T - i, T - i); } }
    for (const l of G.loot.values()) if (l.map === M.id) { const X = l.x * T - ox, Y = l.y * T - oy, it = l.items.find(i => i.id !== 'gold'), g = l.items.find(i => i.id === 'gold'); if (g) this.spr(g.n > 100 ? 'item/gold/25' : g.n > 15 ? 'item/gold/08' : 'item/gold/03', X, Y); const top = l.items.reduce((a, i) => Math.max(a, i.r || 0), 0); if (top) { const c = this.c, w = T * (.16 + .03 * Math.sin(time * 4)), gr = c.createLinearGradient(0, Y - T * 1.1, 0, Y + T * .7); gr.addColorStop(0, RARITY[top].c + '00'); gr.addColorStop(1, RARITY[top].c + 'cc'); c.fillStyle = gr; c.fillRect(X + T / 2 - w, Y - T * 1.1, w * 2, T * 1.8); } if (it) this.spr(ITEMS[it.id].icon, X, Y - (g ? 5 * this.k : 0)); }
    if (p.path) { const e = p.path[p.path.length - 1]; this.spr('misc/cursor', e[0] * T - ox, e[1] * T - oy); }
    this.corpses(time);
    if (p.tgt) this.spr('misc/cursor_red', p.tgt.px * T - ox, p.tgt.py * T - oy);
    // Föremål och figurer rad för rad så att det som står närmast hamnar överst
    const rows = new Map(), put = (y, f) => { const k = Math.round(y); (rows.get(k) || rows.set(k, []).get(k)).push(f); };
    if (this.abRows) this.abRows(put, y0, y1, time, vt);
    for (const t of M.portals) if (G.openPortal(t)) put(t.y, () => { if (this.abDoor && (t.to === 'house' || M.id === 'house')) this.abDoor('own', t.x * T - ox, t.y * T - oy, cheb(t, p) < 3); else this.spr(t.s, t.x * T - ox, t.y * T - oy); if (t.sign) { this.board(t.sign, (t.x + .5) * T - ox, (t.y + 1) * T - oy); const l = G.signLvl(t); if (l) this.tag('Level ' + l, (t.x + .5) * T - ox, t.y * T - oy - 2 * this.k, l > p.lvl + 2 ? '#ff9a8a' : '#8fe88f', .85); } });
    for (const q of M.cons || []) { const X = q.x * T - ox, Y = q.y * T - oy, on = (p.cons || []).includes(q.i); if (X > -T && Y > -T && X < W + T && Y < H + T) put(q.y - .4, () => { this.spr(on ? 'x/console_on' : 'x/console', X, Y); if (!on) this.tag('Console', X + T / 2, Y - 3 * this.k, '#ffcf8a'); }); }
    for (const q of M.chests || []) { const X = q.x * T - ox, Y = q.y * T - oy; if (X > -T && Y > -T && X < W + T && Y < H + T) put(q.y, () => { c.globalAlpha = 1 - .75 * G.tide(); this.spr(M.ship ? q.got ? 'x/locker_open' : 'x/locker' : q.got ? 'x/chest_open' : 'x/chest', X, Y); c.globalAlpha = 1; if (!q.got && (!M.ship || G.deckLit()) && time * 1.3 % 3 < .5) { c.fillStyle = '#fff6c8'; const z = Math.sin((time * 1.3 % 3) * 6.28) * 3 * this.k; c.fillRect(X + T * .62 - z, Y + T * .38, z * 2, this.k); c.fillRect(X + T * .62, Y + T * .38 - z, this.k, z * 2); } }); }
    for (const q of M.spots || []) { const X = q.x * T - ox, Y = q.y * T - oy; if (X > -T && Y > -T && X < W + T && Y < H + T) put(q.y - 1, () => this.spot(q, X, Y, time)); }
    for (const q of M.notes || []) put(q.y, () => { const X = q.x * T - ox, Y = q.y * T - oy, got = p.notes.includes(q.i); c.globalAlpha = got ? .45 : 1; this.spr('mon/nonliving/fulminant_prism3', X, Y + Math.sin(time * 2 + q.x) * 2 * this.k); c.globalAlpha = 1; if (!got) this.tag(q.i > 13 ? 'Log' : 'Memory', X + T / 2, Y - 3 * this.k, '#9fe8ff'); });
    for (const n of M.npcs) if (!n.nd) put(n.y, () => { const d = NPCS[n.id], X = n.x * T - ox, Y = n.y * T - oy; if (d.rv !== undefined) this.rvFig(d.rv, X, Y, cheb(n, p) > 4 ? 'd' : Math.abs(p.x - n.x) >= Math.abs(p.y - n.y) ? p.x < n.x ? 'l' : 'r' : p.y < n.y ? 'u' : 'd'); else this.spr(d.s, X, Y, n.id === 'fire' ? time * 6 | 0 : 0); if (cheb(n, p) < 5) this.tag(d.tag || d.n.split(' ').pop(), X + T / 2, Y - 3 * this.k, '#8fe0ff'); if (n.id === 'elder' && G.p.q < QUESTS.length && (!G.p.qa || G.p.qn >= QUESTS[G.p.q].n)) this.tag(G.p.qa ? '?' : '!', X + T / 2, Y - 13 * this.k + Math.sin(time * 4) * 2 * this.k, '#ffd84a', 2); if (n.id === 'elder' && ['offer', 'done'].includes(G.deepQ())) this.tag(G.deepQ() === 'done' ? '?' : '!', X + T * .85, Y - 11 * this.k + Math.sin(time * 4 + 1) * 2 * this.k, DEEPQ.c, 1.6); if (n.id === 'runa' && (!Object.keys(p.leg.w).length || G.legLive().some(k => G.legReady(k)))) this.tag('!', X + T / 2, Y - 13 * this.k + Math.sin(time * 4) * 2 * this.k, '#8fd0ff', 2); });
    for (const m of G.mons) put(m.py, () => this.actor(m, m.d.s, time));
    for (const q of this.dead) put(q.y + q.dy, () => this.corpse(q));
    if (G.pet) put(G.pet.py, () => this.pet(G.pet, time));
    for (const a of G.dead) put(a.py, () => this.pet(a, time)); put(p.py, () => { this.actor(p, null, time); this.spirits(p, time); this.lights(p, time); });
    for (let y = y0; y <= y1; y++) {
      if (y >= 0 && y < M.h) for (let x = x0; x < x1; x++) { if (!M.in(x, y)) continue; const o = M.o[M.i(x, y)]; if (o) { const h = hv(x, y), X = x * T - ox, Y = y * T - oy; if (this.abTile && this.abTile(M, x, y, X, Y, h, time)) continue; if (ROCK.test(o)) this.rock(M, x, y, X, Y); else this.spr(o, X, Y, o[0] === 'e' || o === 'x/fire#' ? (time * 6 | 0) + x : h & 0xffff); if (h % 3 === 0 && o.startsWith('x/burnt')) this.embers(X, Y, h, time); const tk = M.tor && M.tor.get(M.i(x, y)); if (tk) this.torch(tk, X, Y, h, time); const v = M.veins && G.veinAt(x, y); if (v) this.vein(v, X, Y, time); } }
      const r = rows.get(y); if (r) for (const f of r) f();
    }
    this.slashes(); this.line(time);
    // Projektiler och effekter
    this.legPips(time);
    for (const q of G.proj) { const t = Math.min(1, q.t / q.dur), x = q.fx + (q.x - q.fx) * t, y = q.fy + (q.y - q.fy) * t, X = x * T - ox, Y = y * T - oy; if (q.s === 'arrow' || q.s === 'splinter') { c.save(); c.translate(X + T / 2, Y + T / 2); c.rotate(Math.atan2(q.y - q.fy, q.x - q.fx) + Math.PI / 2); this.spr(q.s === 'arrow' ? 'effect/arrow0' : 'effect/stone_arrow0', -T / 2, -T / 2); c.restore(); } else this.spr(q.s, X, Y, time * 15 | 0); }
    for (const f of G.fx) { if (f.t < 0) continue; const q = f.t / f.dur; if (f.beam || f.star || f.ring) { this.legFx(c, f, q, T, ox, oy); continue; } if (f.line) { this.pxl((Math.min(f.x, f.x2) - 1) * T - ox, (Math.min(f.y, f.y2) - 1) * T - oy, (Math.abs(f.x - f.x2) + 3) * T, (Math.abs(f.y - f.y2) + 3) * T, c => { c.strokeStyle = `rgba(200,170,255,${1 - q})`; c.lineWidth = (f.leg ? 2.6 : 2) * this.k; if (f.leg) c.strokeStyle = `rgba(${Math.random() < .4 ? '255,255,255' : '120,215,255'},${1 - q})`; c.beginPath(); const ax = (f.x + .5) * T - ox, ay = (f.y + .5) * T - oy, bx = (f.x2 + .5) * T - ox, by = (f.y2 + .5) * T - oy; c.moveTo(ax, ay); for (let i = 1; i < 6; i++) c.lineTo(ax + (bx - ax) * i / 6 + rnd(-1, 1) * T * .18, ay + (by - ay) * i / 6 + rnd(-1, 1) * T * .18); c.lineTo(bx, by); c.stroke(); }); continue; } c.globalAlpha = q > .6 ? (1 - q) / .4 : 1; this.spr(f.s, f.x * T - ox, f.y * T - oy, q * ATLAS[f.s].length | 0); } c.globalAlpha = 1;
    this.motes(); this.light(W, H, time); this.haze(W, H, time); if (G.outdoors() && G.darkness() > .5) this.eyes(time);
    this.bx = []; for (const f of this.bars) f(); this.floats();
    if (p.hp < p.mhp * .28 && p.hp > 0) { const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .65); g.addColorStop(0, 'rgba(160,0,0,0)'); g.addColorStop(1, `rgba(160,0,0,${.3 + .12 * Math.sin(time * 6)})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  },
  // Malmåder i väggen: glimmar till då och då, och spricker när man hackar
  vein(v, X, Y, time) {
    const c = this.c, T = this.T, k = this.k; this.spr(ORES[v.k].vein, X, Y); if (v.rich) { c.globalAlpha = .45 + .25 * Math.sin(time * 3); this.spr(ORES[v.k].vein, X + k, Y - k); c.globalAlpha = 1; }
    const q = (time * .5 + v.i * .37) % 1; if (q < .25) { const s = Math.sin(q * 4 * Math.PI) * 3 * k, a = X + T * (.3 + (v.i % 5) * .1), b = Y + T * (.35 + (v.i % 3) * .12); c.fillStyle = '#fff'; c.fillRect(a - s, b - k / 2, s * 2, k); c.fillRect(a - k / 2, b - s, k, s * 2); }
    const f = (G.time - (v.s ?? -9)) / .3; if (f < 1) for (let i = 0; i < 9; i++) { const a = i * 2.4 + v.h, r = T * (.1 + .5 * f) * (.6 + (i % 3) * .25); c.globalAlpha = 1 - f; c.fillStyle = i % 3 ? ORES[v.k].c : '#fff'; c.fillRect(X + T / 2 + Math.cos(a) * r, Y + T / 2 + Math.sin(a) * r + f * f * T * .3, 1.6 * k, 1.6 * k); } c.globalAlpha = 1;
    if (v.h) { c.fillStyle = '#000'; c.fillRect(X + T * .14, Y - 3 * k, T * .72, 3 * k); c.fillStyle = ORES[v.k].c; c.fillRect(X + T * .16, Y - 2.5 * k, T * .68 * v.h / G.digNeed(), 2 * k); }
  },
  // Fiskeplats: ringar på vattnet och en skugga som kretsar
  spot(q, X, Y, time) {
    const c = this.c, T = this.T, k = this.k, ice = G.map.water === 'ice', x = X + T / 2, y = Y + T * (ice ? .52 : .5), s = ice ? .5 : 1; c.save(); c.lineWidth = Math.max(1, k * .8);
    const a = time * .9 + q.x, fx = x + Math.cos(a) * T * .2 * s, fy = y + Math.sin(a) * T * .11 * s; c.save(); c.fillStyle = 'rgba(6,18,28,.5)'; c.translate(fx, fy); c.rotate(Math.atan2(Math.cos(a) * .55, -Math.sin(a))); c.beginPath(); c.ellipse(0, 0, T * .13 * s, T * .05 * s, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(-T * .1 * s, 0); c.lineTo(-T * .2 * s, -T * .06 * s); c.lineTo(-T * .2 * s, T * .06 * s); c.fill(); c.restore();
    for (let i = 0; i < 2; i++) { const z = (time * .45 + i * .5 + q.y * .3) % 1; c.strokeStyle = `rgba(214,242,255,${.75 * (1 - z)})`; c.beginPath(); c.ellipse(x, y, T * (.08 + .36 * z) * s, T * (.05 + .2 * z) * s, 0, 0, 7); c.stroke(); } c.restore();
  },
  // Spö, lina och flöte
  line(time) {
    const p = G.p, w = p.cast; if (!w || w.st === 'go') return; const c = this.c, T = this.T, k = this.k, d = w.s.x === p.x ? (p.face < 0 ? -1 : 1) : Math.sign(w.s.x - p.x), hx = p.px * T - this.ox + T * (.5 + .22 * d), hy = p.py * T - this.oy + T * .58, bite = w.st === 'bite', up = w.st === 'rest' ? 1 : 0, tx = hx + d * T * (.34 - .2 * up), ty = hy - T * (.62 + .12 * up) + (bite ? Math.sin(time * 40) * k : 0);
    c.save(); c.lineCap = 'round'; c.strokeStyle = '#1a120c'; c.lineWidth = 2.6 * k; c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(hx + d * T * .1, hy - T * .4, tx, ty); c.stroke(); c.strokeStyle = '#a9763f'; c.lineWidth = 1.4 * k; c.stroke();
    const X = (w.s.x + .5) * T - this.ox, Y = (w.s.y + .5) * T - this.oy; if (up) { const g = w.got && G.time - w.got.t < 1.3 ? w.got : null; if (g) { const f = Math.min(1, (G.time - g.t) / .45), gx = X + (tx - X) * f, gy = Y + (ty - Y) * f - Math.sin(f * 3.14) * T * .7, z = FISH[g.k].trophy ? 1.5 : 1; c.strokeStyle = 'rgba(240,248,255,.7)'; c.lineWidth = k * .6; c.beginPath(); c.moveTo(tx, ty); c.lineTo(gx, gy); c.stroke(); c.translate(gx, gy); c.rotate(-1.2 * d * f); c.scale(z, z); this.spr('x/fish_' + g.k, -T / 2, -T / 2); } c.restore(); return; }
    const tw = time0(w.tw) < .35 ? Math.sin(time * 34) * 1.6 * k : 0, dip = bite ? T * .1 + Math.sin(time * 30) * k : Math.sin(time * 2.2) * k * .8 + tw, by = Y + dip; c.strokeStyle = 'rgba(240,248,255,.75)'; c.lineWidth = k * .6; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo((tx + X) / 2, Math.max(ty, by) - (bite ? T * .1 : -T * .05), X, by - 3 * k); c.stroke();
    if (bite) { for (let i = 0; i < 2; i++) { const z = (time * 2.4 + i * .5) % 1; c.strokeStyle = `rgba(255,255,255,${1 - z})`; c.lineWidth = k; c.beginPath(); c.ellipse(X, Y, T * (.1 + .4 * z), T * (.06 + .22 * z), 0, 0, 7); c.stroke(); } }
    c.fillStyle = '#160d0a'; c.fillRect(X - 2.5 * k, by - 4.5 * k, 5 * k, 7 * k); c.fillStyle = '#e8432e'; c.fillRect(X - 1.5 * k, by - 3.5 * k, 3 * k, 3 * k); if (!bite) { c.fillStyle = '#fff'; c.fillRect(X - 1.5 * k, by - .5 * k, 3 * k, 2 * k); } c.restore();
  },
  // Glöd i förkolnade träd
  embers(X, Y, h, time) { const c = this.c, k = this.k; for (let i = 0; i < 3; i++) { c.fillStyle = `rgba(255,${90 + (h >> i) % 70},30,${.35 + .45 * Math.sin(time * 2 + h + i * 2)})`; c.fillRect(X + (11 + (h >> (i * 3)) % 11) * k, Y + (9 + (h >> (i * 4 + 2)) % 17) * k, k, k); } },
  // Nattdjurens ögon glimmar i mörkret
  eyes(time) { const v = this.c, T = this.T, z = this.k; for (const m of G.mons) if (m.night && !m.d.boss && cheb(m, G.p) > 3) { const X = m.px * T - this.ox, Y = m.py * T - this.oy; if ((time * .7 + m.sp.x * .3) % 3 >= .12) { v.fillStyle = '#ff5a4a'; v.fillRect(X + T * .4, Y + T * .34, 1.5 * z, 1.5 * z); v.fillRect(X + T * .55, Y + T * .34, 1.5 * z, 1.5 * z); } } },
  // Sol eller måne i hörnet av minikartan. Ringen visar hur långt det är kvar
  sky(c, W) {
    const p = G.p, t = p.clk; if (t == null || !G.outdoors()) return; const N = NIGHT, day = t < N.day, q = day ? t / N.day : (t - N.day) / (N.len - N.day), r = W * .1, x = r + W * .035, y = W - r - W * .035; c.save(); c.fillStyle = day ? '#2b4a66' : G.redMoon() ? '#5a0c10' : '#0c0f2a'; c.strokeStyle = '#000'; c.lineWidth = W * .022; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); c.strokeStyle = day ? '#ffd35a' : G.redMoon() ? '#ff5a4e' : '#b9b4ff'; c.lineWidth = W * .016; c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - q)); c.stroke();
    c.fillStyle = day ? '#ffd35a' : '#e6e4ff'; c.beginPath(); c.arc(x, y, r * .5, 0, 7); c.fill(); if (!day) { c.fillStyle = '#0c0f2a'; c.beginPath(); c.arc(x + r * .26, y - r * .14, r * .42, 0, 7); c.fill(); } c.restore();
  },
  label(t, x, y, col, size = 1) { const c = this.c, s = Math.round((this.txt || 1) * Math.max(11 * this.dpr, 5.6 * this.k) * size); c.font = `700 ${s}px "Fira Sans",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.lineWidth = Math.max(2, s / 4.5); c.strokeStyle = 'rgba(0,0,0,.85)'; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); },
  actor(a, s, time) {
    const c = this.c, T = this.T, k = this.k; let X = Math.round(a.px * T - this.ox), Y = Math.round(a.py * T - this.oy);
    const P = this.pose(a, time); X += Math.round(P.x); Y += Math.round(P.y);
    if (a.air > 0) { const up = Math.min(1, (a.airT = Math.min(1, (a.airT || 0) + .05)), a.air * 2); this.blob(X + T / 2, Y + T * .85, T * .6, T * .2, 'rgba(0,0,0,.45)'); Y -= Math.round(T * (1.1 + .12 * Math.sin(time * 5)) * up); } else a.airT = 0;
    c.save(); const fig = a.isP ? this.doll : a.rv !== undefined ? this.rvDoll(a.rv) : this.folkFig(s), flip = !fig && a.face > 0; if (flip) { c.translate(X + T, Y); c.scale(-1, 1); } else c.translate(X, Y);
    if (a.isP || a.mv) { this.blob(T / 2, T * .94 - P.y, T * .3, T * .08, 'rgba(0,0,0,.3)'); }
    if (a.isP && a.evo1) { this.aura(a, time); if (a.evo3) this.ascBack(a, time); }
    if (a.d && a.d.boss) { const q = .34 + .12 * Math.sin(time * 3), gr = c.createRadialGradient(T / 2, T * .4, T * .1, T / 2, T * .4, T * .95); gr.addColorStop(0, `rgba(255,120,50,${q})`); gr.addColorStop(1, 'rgba(255,70,20,0)'); c.fillStyle = gr; c.fillRect(-T * .5, -T * .6, T * 2, T * 2); }
    if (a.d && a.d.el) { const q = .5 + .2 * Math.sin(time * 4), gr = c.createRadialGradient(T / 2, T * .55, T * .1, T / 2, T * .55, T * .72); gr.addColorStop(0, a.d.nem ? `rgba(255,50,90,${q})` : `rgba(255,190,50,${q})`); gr.addColorStop(1, a.d.nem ? 'rgba(255,30,70,0)' : 'rgba(255,150,30,0)'); c.fillStyle = gr; c.fillRect(-T * .3, -T * .2, T * 1.6, T * 1.5); }
    const Z = a.d && (a.d.el || a.d.boss) ? Math.round(T * (a.d.big || (a.d.boss ? 1.35 : 1.18))) : a.isP && a.form ? Math.round(T * (1 + .5 * Math.min(1, a.form.t, Math.max(0, a.form.max - a.form.t) * 2 + .1))) : T, zx = Math.round((T - Z) / 2), zy = T - Z;
    const src = fig ? [this.figNow(a, fig), 0, 0] : (() => { const g = this.gaitSrc(a, s, time), i = sprite(s); return g ? [g, 0, 0] : [atlasImg, i % ATLAS_COLS * 32, (i / ATLAS_COLS | 0) * 32]; })();
    c.translate(T / 2, T); c.rotate(flip ? -P.r : P.r); c.scale(P.sx, P.sy); c.translate(-T / 2, -T);
    c.drawImage(src[0], src[1], src[2], 32, 32, zx, zy, Z, Z);
    if (a.flash > 0 || a.frozen > 0) { const w = this.white.getContext('2d'); w.globalCompositeOperation = 'source-over'; w.clearRect(0, 0, 32, 32); w.drawImage(src[0], src[1], src[2], 32, 32, 0, 0, 32, 32); w.globalCompositeOperation = 'source-in'; w.fillStyle = a.flash > 0 ? 'rgba(255,255,255,.45)' : 'rgba(120,200,255,.55)'; w.fillRect(0, 0, 32, 32); c.drawImage(this.white, zx, zy, Z, Z); }
    c.restore();
    // Livmätare när det behövs. Namn bara på målet, elit och bossar, så att striden går att läsa
    const bw = T * (a.isP ? .84 : .7), bh = Math.max(2.5 * this.dpr, 1.4 * k), q = Math.max(0, a.hp / a.mhp), col = q > .6 ? '#46d04a' : q > .3 ? '#e8c22e' : '#e23b2a', by = Y + zy - bh - 1.5 * k, tg = G.p.tgt === a;
    if (a.isP ? a.hp < a.mhp || a.combat > 0 : (a.hp < a.mhp || tg || a.d.el) && !a.d.boss) this.bars.push(() => { c.fillStyle = tg ? '#ffe9b0' : '#000'; c.fillRect(X + (T - bw) / 2 - this.dpr, by - this.dpr, bw + 2 * this.dpr, bh + 2 * this.dpr); c.fillStyle = '#1a0f0c'; c.fillRect(X + (T - bw) / 2, by, bw, bh); c.fillStyle = a.isP ? col : a.d.nem ? NEM_C : a.d.el ? ELITE_C : '#d8432e'; c.fillRect(X + (T - bw) / 2, by, bw * q, bh); if (!a.isP && a.slow > 0) { c.fillStyle = 'rgba(120,200,255,.9)'; c.fillRect(X + (T - bw) / 2, by + bh + this.dpr, bw * Math.min(1, a.slow / 4), this.dpr * 1.5); } });
    if (!a.isP && !a.d.boss && (tg || a.d.el && cheb(a, G.p) < 7)) this.tag(a.d.n, X + T / 2, by - 3 * this.dpr, a.d.nem ? NEM_C : a.d.el ? ELITE_C : '#f0e2c8');
    if (a.shield) { c.fillStyle = 'rgba(150,110,255,.22)'; c.strokeStyle = `rgba(190,160,255,${.65 + .3 * Math.sin(time * 5)})`; c.lineWidth = 2 * k; c.beginPath(); c.ellipse(X + T / 2, Y + T * .4, T * .75, T * .8, 0, 0, 7); c.fill(); c.stroke(); } if (a.rage) this.embers(X, Y, 91, time * 3);
    if (a.isP && a.ward > 0) { c.strokeStyle = 'rgba(110,200,255,.85)'; c.lineWidth = 2 * k; c.beginPath(); c.ellipse(X + T / 2, Y + T / 2, T * .55, T * .6, 0, 0, 7); c.stroke(); }
    if (a.mark > G.time) { c.strokeStyle = '#ff5a3c'; c.lineWidth = 2 * k; const r = T * (.55 + .05 * Math.sin(time * 8)); c.beginPath(); c.arc(X + T / 2, Y + T / 2, r, 0, 7); for (const [i, j] of [[1,0],[-1,0],[0,1],[0,-1]]) { c.moveTo(X + T / 2 + i * r * .7, Y + T / 2 + j * r * .7); c.lineTo(X + T / 2 + i * r * 1.25, Y + T / 2 + j * r * 1.25); } c.stroke(); }
    if (a.isP) for (const [k2, col, r] of [['stand', '#7fd0ff', .6], ['undy', '#ffffff', .68], ['hearth', '#ffe08a', .76], ['watch', '#8fe07b', .84]]) if (a[k2] > 0) { c.strokeStyle = col; c.globalAlpha = Math.min(1, a[k2]) * (.6 + .3 * Math.sin(time * 6)); c.lineWidth = 2 * k; c.beginPath(); c.ellipse(X + T / 2, Y + T / 2, T * r, T * r * 1.05, 0, 0, 7); c.stroke(); c.globalAlpha = 1; }
    if (a.isP && a.evo3) this.ascFront(a, X, Y, Z, time); if (a.tstop) this.ascHold(a, X, Y, time); if (a.isP) this.legAura(X, Y, time);
    if (a.isP && (a.rage > 0 || a.reap > 0)) this.embers(X, Y, 77, time * 3);
    if (a.yell) this.tag(a.yell.t, X + T / 2, by - 17 * this.dpr, '#ffa04a', 1.1);
  },
  // Följeslagaren: egen storlek, ett svagt sken under fötterna, och liggande när den är nere
  // De döda: kalla färger och ett sken, så att de aldrig tas för fiender
  risen(i, beast) { const D = this.rs || (this.rs = new Map()), key = i * 2 + (beast ? 1 : 0); let k = D.get(key); if (!k) { k = document.createElement('canvas'); k.width = k.height = 32; const c = k.getContext('2d'); c.drawImage(atlasImg, i % ATLAS_COLS * 32, (i / ATLAS_COLS | 0) * 32, 32, 32, 0, 0, 32, 32); c.globalCompositeOperation = 'source-atop'; c.fillStyle = beast ? 'rgba(70,100,200,.22)' : 'rgba(80,120,230,.42)'; c.fillRect(0, 0, 32, 32); if (D.size > 80) D.clear(); D.set(key, k); } return k; },
  corpses(time) { // lik som går att resa: ben med en svag låga över
    if (!G.corpses.length) return; const c = this.c, T = this.T; for (const q of G.corpses) { const X = q.x * T - this.ox, Y = q.y * T - this.oy; if (X < -T || Y < -T || X > this.cv.width || Y > this.cv.height) continue; c.globalAlpha = Math.min(1, q.t / 4) * .9; this.spr('mon/undead/crawling_corpse', X + T * .12, Y + T * .2, 0, T * .76); const s = .5 + .5 * Math.sin(time * 3 + q.x * 2 + q.y), r = T * (.3 + .06 * s), g = c.createRadialGradient(X + T / 2, Y + T * .35, 0, X + T / 2, Y + T * .35, r); g.addColorStop(0, q.q > 1 ? 'rgba(255,215,120,.75)' : 'rgba(143,176,255,.7)'); g.addColorStop(1, 'rgba(143,176,255,0)'); c.fillStyle = g; c.fillRect(X, Y - T * .1, T, T); } c.globalAlpha = 1;
  },
  lights(p, time) { // Paladinens ljus: en liten gnista runt hjälten för varje laddning
    if (p.cls !== 'paladin' || p.hp <= 0) return; const c = this.c, T = this.T;
    if (p.wings > 0) { const X = p.px * T - this.ox + T / 2, Y = p.py * T - this.oy + T * .5, f = Math.sin(time * 5) * .12; c.save(); c.globalAlpha = Math.min(1, p.wings) * .7; c.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { c.save(); c.translate(X + s * T * .16, Y); c.rotate(s * (-.35 - i * .38 - f)); const g = c.createLinearGradient(0, 0, 0, -T); g.addColorStop(0, 'rgba(255,240,180,.8)'); g.addColorStop(1, 'rgba(255,190,70,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(0, -T * (.5 - i * .06), T * .11, T * (.5 - i * .06), 0, 0, 7); c.fill(); c.restore(); } c.restore(); }
    const n = p.lit || 0; if (!n) return; const full = n >= G.litCap(); for (let i = 0; i < n; i++) { const A = -time * 1.3 + i / n * 6.283, X = p.px * T - this.ox + T / 2 + Math.cos(A) * T * .66, Y = p.py * T - this.oy + T * .4 + Math.sin(A) * T * .3, r = T * (full ? .2 : .15), g = c.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, 'rgba(255,255,240,1)'); g.addColorStop(.35, 'rgba(255,218,110,.8)'); g.addColorStop(1, 'rgba(255,190,60,0)'); c.fillStyle = g; c.fillRect(X - r, Y - r, r * 2, r * 2); }
  },
  spirits(p, time) { // själarna som kretsar kring hjälten
    const n = p.way === 'night' && p.hp > 0 ? p.soul || 0 : 0; if (!n) return; const c = this.c, T = this.T; for (let i = 0; i < n; i++) { const A = time * 1.6 + i / n * 6.283, X = p.px * T - this.ox + T / 2 + Math.cos(A) * T * .72, Y = p.py * T - this.oy + T * .45 + Math.sin(A) * T * .34, r = T * .2, g = c.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, 'rgba(235,240,255,.95)'); g.addColorStop(.35, 'rgba(143,160,255,.7)'); g.addColorStop(1, 'rgba(120,130,255,0)'); c.fillStyle = g; c.fillRect(X - r, Y - r, r * 2, r * 2); }
  },
  pet(a, time) {
    const c = this.c, T = this.T, k = this.k, Z = Math.round(T * a.big); let X = Math.round(a.px * T - this.ox), Y = Math.round(a.py * T - this.oy); const P = this.pose(a, time); X += Math.round(P.x); Y += Math.round(P.y);
    const down = a.down > 0, g = c.createRadialGradient(X + T / 2, Y + T * .9, 0, X + T / 2, Y + T * .9, T * .6 * a.big); g.addColorStop(0, a.c + '66'); g.addColorStop(1, a.c + '00'); c.save(); if (!down) { c.fillStyle = g; c.fillRect(X - T * .4, Y + T * .3, T * 1.8, T); } c.globalAlpha = down ? .55 : 1;
    const i = sprite(a.d.s), sx = i % ATLAS_COLS * 32, sy = (i / ATLAS_COLS | 0) * 32, flip = a.right ? a.face < 0 : a.face > 0, st = this.gaitSrc(a, a.d.s, time, a.raised && this.risen(i, a.beast), a.raised ? a.beast ? 'B' : 'R' : ''); c.translate(X + T / 2, Y + T); c.rotate(P.r); c.scale(P.sx, P.sy); if (flip) c.scale(-1, 1); if (down) { c.translate(0, -T * .1); c.scale(1, .55); } if (st) c.drawImage(st, 0, 0, 32, 32, -Z / 2, -Z, Z, Z); else if (a.raised) c.drawImage(this.risen(i, a.beast), 0, 0, 32, 32, -Z / 2, -Z, Z, Z); else c.drawImage(atlasImg, sx, sy, 32, 32, -Z / 2, -Z, Z, Z);
    if (a.flash > 0) { const w = this.white.getContext('2d'); w.globalCompositeOperation = 'source-over'; w.clearRect(0, 0, 32, 32); if (st) w.drawImage(st, 0, 0); else w.drawImage(atlasImg, sx, sy, 32, 32, 0, 0, 32, 32); w.globalCompositeOperation = 'source-in'; w.fillStyle = 'rgba(255,255,255,.45)'; w.fillRect(0, 0, 32, 32); c.drawImage(this.white, -Z / 2, -Z, Z, Z); } c.restore();
    const bw = T * .7, bh = Math.max(2.5 * this.dpr, 1.3 * k), q = down ? 1 - a.down / PET.down : a.hp / a.mhp, by = Y + T - Z - bh - 1.5 * k; if (down || a.hp < a.mhp) this.bars.push(() => { c.fillStyle = '#000'; c.fillRect(X + (T - bw) / 2 - this.dpr, by - this.dpr, bw + 2 * this.dpr, bh + 2 * this.dpr); c.fillStyle = down ? '#8a8078' : a.c; c.fillRect(X + (T - bw) / 2, by, bw * Math.max(0, q), bh); }); if (down) this.tag(a.d.n, X + T / 2, by - 2.5 * this.dpr, '#a89e92'); if (a.yell) this.tag(a.yell.t, X + T / 2, by - 17 * this.dpr, a.c, 1.1);
  },
  // Evolutionens sken: ljus under fötterna, efter den andra evolutionen även stigande gnistor
  aura(p, time) {
    const c = this.c, T = this.T, k = this.k, two = !!p.evo2, col = DEEDS[p.evo5 || p.evo4 || p.evo3 || p.evo2 || p.evo1].col, q = .8 + .2 * Math.sin(time * 3), g = c.createRadialGradient(T / 2, T * .85, 0, T / 2, T * .85, T * (two ? .8 : .6)); g.addColorStop(0, col + (two ? 'a0' : '70')); g.addColorStop(1, col + '00');
    c.save(); c.globalAlpha = q; c.translate(0, T * .5); c.scale(1, .42); c.fillStyle = g; c.translate(0, T * .35); c.fillRect(-T * .4, -T * .2, T * 1.8, T * 2); c.restore(); c.save(); c.strokeStyle = col; c.globalAlpha = (two ? .8 : .45) * q; c.lineWidth = Math.max(1, k * .6); c.beginPath(); c.ellipse(T / 2, T * .92, T * (two ? .5 : .4), T * (two ? .16 : .12), 0, 0, 7); c.stroke();
    if (two) for (let i = 0; i < 7; i++) { const z = (time * .55 + i * .37) % 1; c.globalAlpha = (1 - z) * .95; c.fillStyle = col; c.fillRect(T * (.05 + (i * .29 % .92)), T * (.95 - z * 1.05), k, k * 1.6); } c.restore();
  },
  // Minikarta: varje ruta är en färgpunkt
  mini(cv) {
    const M = G.map, p = G.p; if (!M || !cv) return; if (!M.img) { const i = document.createElement('canvas'); i.width = M.w; i.height = M.h; const c = i.getContext('2d'); for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) { const o = M.o[M.i(x, y)], b = M.b[M.i(x, y)]; c.fillStyle = b > 1 ? M.ship ? '#131824' : /burnt/.test(o) ? '#1d1a18' : /tree|x\//.test(o) ? '#22351c' : /brick_brown/.test(o) ? '#a4502a' : M.dark ? '#17130f' : '#8b8578' : b && o ? '#7a746a' : GROUND[M.g[M.i(x, y)]].c; c.fillRect(x, y, 1, 1); } M.img = i; }
    const c = cv.getContext('2d'), n = 44, s = cv.width / n; c.imageSmoothingEnabled = false; c.fillStyle = '#0b0a09'; c.fillRect(0, 0, cv.width, cv.width); const ox = p.x - n / 2 + .5, oy = p.y - n / 2 + .5; c.drawImage(M.img, -ox * s, -oy * s, M.w * s, M.h * s);
    const dot = (x, y, col, r) => { c.fillStyle = col; c.fillRect((x - ox) * s - r * s / 2 + s / 2, (y - oy) * s - r * s / 2 + s / 2, r * s, r * s); };
    for (const t of M.portals) if (G.openPortal(t)) dot(t.x, t.y, '#d48bff', 2.4); for (const q of M.notes || []) if (!p.notes.includes(q.i)) dot(q.x, q.y, '#9fe8ff', 2); for (const q of M.cons || []) if (!(p.cons || []).includes(q.i)) dot(q.x, q.y, '#ffb35a', 2.4); for (const q of M.chests || []) if (!q.got && (!M.ship || G.deckLit())) dot(q.x, q.y, '#ffd84a', 2); for (const q of M.spots || []) dot(q.x, q.y, '#8fd8ff', 2.4); for (const v of G.veins()) if (cheb(v, p) < 13) dot(v.x, v.y, ORES[v.k].c, 2); for (const q of M.npcs) dot(q.x, q.y, '#8fe0ff', 2); for (const m of G.mons) if (!m.dum && cheb(m, p) < 10) dot(m.x, m.y, '#ff4a36', 1.5); dot(p.x, p.y, '#000', 2.8); dot(p.x, p.y, '#fff', 2);
    // Pilar mot världsbossen och uppdraget
    for (const {g, col} of this.arrows()) if (g) { const a = Math.atan2(g.y - p.y, g.x - p.x), d = Math.hypot(g.y - p.y, g.x - p.x), R = cv.width / 2 - 7 * s / 3; if (d > n / 2 - 2) { c.save(); c.translate(cv.width / 2 + Math.cos(a) * R, cv.width / 2 + Math.sin(a) * R); c.rotate(a); c.fillStyle = col; c.strokeStyle = '#000'; c.lineWidth = 2; c.beginPath(); c.moveTo(s * 2, 0); c.lineTo(-s * 2, -s * 2); c.lineTo(-s * 2, s * 2); c.closePath(); c.stroke(); c.fill(); c.restore(); } else dot(g.x, g.y, col, col === '#ffd84a' ? 2 : 3.4); }
    this.sky(c, cv.width);
  },
  // Inga kvar här: visa vägen till nästa plats med samma monster, annars till den ruta där nästa kommer tillbaka
  nextOf(M, k) {
    const p = G.p, own = M.spawns.filter(s => s.m === k), o = Object.values(G.maps).find(m => m !== M && !['trial', 'deep', 'world', 'dun'].includes(m.id) && m.spawns.some(s => s.m === k)), d = o && doorTo(M, o.id); if (o && (!own.length || d && d.to === o.id && G.openPortal(d) && !d.need)) return {map:o.id, x:null};
    const l = own.filter(s => s.at !== Infinity).sort((a, b) => a.at - b.at); return l.length ? {map:M.id, x:l[0].x, y:l[0].y} : {map:mapOf(k) || 'surface', x:null};
  },
  arrows() { // allt som pilarna i kanten av den lilla kartan pekar på
    const p = G.p, M = G.map, w = p.wb && p.wb.k && M.id === 'surface' && p.wb, wild = M.npcs.find(n => n.id === 'pup' || n.wild), q = G.quest(), f = p.fol && G.folSpec();
    return [{id:'wb', g:w && (G.wbM || w), col:'#ff6ad5', n:w && MONSTERS[w.k].n}, {id:'nem', g:G.nemHere() && G.nemM, col:NEM_C, n:'your Nemesis'}, {id:'wild', g:wild, col:'#5fd8ff', n:wild && NPCS[wild.id].n}, {id:'deep', g:M.id === 'surface' && G.deepGoal(), col:DEEPQ.c, n:DEEPQ.t}, {id:'ev', g:G.evAt && G.evAt(), col:EV_C, n:p.ev && p.ev.c ? EV_K[p.ev.c.k].n : ''}, {id:'fol', g:f && G.folAt(), col:FOL_C, n:f && f.t}, {id:'quest', g:this.goal(), col:'#ffd84a', n:M.world || M.depth ? 'the way on' : q && (!p.qa || !G.memo() && p.qn >= q.n) ? NPCS.elder.n : q && (q.t || MONSTERS[q.m] && MONSTERS[q.m].n) || 'your quest'}];
  },
  arrowAt(g) { const p = G.p, n = 44, a = Math.atan2(g.y - p.y, g.x - p.x); if (Math.hypot(g.y - p.y, g.x - p.x) <= n / 2 - 2) return null; const R = .5 - 7 / 3 / n; return [.5 + Math.cos(a) * R, .5 + Math.sin(a) * R]; }, // pilens plats, 0 till 1, eller null när målet syns på kartan
  goal() { // var uppdraget pekar just nu
    const p = G.p, q = G.quest(), M = G.map; if (M.id === 'trial') return null; if (M.world) { const b = M.spawns.find(s => s.once && s.at !== Infinity); return b ? {map:M.id, x:b.a ? b.a.x : b.x, y:b.a ? b.a.y : b.y} : M.portals[M.portals.length - 1]; } if (M.depth) { const w = G.warden(); return w ? {map:M.id, x:w.x, y:w.y} : M.portals.find(o => o.down); } if (!q) return null; const home = {map:'surface', x:58, y:62}; let t = !p.qa || !G.memo() && p.qn >= q.n ? home : null;
    if (!t) { const own = M.spawns.filter(s => s.m === q.m && s.a); if (own.length) t = {map:M.id, ...own.map(s => ({x:s.a.x, y:s.a.y})).sort((a, b) => cheb(a, p) - cheb(b, p))[0]}; else t = this.nextOf(M, q.m); }
    if (t.map === M.id) return t.x === null ? null : t; const d = doorTo(M, t.map), c = d && d.pow && G.deckOn(M.id) < d.pow && M.cons.filter(c => G.conAt(c.x, c.y)).sort((a, b) => cheb(a, p) - cheb(b, p))[0]; return c ? {map:M.id, x:c.x, y:c.y} : d; // en strömlös dörr: visa närmaste konsol
  },
};
