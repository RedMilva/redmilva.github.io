// Garderoben: utseendet låses per plats, inte per föremål, och ligger kvar när utrustningen byts.
// p.wr = {f:{utseende:1} hittade, b:{utseende:1} köpta, s:{plats:utseende eller '-'}, n:antal nya sedan garderoben öppnades}
// p.wr.o = [{n:namn, s:{plats:utseende}}] sparade klädslar.
// Ett utseende är id:t på det första föremålet med den bilden, så att två föremål som ser likadana ut räknas som ett. Vapen har en plats per sort.
'use strict';
const WR = {fits:8, per:40, pow:1.5, fine:1.5, slots:['helmet', 'armor', 'boots', 'weapon', 'shield'], n:{helmet:'Helmet', armor:'Armor', boots:'Boots', weapon:'Weapon', shield:'Shield'}, hide:['helmet', 'boots', 'shield']};
const WR_ID = {}, WR_ALL = {}; // föremål → utseende, utseende → {k:plats, lvl, fine}
{
  const seen = {}; for (const [id, d] of Object.entries(ITEMS)) {
    if (!d.doll || !WR.slots.includes(d.slot)) continue; const k = d.slot === 'weapon' ? d.type : d.slot, key = k + '|' + d.doll, a = seen[key] = seen[key] || id, fine = d.set || d.leg || d.uniq ? 1 : 0; WR_ID[id] = a;
    if (a === id) WR_ALL[id] = {k, lvl:d.look || d.lvl || 1, fine}; else if ((d.look || d.lvl || 1) < WR_ALL[a].lvl) Object.assign(WR_ALL[a], {lvl:d.look || d.lvl || 1, fine});
  }
  TITLES.push({id:'wr10', n:'Well Dressed', d:'Own 10 looks in your wardrobe', ok:p => !!p.wr && Object.keys(p.wr.b).length >= 10, at:{main:2, vit:2}}, {id:'wr50', n:'Best Dressed in Askheim', d:'Own 50 looks in your wardrobe', ok:p => !!p.wr && Object.keys(p.wr.b).length >= 50, at:{main:6, vit:4}});
  const o = {}; for (const k of ['give', 'start', 'snap', 'wbTick']) o[k] = G[k];
  Object.assign(G, {
    wrKey(s, p = this.p) { return s === 'weapon' ? WTYPE[p.cls] : s; },
    wrCost(id) { const w = WR_ALL[id]; return Math.max(100, Math.round(WR.per * Math.pow(w.lvl, WR.pow) * (w.fine ? WR.fine : 1) / 50) * 50); },
    wrList(s) { const k = this.wrKey(s), f = this.p.wr.f; return Object.keys(WR_ALL).filter(i => WR_ALL[i].k === k && f[i]).sort((a, b) => WR_ALL[b].lvl - WR_ALL[a].lvl); }, // starkast först
    wrTotal(s) { const k = this.wrKey(s); return Object.values(WR_ALL).filter(w => w.k === k).length; },
    wrFind(id) { const w = this.p.wr, a = Object.hasOwn(WR_ID, id) && WR_ID[id]; if (!w || !a || w.f[a]) return false; w.f[a] = 1; w.n++; this.dirty = true; return true; },
    wrScan() { const p = this.p; for (const it of [...Object.values(p.eq), ...p.inv, ...(p.vault || [])]) if (it) this.wrFind(it.id); for (const i in p.sb || {}) this.wrFind(i); },
    wrSet(s, id) { // bär ett utseende man äger, '-' döljer platsen, null visar den egna utrustningen
      const w = this.p.wr, k = this.wrKey(s); if (id === null) delete w.s[k]; else if (id === '-' ? WR.hide.includes(s) : w.b[id] && WR_ALL[id].k === k) w.s[k] = id; else return false; this.dirty = true; snd('equip'); this.save(); return true;
    },
    wrBuy(ids) { // [[plats, utseende]], allt på en gång eller inget
      const p = this.p, w = p.wr, l = ids.filter(([s, i]) => Object.hasOwn(WR_ALL, i) && w.f[i] && WR_ALL[i].k === this.wrKey(s)), c = l.reduce((a, [, i]) => a + (w.b[i] ? 0 : this.wrCost(i)), 0); if (!l.length) return false; if (p.gold < c) { this.say('You cannot afford that.', '#ff9a8a'); return false; }
      p.gold -= c; for (const [s, i] of l) { w.b[i] = 1; w.s[this.wrKey(s)] = i; } this.dirty = true; snd('coin'); snd('equip'); this.titles(null); this.save(); return true;
    },
    // ---------- Sparade klädslar ----------
    wrFitSave() { // sparar det som är låst just nu, även vilka platser som visar den egna utrustningen
      const w = this.p.wr; if (w.o.length >= WR.fits) return false; let i = 1; while (w.o.some(f => f.n === 'Outfit ' + i)) i++; w.o.push({n:'Outfit ' + i, s:{...w.s}, k:WTYPE[this.p.cls]}); snd('quest'); this.save(); return true;
    },
    wrFitLook(f) { const s = {...f.s}, w = this.p.wr.s; for (const t of new Set(Object.values(WTYPE))) if (t !== f.k && !s[t] && w[t]) s[t] = w[t]; return s; }, // vapensorter som klädseln inte gäller får vara i fred
    wrFitOn(i) { const f = this.p.wr.o[i]; if (!f) return false; this.p.wr.s = this.wrFitLook(f); this.dirty = true; snd('equip'); this.save(); return true; },
    wrFitIs(i) { const a = this.wrFitLook(this.p.wr.o[i]), b = this.p.wr.s, K = Object.keys(a); return K.length === Object.keys(b).length && K.every(k => a[k] === b[k]); },
    wrFitName(i, n) { const f = this.p.wr.o[i]; n = String(n || '').replace(/[<>"&]/g, '').trim().slice(0, 16); /* tecken som checkSave inte släpper igenom */ if (!f || !n) return false; f.n = n; this.save(); return true; },
    wrFitDel(i) { const o = this.p.wr.o; if (!o[i]) return false; o.splice(i, 1); this.save(); return true; },
    // Bilden som ritas på en plats. Vapen och sköld syns bara när man har något i handen
    wrDoll(p, s) {
      const it = p.eq[s], own = it && ITEMS[it.id].doll, w = p.wr; if (!w || (s === 'weapon' || s === 'shield') && !it) return own; const v = w.s[s === 'weapon' ? ITEMS[it.id].type : s]; return v === '-' ? null : v && WR_ALL[v] ? ITEMS[v].doll : own;
    },
    give(it) { const r = o.give.call(this, it); if (r) this.wrFind(it.id); return r; },
    wbTick(...a) { const r = o.wbTick.apply(this, a); this.wrScan(); return r; }, // det som smids eller köps kommer inte alltid genom give
    start(d) { // äldre sparningar får räkna med allt de äger och alla set-delar de har hittat
      o.start.call(this, d); const s = d.wr && typeof d.wr === 'object' ? d.wr : {}, set = q => { const r = {}; if (q && typeof q === 'object') for (const i of Object.keys(q)) if (Object.hasOwn(WR_ID, i)) r[WR_ID[i]] = 1; return r; }, w = this.p.wr = {f:set(s.f), b:set(s.b), s:{}, n:0, o:[]};
      for (const i in w.b) w.f[i] = 1; const worn = q => { const r = {}; if (q && typeof q === 'object') for (const [k, v] of Object.entries(q)) if (v === '-') { if (WR.hide.includes(k)) r[k] = v; } else if (typeof v === 'string' && Object.hasOwn(WR_ID, v) && w.b[WR_ID[v]] && WR_ALL[WR_ID[v]].k === k) r[k] = WR_ID[v]; return r; }; w.s = worn(s.s);
      if (Array.isArray(s.o)) for (const f of s.o.slice(0, WR.fits)) if (f && typeof f === 'object') w.o.push({n:String(f.n || 'Outfit').slice(0, 16), s:worn(f.s), k:Object.values(WTYPE).includes(f.k) ? f.k : WTYPE[this.p.cls]});
      this.wrScan(); w.n = d.wr ? Math.max(0, Math.min(999, +s.n || 0)) : 0; this.dirty = true;
    },
    snap() { const s = o.snap.call(this); if (this.p.wr) s.wr = JSON.parse(JSON.stringify(this.p.wr)); return s; },
  });
}
if (typeof UI !== 'undefined') {
  const o = {}; for (const k of ['act', 'open', 'w_menu', 'w_char', 'refresh', 'close']) o[k] = UI[k];
  const tile = (a, on, name, sub, pic, c = '') => `<button class="b wrt ${c} ${on ? 'on' : ''}" data-a="${a}" aria-pressed="${!!on}" aria-label="${esc(name)}" title="${esc(name)}"><span class="wrp">${pic}</span><small>${sub}</small></button>`;
  Object.assign(UI, {
    wrTab:'helmet', wrTry:{},
    wrTabs() { return this.segs('wrt', [...WR.slots.map(q => [q, WR.n[q]]), ['fits', 'Outfits']], this.wrTab, 'w5 wrs'); },
    wrBtn() { const n = G.p.wr.n; return btn('win:wardrobe', 'Wardrobe' + (n ? `<small>${n} new ${n > 1 ? 'looks' : 'look'}</small>` : '')); },
    wrFits() { // fliken med sparade klädslar
      const w = G.p.wr; return `${w.o.map((f, i) => { const on = G.wrFitIs(i); return `<div class="row wrf ${on ? 'on' : ''}"><canvas width="32" height="32" data-fit="${i}"></canvas><label><span class="vh">Name of the outfit</span><input maxlength="16" autocomplete="off" data-fitn="${i}" value="${esc(f.n)}"></label><span class="tdb">${on ? '<em>Wearing it</em>' : btn('wrfon:' + i, 'Wear', 'go')}${btn('wrfdel:' + i, this.wrDel === i ? 'Sure?' : 'Remove')}</span></div>`; }).join('')}<div class="all">${w.o.length < WR.fits ? btn('wrfnew', 'Save how you look now', 'go') : `<p class="mut">You have ${WR.fits} outfits. Remove one to save another.</p>`}</div><p class="mut">Saves the look of every slot. Changing outfit is free. Tap a name to change it.</p>`;
    },
    w_wardrobe() {
      if (this.wrTab === 'fits') return this.box('Wardrobe', `<p class="mut">Choose how each slot looks. Only the look changes, never your stats.</p>${this.wrTabs()}${this.wrFits()}`, btn('win:char', 'Character') + btn('close', 'Done', 'go'));
      const p = G.p, w = p.wr, s = this.wrTab, k = G.wrKey(s), l = G.wrList(s), try_ = this.wrTry[s], cur = try_ || w.s[k] || '', T = Object.entries(this.wrTry), cost = T.reduce((a, [, i]) => a + G.wrCost(i), 0), hands = s === 'shield' && p.eq.weapon && ITEMS[p.eq.weapon.id].two, d = cur && cur !== '-' ? ITEMS[cur] : null, own = p.eq[s] && ITEMS[p.eq[s].id].n;
      const body = G.wrDoll(p, 'armor'), wear = pic => { // en ruta visar plagget på en klädd hjälte
        const a = s === 'armor' ? pic : body, L = LOOKS[p.look]; return [L.base, !/robe_/.test(a || '') && LEGS, s === 'boots' && pic, a, !(s === 'helmet' && pic) && L.hair, s !== 'armor' && s !== 'boots' && pic].filter(q => q && ATLAS[q]).map(q => ic(q, 64)).join('');
      };
      const now = try_ ? `<b>${d.n}</b><span>Trying it on. ${G.wrCost(try_).toLocaleString('en-US')} gold once, then it is yours forever. You have ${p.gold.toLocaleString('en-US')}.</span>` : cur === '-' ? `<b>${WR.n[s]} hidden</b><span>Stays hidden whatever you wear.</span>` : d ? `<b>${d.n}</b><span>Locked on this slot. It stays when you change gear.</span>` : `<b>${own || 'Nothing equipped'}</b><span>Shows the gear you wear.</span>`;
      return this.box('Wardrobe', `<p class="mut">Choose how each slot looks. Only the look changes, never your stats.</p><div class="wrh"><canvas class="wrv" width="32" height="32" aria-label="Your hero"></canvas><div>${now}${T.length ? `<div class="wrb">${btn(p.gold >= cost ? 'wrbuy' : 'none', `Buy${T.length > 1 ? ` all ${T.length}` : ''}<small>${cost.toLocaleString('en-US')} g</small>`, p.gold >= cost ? 'go' : 'no')}${btn('wrclr', 'Undo')}</div>` : ''}</div></div>
        ${this.wrTabs()}${hands ? '<p class="mut">Your weapon needs both hands, so a shield look shows once you carry a shield.</p>' : ''}
        <div class="wrg">${tile('wrown', !cur, 'My own gear', 'My gear', wear(p.eq[s] && ITEMS[p.eq[s].id].doll))}${WR.hide.includes(s) ? tile('wrhide', cur === '-', 'Hide ' + WR.n[s].toLowerCase(), 'Hidden', wear(null)) : ''}${l.map(i => tile('wrp:' + i, cur === i, ITEMS[i].n, w.b[i] ? 'Yours' : G.wrCost(i).toLocaleString('en-US') + ' g', wear(ITEMS[i].doll), w.b[i] ? 'own' : 'lock')).join('')}</div>
        <p class="mut">${l.length} of ${G.wrTotal(s)} ${s === 'weapon' ? 'weapon looks for your class' : 'looks'} found. A look is found when you get an item that has it, also if you sell the item. Looks follow you through Rebirth.</p>`, btn('win:char', 'Character') + btn('close', 'Done', 'go'));
    },
    open(k, ...a) { if (k === 'wardrobe') { if (this.win !== 'wardrobe') this.wrTry = {}; G.wrScan(); G.p.wr.n = 0; } return o.open.call(this, k, ...a); },
    refresh(...a) { o.refresh.apply(this, a); if (this.win !== 'wardrobe' || !G.p) return; const c = $('#win .wrv'); if (c) { const w = G.p.wr, s = {...w.s}; for (const [q, i] of Object.entries(this.wrTry)) s[G.wrKey(q)] = i; View.dressUp({...G.p, wr:{...w, s}}, c); } for (const e of document.querySelectorAll('#win [data-fit]')) { const f = G.p.wr.o[+e.dataset.fit]; if (f) View.dressUp({...G.p, wr:{...G.p.wr, s:G.wrFitLook(f)}}, e); } },
    w_menu(...a) { const h = o.w_menu.apply(this, a); return (this.mtab || 'hero') === 'hero' ? h.replace(/<button class="b[^"]*" data-a="win:char"[^>]*>.*?<\/button>/, m => m + this.wrBtn()) : h; },
    w_char(...a) { const h = o.w_char.apply(this, a); return this.chTab === 'prog' ? h : h.replace(/<div class="attrs">/, m => `<div class="all wrc">${this.wrBtn()}</div>` + m); },
    act(a, e) {
      const [k, v] = a.split(':'); if (!['wrt', 'wrp', 'wrown', 'wrhide', 'wrbuy', 'wrclr', 'wrall', 'wrfnew', 'wrfon', 'wrfdel'].includes(k) || !G.p) return o.act.call(this, a, e); const s = this.wrTab, w = G.p.wr;
      const del = this.wrDel; this.wrDel = -1; if (k === 'wrfnew') G.wrFitSave(); if (k === 'wrfon') { this.wrTry = {}; G.wrFitOn(+v); } if (k === 'wrfdel') { if (del === +v) G.wrFitDel(+v); else this.wrDel = +v; snd('click'); }
      if (k === 'wrt') { if (WR.slots.includes(v) || v === 'fits') this.wrTab = v; snd('click'); } if (k === 'wrown') { delete this.wrTry[s]; G.wrSet(s, null); } if (k === 'wrhide') { delete this.wrTry[s]; G.wrSet(s, '-'); } if (k === 'wrclr') { this.wrTry = {}; snd('click'); }
      if (k === 'wrp' && Object.hasOwn(WR_ALL, v) && w.f[v]) { if (w.b[v]) { delete this.wrTry[s]; G.wrSet(s, v); } else { this.wrTry[s] = v; snd('click'); } } if (k === 'wrbuy' && G.wrBuy(Object.entries(this.wrTry))) this.wrTry = {};
      if (k === 'wrall' && G.p.tst) { for (const i in WR_ALL) w.f[i] = 1; snd('quest'); return this.open('wardrobe'); }
      const y = $('#win .body')?.scrollTop; G.dirty = true; this.render(); if (y && k !== 'wrt') $('#win .body').scrollTop = y;
    },
  });
  document.addEventListener('change', e => { const i = e.target.dataset && e.target.dataset.fitn; if (i !== undefined && G.p) { G.wrFitName(+i, e.target.value); e.target.value = G.p.wr.o[+i] ? G.p.wr.o[+i].n : ''; } });
  const more = UI.menuMore; UI.menuMore = function (t) { const h = more.call(this, t); return t === 'test' ? h.replace(/(<button class="b[^"]*" data-a="tgear")/, m => btn('wrall', 'Find every look') + m) : h; };
}
