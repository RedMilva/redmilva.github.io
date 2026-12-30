// Monsterboken (fliken Monsters i Collection) och märkt loot.
// p.mk = [<föremål>] det spelaren letar efter. Märkt loot säljs aldrig automatiskt, syns på marken och säger till när det plockas upp.
'use strict';
const MK_MAX = 20, MK_C = '#7dffe0', MK_NO = ['key'], markable = id => Object.hasOwn(ITEMS, id) && id !== 'gold' && !MK_NO.includes(ITEMS[id].slot);
{
  const o = {}; for (const k of ['start', 'snap', 'pickup', 'isCommon', 'simple', 'sys', 'wbTick', 'folSpec']) o[k] = G[k];
  Object.assign(G, {
    // ---------- Märkt loot ----------
    wants(id) { return !!this.p && (this.p.mk || []).includes(id); },
    mark(id) {
      const p = this.p; if (!markable(id)) return false; if (this.wants(id)) p.mk = p.mk.filter(i => i !== id); else { if (p.mk.length >= MK_MAX) { this.say(`You can mark ${MK_MAX} things at a time.`, '#ff9a8a'); snd('warn'); return false; } p.mk.push(id); }
      snd('click'); this.dirty = true; this.save(); return true;
    },
    isCommon(it) { return !this.wants(it.id) && o.isCommon.call(this, it); }, simple(it) { return !this.wants(it.id) && o.simple.call(this, it); },
    pickup(l, quiet) {
      const hit = l.items.filter(i => this.wants(i.id)); if (!hit.length) return o.pickup.call(this, l, quiet); this.mkH = hit.map(i => this.itemName(i)); try { o.pickup.call(this, l, quiet); } finally { this.mkH = null; }
      for (const it of hit) if (!l.items.includes(it)) { const n = this.itemName(it); this.text('Marked: ' + ITEMS[it.id].n, this.p.x, this.p.y - 1, MK_C, true); snd('quest'); if (ITEMS[it.id].stack || (it.r || 0) < 2) this.say(`Marked loot found: ${n}.`, MK_C); if (!ITEMS[it.id].stack && (it.r || 0) < 2) this.sys('Marked loot found', [n]); }
    },
    sys(t, l, ...r) { return o.sys.call(this, this.mkH && l && this.mkH.includes(l[0]) ? 'Marked loot found' : t, l, ...r); }, // samma ruta som vanligt, men den säger att det var det man letade efter
    wbTick() { // ligger det kvar på marken (full väska eller autoloot av) sägs det till en gång
      o.wbTick.call(this); if (!this.p.mk.length) return; for (const l of this.loot.values()) if (l.map === this.map.id && !l.mk) { const it = l.items.find(i => this.wants(i.id)); if (it) { l.mk = 1; snd('quest'); this.say(`Marked loot on the ground: ${this.itemName(it)}.`, MK_C); } }
    },
    start(d) { o.start.call(this, d); this.p.mk = [...new Set(Array.isArray(d.mk) ? d.mk : [])].filter(i => typeof i === 'string' && markable(i)).slice(0, MK_MAX); },
    snap() { const s = o.snap.call(this); s.mk = [...(this.p.mk || [])]; return s; },
    // ---------- Vad ett monster bär på ----------
    bkMet(k) { return (this.p.kills[k] || 0) > 0 || !!this.p.killed[k]; },
    bkHome(k) { return Object.values(COLLECT).find(c => !c.el && c.m.includes(k)) || null; },
    bkTier(k) { const c = this.bkHome(k) || {}, L = this.p.lvl; return WORLDS_BOSS.includes(k) ? L >= SET7_LVL ? 7 : L >= SET6_LVL ? 6 : 5 : c.ship ? 4 : c.coast ? 3 : c.ruin ? 2 : c.deep ? 1 : 0; },
    bkLoot(k) { // [{id, c:chans 0 till 1, own:chansen när man redan har den}] i den ordning det visas
      const p = this.p, d = MONSTERS[k], W = p.cls, c = this.bkHome(k) || {}, l = [], add = (id, c, own) => id && ITEMS[id] && !l.some(q => q.id === id) && l.push({id, c, ...(own === undefined ? {} : {own})});
      if (d.boss) { const s = SET_DROP[k] || (c.deep ? SET_SLOTS : null), id = s && setsOf(W).find(i => TIER(SETS[i]) === this.bkTier(k)); if (id) for (const sl of s) l.push({id:id + '_' + sl, set:1}); }
      if (k === 'architect') add(RUIN_W[W], 1, .35); if (k === 'ymmr') add(COAST_W[W], 1, .35); if (k === 'captain') add(SHIP_W[W], 1, .35); if (WORLDS_BOSS.includes(k)) add(WORLD_W[W], k === 'first' ? 1 : .35, k === 'first' ? undefined : .12);
      if (WB_K[k]) add(WB_K[k].it, 1, WB.own); if (NB_K[k]) add(NB_K[k].it, 1, .4); for (const [id, q] of [...d.loot].sort((a, b) => a[1] - b[1])) if (ITEMS[id].slot !== 'key') add(id, Math.min(1, q)); return l;
    },
    bkGear(k) { const d = MONSTERS[k], c = this.bkHome(k) || {}; return d.boss ? 1 : c.trial ? 0 : d.night ? .24 : .09; },
    bkFrom(id) { // var ett föremål finns: bossen för set-delar, annars monster man har mött
      const s = ITEMS[id].set; if (s) { const sl = id.slice(s.length + 1); return setFrom(s, sl).replace(/^From /, ''); }
      const l = BOOK_M().filter(k => this.bkLoot(k).some(q => q.id === id)), met = l.filter(k => this.bkMet(k)); return met.length ? met.slice(0, 3).map(k => MONSTERS[k].n).join(', ') + (met.length > 3 ? ` and ${met.length - 3} more` : '') : l.length ? 'Something you have not met yet' : 'Gear from monsters near its level';
    },
    folSpec(f = this.p.fol) { if (!f || f.k !== 'mon') return o.folSpec.call(this, f); return typeof f.i === 'string' && Object.hasOwn(MONSTERS, f.i) && this.bkMet(f.i) && this.opened().some(id => this.maps[id].spawns.some(s => s.m === f.i)) ? {t:MONSTERS[f.i].n, s:'Hunting', mons:[f.i]} : null; },
    bkLvl(k) { const id = this.opened().find(id => this.maps[id].spawns.some(s => s.m === k)), l = id ? this.maps[id].spawns.filter(s => s.m === k).map(s => s.lvl || this.monLvl(k)) : MONSTERS[k].dk ? [MONSTERS[k].lvl] : null; if (!l) return ''; const a = Math.min(...l), b = Math.max(...l); return a === b ? 'Level ' + a : `Level ${a} to ${b}`; },
  });
}
const WORLDS_BOSS = [...new Set(Object.values(WORLDS).map(w => w.boss))], BOOK_M = () => [...new Set(Object.values(COLLECT).filter(c => !c.el).flatMap(c => c.m))].filter(k => MONSTERS[k]);
if (typeof UI !== 'undefined') {
  const o = {act:UI.act, cards:UI.w_cards}, pct = c => c >= 1 ? 'Always' : c >= .1 ? Math.round(c * 100) + '%' : (c * 100).toFixed(1).replace(/\.0$/, '') + '%';
  Object.assign(UI, {
    ctabs() { const t = this.ctab || 'cards'; return `<div class="seg jt">${[['cards', 'Cards'], ['sets', 'Sets'], ['mons', 'Monsters']].map(([k, n]) => `<button class="b ${k === t ? 'on' : ''}" data-a="ctab:${k}" aria-pressed="${k === t}">${n}</button>`).join('')}</div>`; },
    mkBtn(id) { const on = G.wants(id); return `<button class="b mkb ${on ? 'on' : ''}" data-a="mk:${id}" aria-pressed="${on}" aria-label="${on ? 'Unmark' : 'Mark'} ${esc(ITEMS[id].n)}">${on ? 'Marked' : 'Mark'}</button>`; },
    w_cards() { return this.ctab === 'mons' ? this.book() : o.cards.call(this); },
    mkList() { const p = G.p; return p.mk.length ? `<h3>Marked loot</h3>${p.mk.map(id => `<div class="row mkr"><i data-t="item:${id}">${ic(ITEMS[id].icon, 32)}</i><p><b>${ITEMS[id].n}</b><span>${G.bkFrom(id)}</span></p>${this.mkBtn(id)}</div>`).join('')}` : ''; },
    book() {
      const p = G.p, all = BOOK_M(), met = all.filter(k => G.bkMet(k)).length; let hid = 0;
      const sec = Object.values(COLLECT).filter(c => !c.el).map(c => { const n = c.m.filter(k => G.bkMet(k)).length; if (!n) { hid++; return ''; } return `<section class="col"><h3>${c.n}<em>${n} of ${c.m.length}</em></h3><p class="mut">${c.w}</p><div class="cds">${c.m.map(k => { if (!G.bkMet(k)) return `<div class="cd r-0">${ic(MONSTERS[k].s, 48)}<b>Not met yet</b><span></span></div>`; const w = G.bkLoot(k).some(q => G.wants(q.id)); return `<button class="cd mbk ${w ? 'mkd' : ''}" data-a="beast:${k}">${ic(MONSTERS[k].s, 48)}<b>${MONSTERS[k].n}</b><span>${w ? 'Marked loot' : (p.kills[k] || 1).toLocaleString('en-US') + ' slain'}</span></button>`; }).join('')}</div></section>`; }).join('');
      return this.box('Collection', `${this.ctabs()}<p class="mut">Everything you have ever defeated. Tap a monster to see its weaknesses and its loot, and mark what you are looking for. The game tells you when it drops, and never sells it on its own.</p><p><b>${met} of ${all.length} monsters met.</b></p>${this.mkList()}${sec}${hid ? `<p class="mut">${hid} more ${hid > 1 ? 'places are' : 'place is'} still unknown to you.</p>` : ''}`);
    },
    w_beast() {
      const k = this.data; if (!Object.hasOwn(MONSTERS, k) || !G.bkMet(k)) { this.ctab = 'mons'; return this.book(); } const p = G.p, d = MONSTERS[k], c = G.bkHome(k), L = G.bkLvl(k), R = Object.entries(d.res).filter(([e]) => e !== 'ljus' || G.isPal()), names = f => R.filter(([, v]) => f(v)).sort((a, b) => b[1] - a[1]).map(([e, v]) => `<span style="color:${ELEM[e].c}">${ELEM[e].n}${v ? ` ${v > 1 ? '+' : '-'}${Math.abs(Math.round((v - 1) * 100))}%` : ''}</span>`).join(', ');
      const weak = names(v => v > 1), str = names(v => v < 1 && v > 0), imm = names(v => !v), tr = [d.rng > 2 && 'Attacks from range', d.elem && d.elem !== 'fysisk' && `Deals ${ELEM[d.elem].n.toLowerCase()} damage`, d.poison && 'Its bite is poisonous', d.leech && 'Heals when it hits you', d.regen && 'Its wounds close on their own', (d.healer || d.heals) && 'Heals its friends. Kill it first', d.pack && 'Hunts in packs', d.summon && 'Calls for help', d.boom && 'Explodes when it dies', (d.slam || d.breath) && 'Has a heavy attack. Leave the red'].filter(Boolean);
      const loot = G.bkLoot(k), g = G.bkGear(k), mat = MAT_OF[k] && MATS[MAT_OF[k]], set = loot.filter(q => q.set), row = q => { const own = q.set && G.sbHas(q.id), t = q.set ? own ? 'Set piece, found' : 'Set piece, not found yet' : q.own !== undefined ? `${pct(q.c)}, ${pct(q.own)} when you have it` : pct(q.c); return `<div class="row mkr"><i data-t="item:${q.id}">${ic(ITEMS[q.id].icon, 32)}</i><p><b>${ITEMS[q.id].n}</b><span>${t}</span></p>${this.mkBtn(q.id)}</div>`; };
      return this.box(d.n, `<div class="chat bkh">${ic(d.s, 64)}<div><p>${[L, d.boss && 'boss', `${(p.kills[k] || 1).toLocaleString('en-US')} slain`].filter(Boolean).join(', ')}</p><p class="mut">${c ? c.w : ''}</p></div>${this.folBtn('mon', k)}</div><dl class="bkr">${weak ? `<dt>Weak to</dt><dd>${weak}</dd>` : ''}${str ? `<dt>Resists</dt><dd>${str}</dd>` : ''}${imm ? `<dt>Immune to</dt><dd>${imm}</dd>` : ''}${!weak && !str && !imm ? '<dt>Weak to</dt><dd>Nothing special. Hit it.</dd>' : ''}${tr.length ? `<dt>Watch out</dt><dd>${tr.join('. ')}.</dd>` : ''}</dl><h3>Loot</h3>${set.length ? `<p class="mut">Pieces you do not have come first. ${c && c.deep ? 'It always drops one' : 'When you have them all, a piece drops about every other time'}.</p>` : ''}${loot.map(row).join('')}<p class="mut">${g ? `Other gear near its level: ${pct(g).toLowerCase()}. ` : ''}${mat ? `${mat.n}: ${d.boss ? 'always' : pct(MAT_DROP.c)}. ` : ''}Its card: ${d.boss ? 'always' : pct(CARD_DROP.mon)}. Elites always carry gear.</p>`, btn('bkback', 'Back') + btn('close', 'Close', 'go'));
    },
    act(a, e) {
      const [k, v] = a.split(':'); if (k === 'beast') { this.bkY = $('#win .body')?.scrollTop; this.open('beast', v); return; }
      if (k === 'bkback') { this.ctab = 'mons'; this.open('cards'); const b = $('#win .body'); if (b && this.bkY) b.scrollTop = this.bkY; return; }
      if (k === 'mk') { const y = $('#win .body')?.scrollTop; G.mark(v); this.refresh(); if (this.win) { this.render(); if (y) $('#win .body').scrollTop = y; } return; } return o.act.call(this, a, e);
    },
  });
  const sets = UI.sets; UI.sets = function () { return sets.call(this).replace(/<div class="cd (r-\d)" data-t="item:(\w+)">(.*?)<\/div>/g, (m, r, id, h) => { const c = SETS[ITEMS[id].set].of; return SETS[ITEMS[id].set].rb || c && c !== G.p.cls ? m : `<div class="cd ${r}" data-t="item:${id}">${h}${this.mkBtn(id)}</div>`; }); };
}
if (typeof View !== 'undefined') { const floats = View.floats; View.floats = function () { const r = floats.call(this); if (G.p && G.p.mk && G.p.mk.length) for (const l of G.loot.values()) if (l.map === G.map.id) { const it = l.items.find(i => G.wants(i.id)); if (it) this.label(ITEMS[it.id].n, (l.x + .5) * this.T - this.ox, l.y * this.T - this.oy - (6 + 2 * Math.sin(G.time * 4)) * this.dpr, MK_C, 1.1); } return r; }; }
