// Ädelstenar: fem färger i fem nivåer, sätts i utrustning. Tre lika blir en bättre. p.gems = {<färg>:[antal per nivå]}, tar ingen plats i väskan.
// En sten i utrustningen ligger i it.gm som 'ruby3'. Inte samma sak som föremålet gem (Mountain Crystal), som bara säljs.
'use strict';
const GEM_L = ['Chipped', 'Rough', 'Cut', 'Flawless', 'Radiant'];
const GEMS = {
  ruby:    {n:'Ruby', c:'#ff5a4e', k:'pow', v:[1, 2, 4, 6, 9], t:'damage'}, // vapenskada eller magi, beroende på klass
  emerald: {n:'Emerald', c:'#4fdc7a', k:'hp', v:[2, 3, 5, 8, 12], t:'maximum health'},
  sapphire:{n:'Sapphire', c:'#5aa2ff', k:'def', v:[3, 5, 8, 12, 18], t:'armor'},
  topaz:   {n:'Topaz', c:'#ffc93d', k:'haste', v:[1, 2, 3, 5, 7], t:'attack speed'},
  amethyst:{n:'Amethyst', c:'#c78bff', k:'critd', v:[3, 6, 10, 16, 24], t:'critical damage'},
};
const GEM_K = Object.keys(GEMS), GEM_LVL = 9, GEM_DROP = {mon:.008, el:.12, boss:.7, big:1};
// Där varje färg är vanligast (alla kan falla överallt): platser på ytan med namn, andra kartor, sorters världar och grottor med id. GEM_FAV = så många gånger vanligare
const GEM_FAV = 3, GEM_AT = {
  ruby:    ['Orclands', 'The Scorched Fields', 'lair', 'burn', 'fles'],
  emerald: ['Wolfwood', 'The Deepwood', 'Adder Fields', 'South Meadow', 'garden', 'glow', 'hive', 'mush', 'orchard'],
  sapphire:['coast', 'sunk', 'trench', 'hull', 'tide', 'isle', 'cist'],
  topaz:   ['Troll Mountain', 'Thieves\' Camp', 'cave', 'snow', 'core', 'engine', 'bridge', 'glas', 'dead', 'mine', 'obse'],
  amethyst:['The Graveyard', 'crypt', 'deep', 'trial', 'pris', 'book', 'fair'],
};
const gemOf = g => { const m = /^([a-z]+)([1-5])$/.exec(g || ''); return m && Object.hasOwn(GEMS, m[1]) ? {k:m[1], l:+m[2] - 1} : null; };
const gemName = (k, l) => `${GEM_L[l]} ${GEMS[k].n}`, gemText = (k, l) => `+${GEMS[k].v[l]}% ${GEMS[k].t}`, gemIcon = (k, l) => 'x/gem_' + k + (l + 1);
TITLES.push({id:'gem5', n:'Lapidary', d:'Create a Radiant gem', ok:p => !!p.gems && !!p.gems.top, at:{main:6, vit:4}});
{
  const o = {}; for (const k of ['rbPerks', 'kill', 'start', 'compare', 'useItem', 'sell', 'salvage', 'sellCommon', 'vaultSell']) o[k] = G[k];
  Object.assign(G, {
    gemOpen() { return this.p.lvl >= GEM_LVL || !!(this.p.gems && this.p.gems.seen); },
    gemN(k, l) { const g = this.p.gems[k]; return g ? g[l] || 0 : 0; },
    gemAll() { return GEM_K.reduce((n, k) => n + this.p.gems[k].reduce((a, b) => a + b, 0), 0); },
    sockets(it) { const d = it && ITEMS[it.id]; if (!d || !SLOTS_EQ.includes(d.slot)) return 0; const r = it.r || 0; return r < 2 ? 0 : 1 + (r >= 4 || d.leg ? 1 : 0) + (d.two ? 1 : 0); }, // Rare ger en, Legendary en till, tvåhandsvapen en till
    socketed(it) { return Array.from({length:this.sockets(it)}, (_, i) => (it.gm && gemOf(it.gm[i]) ? it.gm[i] : null)); },
    addGem(k, l, m) { const G_ = this.p.gems, first = !G_.seen; G_[k][l]++; G_.seen = 1; if (l === 4) G_.top = 1; if (m) { this.text('+ ' + gemName(k, l), m.x, m.y - .7, GEMS[k].c); snd('coin'); } if (first) this.sys('Your first gem', [`${gemName(k, l)}: ${gemText(k, l)}.`, 'It is in your Gem Pouch, which takes no space in your bag.', 'Open Bag and then Gems to put it in your gear.']); this.dirty = true; },
    gemPull(it) { if (!it || !it.gm) return 0; let n = 0; for (const g of it.gm) { const q = gemOf(g); if (q) { this.p.gems[q.k][q.l]++; n++; } } delete it.gm; return n; }, // alla stenar tillbaka i påsen
    gemPut(slot, i, k, l) { const it = this.p.eq[slot]; if (!it || i < 0 || i >= this.sockets(it) || !this.gemN(k, l)) return false; const gm = this.socketed(it), was = gemOf(gm[i]); this.p.gems[k][l]--; if (was) this.p.gems[was.k][was.l]++; gm[i] = k + (l + 1); it.gm = gm; snd('equip'); this.recalc(); this.save(); return true; },
    gemTake(slot, i) { const it = this.p.eq[slot], gm = it && this.socketed(it), q = gm && gemOf(gm[i]); if (!q) return false; this.p.gems[q.k][q.l]++; gm[i] = null; if (gm.some(Boolean)) it.gm = gm; else delete it.gm; snd('equip'); this.recalc(); this.save(); return true; },
    gemMerge(k, l, all) { let n = 0; while (l < 4 && this.gemN(k, l) >= 3 && (all || !n)) { this.p.gems[k][l] -= 3; this.addGem(k, l + 1); n++; } if (n && !all) { snd('forge'); this.titles(null); this.save(); } return n; },
    gemMergeAll() { let n = 0; for (const k of GEM_K) for (let l = 0; l < 4; l++) n += this.gemMerge(k, l, true); if (n) { snd('forge'); this.titles(null); this.save(); } return n; },
    gemCanMerge() { return GEM_K.some(k => this.p.gems[k].some((n, l) => l < 4 && n >= 3)); },
    gemFill() { // de bästa stenarna i de tomma platserna, skada och hälsa först
      const p = this.p, ord = ['ruby', 'emerald', 'amethyst', 'topaz', 'sapphire']; let n = 0; for (const it of Object.values(p.eq)) { if (!it) continue; const gm = this.socketed(it); for (let i = 0; i < gm.length; i++) if (!gm[i]) { let b = null; for (let l = 4; l >= 0 && !b; l--) for (const k of ord) if (this.gemN(k, l)) { b = [k, l]; break; } if (!b) break; p.gems[b[0]][b[1]]--; gm[i] = b[0] + (b[1] + 1); n++; } if (gm.some(Boolean)) it.gm = gm; }
      if (n) { snd('equip'); this.recalc(); this.save(); } return n;
    },
    gemEmpty() { return Object.values(this.p.eq).reduce((n, it) => n + this.socketed(it).filter(g => !g).length, 0); },
    gemRoll(lvl) { const r = Math.random(), l = lvl >= 45 && r < .06 ? 3 : lvl >= 30 && r < .16 ? 2 : lvl >= 18 && r < .4 ? 1 : 0; return [this.gemCol(), l]; },
    gemHome(M = this.map, x = this.p.x, y = this.p.y) { // färgen som är vanligast där man står, eller null
      const k = M.world ? M.world.k : M.dun ? M.dun.k : M.depth ? 'deep' : M.id === 'surface' ? zoneOf(M, x, y).n : M.id; return GEM_K.find(g => GEM_AT[g].includes(k)) || null;
    },
    gemCol() { const h = this.gemHome(), n = h ? rint(1, 4 + GEM_FAV) : 0; return h && n <= GEM_FAV ? h : (l => l[rint(0, l.length - 1)])(GEM_K.filter(k => k !== h)); },
    gemWhere(k) { // de ställen man har varit på, resten nämns bara
      const p = this.p, l = [], op = this.opened(); let more = 0; for (const a of GEM_AT[k]) { const n = PLACE[a] ? p.vis && p.vis[PLACE[a]] && a : DUN[a] ? p.lvl >= DUN[a].lvl - 5 && DUN[a].n : WORLDS[a] ? p.sw && p.sw.n && WORLDS[a].n : a === 'deep' ? p.deep && 'The Deep' : a === 'trial' ? p.tr && p.tr.best && 'The Trials' : op.includes(a) && p.vis && p.vis[a] && placeName(a); if (n) l.push(n); else more++; }
      return {l, more};
    },
    gemWhereT(k) { const {l, more} = this.gemWhere(k), t = l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0] || ''; return `${t ? `Most common in ${t}${more ? ', and in places you have not seen yet' : ''}.` : 'Most common in places you have not seen yet.'} Every colour can drop anywhere.`; },
    gemDrop(m, n = 1) { for (let i = 0; i < n; i++) this.addGem(...this.gemRoll(m.d.lvl), i ? null : m); },
    kill(m) { const r = o.kill.call(this, m), d = m.d; if (!m.minion && this.p.lvl >= GEM_LVL) { const big = m.nb || m.world, c = (big ? GEM_DROP.big : d.boss ? GEM_DROP.boss : d.el ? GEM_DROP.el : GEM_DROP.mon) * (this.gemLuck ? this.gemLuck(m) : 1); if (Math.random() < c) this.gemDrop(m, big ? 2 : 1); } return r; },
    rbPerks(K) { o.rbPerks.call(this, K); const c = CASTER(this.p.cls); for (const it of Object.values(this.p.eq)) if (it && it.gm) for (const g of this.socketed(it)) { const q = gemOf(g); if (q) K[GEMS[q.k].k === 'pow' ? c ? 'spell' : 'dmg' : GEMS[q.k].k] += GEMS[q.k].v[q.l]; } },
    // Stenarna flyttar med när man byter utrustning, och jämförelsen räknar med det
    compare(it) { const w = this.p.eq[ITEMS[it.id].slot]; if (it.gm || !w || !w.gm || w === it) return o.compare.call(this, it); const n = this.sockets(it); if (n) it.gm = this.socketed(w).filter(Boolean).slice(0, n); try { return o.compare.call(this, it); } finally { delete it.gm; } },
    useItem(i) {
      const p = this.p, it = p.inv[i], s = it && ITEMS[it.id].slot, w = p.eq[s]; o.useItem.call(this, i); if (!it || p.eq[s] !== it || !w || w === it || !w.gm) return; const l = this.socketed(w).filter(Boolean), gm = this.socketed(it); delete w.gm;
      for (const g of l) { const j = gm.indexOf(null); if (j >= 0) gm[j] = g; else { const q = gemOf(g); p.gems[q.k][q.l]++; } } if (gm.some(Boolean)) it.gm = gm; this.recalc();
    },
    // Det som säljs eller smälts lämnar alltid tillbaka sina stenar
    gemSave(f) { const p = this.p, had = [...p.inv, ...(p.vault || [])].filter(it => it.gm), r = f(), left = new Set([...p.inv, ...(p.vault || []), ...Object.values(p.eq)]); let n = 0; for (const it of had) if (!left.has(it)) n += this.gemPull(it); if (n) this.say(`${n} ${n > 1 ? 'gems' : 'gem'} went back to your pouch.`, '#ffe08a'); return r; },
    sell(i, all) { return this.gemSave(() => o.sell.call(this, i, all)); }, salvage() { return this.gemSave(() => o.salvage.call(this)); }, sellCommon() { return this.gemSave(() => o.sellCommon.call(this)); }, vaultSell(i) { return this.gemSave(() => o.vaultSell.call(this, i)); },
    start(d) { const q = d.gems && typeof d.gems === 'object' ? d.gems : {}, g = {}; for (const k of GEM_K) g[k] = [0, 1, 2, 3, 4].map(l => Math.max(0, Math.floor(+(q[k] || [])[l]) || 0)); if (q.seen) g.seen = 1; if (q.top) g.top = 1; return o.start.call(this, {...d, gems:g}); },
  });
}
if (typeof UI !== 'undefined') {
  const act = UI.act, open = UI.open, gem = (g, z = 32) => { const q = gemOf(g); return q ? ic(gemIcon(q.k, q.l), z) : ''; };
  Object.assign(UI, {
    open(w, d) { if (w === 'gems') this.gs = this.gp = null; return open.call(this, w, d); },
    gemLine(it) { const s = G.socketed(it); return s.length ? `<div class="gml">${s.map(g => { const q = gemOf(g); return q ? `<span style="color:${GEMS[q.k].c}">${gem(g, 20)}${gemText(q.k, q.l)}</span>` : '<span><i class="gs0"></i>Empty socket</span>'; }).join('')}</div>` : ''; },
    w_gems() { // gs = vald plats [slot, nummer], gp = vald sten 'ruby1'
      const p = G.p, sel = this.gp && gemOf(this.gp), n = sel && G.gemN(sel.k, sel.l), ss = this.gs, cur = ss && gemOf(G.socketed(p.eq[ss[0]] || {id:'hp1'})[ss[1]]), total = G.gemAll();
      const gear = Object.keys(SLOTS).filter(s => p.eq[s]).map(s => { const it = p.eq[s], l = G.socketed(it); return `<div class="row gr">${ic(ITEMS[it.id].icon, 32)}<p><b style="color:${col(it)}">${G.itemName(it)}</b>${l.length ? '' : '<span>Rare gear or better has sockets</span>'}</p>${l.map((g, i) => `<button class="gsk ${ss && ss[0] === s && ss[1] === i ? 'on' : ''} ${sel ? 'ask' : ''}" data-a="gsock:${s}*${i}" ${g ? `data-t="gem:${g}"` : ''} aria-label="${g ? gemName(gemOf(g).k, gemOf(g).l) : 'Empty socket'} in ${esc(G.itemName(it))}">${gem(g, 32)}</button>`).join('')}</div>`; }).join('');
      const info = sel ? `<p><b style="color:${GEMS[sel.k].c}">${gemName(sel.k, sel.l)}</b>, you have ${n}<br>${gemText(sel.k, sel.l)}</p><p class="mut">${G.gemWhereT(sel.k)}</p><p class="pts">Tap a socket to place it.</p>${sel.l < 4 ? btn(n >= 3 ? `gmerge:${sel.k}*${sel.l}` : 'none', n >= 3 ? `Merge 3 into a ${gemName(sel.k, sel.l + 1)} (${gemText(sel.k, sel.l + 1)})` : `Merging takes 3, you have ${n}`, n >= 3 ? 'go' : 'no') : ''}` : ss ? cur ? `<p><b style="color:${GEMS[cur.k].c}">${gemName(cur.k, cur.l)}</b><br>${gemText(cur.k, cur.l)}</p>${btn('gtake', 'Take it out')}<p class="mut">Or tap a gem below to swap. Gems are never destroyed.</p>` : '<p class="pts">Tap a gem below to place it here.</p>' : `<p class="mut">${total ? 'Tap a gem or a socket.' : 'Elites and bosses drop gems, and other monsters sometimes do too.'} Gems move along when you change gear, and can be taken out whenever you like.</p>`;
      return this.box('Gem Pouch', `<div class="gin">${info}</div><h3>Your gear</h3>${gear}<h3>Your pouch</h3><p class="mut">${this.touch ? 'Tap a colour' : 'Point at a colour'} to see what it does and where it is most common.</p><table class="gpt"><tr><th></th>${GEM_L.map(l => `<th>${l}</th>`).join('')}</tr>${GEM_K.map(k => `<tr><th data-t="gem:${k}" style="color:${GEMS[k].c}">${GEMS[k].n}<small>${GEMS[k].t}</small></th>${GEM_L.map((_, l) => { const c = G.gemN(k, l), id = k + (l + 1); return `<td>${c ? `<button class="gsk ${this.gp === id ? 'on' : ''} ${c >= 3 && l < 4 ? 'mrg' : ''}" data-a="gpick:${id}" data-t="gem:${id}" aria-label="${gemName(k, l)}, ${c}">${gem(id)}<b>${c}</b></button>` : `<span class="gno" data-t="gem:${id}">${gem(id)}</span>`}</td>`; }).join('')}</tr>`).join('')}</table>`,
        btn(G.gemCanMerge() ? 'gall' : 'none', 'Merge all', G.gemCanMerge() ? '' : 'no') + btn(G.gemEmpty() && total ? 'gfill' : 'none', 'Fill sockets', G.gemEmpty() && total ? 'go' : 'no') + btn('close', 'Close'));
    },
    act(a, e) {
      const [k, v] = a.split(':'); if (!/^g(sock|pick|take|merge|all|fill)$/.test(k)) return act.call(this, a, e); const y = $('#win .body'), top = y ? y.scrollTop : 0; let up = false;
      if (k === 'gsock') { const [s, i] = v.split('*'), q = gemOf(this.gp); if (q) { G.gemPut(s, +i, q.k, q.l); if (!G.gemN(q.k, q.l)) this.gp = null; } else { this.gs = this.gs && this.gs[0] === s && this.gs[1] === +i ? null : [s, +i]; up = !!this.gs; } }
      if (k === 'gpick') { const q = gemOf(v); if (this.gs) { G.gemPut(...this.gs, q.k, q.l); this.gs = null; } else { this.gp = this.gp === v ? null : v; up = !!this.gp; } }
      if (k === 'gtake' && this.gs) { G.gemTake(...this.gs); this.gs = null; } if (k === 'gmerge') { const [c, l] = v.split('*'); G.gemMerge(c, +l); if (!G.gemN(c, +l)) this.gp = c + (+l + 2); }
      if (k === 'gall') { const n = G.gemMergeAll(); this.gp = null; G.say(`${n} better ${n > 1 ? 'gems' : 'gem'} created.`, '#ffe08a'); } if (k === 'gfill') { G.gemFill(); this.gs = this.gp = null; }
      snd('click'); this.refresh(); this.render(); const b = $('#win .body'); if (b) b.scrollTop = up ? 0 : top;
    },
  });
}
