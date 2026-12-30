// Svårighetsgraderna: Spark, Flame, Blaze, Wildfire och Ashfall. Byts vid elden på torget i Emberhold (NPCS.fire), även nedåt.
// Nästa grad öppnas när bossen i DIF[n].boss faller på graden under. p.dif = {on, top}: vald grad och högsta öppna. Följer med i Rebirth, men ett nytt liv börjar på Spark.
// Allt som fienderna får läggs på i spawnAt, en gång per monster (m.df = graden det föddes på). Varven i Rebirth räknas som förut och gångras med graden.
// hp, dmg, gold, xp = gånger. rare = hur mycket vanligare varje steg över Uncommon blir (roll_r i game.js). more = chansen till en extra del från elitmonster och bossar.
'use strict';
const DIF = [
  {n:'Spark', c:'#ffd98a', i:'gui/spells/fire/flame_tongue', hp:1, dmg:1, gold:1, xp:1, rare:1, more:0, d:'The world as you know it.'},
  {n:'Flame', c:'#ffab4a', i:'gui/spells/fire/conjure_flame', hp:1.3, dmg:1.2, gold:1.25, xp:1.05, rare:1.15, more:.15, boss:'dragon', w:'the Troll Caves', d:'Something out there has noticed you.'},
  {n:'Blaze', c:'#ff7a3a', i:'gui/spells/fire/fireball', hp:1.7, dmg:1.5, gold:1.5, xp:1.1, rare:1.3, more:.3, boss:'architect', w:'The Frozen Ruins', d:'Good gear is no longer a luxury.'},
  {n:'Wildfire', c:'#ff4f5e', i:'gui/spells/fire/fire_storm', hp:2.2, dmg:1.9, gold:1.75, xp:1.15, rare:1.5, more:.45, boss:'captain', w:'The Lantern', d:'Nobody is holding the other end of the leash.'},
  {n:'Ashfall', c:'#cfc6da', i:'gui/spells/fire/ring_of_flames', hp:3, dmg:2.2, gold:2, xp:1.2, rare:1.7, more:.6, boss:'first', w:'The Shattered Worlds', d:'What is left when everything has burned.'},
];
const DIF_AT = [52, 62];
NPCS.fire = {n:'The Town Fire', tag:'Town Fire', s:'x/fire#', win:'dif'};
BR.dif = [{find:1, rank:0}, {find:1.25, rank:0}, {find:1.5, rank:1}, {find:1.8, rank:1}, {find:2.2, rank:2}];
Object.assign(BR, {steps:10, dry:3, snow:3, rise:180});
{
  const o = {}; for (const k of ['build', 'start', 'snap', 'spawnAt', 'resetBoss', 'kill', 'hurt', 'die', 'tick', 'rebirth', 'sgN', 'recMake', 'findAll']) o[k] = G[k];
  const int = v => Number.isInteger(v) ? Math.max(0, Math.min(DIF.length - 1, v)) : 0;
  Object.assign(G, {
    dfN:0, dfS:0, dfR:-999,
    brDif() { return this.p && this.p.dif ? this.p.dif.on : 0; },
    difLoot(i) { return DIF[this.brDif()].rare ** Math.max(0, i - 1); }, // Rare en gång, Epic två, Legendary tre
    difNo() { // varför det inte går att byta just nu
      const p = this.p; return !this.home() ? 'You can change this at the Town Fire in Emberhold.' : this.sgR ? 'Not while Emberhold is under attack.' : this.rvD ? 'Finish your duel first.' : p.combat > 0 || this.mons.some(m => m.aggro && !m.dum) ? 'Not in the middle of a fight.' : '';
    },
    difPick(n) {
      const p = this.p, no = this.difNo(); if (!(n >= 0 && n <= p.dif.top) || n === p.dif.on) return false; if (no) { this.say(no, '#ff9a8a'); return false; }
      const up = n > p.dif.on; p.dif.on = n; this.enter(this.map.id, p.x, p.y); snd(up ? 'fire' : 'quest'); this.shake = up ? .3 : 0; for (let i = 0; i < 1 + n; i++) this.addFx('effect/cloud_fire#', p.x + rnd(-1, 1), p.y + rnd(-1, 1), .6, i * .1);
      this.sys(DIF[n].n, [DIF[n].d]); this.dirty = true; this.save(); return true;
    },
    difBoss(n) { const D = DIF[n]; return this.bkMet(D.boss) ? MONSTERS[D.boss].n : `the last boss of ${D.w}`; }, // avslöjar ingen som hjälten inte har mött
    difUp(d, n) { // samma fiende på en högre grad
      const D = DIF[n]; if (!n) return d; d = {...d, hp:Math.round(d.hp * D.hp), dmg:d.dmg.map(v => v * D.dmg), xp:Math.round((d.xp || 0) * D.xp), gold:(d.gold || [0, 0]).map(v => Math.round(v * D.gold))};
      for (const k of ['slam', 'breath', 'call']) if (d[k] && d[k].dmg) d[k] = {...d[k], dmg:d[k].dmg * D.dmg}; if (d.boom > 1) d.boom *= D.dmg; if (d.healer > 1) d.healer = Math.round(d.healer * D.hp); if (d.regen) d.regen *= D.hp; return d;
    },
    // ---------- Fienderna ----------
    spawnAt(s, ...a) { const m = o.spawnAt.call(this, s, ...a); if (!m || RV_L.some(r => r.id === s.m)) return m; m.df = this.brDif(); if (m.df && !s.dfx) { m.d = this.difUp(m.d, m.df); m.hp = m.mhp = m.d.hp; } return m; }, // s.dfx: värdena kommer från ett monster som redan är uppräknat
    resetBoss(m, ...a) { const r = o.resetBoss.call(this, m, ...a); if (m.df) m.d = this.difUp(m.d, m.df); return r; },
    sgN() { return o.sgN.call(this) * DIF[this.brDif()].hp; }, // Emberholds vakter hänger med
    kill(m) {
      const p = this.p, B = this.br, n = m.df || 0, c = {x:m.x, y:m.y}, lit = B.dry && m.dryT > this.time, r = o.kill.call(this, m);
      if (n && !m.minion && (m.d.boss || m.d.el) && Math.random() < DIF[n].more) { const id = this.randomGear(m.d); if (id) this.drop(m, this.forgeLoot(id, m.d.boss ? 'boss' : 'elite', m.d.lvl)); }
      if (m.df !== undefined && p.dif.top < DIF.length - 1 && n >= p.dif.top && m.k === DIF[p.dif.top + 1].boss) { const D = DIF[++p.dif.top]; snd('quest'); this.sys(`${D.n} is open`, ['A harder world, with better loot.', 'Choose it at the Town Fire in Emberhold.']); this.dirty = true; this.save(); }
      if (lit && this.on) for (const q of this.brNear(c, 1)) this.brDry(q); return r;
    },
    // ---------- Märkena från Wildfire och Ashfall ----------
    brDry(m) { if (m.dryT > this.time || m.hp <= 0) return; m.dryT = this.time + BR.dry + .1; for (let i = 1; i <= 3; i++) this.brLater(i * BR.dry / 3, () => { if (m.hp > 0 && this.mons.includes(m) && this.br.dry) { this.addFx('effect/cloud_fire#', m.x, m.y, .4); this.brHit('dry', m, this.br.dry / 300, 'eld'); } }); },
    hurt(m, amt, el, opt = {}) {
      const B = this.br, mine = !opt.dot && !opt.pet && !this.sgBy, p = this.p; if (mine && B.crowd) amt *= 1 + B.crowd / 100 * Math.min(5, this.mons.filter(q => q.hp > 0 && !q.dum && cheb(q, p) <= 3).length); const r = o.hurt.call(this, m, amt, el, opt); if (!(r > 0) || !mine) return r;
      if (B.stoke && this.dfN >= BR.steps && !opt.br && !opt.boom) { this.dfN = 0; const c = {x:m.x, y:m.y}; this.brLater(.05, () => { snd('boom'); this.brRing(c, 1); for (const q of this.brNear(c, 1)) { this.addFx('effect/cloud_fire#', q.x, q.y, .4); this.brHit('stoke', q, B.stoke / 100, 'eld'); } }); }
      if (m.hp > 0 && B.dry && opt.crit && !opt.br) this.brDry(m);
      if (m.hp > 0 && B.toash && m.hp < m.mhp * B.toash / 100 && !m.d.boss && !m.d.still && !m.dum && m.rv === undefined) { this.addFx('effect/cloud_black_smoke', m.x, m.y, .5); this.text('ash', m.x, m.y - .4, '#cfc6da'); m.hp = 0; m.last = {el:'eld', by:opt.from}; this.kill(m); } return r;
    },
    die(m) {
      const p = this.p, v = this.br.rise; if (!v || this.time - this.dfR < BR.rise) return o.die.call(this, m); this.dfR = this.time; p.hp = Math.round(p.mhp * v / 100); p.poison = 0; snd('fire'); this.shake = .5; this.text('Not Like This', p.x, p.y - .8, BR.c, true); this.brRing(p, 1); for (const [x, y] of this.around(p.x, p.y, 1)) this.addFx('effect/cloud_fire#', x, y, .5);
      this.brLater(.05, () => { for (const q of this.brNear(p, 1)) this.brHit('rise', q, 1.5, 'eld'); }); this.dirty = true;
    },
    tick(dt, ...a) {
      const p = this.p, x = p && p.x, y = p && p.y, M = this.map, r = o.tick.call(this, dt, ...a), B = this.br; if (!this.on || this.paused || !p || p.hp <= 0) return r;
      if (B.stoke && M === this.map && (p.x !== x || p.y !== y) && ++this.dfN === BR.steps) this.addFx('effect/cloud_fire#', p.x, p.y, .4);
      if (B.snow && p.combat > 0 && (this.dfS -= dt) <= 0) { this.dfS = BR.snow; const l = this.brNear(p, 4).filter(m => m.aggro && !m.dum).slice(0, 4); if (l.length) snd('fire'); for (const m of l) { this.fx.push({beam:'#cfc6da', x:m.px + .8, y:m.py - 4, x2:m.px, y2:m.py, dur:.3, t:0}); this.addFx('effect/cloud_black_smoke', m.x, m.y, .4); this.brHit('snow', m, B.snow / 100, 'eld'); } } return r;
    },
    // ---------- Livet och sparningen ----------
    recMake(m) { const r = o.recMake.call(this, m), n = this.brDif(); if (r && n) r.tips = [`You are playing on ${DIF[n].n}. You can turn it down at the Town Fire in Emberhold, whenever you want.`, ...r.tips].slice(0, 3); return r; },
    rebirth(...a) {
      const r = o.rebirth.apply(this, a), p = this.p; if (!r || !p.dif.on) return r; const was = DIF[p.dif.on].n; p.dif.on = 0; this.enter(this.map.id, p.x, p.y); this.sys('The fire burns low', ['Your new life starts on Spark.', `${was} is still open at the Town Fire.`]); this.save(); return r;
    },
    build(...a) { const r = o.build.apply(this, a), M = this.maps.surface; if (!M.npcs.some(n => n.id === 'fire')) M.npcs.push({id:'fire', x:DIF_AT[0], y:DIF_AT[1]}); return r; },
    start(d) {
      const q = d.dif && typeof d.dif === 'object' ? d.dif : {}, top = Math.max(int(q.top), d.kills && d.kills.dragon > 0 || d.killed && d.killed.dragon || d.rb && d.rb.n > 0 ? 1 : 0, d.tst ? DIF.length - 1 : 0), dif = {on:Math.min(top, int(q.on)), top}; // hjältar från före uppdateringen har redan klarat draken
      this.dfN = this.dfS = 0; this.dfR = -999; const was = this.p; if (was) was.dif = dif; d = {...d, dif}; const e = this.brDif; this.brDif = () => dif.on; try { o.start.call(this, d); } finally { this.brDif = e; } this.p.dif = dif;
    },
    snap() { const s = o.snap.call(this); s.dif = {...(this.p.dif || {on:0, top:0})}; return s; },
  });
  if (o.findAll) G.findAll = function () { const l = o.findAll.call(this), D = DIF[this.brDif()]; l.push({g:'Place', i:D.i, n:'Difficulty', c:D.c, d:`${D.n} right now. Changed at the Town Fire on the square in Emberhold.`, a:['win:dif', 'Open'], w:'difficulty hard harder spark flame blaze wildfire ashfall fire level'}); return l; };
}
if (typeof UI !== 'undefined') {
  const o = {act:UI.act, w_menu:UI.w_menu, frame:UI.frame, brRow:UI.brRow}, pc = v => Math.round((v - 1) * 100);
  Object.assign(UI, {
    difRow(n) {
      const D = DIF[n], p = G.p, on = p.dif.on === n, open = n <= p.dif.top, no = G.difNo(), own = BR_K.filter(k => BRANDS[k].dif === n).length;
      return `<div class="row dfr ${on ? 'on' : open ? '' : 'low'}" style="--c:${D.c}">${ic(D.i, 40)}<p><b>${D.n}</b><span>${D.d}</span>${n ? `<span class="dn">Monsters: ${pc(D.hp)}% more health, hit ${pc(D.dmg)}% harder</span><span class="up">+${pc(D.gold)}% gold, +${pc(D.xp)}% XP from monsters, legendary gear about ${+(D.rare ** 3).toFixed(1)} times as often${own ? `, and ${own} brands found nowhere below` : ''}</span>` : ''}${open ? '' : `<span>Opens when you defeat ${G.difBoss(n)} on ${DIF[n - 1].n}</span>`}</p>${on ? '<em>Now</em>' : !open ? '<em>Locked</em>' : no ? '' : btn('difset:' + n, 'Choose', 'go')}</div>`;
    },
    w_dif() {
      const no = G.difNo(); return this.box('The Town Fire', `<p class="mut">The hotter it burns, the harder the world hits, and the better the loot. You can turn it up or down whenever you are in Emberhold.</p>${no ? `<p class="bad">${no}</p>` : ''}${DIF.map((_, n) => this.difRow(n)).join('')}`, btn('close', 'Close', 'go'));
    },
    act(a, e) { const [k, v] = a.split(':'); if (k !== 'difset') return o.act.call(this, a, e); if (G.difPick(+v)) return this.close(); return this.render(); },
    w_menu(...a) { const h = o.w_menu.apply(this, a), p = G.p; return this.mtab === 'world' && p && p.dif && p.dif.top ? h.replace(/<button class="b[^"]*" data-a="win:road"/, m => btn('win:dif', `Difficulty<small>${DIF[p.dif.on].n}</small>`) + m) : h; },
    brRow(k) { const h = o.brRow.call(this, k), n = BRANDS[k].dif; return n && !G.brHave(k) ? h.replace('<span>Not found yet</span>', `<span style="color:${DIF[n].c}">Not found yet. Only drops on ${DIF.slice(n).map(d => d.n).join(' and ')}</span>`) : h; },
    frame(...a) { // graden står under platsens namn när man kommer till ett nytt område
      const r = o.frame.apply(this, a), e = $('#zone'), n = G.p ? G.brDif() : 0; if (n && G.zone && !G.zone.safe && e.dataset.z === G.zone.n && e.lastElementChild && !e.querySelector('.dfz')) e.lastElementChild.insertAdjacentHTML('beforeend', `<span class="dfz" style="color:${DIF[n].c}">, ${DIF[n].n}</span>`); return r;
    },
  });
  TIPS.push({id:'dif', t:'The Town Fire', m:'You can make the world harder, and the loot better, at the fire on the square in Emberhold. You can always turn it down again.', on:p => !!p.dif && p.dif.top > 0 && G.home() && !G.mons.some(m => m.aggro), off:p => !!p.dif && p.dif.on > 0});
}
