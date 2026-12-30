// Kontot: hjältarna delar titlar, en bonus per klass, garderob, monsterbok och en gemensam kista. Allt annat är hjältens eget.
// Acc.d = {v:1, t:{titel:hjältens namn}, b:{köpt utseende}, f:{hittat utseende}, m:{mött monster}, c:{klass:[högsta level, hjältens namn]}, ch:{nr:föremål}, ph:{nr:1} fjädrar, tk:{nr:tid} uttagna, gone:{hid:tid} borttagna hjältar}
// Två enheter kan ändra kontot var för sig. Därför läggs allt bara till: ett uttag är en egen post, och två versioner slås ihop utan att något försvinner eller kommer tillbaka.
'use strict';
const ACC_KEY = 'askheim-account', HERO_KEY = 'askheim-h-', ACC = {slots:8, chest:40, steps:[25, 50, 75, 100], main:2, vit:1.5, min:60, keep:400}; // main och vit: så mycket av andras titlar som en hjälte får per level
const ACC_C = { // vad varje klass ger alla hjältar, per steg
  warrior:{k:'hp', v:3, t:'+#% maximum health'}, hunter:{k:'crit', v:1, t:'+#% critical chance'}, mage:{k:'mp', v:6, t:'+#% maximum mana'}, necro:{k:'khp', v:1, t:'each kill restores #% of your health'}, paladin:{k:'def', v:4, t:'+#% armor'},
};
const Acc = {
  d:null, dirty:false,
  blank() { return {v:1, t:{}, b:{}, f:{}, m:{}, c:{}, ch:{}, ph:{}, tk:{}, gone:{}}; },
  nm(n) { return typeof n === 'string' ? n.replace(/[<>"&]/g, '').slice(0, 14) : ''; },
  clean(a) { // litar inte på det som är sparat
    const r = this.blank(); if (!a || typeof a !== 'object') return r; const O = k => a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) ? Object.entries(a[k]) : [], when = v => Number.isFinite(v) && v > 0 ? v : 1;
    for (const [k, v] of O('t')) if (TITLES.some(t => t.id === k)) r.t[k] = this.nm(v); for (const q of ['b', 'f']) for (const [k] of O(q)) if (Object.hasOwn(WR_ID, k)) r[q][WR_ID[k]] = 1; for (const [k] of O('m')) if (Object.hasOwn(MONSTERS, k)) r.m[k] = 1;
    for (const [k, v] of O('c')) if (Object.hasOwn(CLASSES, k) && Array.isArray(v) && Number.isInteger(v[0]) && v[0] > 0) r.c[k] = [Math.min(999, v[0]), this.nm(v[1])];
    for (const [k, v] of O('tk')) if (/^[a-z0-9]{4,40}$/.test(k)) r.tk[k] = when(v); for (const [k, v] of O('gone')) if (/^h[a-z0-9]{4,40}$/.test(k)) r.gone[k] = when(v);
    for (const [k] of O('ph')) if (/^[a-z0-9]{4,40}$/.test(k) && !r.tk[k]) r.ph[k] = 1;
    for (const [k, v] of O('ch')) if (/^[a-z0-9]{4,40}$/.test(k) && !r.tk[k] && this.fits(v)) try { checkSave({cls:'warrior', name:'', lvl:1, inv:[v], eq:{}, at:{}, x:0, y:0, xp:0, gold:0}); r.ch[k] = v; } catch (e) {} return r;
  },
  fits(it) { const d = it && typeof it === 'object' && Object.hasOwn(ITEMS, it.id) && ITEMS[it.id]; return !!d && SLOTS_EQ.includes(d.slot) && !d.rb && !d.leg; }, // Rebirth-set och legendariska vapen hör till sin hjälte
  load() { if (this.d) return this.d; let a = null; try { a = JSON.parse(localStorage.getItem(ACC_KEY)); } catch (e) {} return this.d = this.clean(a); },
  merge(b) { // slår ihop med en annan version. true om något blev nytt här
    const a = this.load(), was = JSON.stringify(a); b = this.clean(b); for (const k of ['tk', 'gone', 'b', 'f', 'm', 'ch', 'ph']) for (const [i, v] of Object.entries(b[k])) if (!(i in a[k])) a[k][i] = v; for (const [i, v] of Object.entries(b.t)) if (!(i in a.t)) a.t[i] = v; for (const [i, v] of Object.entries(b.c)) if (!a.c[i] || a.c[i][0] < v[0]) a.c[i] = v;
    for (const i in a.tk) { delete a.ch[i]; delete a.ph[i]; } const old = Object.entries(a.tk).sort((x, y) => y[1] - x[1]).slice(ACC.keep); for (const [i] of old) delete a.tk[i]; return JSON.stringify(a) !== was;
  },
  absorb(s) { // lägger till det en hjälte har samlat
    if (!s || s.tst || (s.played || 0) < ACC.min) return false; const a = this.load(); let n = 0; const add = (k, i, v) => { if (!(i in a[k])) { a[k][i] = v; n++; } };
    for (const i of s.titles || []) if (TITLES.some(t => t.id === i)) add('t', i, this.nm(s.name)); if (s.wr) for (const q of ['b', 'f']) for (const i in s.wr[q] || {}) if (Object.hasOwn(WR_ID, i)) add(q, WR_ID[i], 1);
    for (const o of [s.kills, s.killed]) for (const k in o || {}) if (o[k] && Object.hasOwn(MONSTERS, k)) add('m', k, 1); const best = (c, l) => { if (Object.hasOwn(CLASSES, c) && Number.isInteger(l) && l > 0 && (!a.c[c] || a.c[c][0] < l)) { a.c[c] = [Math.min(999, l), this.nm(s.name)]; n++; } }; best(s.cls, s.lvl); for (const q of Array.isArray(s.lives) ? s.lives : []) if (q) best(q.c, q.l); return n > 0;
  },
  save() { try { localStorage.setItem(ACC_KEY, JSON.stringify(this.load())); } catch (e) {} this.dirty = true; },
  scan() { let n = false; for (const s of Cloud.heroes()) n = this.absorb(s) || n; if (n) this.save(); }, // hjältar från tiden före kontot räknas in här
  step(c) { const l = this.load().c[c]; return l ? ACC.steps.filter(s => l[0] >= s).length : 0; },
  // ---------- Titlar från de andra hjältarna ----------
  borrow(p) { // {l:titlarna, main, vit: det de ger just nu, M, V: allt de kan ge}
    const l = TITLES.filter(t => this.load().t[t.id] !== undefined && !p.titles.includes(t.id)), r = {l, at:{}, M:0, V:0}; for (const t of l) { r.M += t.at.main || Math.min(...Object.keys(ATTR).map(k => t.at[k] || 0)); /* titlar med alla stats lånar ut lika mycket */ r.V += t.at.vit || 0; } r.main = Math.min(r.M, Math.floor(ACC.main * p.lvl)); r.vit = Math.min(r.V, Math.floor(ACC.vit * p.lvl)); return r;
  },
  // ---------- Kontot på testlänken ----------
  async push(col) {
    if (!this.dirty || !col) return; this.dirty = false; try { const ref = col.doc('account'), q = await ref.get(); if (q.metadata.fromCache) { this.dirty = true; return; } if (q.exists) try { this.merge(JSON.parse(q.data().a)); } catch (e) {} await ref.set({v:1, a:JSON.stringify(this.load()), at:Date.now()}); try { localStorage.setItem(ACC_KEY, JSON.stringify(this.d)); } catch (e) {} } catch (e) { this.dirty = true; }
  },
  tidy(col) { const g = this.load().gone; for (const id of [...Cloud.all.keys()]) if (g[id]) { Cloud.all.delete(id); col.doc(id).delete().catch(() => {}); } }, // en annan enhet kan ha hunnit spara den borttagna hjälten igen
  pull(d) { try { if (d && typeof d.a === 'string' && this.merge(JSON.parse(d.a))) { this.save(); this.dirty = false; if (G.p && !G.p.tst) { if (this.d.gone[G.p.hid]) { const on = G.on; G.accDead = true; if (on) { G.on = false; UI.sq = []; UI.open('heroes'); } return; } G.accIn(); G.recalc(); } } } catch (e) {} },
};
{
  const o = {}; for (const k of ['start', 'save', 'recalc', 'rbPerks', 'bkMet']) o[k] = G[k]; const heroes = Cloud.heroes, push = Cloud.push, park = s => { if (s && s.hid && !s.tst) try { localStorage.setItem(HERO_KEY + s.hid, JSON.stringify(s)); } catch (e) {} };
  Cloud.heroes = function () { // även hjältarna som bara finns på den här enheten, utan dem som är borttagna
    const m = new Map(), gone = Acc.load().gone; for (const s of heroes.call(this)) m.set(s.hid || 'local', s);
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!k || !k.startsWith(HERO_KEY)) continue; try { const s = checkSave(JSON.parse(localStorage.getItem(k))), q = m.get(s.hid); if (s.hid && (!q || (q.played || 0) < (s.played || 0))) m.set(s.hid, s); } catch (e) {} }
    return [...m.values()].filter(s => !gone[s.hid]).sort((a, b) => (b.seen || 0) - (a.seen || 0));
  };
  Cloud.push = async function () { const r = G.accDead || G.p && Acc.load().gone[G.p.hid] ? undefined : await push.call(this); if (this.state === 'on' && !(G.p && G.p.tst)) await Acc.push(this.col); return r; };
  Object.assign(G, {
    accOn() { return !!this.p && !this.p.tst; }, // testhjälten står utanför kontot
    save() {
      if (!this.accOn()) return o.save.call(this); const was = this.hasSave(); if (was && was.hid !== this.p.hid && (was.played || 0) > 20) park(was); o.save.call(this); if (Acc.absorb(this.p)) Acc.save();
    },
    accIn() { const w = this.p.wr, a = Acc.load(); if (w) { for (const i in a.f) w.f[i] = 1; for (const i in a.b) w.b[i] = w.f[i] = 1; } }, // garderoben är gemensam, men var och en väljer sitt eget utseende
    start(d) {
      if (!d.tst) Acc.scan(); o.start.call(this, d); const p = this.p; if (p.tst) return; this.accIn(); const had = p.hp >= p.mhp; this.recalc(); if (had) { p.hp = p.mhp; p.mp = p.mmp; }
      const b = Acc.borrow(p), n = b.l.length; if (n > (+d.accN || 0)) this.sys('Your heroes stand together', [`${n} ${n > 1 ? 'titles' : 'title'} from your other heroes ${n > 1 ? 'help' : 'helps'} ${esc(p.name)}: +${b.main} ${ATTR[MAIN[p.cls]].n} and +${b.vit} Vitality.`, ...(b.main < b.M || b.vit < b.V ? ['It grows with every level.'] : [])]); p.accN = n;
    },
    recalc() { // titlarna läggs till i uträkningen men skrivs aldrig in i hjälten, så att de inte kan räknas dubbelt
      if (!this.accOn()) return o.recalc.call(this); const p = this.p, b = Acc.borrow(p), at = p.at; p.at = {...at, vit:at.vit + b.vit}; p.at[MAIN[p.cls]] += b.main; try { return o.recalc.call(this); } finally { p.at = at; }
    },
    rbPerks(K) { o.rbPerks.call(this, K); if (this.accOn()) for (const c in ACC_C) K[ACC_C[c].k] += ACC_C[c].v * Acc.step(c); },
    bkMet(k) { return o.bkMet.call(this, k) || this.accOn() && !!Acc.load().m[k]; },
    // ---------- Den gemensamma kistan ----------
    acList() { return Object.entries(Acc.load().ch).map(([k, it]) => ({k, it})); },
    acPut(i) {
      const p = this.p, it = p.inv[i]; if (!this.accOn() || !it || !this.home()) return false; if (!Acc.fits(it)) { this.say('That belongs to this hero alone.', '#ff9a8a'); return false; } if (this.acList().length >= ACC.chest) { this.say('The shared chest is full.', '#ff9a8a'); return false; }
      p.inv.splice(i, 1); const c = JSON.parse(JSON.stringify(it)); delete c.lk; Acc.load().ch[newHid().slice(1)] = c; Acc.save(); snd('equip'); this.dirty = true; this.save(); Cloud.touch(true); return true;
    },
    acTake(k) {
      const a = Acc.load(), it = Object.hasOwn(a.ch, k) && a.ch[k]; if (!this.accOn() || !it || !this.home()) return false; if (this.bagFull()) { this.say('Your bag is full.', '#ff9a8a'); return false; }
      delete a.ch[k]; a.tk[k] = Date.now(); Acc.save(); this.p.inv.push(it); if (this.wrFind) this.wrFind(it.id); snd('equip'); this.dirty = true; this.save(); Cloud.touch(true); return true;
    },
    acPhN() { return Object.keys(Acc.load().ph).length; }, // fjädrar som väntar på en annan hjältes Rebirth-set
    acPhPut(n) { const p = this.p; n = Math.min(n, p.mat.phoenix || 0); if (!this.accOn() || !this.home() || !(n > 0)) return false; p.mat.phoenix -= n; for (let i = 0; i < n; i++) Acc.load().ph[newHid().slice(1) + i.toString(36)] = 1; Acc.save(); snd('equip'); this.dirty = true; this.save(); Cloud.touch(true); return true; },
    acPhTake(n) { const a = Acc.load(), l = Object.keys(a.ph).slice(0, n); if (!this.accOn() || !this.home() || !l.length) return false; for (const k of l) { delete a.ph[k]; a.tk[k] = Date.now(); } this.p.mat.phoenix = (this.p.mat.phoenix || 0) + l.length; Acc.save(); snd('equip'); this.dirty = true; this.save(); Cloud.touch(true); return true; },
    heroGone(hid) { // tar bort en hjälte för gott. Titlar, bonusar och kistan ligger på kontot och blir kvar
      const s = Cloud.heroes().find(s => (s.hid || 'local') === hid); if (!s) return false; Acc.absorb(s); if (s.hid) { Acc.load().gone[s.hid] = Date.now(); Cloud.all.delete(s.hid); } Acc.save();
      try { for (const k of [SAVE_KEY, OLD_KEY]) { const q = JSON.parse(localStorage.getItem(k)); if (q && (q.hid || 'local') === hid) localStorage.removeItem(k); } localStorage.removeItem(HERO_KEY + hid); } catch (e) {} if (this.p && this.p.hid === s.hid) { this.on = false; this.accDead = true; }
      if (Cloud.state === 'on' && s.hid) (async () => { try { await Cloud.col.doc(s.hid).delete(); } catch (e) {} await Acc.push(Cloud.col); })(); return true;
    },
  });
  const save = G.save, snap = G.snap, start = G.start; G.save = function () { return this.accDead ? undefined : save.call(this); }; G.start = function (d) { this.accDead = false; return start.call(this, d); }; // en borttagen hjälte sparas inte igen när fönstret stängs
  G.snap = function () { const s = snap.call(this); if (this.p.accN) s.accN = this.p.accN; return s; };
}
if (typeof UI !== 'undefined') {
  const o = {}; for (const k of ['act', 'render', 'w_title', 'w_sure', 'w_new', 'w_chest', 'w_char', 'w_menu']) o[k] = UI[k]; const ago = t => { const m = Math.max(0, (Date.now() - t) / 60000); return !t ? '' : m < 60 ? 'Played just now' : m < 1440 ? `Played ${Math.round(m / 60)} h ago` : `Played ${Math.round(m / 1440)} day${m >= 2160 ? 's' : ''} ago`; };
  Object.assign(UI, {
    hsN() { return Cloud.heroes().length; },
    w_title() {
      const l = Cloud.heroes(), h = o.w_title.call(this).replace(/<button class="b big" data-a="cont:[^"]*">.*?<\/button>/gs, ''); return l.length ? h.replace(/(<button class="b big" data-a="new")/, `${btn('win:heroes', `Your Heroes<small>${l.length} of ${ACC.slots} places</small>`, 'big')}$1`) : h;
    },
    w_heroes() {
      Acc.scan(); const l = Cloud.heroes(), sure = this.hDel && l.find(s => s.hid === this.hDel), back = G.on ? btn('close', 'Close') : btn('close:title', 'Back');
      if (sure) return this.box('Delete this hero?', `<div class="hrs one">${this.hCard(sure, true)}</div><p><b>${esc(sure.name)} is gone for good</b>, with everything they carry and own.</p><p class="mut">Titles, class bonuses, looks and the shared chest belong to your account and stay.</p>`, btn('hdelno', 'Keep') + btn('hdel:' + sure.hid, 'Delete for good', 'bad'));
      const free = ACC.slots - l.length; return this.box('Your Heroes', `<div class="hrs">${l.map(s => this.hCard(s)).join('')}${free > 0 ? `<button class="hrc new" data-a="new"><i>+</i><b>New hero</b><span>${free} ${free > 1 ? 'places' : 'place'} left</span></button>` : ''}</div>${this.accInfo()}<p class="mut">${Cloud.note()}</p>`, back);
    },
    hCard(s, one) {
      const n = s.rb && Number.isInteger(s.rb.n) ? s.rb.n : 0, on = G.on && G.p && G.p.hid === s.hid, id = s.hid || 'local', c = s.evo1 ? evoOf(s) : s.way ? PATHS[s.way].n : CLASSES[s.cls].n; return `<div class="hrc ${on ? 'on' : ''}" style="--hc:${FACE_C[s.cls] || '#8a7a66'}"><canvas width="32" height="32" data-hero="${id}"></canvas><div>${this.plate(s.name, n)}<span>${c}</span><span>Level ${+s.lvl}${n ? `, Rebirth ${n}` : ''}</span><small>${on ? 'Playing now' : ago(s.seen)}</small></div>${one ? '' : `<p>${on ? '' : btn('hplay:' + id, 'Play', 'go')}${s.hid ? `<button class="b del" data-a="hask:${id}" aria-label="Delete ${esc(s.name)}">Delete</button>` : ''}</p>`}</div>`;
    },
    accInfo() {
      const a = Acc.load(), n = Object.keys(a.t).length; return `<h3>Your account</h3><p class="mut">All your heroes share this. What one of them earns helps the others.</p><div class="acb">${Object.entries(ACC_C).map(([c, q]) => { const s = Acc.step(c), l = a.c[c], next = ACC.steps[s]; return `<div class="${s ? '' : 'off'}">${ic(CLASSES[c].icon, 32)}<p><b>${CLASSES[c].n}<em>${s} of ${ACC.steps.length}</em></b><span>${s ? q.t.replace('#', q.v * s)[0].toUpperCase() + q.t.replace('#', q.v * s).slice(1) : `Nothing yet`}</span><small>${l ? `Best: level ${l[0]}${l[1] ? `, ${esc(l[1])}` : ''}. ` : ''}${next ? `Next at level ${next}: ${q.t.replace('#', q.v * (s + 1))}` : 'Complete'}</small></p></div>`; }).join('')}</div><p><b>${n} of ${TITLES.length} titles</b>. Each one gives every hero its own main stat. A hero feels at most +${ACC.main} main stat and +${ACC.vit} Vitality per level from titles the others earned.</p><p class="mut">Also shared: the wardrobe, the monster book and a chest in Emberhold.</p>`;
    },
    w_sure() { return this.w_heroes(); }, // inget skrivs över, så ingen fråga behövs
    w_char() { // titlarna från de andra hjältarna, med namnet på den som tog dem
      let h = o.w_char.call(this); if (!G.accOn()) return h; const a = Acc.load().t, b = Acc.borrow(G.p); if (!b.l.length) return h;
      for (const t of b.l) h = h.replace(`<div class="off"><b>Undiscovered title</b><span>${t.d}</span></div>`, () => `<div class="lent"><b>${t.n}</b><span>${a[t.id] ? `From ${esc(a[t.id])}` : 'From another hero'}. ${t.d}</span></div>`); return h.replace('<h3>Titles</h3>', () => `<h3>Titles</h3><p class="mut">Your other heroes lend you ${b.l.length}: <b>+${b.main} ${ATTR[MAIN[G.p.cls]].n} and +${b.vit} Vitality</b>${b.main < b.M || b.vit < b.V ? `, up to +${b.M} and +${b.V} as you level` : ''}. Earn them yourself to get the full bonus.</p>`);
    },
    w_chest() {
      const t = this.chT === 'all' && G.accOn() ? 'all' : 'own', tabs = G.accOn() ? this.segs('cht', [['own', 'This hero'], ['all', 'All heroes']], t, 'w2') : ''; if (t === 'own') return o.w_chest.call(this).replace('<div class="body">', () => '<div class="body">' + tabs);
      const p = G.p, home = G.home(), l = G.acList().sort((a, b) => (ITEMS[b.it.id].lvl || 1) - (ITEMS[a.it.id].lvl || 1)), bag = p.inv.map((it, i) => ({it, i})).filter(q => Acc.fits(q.it)), row = (it, b, cmp) => `<div class="row">${ic(ITEMS[it.id].icon, 32)}<p><b style="color:${col(it)}">${G.itemName(it)}</b><span>${this.short(ITEMS[it.id], it.up, it.r, it.il)}${G.vaultLvl(it) > p.lvl ? `, <em>level ${G.vaultLvl(it)}</em>` : ''}</span>${this.af(it, ', ', '<span class="afx">', '</span>')}${cmp && G.vaultLvl(it) <= p.lvl ? this.cmpRow(it) : ''}</p>${b}</div>`;
      const ph = G.acPhN(), my = p.mat.phoenix || 0, fe = ph || my ? `<div class="row phx">${ic(MATS.phoenix.icon, 32)}<p><b style="color:${MATS.phoenix.c}">Phoenix Feathers</b><span>${ph} in the chest, ${my} with this hero</span></p>${home ? `<span class="duo">${btn(my ? 'phput:1' : 'none', 'Share 1', my ? '' : 'no')}${btn(ph ? 'phtake:1' : 'none', 'Take 1', ph ? 'go' : 'no')}</span>` : ''}</div>` : '';
      return this.box('Your Chest', `${tabs}<p class="mut">Whatever you put here can be taken by any of your heroes. ${l.length} of ${ACC.chest} places used.${home ? '' : ' <b>Return to Emberhold to open it.</b>'}</p>${fe}${l.map(q => row(q.it, home ? btn('actake:' + q.k, 'Take', 'go') : '', true)).join('') || '<p>The shared chest is empty.</p>'}${home && bag.length ? `<h3>From your bag</h3>${bag.map(q => row(q.it, btn('acput:' + q.i, 'Share'))).join('')}` : ''}`);
    },
    w_menu(...a) { const h = o.w_menu.apply(this, a); return (this.mtab || 'hero') === 'hero' && G.accOn() ? h.replace('<div class="menu duo">', m => m + btn('win:heroes', `Your Heroes<small>${this.hsN()} of ${ACC.slots} places</small>`)) : h; },
    render() { o.render.call(this); const l = document.querySelectorAll('#win [data-hero]'); if (l.length) { const H = Cloud.heroes(); for (const c of l) { const s = H.find(s => (s.hid || 'local') === c.dataset.hero); if (s) try { View.dressUp({...s, wr:s.wr && s.wr.s ? s.wr : null}, c); } catch (e) {} } } },
    act(a, e) {
      const [k, v] = a.split(':'); if (k === 'cht') { this.chT = v; snd('click'); return this.render(); } if (k === 'acput' || k === 'actake') { const y = $('#win .body').scrollTop; k === 'acput' ? G.acPut(+v) : G.acTake(v); this.refresh(); this.render(); $('#win .body').scrollTop = y; return; }
      if (k === 'phput' || k === 'phtake') { const y = $('#win .body').scrollTop; k === 'phput' ? G.acPhPut(+v) : G.acPhTake(+v); this.refresh(); this.render(); $('#win .body').scrollTop = y; return; }
      if (k === 'hask') { this.hDel = v; snd('click'); return this.render(); } if (k === 'hdelno') { this.hDel = null; snd('click'); return this.render(); } if (k === 'hdel') { if (this.hDel === v) G.heroGone(v); this.hDel = null; if (!G.on) return this.open('heroes'); return this.render(); }
      if (k === 'hplay') { if (G.on && G.p) { this.sq = []; G.save(); Cloud.touch(true); } if (G.load(v)) { this.close(); News.show(); } return; }
      if (k === 'new') { if (this.hsN() >= ACC.slots) return this.open('heroes'); if (G.on && G.p) { this.sq = []; G.save(); Cloud.touch(true); G.on = false; } this.pick = {cls:'warrior', look:0}; return this.open('new'); }
      if (k === 'win' && v !== 'heroes') this.hDel = null; return o.act.call(this, a, e);
    },
  });
}
