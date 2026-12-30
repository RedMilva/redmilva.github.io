// Tre saker som gör spelet smidigare: gå själv mot en pil, loot som kommer till hjälten, och reglage för ljudet.
// G.goT = {id, n, x, y, map, hop, miss, at} medan hjälten går själv. Sparas aldrig. p.lmag = loot hämtas när striden är slut (när p.auto är av).
'use strict';
const GO = {limit:30000, hops:6, miss:5, danger:10}, MAG = {r:6, every:.4}, FLY = .5, LOOT_N = [['auto', 'At once'], ['mag', 'After a fight'], ['hand', 'By hand']];
{
  const o = {}; for (const k of ['tick', 'tap', 'pickup', 'start', 'snap', 'die']) o[k] = G[k];
  Object.assign(G, {
    // ---------- Gå mot en pil ----------
    goAt(id) { const a = View.arrows().find(a => a.id === id); return a && a.g && Number.isFinite(a.g.x) && Number.isFinite(a.g.y) ? a : null; },
    goDanger() { return this.mons.some(m => m.aggro && m.hp > 0 && cheb(m, this.p) <= GO.danger); },
    goStart(id) {
      const p = this.p; if (!this.on || p.hp <= 0) return false; if (this.goT && this.goT.id === id) { this.goStop('You stop.'); return false; } const a = this.goAt(id);
      if (!a) { this.say('There is no place to walk to right now.', '#ffb26b'); return false; } if (this.goDanger()) { this.say('Not while you are being attacked.', '#ff9a8a'); snd('warn'); return false; }
      p.tgt = null; p.chase = p.again = false; p.talk = null; p.dig = null; p.path = null; this.goT = {id, n:a.n, hop:0, miss:0, at:0, map:this.map.id}; snd('click'); this.say(`Walking to ${a.n}.`, '#ffe08a'); this.dirty = true; return true;
    },
    goStop(why) { if (!this.goT) return; this.goT = null; this.p.path = null; if (why) this.say(why, '#ffe08a'); this.dirty = true; },
    goStep() { // portar och konsoler ska man kliva på, annars räcker det att komma intill
      const g = this.goT, p = this.p, a = this.goAt(g.id); if (!a) return this.goStop('You have arrived.'); const {x, y} = a.g, M = this.map, on = M.portals.some(t => t.x === x && t.y === y) || !!this.conAt(x, y) || (M.notes || []).some(q => q.x === x && q.y === y), free = !M.solid(x, y) && !M.npcs.some(n => n.x === x && n.y === y);
      if (p.x === x && p.y === y || !on && cheb(p, a.g) <= 1) return this.goStop('You have arrived.');
      let r = null; for (const s of on ? [0] : free ? [0, 1, 3, 6] : [1, 2, 3, 6]) if ((r = this.findPath(p, x, y, s, GO.limit))) break; if (!r) r = this.findPath(p, x, y, on ? 0 : 1, GO.limit, true); // står någon i vägen provar vi igen om ett ögonblick
      if (!r || !r.length) return this.goStop(r ? 'You have arrived.' : 'There is no way there on foot.'); p.path = r; g.x = x; g.y = y;
    },
    goTick(dt, dx, dy) {
      const g = this.goT, p = this.p; if (!g) return; if (!this.on || p.hp <= 0) { this.goT = null; this.dirty = true; return; } if (dx || dy || p.chase || p.dig || p.fish) { this.goT = null; this.dirty = true; return; }
      if (this.goDanger()) return this.goStop('Something has noticed you.'); const was = g.px; g.px = [p.x, p.y]; if (was && (this.map.id !== g.map ? g.x === undefined || cheb({x:was[0], y:was[1]}, g) > 1 : cheb({x:was[0], y:was[1]}, p) > 4)) return this.goStop('You stop.'); // en Scroll of Return eller en resa avbryter, en port på vägen gör det inte
      if (this.map.id !== g.map) { g.map = this.map.id; p.path = null; g.x = undefined; if (++g.hop > GO.hops) return this.goStop('You stop.'); }
      if ((g.at -= dt) > 0) return; const lost = !p.path && !p.mv; if (lost && g.x === undefined || p.path) g.miss = 0; if (lost) { if (g.x !== undefined && ++g.miss > GO.miss) return this.goStop('Something is in the way.'); g.at = .25; return this.goStep(); }
      if (p.path) { g.at = .5; const a = this.goAt(g.id); if (a && cheb(a.g, g) > 3 && !p.mv) this.goStep(); }
    },
    tap(...a) { if (this.goT) { this.goT = null; this.p.path = null; this.dirty = true; } return o.tap.apply(this, a); },
    // ---------- Loot som kommer till hjälten ----------
    lootMode() { const p = this.p; return p.auto ? 'auto' : p.lmag ? 'mag' : 'hand'; },
    lootSet(m) { const p = this.p; if (!LOOT_N.some(l => l[0] === m)) return; p.auto = m === 'auto'; p.lmag = m === 'mag' ? 1 : 0; this.dirty = true; this.save(); },
    magTick(dt) {
      if ((this.magT = (this.magT || 0) - dt) > 0) return; this.magT = MAG.every; const p = this.p; if (this.lootMode() === 'hand' || p.hp <= 0 || p.combat > 0 || !this.loot.size || this.mons.some(m => m.aggro && m.hp > 0)) return;
      for (const l of [...this.loot.values()]) if (l.map === this.map.id && cheb(l, p) <= MAG.r && l.items.some(it => it.id === 'gold' || !this.bulky(it) || !this.bagFull())) this.pickup(l, true);
    },
    pickup(l, quiet) { // det som plockas upp en bit bort flyger till hjälten
      const was = l.items.slice(), r = o.pickup.call(this, l, quiet), p = this.p; if (l.map === this.map.id && cheb(l, p) > 0) was.filter(it => !l.items.includes(it)).slice(0, 6).forEach((it, i) => { (this.fly = this.fly || []).push({s:it.id === 'gold' ? 'item/gold/08' : ITEMS[it.id].icon, x:l.x, y:l.y, d:i * .06, a:0, c:it.r > 1 ? RARITY[it.r].c : it.id === 'gold' ? '#ffd35a' : ''}); }); if (this.fly && this.fly.length > 24) this.fly.splice(0, this.fly.length - 24); return r;
    },
    tick(dt, dx = 0, dy = 0) {
      if (this.on && !this.paused && this.p) { this.goTick(dt, dx, dy); this.magTick(dt); } if (this.fly) for (let i = this.fly.length - 1; i >= 0; i--) { const f = this.fly[i]; if ((f.d -= dt) < 0 && (f.a += dt) > FLY) this.fly.splice(i, 1); } return o.tick.call(this, dt, dx, dy);
    },
    die(...a) { this.goT = null; return o.die.apply(this, a); },
    start(d) { this.goT = null; this.fly = []; o.start.call(this, d); this.p.lmag = d.lmag ? 1 : 0; },
    snap() { const s = o.snap.call(this); s.lmag = this.p.lmag ? 1 : 0; return s; },
  });
}
if (typeof UI !== 'undefined') {
  const o = {}; for (const k of ['act', 'w_menu', 'refresh', 'init', 'w_help', 'frame', 'w_quests']) o[k] = UI[k];
  const VOL = [['m', 'Music'], ['s', 'Sound effects']], get = k => k === 'm' ? Music.on ? Music.vol : 0 : SFX.on ? SFX.vol : 0;
  Object.assign(UI, {
    volRow([k, n]) { const v = Math.round(get(k) * 100); return `<label class="vol"><span>${n}</span><input type="range" min="0" max="100" step="5" value="${v}" data-vol="${k}" aria-label="${n}"><b>${v ? v + '%' : 'Off'}</b></label>`; },
    volSet(k, v, done) {
      v = Math.max(0, Math.min(1, +v || 0)); const t = k === 'm' ? Music : SFX; t.on = v > 0; if (v) t.vol = v; SFX.level(); if (done) { SFX.store(); if (k === 's') snd('coin'); }
      const e = document.querySelector(`[data-vol="${k}"]`); if (e) e.parentNode.lastElementChild.textContent = v ? Math.round(v * 100) + '%' : 'Off'; const b = document.querySelector(`#win [data-a="${k === 'm' ? 'mus' : 'snd'}"]`); if (b) b.textContent = `${k === 'm' ? 'Music' : 'Sound'}: ${v ? 'on' : 'off'}`;
    },
    w_menu(...a) {
      const h = o.w_menu.apply(this, a); if (this.mtab !== 'set') return h; return h.replace(/<button class="b[^"]*" data-a="auto">.*?<\/button>/, '').replace('<h3>', () => `<h3>Volume</h3>${VOL.map(v => this.volRow(v)).join('')}<h3>Loot comes to you</h3>${this.segs('lootm', LOOT_N, G.lootMode(), 'w3')}<p class="mut">${{auto:'Everything flies into your bag as soon as a monster falls.', mag:`When the fight is over, loot within ${MAG.r} steps flies to you.`, hand:'Loot stays on the ground until you step on it.'}[G.lootMode()]}</p><h3>`);
    },
    w_help(...a) { return o.w_help.apply(this, a).replace('</dl>', () => `<dt>Walk there</dt><dd>${this.touch ? 'Tap an arrow on the small map, or Walk there in your quests' : 'Click an arrow on the small map, or Walk next to the quest in the corner'}, and your hero walks there. Moving yourself stops it, and so does an enemy</dd></dl>`); },
    goLine(e) { // vilken rad i uppdragsrutan som trycktes
      const l = e && e.target.closest && e.target.closest('.lgl'); return G.evLeftT && document.querySelector('#quest .evq') || document.querySelector('#quest .evq') ? 'ev' : l && l.classList.contains('dql') ? 'deep' : l && G.p.fol ? 'fol' : 'quest';
    },
    // Vad ett tryck på uppdragsrutan öppnar. Händelser saknar eget fönster, där går hjälten i stället
    goWin(id) { const f = G.p.fol; return G.trRun() || G.sgR || id === 'ev' ? null : id !== 'fol' ? 'quests' : {boss:'bosses', dly:'dly', leg:'legend', nem:'nem', note:'journal', pin:'map', bst:'pet'}[f.k] || 'quests'; },
    goBtn(id) { return G.goAt(id) ? btn('goto:' + id, G.goT && G.goT.id === id ? 'Stop' : 'Walk there', 'go') : ''; },
    frame(...a) { // knappen som går dit ritas in i rutan varje gång den har skrivits om
      const r = o.frame.apply(this, a), q = $('#quest'); if (!q || q.hidden || !G.p) return r; const on = !G.trRun() && !G.sgR && !document.body.classList.contains('mob') && !!q.firstChild, b = q.querySelector('.qgo'), t = G.goT ? 'Stop' : 'Walk'; q.classList.toggle('can', on);
      if (!on) { if (b) b.remove(); } else if (!b) q.insertAdjacentHTML('beforeend', `<button class="qgo" data-a="gow">${t}</button>`); else if (b.textContent !== t) b.textContent = t; return r;
    },
    w_quests(...a) { const h = o.w_quests.apply(this, a), b = this.goBtn('quest'); return b ? h.replace(/<div class="foot">/, m => m + b) : h; },
    miniHit(e) { // pilen i kanten av den lilla kartan
      const cv = e && e.target; if (!cv || !cv.classList || !cv.classList.contains('mini') || !e.clientX) return null; const r = cv.getBoundingClientRect(), X = (e.clientX - r.left) / r.width, Y = (e.clientY - r.top) / r.height, lim = (this.touch ? 20 : 15) / r.width; let b = null;
      for (const a of View.arrows()) if (a.g) { const w = View.arrowAt(a.g); if (!w) continue; const d = Math.hypot(w[0] - X, w[1] - Y); if (d < lim && (!b || d < b.d)) b = {id:a.id, d}; } return b && b.id;
    },
    refresh(...a) { const r = o.refresh.apply(this, a), q = $('#quest'); if (q) q.classList.toggle('going', !!G.goT); return r; },
    act(a, e) {
      const [k, v] = a.split(':'); if (k === 'lootm') { G.lootSet(v); snd('click'); const y = $('#win .body').scrollTop; this.render(); $('#win .body').scrollTop = y; return; }
      if (k === 'goq') { if (!G.on || this.win || G.trRun() || G.sgR) return; const id = this.goLine(e), w = this.goWin(id); if (w) return this.open(w); G.goT ? G.goStop('You stop.') : G.goStart(id); return; }
      if (k === 'gow') { if (G.on && !this.win) { if (G.goT) G.goStop('You stop.'); else { const q = $('#quest .evq') ? 'ev' : G.p.fol && G.goAt('fol') ? 'fol' : 'quest'; G.goStart(q); } } return; } if (k === 'goto') { this.close(); if (G.goT && G.goT.id === v) G.goStop('You stop.'); else G.goStart(v); return; } if (a === 'win:map' && G.on && !this.win) { const id = this.miniHit(e); if (id) { G.goStart(id); return; } } return o.act.call(this, a, e);
    },
    init(...a) { const r = o.init.apply(this, a), on = done => e => { const k = e.target.dataset && e.target.dataset.vol; if (k) { SFX.unlock(); this.volSet(k, e.target.value / 100, done); } }; document.addEventListener('input', on(false)); document.addEventListener('change', on(true)); return r; },
  });
  // Det som flyger till hjälten ritas ovanpå allt annat
  const asc = View.ascGround; View.ascGround = function (t, ox, oy) {
    asc.call(this, t, ox, oy); if (!G.fly || !G.fly.length || !G.p) return; const c = this.c, T = this.T, p = G.p; this.bars.push(() => { for (const f of G.fly) { if (f.d > 0) continue; const q = Math.min(1, f.a / FLY), e = q * q, x = (f.x + (p.px - f.x) * e) * T - ox, y = (f.y + (p.py - f.y) * e - Math.sin(q * Math.PI) * .7) * T - oy, s = 1 - .45 * q; if (f.c) { c.globalAlpha = .5 * (1 - q * .5); const g = c.createRadialGradient(x + T / 2, y + T / 2, 0, x + T / 2, y + T / 2, T * .5); g.addColorStop(0, f.c); g.addColorStop(1, f.c + '00'); c.fillStyle = g; c.fillRect(x, y, T, T); } c.globalAlpha = 1; c.save(); c.translate(x + T / 2, y + T / 2); c.scale(s, s); this.spr(f.s, -T / 2, -T / 2); c.restore(); } });
  };
}
