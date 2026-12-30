// Överblick: Today-sidan, bosslistan och nytt i väskan.
// it.nw = 1 på utrustning som plockats upp men inte tittats på. Målen man kan följa får två sorter till: 'npc' (en person i Emberhold) och 'boss'.
'use strict';
const SRC_BOSS = {'Warchief Grumm':'chief', 'the Hollow King':'lich', 'the Ash Dragon':'dragon', 'the Gatewarden':'colossus', 'the Architect':'architect', 'Captain Cinderbeard':'cinderbeard', 'the Drowned Queen':'maren', Ymmr:'ymmr', Oriel:'oriel', 'Foreman Nine':'foreman', 'the Captain':'captain'}, BOSS_L = Object.values(SRC_BOSS);
const mins = s => { s = Math.max(0, s); const h = Math.floor(s / 3600); return h >= 48 ? Math.floor(h / 24) + ' days' : h >= 1 ? h + (h > 1 ? ' hours' : ' hour') : Math.max(1, Math.ceil(s / 60)) + ' min'; };
{
  const o = {}; for (const k of ['folSpec', 'pickup', 'give', 'useItem', 'start', 'wearAll']) o[k] = G[k];
  Object.assign(G, {
    folSpec(f = this.p.fol) {
      if (f && f.k === 'npc') { const n = Object.hasOwn(NPCS, f.i) && this.maps.surface.npcs.find(n => n.id === f.i); return n ? {t:NPCS[f.i].n, s:'In Emberhold', at:{map:'surface', x:n.x, y:n.y}} : null; }
      if (f && f.k === 'wild') { const b = Object.hasOwn(BEASTS, f.i) && BEASTS[f.i], M = b && this.maps[b.at[0]], n = M && M.npcs.find(n => n.id === 'wild_' + f.i); return n ? {t:b.n, s:'A wild animal', at:{map:M.id, x:n.x, y:n.y}} : null; }
      if (f && f.k === 'boss') return BOSS_L.includes(f.i) && this.bossMap(f.i) ? {t:MONSTERS[f.i].n, s:this.bossState(f.i).s, mons:[f.i]} : null; return o.folSpec.call(this, f);
    },
    // ---------- Bossarna ----------
    bossMap(k) { return this.opened().map(id => this.maps[id]).find(M => M.spawns.some(s => s.m === k)) || null; },
    bossState(k) { const M = this.bossMap(k), s = M && M.spawns.find(s => s.m === k); return !s ? {st:'shut', s:'You cannot reach it yet'} : s.a && s.a.hp > 0 || !(s.at > this.time) ? {st:'up', s:'Alive'} : {st:'gone', s:s.at === Infinity ? 'Gone for good' : `Back in ${mins(s.at - this.time)}`}; },
    bossSets(src) { const l = []; for (const id of setsOf(this.p.cls)) for (const sl of SET_SLOTS) if (setFrom(id, sl) === src) l.push(id + '_' + sl); return l; },
    bosses() { return Object.entries(SRC_BOSS).map(([src, k]) => { const M = this.bossMap(k), s = M && M.spawns.find(s => s.m === k), set = this.bossSets(src); return {k, n:MONSTERS[k].n, lvl:this.monLvl(k), at:s ? placeOf(M, s.x, s.y) : null, kills:this.p.kills[k] || 0, set, miss:set.filter(i => !this.sbHas(i)), ...this.bossState(k)}; }); },
    bossGo(k) { const b = BOSS_L.includes(k) && this.bosses().find(b => b.k === k); if (!b || !b.at || this.travelNo(b.at) || !this.travel(b.at)) return false; this.p.fol = {k:'boss', i:k}; this.dirty = true; this.save(); return true; },
    // ---------- Allt som går att göra nu ----------
    // Varje rad: {g:'now'|'do'|'next'|'done', i:bild, t, s, a:[knapp, text]} och ibland f:[mål att följa]
    today() {
      const p = this.p, l = [], home = this.home(), add = (g, i, t, s, a, f) => l.push({g, i, t, s, a, f}), F = n => NPCS[n].s, npc = (id, a) => home ? {a} : {f:['npc', id]}, put = (g, i, t, s, x) => add(g, i, t, s, x.a, x.f), wk = this.dlyLeft(1);
      // Färdigt att hämta
      const of = this.offer(); if (of) add('now', 'gui/spells/enchantment/haste', of === 'way' ? 'Choose your class' : of === 'gift' ? 'Choose a boon' : 'Your class can evolve', 'Permanent, and always an improvement', ['offer', 'Choose']);
      if (p.pts || this.skPts()) add('now', 'gui/spells/enchantment/song_of_slaying', 'Points to spend', [p.pts && `${p.pts} attribute`, this.skPts() && `${this.skPts()} talent`].filter(Boolean).join(' and '), [p.pts ? 'win:char' : 'win:tree', 'Open']);
      if (this.rbReady()) add('now', 'gui/spells/necromancy/symbol_of_torment', 'Rebirth is ready', 'Start over, stronger than before', ['win:rebirth', 'Open']);
      const D = p.dly; if (D) { const ok = [...D.l, D.w].filter(b => this.dlyDone(b) && !b.got).length + (this.dlyAll() ? 1 : 0); if (ok) add('now', 'item/scroll/scroll-blue', ok > 1 ? `${ok} bounties to claim` : 'A bounty to claim', 'XP, gold and Ember Shards', ['win:dly', 'Claim']); }
      for (const k of this.legLive()) if (this.legReady(k)) put('now', ITEMS[LEG[k].id].icon, ITEMS[LEG[k].id].n, 'You have everything Runa needs', npc('runa', ['win:legend', 'Open']));
      if (this.eggReady() || UI.petNews()) add('now', EGG, this.eggReady() ? 'The egg is hatching' : 'Your wolf can choose a path', 'Your companion is waiting for you', ['win:pet', 'Open']); if (this.vaultReady()) put('now', 'item/misc/misc_box', 'Your old gear fits again', `${this.vaultReady()} in your chest`, home ? {a:['win:chest', 'Open']} : {});
      for (const b of Object.keys(p.bty || {})) { const s = p.bty[b]; if (s && s.on && s.n >= s.need) add('now', F(b), `${NPCS[b].n} owes you a reward`, 'Return to Emberhold', null, ['bty', b]); }
      const b = UI.bgNews2 && UI.bgNews2(); if (b) add('now', 'item/armour/headgear/helmet_ego3', 'Better gear in your bag', `${b} ${b > 1 ? 'pieces' : 'piece'} to put on`, ['win:best', 'Open']);
      // Värt att göra
      if (p.wb && p.wb.k && this.wbLeft()) add('do', MONSTERS[p.wb.k].s, MONSTERS[p.wb.k].n, `World boss, here for ${mins(this.wbLeft())}`, ['win:map', 'Map']); if (this.nemReady()) add('do', MONSTERS[this.nem().k].s, this.nem().n, 'Your Nemesis is waiting', ['win:nem', 'Open'], ['nem']);
      if (D) D.l.forEach((b, i) => { if (!b.got && !this.dlyDone(b)) add('do', BK[b.k].i(b), BK[b.k].t(b), `Daily bounty, ${b.n} of ${b.need}`, null, ['dly', i]); }); if (D && D.w && !D.w.got && !this.dlyDone(D.w)) add('do', BK[D.w.k].i(D.w), BK[D.w.k].t(D.w), `Weekly bounty, ${D.w.n} of ${D.w.need}, ${mins(wk)} left`, null, ['dly', 'w']);
      if (this.dgOpen()) { const x = this.dgDire(), A = p.dg && p.dg.at && !p.dg.at.done ? p.dg.at : null; if (A) add('do', DUN[A.k].icon, `${A.w ? 'Dire: ' : ''}${DUN[A.k].n}`, `You are in room ${Math.min(12, A.st + 1)} of 12`, ['win:vault', 'Open']); if (x && !x.got && !(A && A.w)) add('do', DUN[x.k].icon, 'Dire: ' + DUN[x.k].n, `Level ${x.l}, ${mins(wk)} left this week`, ['win:vault', 'Open']); const nx = DUN_K.find(k => !(p.dg && p.dg.n[k]) && p.lvl >= DUN[k].lvl - 1 && !(A && A.k === k)); if (nx) add('do', DUN[nx].icon, DUN[nx].n, `Level ${DUN[nx].lvl}, not finished yet`, ['win:vault', 'Open']); }
      if (this.bmOpen()) { const n = this.bmNow().l.filter(q => !q.s), can = n.filter(q => q.c <= p.gold).length; if (n.length) put('do', F('shade'), 'Black Market', `${n.length} for sale, ${can ? `you can afford ${can}` : `from ${Math.min(...n.map(q => q.c)).toLocaleString('en-US')} gold`}. New goods in ${mins(wk)}`, npc('shade', ['win:market', 'Open'])); }
      if (this.bstN() < this.bstCap()) { const w = BST_K.filter(k => this.bstWild(k) && !(this.bstGone[k] > this.time) && this.opened().includes(BEASTS[k].at[0])); w.slice(0, 2).forEach((k, i) => add('do', BEASTS[k].s, BEASTS[k].n, `A wild animal ${BEASTS[k].where}${i && w.length > 2 ? `. ${w.length - 2} more are out there` : ''}`, null, ['wild', k])); }
      const town = Object.keys(BUILDINGS).filter(k => { const c = this.buildCost(k); return c && this.affords(c); }); if (Tips.open('town') && town.length) add('do', BUILDINGS[town[0]].icon, `Build in Emberhold: ${town.map(k => BUILDINGS[k].n).join(', ')}`, 'You have the gold and the materials', ['win:town', 'Open']);
      const hc = this.hsCost(); if (hc && p.lvl >= 9 && p.gold >= hc) put('do', F('edda'), HS_L[this.hsL() + 1][0], `Your house, ${hc.toLocaleString('en-US')} gold`, npc('edda', ['win:house', 'Open'])); const st = STABLE[(p.stl || 0) + 1]; if (st && this.hsL() && p.gold >= st.g) put('do', F('tove'), st.n, `Your stable, ${st.g.toLocaleString('en-US')} gold`, npc('tove', ['win:stable', 'Open']));
      const rec = p.rec.filter(r => this.affords(this.craftCost(r)) && this.tl('smith') >= CRAFT.smed[r[0]] && FORGE[r[0]].lvl <= p.lvl); if (rec.length && p.lvl < 40) put('do', 'item/weapon/mace1', 'Craft new gear', `Hjalma can make ${rec.length} of your recipes`, npc('smith', ['shopat:craft', 'Open']));
      if (this.gemOpen() && GEM_K.some(k => [0, 1, 2, 3].some(l => this.gemN(k, l) >= 3))) add('do', gemIcon('ruby', 2), 'Combine gems', 'Three alike become one better', ['win:gems', 'Open']);
      // På väg
      if (!(p.wb && p.wb.k) && p.wb && p.wb.next < 1e8) add('next', 'misc/cursor_red', 'Next world boss', `In about ${mins(p.wb.next - p.played)}`); const bl = this.bloodIn(); if (bl !== null && bl !== undefined) add(bl ? 'next' : 'do', MONSTERS.varn.s, 'Blood Moon', bl ? `In ${bl} ${bl > 1 ? 'nights' : 'night'}` : 'It is up right now, outdoors'); if (D) add('next', 'item/scroll/scroll-blue', 'New daily bounties', `In ${mins(this.dlyLeft())}`);
      if (D && D.w && D.w.got) add('done', BK[D.w.k].i(D.w), 'Weekly bounty', `New in ${mins(wk)}`); const x = this.dgOpen() && this.dgDire(); if (x && x.got) add('done', DUN[x.k].icon, 'Dire: ' + DUN[x.k].n, `New in ${mins(wk)}`); if (D && D.all) add('done', 'item/misc/misc_box', 'All daily bounties', `New in ${mins(this.dlyLeft())}`); return l;
    },
    // ---------- Nytt i väskan ----------
    pickup(l, quiet) { this.nwOn = true; try { return o.pickup.call(this, l, quiet); } finally { this.nwOn = false; } },
    give(it) { const n = this.p.inv.length, r = o.give.call(this, it); if (r && this.nwOn && this.p.inv.length > n) { const x = this.p.inv[this.p.inv.length - 1]; if (this.bulky(x)) x.nw = 1; } return r; },
    nwN() { return this.p.inv.reduce((n, it) => n + (it.nw ? 1 : 0), 0); }, nwSeen(it) { if (it && it.nw) { delete it.nw; return true; } return false; }, nwAll() { for (const it of this.p.inv) delete it.nw; this.dirty = true; },
    useItem(i) { this.nwSeen(this.p.inv[i]); return o.useItem.call(this, i); }, wearAll(eq) { for (const it of Object.values(eq)) this.nwSeen(it); return o.wearAll.call(this, eq); },
    start(d) { o.start.call(this, d); for (const it of [...this.p.inv, ...(this.p.vault || []), ...Object.values(this.p.eq)]) if (it && it.nw !== undefined && it.nw !== 1) delete it.nw; },
  });
}
if (typeof UI !== 'undefined') {
  const act = UI.act, key = UI.key, menu = UI.w_menu, tip = UI.tip, show = UI.bagShow, chips = UI.bagChips, refresh = UI.refresh, close = UI.close;
  Object.assign(UI, {
    bgNews2() { const r = G.p.combat > 0 ? null : G.bestGear(0); return r ? r.swaps.filter(s => s[1]).length : 0; },
    tdRow(r) { const f = r.f && this.folBtn(r.f[0], r.f[1]); if (r.f && !f && !r.a && r.f[0] === 'dly') r = {...r, a:['win:dly', 'Open']}; return `<div class="row tdr">${ic(r.i, 32)}<p><b>${esc(r.t)}</b><span>${esc(r.s)}</span></p>${f || r.a ? `<span class="tdb">${f || ''}${r.a ? btn(r.a[0], r.a[1], r.g === 'now' ? 'go' : '') : ''}</span>` : ''}</div>`; },
    w_today() {
      const l = G.today(), sec = (g, t, e) => { const q = l.filter(r => r.g === g); return q.length ? `<h3>${t}</h3>${q.map(r => this.tdRow(r)).join('')}` : e ? `<h3>${t}</h3><p class="mut">${e}</p>` : ''; };
      return this.box('Today', `${sec('now', 'Ready for you')}${sec('do', 'Worth doing', 'You have done it all. Go and hit something.')}${sec('next', 'Coming up')}${sec('done', 'Finished')}`, btn('win:bosses', 'Bosses') + btn('close', 'Close', 'go'));
    },
    w_bosses() {
      const p = G.p, all = G.bosses(), l = all.filter(b => b.st !== 'shut'), n = all.length - l.length, c = G.travelCost(), pc = i => `<i class="bsi ${G.sbHas(i) ? 'has' : ''}" data-t="item:${i}">${ic(ITEMS[i].icon, 24)}</i>`, other = Object.entries(setsOf(p.cls).flatMap(id => SET_SLOTS.map(s => [setFrom(id, s), id + '_' + s])).filter(([s]) => !SRC_BOSS[s]).reduce((m, [s, i]) => ((m[s] = m[s] || []).push(i), m), {}));
      const row = b => { const no = b.at ? G.travelNo(b.at) : 'x', here = no === 'You are here.'; return `<section class="bsr s${b.st}">${ic(MONSTERS[b.k].s, 48)}<div><h4>${b.n}</h4><p class="mut">Level ${b.lvl}, ${esc(placeName(b.at))}${b.kills ? `, beaten ${b.kills} ${b.kills > 1 ? 'times' : 'time'}` : ', never beaten'}</p><p class="${b.st === 'up' ? 'up' : 'mut'}">${b.s}</p>${b.set.length ? `<p class="bss">${b.set.map(pc).join('')}<span>${b.miss.length ? `${b.miss.length} of ${b.set.length} set pieces missing` : 'You have every set piece'}</span></p>` : ''}</div><span class="tdb">${this.folBtn('boss', b.k)}${here ? '<em class="mut">You are here</em>' : btn(no ? 'none' : 'bsgo:' + b.k, no ? 'Travel' : `Travel ${c} g`, no ? 'no' : 'go')}</span></section>`; };
      const w = p.wb && p.wb.k && G.wbLeft() ? `<section class="bsr sup">${ic(MONSTERS[p.wb.k].s, 48)}<div><h4>${MONSTERS[p.wb.k].n}</h4><p class="mut">World boss</p><p class="up">Here for ${mins(G.wbLeft())}</p></div><span class="tdb">${btn('win:map', 'Map')}</span></section>` : '', ne = G.nemReady() ? `<section class="bsr sup">${ic(MONSTERS[G.nem().k].s, 48)}<div><h4>${esc(G.nem().n)}</h4><p class="mut">Your Nemesis</p></div><span class="tdb">${this.folBtn('nem')}${btn('win:nem', 'Open')}</span></section>` : '';
      return this.box('Bosses', `<p class="mut">Faded pieces are the ones you have not found. Travelling costs ${c} gold and works like on the map: only to places you have been, and never in a fight.</p>${w}${ne}${l.map(row).join('')}${n ? `<p class="mut">${n} more ${n > 1 ? 'wait' : 'waits'} further on.</p>` : ''}${other.length ? `<h3>Set pieces from other places</h3>${other.map(([s, i]) => `<p class="bss wide">${i.slice(0, 12).map(pc).join('')}<span>${i.filter(x => !G.sbHas(x)).length} of ${i.length} missing. From ${s}.</span></p>`).join('')}` : ''}${G.dgOpen() ? `<h3>Dungeons</h3>${DUN_K.filter(k => p.lvl >= DUN[k].lvl - 5).map(k => `<div class="row">${ic(DUN[k].icon, 32)}<p><b>${MONSTERS[DUN[k].boss[2]].n}</b><span>${DUN[k].n}, level ${DUN[k].lvl}${p.dg && p.dg.n[k] ? `, finished ${p.dg.n[k]} ${p.dg.n[k] > 1 ? 'times' : 'time'}` : ', not finished'}</span></p>${btn('win:vault', 'Open')}</div>`).join('')}` : ''}`, btn('win:today', 'Today') + btn('close', 'Close', 'go'));
    },
    w_menu() { const h = menu.call(this); return h.replace(/<div class="seg jt w/, m => `<div class="tdm">${btn('win:today', 'Today')}${btn('win:bosses', 'Bosses')}</div>` + m); },
    key(e) { const w = {KeyY:'today', KeyU:'bosses'}[e.code]; if (w && G.on && !e.repeat && !/INPUT|TEXTAREA/.test(e.target.tagName) && !e.ctrlKey && !e.metaKey && !e.altKey) { if (this.win === w) return this.close(); if (!this.win || ['today', 'bosses'].includes(this.win)) return this.open(w); } return key.call(this, e); },
    act(a, e) {
      const [k, v] = a.split(':'); if (k === 'bsgo') { const b = G.bosses().find(b => b.k === v), no = b && G.travelNo(b.at); if (no) { G.say(no, '#ff9a8a'); snd('warn'); return this.render(); } this.close(); G.bossGo(v); return; }
      if (k === 'shopat') { this.open('shop', 'smith'); this.tab = v; return this.render(); } if (k === 'nwall') { G.nwAll(); if (this.bagF === 'n') this.bagF = ''; snd('click'); this.refresh(); return this.win && this.render(); } return act.call(this, a, e);
    },
    // ---------- Prickarna i väskan ----------
    bagShow() { return this.bagF === 'n' ? G.p.inv.map((_, i) => i).filter(i => G.p.inv[i].nw) : show.call(this); },
    bagChips() { const n = G.nwN(), h = chips.call(this); return n || this.bagF === 'n' ? h.replace(/<div class="bagf">/, m => `${m}<button class="nwc ${this.bagF === 'n' ? 'on' : ''}" data-a="${this.bagF === 'n' ? 'nwall' : 'bagf:n'}">${this.bagF === 'n' ? 'Seen' : `New ${n}`}</button>`) : h; },
    tip(el, stick) { tip.call(this, el, stick); const [k, v] = (el && el.dataset.t || '').split(':'); if (k === 'inv' && G.p && !$('#tip').hidden && G.nwSeen(G.p.inv[+v])) el.querySelector('.nwd')?.remove(); },
    refresh() { refresh.call(this); if (!G.p) return; for (const e of document.querySelectorAll('#inv [data-t^="inv:"]')) { const it = G.p.inv[+e.dataset.t.slice(4)], d = e.querySelector('.nwd'); if (it && it.nw && !d) e.insertAdjacentHTML('beforeend', '<i class="nwd"></i>'); else if (d && !(it && it.nw)) d.remove(); } },
  });
}
