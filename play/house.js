// Eget hus i Emberhold: köps av Builder Edda, byggs ut i fem steg och fylls med troféer. Varje utställd trofé ger en liten bonus.
// p.hs = {l:steg 0-5, t:[utställda troféer]}, p.rst = sekunder kvar av Rested. Huset och troféerna följer med genom Rebirth
'use strict';
const HS_GOLD = [10000, 40000, 150000, 400000, 1000000], HS_CAP = [0, 3, 6, 10, 16, 24], HS_ROWS = [1, 1, 2, 3, 4, 6], HS_X = 6, HS_Y = 17, HS_WALL = ['dngn/wall/brick_brown#', 'dngn/wall/brick_brown#', 'dngn/wall/stone2_brown#', 'dngn/wall/stone2_brown#', 'dngn/wall/relief_brown#', 'dngn/wall/relief_brown#'];
const HS_L = [
  ['An empty lot', ''],
  ['A Small Cottage', 'A roof of your own, with your chest inside and room for 3 trophies'],
  ['A Real Home', 'A proper bed. Sleeping in it leaves you Rested: +10% XP for 20 minutes. Room for 6 trophies'],
  ['A Fine House', 'A fireplace and a bigger hall, with room for 10 trophies'],
  ['A Manor', 'Rested lasts 40 minutes. Room for 16 trophies'],
  ['The Hall of Emberhold', 'Room for 24 trophies, and a new title'],
];
const RST = {xp:10, t:[0, 0, 1200, 1200, 2400, 2400]};
// Bossarna som bronsstatyer
const HS_BOSS = {
  chief:['copper/mon/orc_knight', {dmg:1, spell:1}], lich:['copper/mon/undead/ancient_lich', {hp:1}], dragon:['copper/mon/dragons/shadow_dragon', {dmg:1, spell:1}], varn:['copper/mon/unique/jory', {critd:3}],
  colossus:['copper/mon/nonliving/crystal_guardian', {def:2}], architect:['copper/mon/holy/ophan', {dmg:2, spell:2}], cinderbeard:['copper/mon/unique/sigmund', {gold:8}], maren:['copper/mon/unique/ilsuiw_water', {hp:2}], ymmr:['copper/x/ymmr', {dmg:2, spell:2}],
  oriel:['copper/mon/fungi_plants/treant', {hp:2}], foreman:['copper/x/foreman', {def:3}], captain:['copper/mon/entropy_weaver', {dmg:2, spell:2}], first:['copper/x/first', {dmg:3, spell:3}],
  hqueen:['copper/mon/animals/queen_ant', {hp:3}], coil:['copper/mon/unique/jormungandr', {def:4}], index:['copper/x/index', {dmg:2, spell:2}], ringm:['copper/mon/satyr', {critd:6}], lastgod:['copper/x/lastgod', {dmg:4, spell:4}],
};
const HS_TXT = b => b.dmg ? `+${b.dmg}% weapon and spell damage` : b.hp ? `+${b.hp}% maximum health` : b.def ? `+${b.def}% armor` : b.gold ? `+${b.gold}% gold from monsters` : b.critd ? `Critical hits deal ${b.critd}% more damage` : `+${b.main} ${ATTR[MAIN[G.p.cls]].n}`;
const TROPHIES = {}; // k: {n, icon, b:bonus, has(p), how}
for (const [k, [icon, b]] of Object.entries(HS_BOSS)) TROPHIES['b_' + k] = {g:'Bosses', n:MONSTERS[k].n, icon, b, has:p => !!(p.kills[k] || p.killed[k]), how:'Defeat them once'};
for (const k of ['whisk', 'pale', 'ship']) TROPHIES['f_' + k] = {g:'Trophy fish', n:FISH[k].n, icon:'x/fish_' + k, b:{hp:2}, has:p => !!(p.fsh && p.fsh.n && p.fsh.n[k]), how:'Catch it in ' + WATER[FISH[k].at].n};
for (const k in LEG) TROPHIES['l_' + k] = {g:'Legendary weapons', n:ITEMS[LEG[k].id].n, icon:ITEMS[LEG[k].id].icon, b:{main:3}, has:p => !!(p.leg && p.leg.w[k] && p.leg.w[k].t), how:'Forge it with Skald Runa'};
const TRO_K = Object.keys(TROPHIES);
Object.assign(NPCS, {
  edda:{n:'Builder Edda', s:'mon/unique/margery', win:'house', hi:'I have rebuilt half this village and I still sleep in a cart. See that lot by the wall? Best view in Emberhold. Somebody should live there.'},
  hs_wall:{n:'Trophies', s:'item/book/dark_blue', win:'trophy'}, hs_bed:{n:'Your Bed', s:'x/bunk', win:'bed'}, hs_chest:{n:'Your Chest', s:'x/chest', win:'chest'},
});
FOLK.push({id:'edda', tot:0, x:67, y:62});
ZONES.house = ['Your House', 'safe haven']; PARENT.house = 'surface';
TITLES.push({id:'house1', n:'Homeowner', d:'Buy your own house in Emberhold', ok:p => !!p.hs && p.hs.l > 0, at:{main:2, vit:2}}, {id:'house5', n:'Lord of Emberhold', d:'Build the Hall of Emberhold', ok:p => !!p.hs && p.hs.l > 4, at:{main:10, vit:10}});
{
  const o = {}; for (const k of ['build', 'start', 'snap', 'enter', 'openPortal', 'home', 'townLook', 'rbPerks', 'tick', 'rebirth']) o[k] = G[k];
  Object.assign(G, {
    // ---------- Huset ----------
    build() {
      o.build.call(this); const m = this.maps.house = new GMap('house', 'Your House', 13, 19, 'D', true); Object.assign(m, {lit:1, safe:1, amb:'house', notes:[], start:{x:HS_X, y:HS_Y - 1}}); this.maps.surface.portals.push({x:68, y:64, to:'house', if:'house', s:'dngn/doors/open_door', n:'Your House'}); this.dressHouse(0, []);
    },
    hsL() { return this.p && this.p.hs ? this.p.hs.l : 0; },
    openPortal(t) { return t.if === 'house' ? this.hsL() > 0 : o.openPortal.call(this, t); },
    home() { return this.map.id === 'house' || o.home.call(this); },
    hsCost() { return HS_GOLD[this.hsL()] || null; },
    hsUp() {
      const p = this.p, c = this.hsCost(); if (!c || !this.home() || p.gold < c) return false; p.gold -= c; p.hs.l++; const l = p.hs.l; this.townLook(); if (this.map.id === 'house') { this.dressHouse(); const M = this.map; p.path = null; this.jump(M.start.x, M.start.y); } snd('forge'); snd('level');
      this.sys(l > 1 ? HS_L[l][0] : 'Welcome home', [HS_L[l][1] + '.', ...(l > 1 ? [] : ['Your door is by the east wall of Emberhold. Edda can build on whenever you want.'])]); if (l === 1) this.troAuto(); this.recalc(); this.titles(null); this.save(); return true;
    },
    hsSlots(l) { const r = []; for (let i = 0; i < HS_ROWS[l]; i++) for (const d of [-2, 2, -4, 4]) r.push([HS_X + d, HS_Y - 3 - i * 2]); return r; }, // en lång sal med troféer på båda sidor om mattan, närmast dörren först
    dressHouse(l = this.hsL(), t = this.p.hs.t) {
      const m = this.maps.house, L = Math.max(1, l), h = HS_ROWS[L] * 2 + 2, y0 = HS_Y - h, y1 = HS_Y - 1; for (let i = 0; i < m.g.length; i++) { m.g[i] = 'D'; m.o[i] = HS_WALL[L]; m.b[i] = 2; }
      m.rect(HS_X - 4, y0, 9, h, (x, y) => m.set(x, y, x === HS_X && L > 1 ? 'f' : 'D')); m.set(HS_X, HS_Y, 'f'); m.portals = [{x:HS_X, y:HS_Y, to:'surface', tx:67, ty:64, s:'dngn/doors/open_door', n:'Emberhold'}];
      this.hsSlots(L).slice(0, HS_CAP[L]).forEach(([x, y], i) => { m.set(x, y, 'f'); const T = TROPHIES[t[i]]; if (T) m.put(x, y, T.icon, 1); });
      m.npcs = [{id:'hs_chest', x:HS_X - 4, y:y1}, {id:'hs_bed', x:HS_X + 4, y:y1}, {id:'hs_wall', x:HS_X - 2, y:y1}]; if (L > 2) m.put(HS_X + 2, y1, 'x/fire#', 1); if (L > 3) for (const d of [-3, 3]) m.put(HS_X + d, y0, 'dngn/blue_fountain', 1); if (L > 4) { m.put(HS_X, y0, 'dngn/statues/statue_sword', 1); for (const d of [-1, 1]) m.put(HS_X + d, y0, 'item/misc/misc_lamp', 1); }
      m.big = m.img = null; m.ver++;
    },
    townLook() { // tomten, och senare huset, vid östra muren
      o.townLook.call(this); const m = this.maps.surface, l = this.hsL(); m.rect(68, 63, 4, 3, (x, y) => { m.set(x, y, 'c'); if (l && y === 64 && x < 71) m.set(x, y, 'f'); else if (l) m.put(x, y, l > 3 ? 'dngn/wall/marble_wall#' : HS_WALL[l], 2); }); if (l) { m.put(69, 64, l > 2 ? 'x/fire#' : 'item/misc/misc_lamp', 1); m.put(70, 64, 'x/bunk', 1); } if (l > 4) m.put(66, 63, 'dngn/statues/statue_sword', 1); m.img = m.big = null;
      const p = this.p; if (this.map === m && m.solid(p.x, p.y)) { const f = this.freeNear(67, 64); if (f) this.jump(...f); }
    },
    // ---------- Troféerna ----------
    troCap() { return HS_CAP[this.hsL()]; },
    troHas(k) { return !!TROPHIES[k] && TROPHIES[k].has(this.p); },
    troOn(k) { return this.p.hs.t.includes(k); },
    troLook() { const p = this.p, h = p.mhp; this.dressHouse(); this.recalc(); p.hp = Math.min(p.mhp, p.hp + Math.max(0, p.mhp - h)); this.dirty = true; this.save(); },
    troSet(k) { const t = this.p.hs.t; if (!this.home() || !this.hsL()) return false; if (t.includes(k)) t.splice(t.indexOf(k), 1); else if (this.troHas(k) && t.length < this.troCap()) t.push(k); else return false; snd('equip'); this.troLook(); return true; },
    troAuto() { const t = this.p.hs.t, l = TRO_K.filter(k => this.troHas(k) && !t.includes(k)).slice(0, this.troCap() - t.length); if (!l.length) return 0; t.push(...l); snd('equip'); this.troLook(); return l.length; },
    rbPerks(K) { o.rbPerks.call(this, K); const p = this.p; if (!p.hs) p.hs = this.hsNew || {l:0, t:[]}; for (const k of p.hs.t) for (const [a, v] of Object.entries(TROPHIES[k].b)) K[a] += v; if (p.rst > 0) K.xp += RST.xp; },
    // ---------- Sängen ----------
    hsSleep(wait) { const p = this.p, t = RST.t[this.hsL()]; if (this.map.id !== 'house') return false; if (wait && this.canRest()) this.rest(); else { p.hp = p.mhp; p.mp = p.mmp; snd('drink'); } if (t) { p.rst = t; this.recalc(); this.say(`You are Rested: +${RST.xp}% XP for ${t / 60} minutes.`, '#ffe08a'); } this.save(); return true; },
    tick(dt, x, y) { o.tick.call(this, dt, x, y); const p = this.p; if (p && p.rst > 0 && (p.rst -= dt) <= 0) { p.rst = 0; this.recalc(); } },
    enter(id, ...a) { if (id === 'house') { if (!this.hsL()) { const s = this.maps.surface.start; return o.enter.call(this, 'surface', s.x, s.y); } this.dressHouse(); } return o.enter.call(this, id, ...a); },
    start(d) {
      const h = d.hs, l = h && Number.isInteger(h.l) ? Math.max(0, Math.min(5, h.l)) : 0; d.hs = this.hsNew = {l, t:[...new Set(h && Array.isArray(h.t) ? h.t : [])].filter(k => TROPHIES[k]).slice(0, HS_CAP[l])};
      if (d.map === 'house' && !l) Object.assign(d, {map:'surface', x:67, y:64}); o.start.call(this, d); const p = this.p; p.rst = Math.max(0, Math.min(2400, +d.rst || 0)); this.townLook(); if (this.map.id === 'house') this.dressHouse(); const f = p.hp >= p.mhp - 1; this.recalc(); if (f) p.hp = p.mhp;
    },
    snap() { const s = o.snap.call(this); s.hs = this.p.hs; s.rst = this.p.rst || 0; return JSON.parse(JSON.stringify(s)); },
    rebirth(c) { const r = o.rebirth.call(this, c); if (r) this.p.rst = 0; return r; },
  });
}
if (typeof UI !== 'undefined') {
  const act = UI.act;
  Object.assign(UI, {
    w_house() {
      const p = G.p, l = G.hsL(), c = G.hsCost(), ok = c && p.gold >= c && G.home(), n = l + 1; return this.box('Builder Edda', `<div class="chat">${ic(NPCS.edda.s, 64)}<p>${l ? l > 4 ? 'I do not know what else to build. I could sell you the cart.' : ['', 'It does not leak. Much. Say the word and I will make it bigger.', 'You could fit a dragon in here. A small one. A drawing of one.', 'People have started to walk past slowly and point.', 'One more push, and they will have to put it on the maps.'][l] : NPCS.edda.hi}</p></div>${l ? `<h3>${HS_L[l][0]}<em class="ok"> step ${l} of 5</em></h3><p>${HS_L[l][1]}.</p>` : ''}
        ${c ? `<section class="bld"><div class="bh"><div><h3>${l ? 'Next: ' : ''}${HS_L[n][0]}</h3><p>${HS_L[n][1]}.</p></div></div><p>Price: <b class="${p.gold >= c ? 'up' : 'dn'}">${c.toLocaleString('en-US')} gold</b>. You have ${p.gold.toLocaleString('en-US')}.</p>${btn(ok ? 'hsup' : 'none', l ? 'Build it' : 'Buy the house', ok ? 'go' : 'no')}</section>` : ''}<p class="mut">Your house and your trophies follow you through Rebirth.</p>`, btn('close', 'Close') + (l ? btn('win:trophy', 'Trophies') : ''));
    },
    w_trophy() {
      const p = G.p, l = G.hsL(), cap = G.troCap(), home = G.home() && l, has = TRO_K.filter(k => G.troHas(k)), left = has.some(k => !G.troOn(k)) && p.hs.t.length < cap;
      return this.box('Trophies', `<p>${l ? `${p.hs.t.length} of ${cap} places used.` : 'Buy a house from Builder Edda to put your trophies on display.'} Each trophy on display gives a small bonus.${home || !l ? '' : ' <b>Return to Emberhold to change them.</b>'}</p>${home && left ? `<div class="all">${btn('troall', 'Fill the empty places', 'go')}</div>` : ''}${[...new Set(TRO_K.map(k => TROPHIES[k].g))].map(g => { const ks = TRO_K.filter(k => TROPHIES[k].g === g); return `<h3>${g}<em> ${ks.filter(k => G.troHas(k)).length} of ${ks.length}</em></h3>${ks.map(k => { const t = TROPHIES[k], h = G.troHas(k), on = G.troOn(k); return `<div class="row ${h ? '' : 'low'}">${ic(t.icon, 32)}<p><b>${h ? t.n : '???'}</b><span>${h ? HS_TXT(t.b) : t.how + '. ' + HS_TXT(t.b)}</span></p>${home && h ? btn(on || p.hs.t.length < cap ? 'tro:' + k : 'none', on ? 'Take down' : 'Display', on ? 'on' : p.hs.t.length < cap ? 'go' : 'no') : on ? '<em class="ok">On display</em>' : ''}</div>`; }).join('')}`; }).join('')}`, btn('close', 'Close'));
    },
    w_bed() {
      const l = G.hsL(), t = RST.t[l], day = G.p.clk < NIGHT.day, c = G.canRest(); return this.box('Your Bed', `<p>${t ? `You wake up Rested: +${RST.xp}% XP for ${t / 60} minutes.` : 'It is mostly straw. It restores your health and mana. In a bigger house, sleeping also gives you more XP for a while.'}</p>${G.p.rst > 0 ? `<p class="up">You are Rested for another ${Math.ceil(G.p.rst / 60)} min.</p>` : ''}`, btn('close', 'Not now') + (c ? btn('bed:1', day ? 'Sleep until dusk' : 'Sleep until dawn') : '') + btn('bed:0', 'Take a nap', 'go'));
    },
    act(a, e) {
      const [k, v] = a.split(':'), again = () => { const y = $('#win .body').scrollTop; this.refresh(); this.render(); $('#win .body').scrollTop = y; };
      if (k === 'hsup') { if (G.hsUp()) again(); return; } if (k === 'tro') { if (G.troSet(v)) again(); return; } if (k === 'troall') { if (G.troAuto()) again(); return; } if (k === 'bed') { G.hsSleep(v === '1'); this.close(); return; } return act.call(this, a, e);
    },
  });
}
