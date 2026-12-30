// Skärmen på datorn: porträtt, staplar och hållning uppe till vänster, minikartan uppe till höger, och ett inventory under den som öppnas och döljs med I.
// Mobilen har kvar sin egen skärm. Samma element används på båda, de flyttas bara när fönstret byter storlek. Sparas i askheim-inv = {shut, tab}.
'use strict';
const PC_KEY = 'askheim-inv';
if (typeof UI !== 'undefined') {
  const o = {}; for (const k of ['init', 'layout', 'refresh', 'frame', 'act', 'key', 'w_help', 'handLoad']) o[k] = UI[k];
  Object.assign(UI, {
    inv:null,
    invLoad() { let v = {}; try { v = JSON.parse(localStorage.getItem(PC_KEY)) || {}; } catch (e) {} this.inv = {shut:!!v.shut, tab:v.tab === 'eq' ? 'eq' : 'bag'}; },
    invSave() { try { localStorage.setItem(PC_KEY, JSON.stringify(this.inv)); } catch (e) {} },
    init(...a) {
      this.invLoad(); $('#stage').insertAdjacentHTML('beforeend', '<div id="hud"></div><div id="mapbox"><div class="mbx"><button class="b" data-a="bag" aria-expanded="true">Inventory<kbd>I</kbd><i class="nwi" hidden></i></button><button class="b" data-a="win:menu">Menu<kbd>Esc</kbd><i class="mni" hidden></i></button></div></div>');
      $('#side').insertAdjacentHTML('afterbegin', '<div id="itabs"></div>'); return o.init.apply(this, a);
    },
    pcPlace(mob) { // flyttar de gemensamma delarna dit de hör hemma
      if (this.pcMob === mob) return; this.pcMob = mob; const S = $('#side'), H = $('#hud'), who = $('.whor'), bars = who.parentNode.querySelector(':scope>.bars'), st = $('#st'), mini = $('#mapbox .mini') || $('.two .mini'), two = $('.two'), tgt = $('#tgt');
      if (mob) { S.querySelector('#itabs').after(who, bars, st); two.prepend(mini); S.querySelector('nav').before(tgt); } else { H.append(who, bars, st); $('#mapbox').prepend(mini); $('#stage').append(tgt); } if (G.p) G.dirty = true;
    },
    layout(...a) { const r = o.layout.apply(this, a); if (!this.inv) return r; this.pcPlace(document.body.classList.contains('mob')); this.pcTabs(); this.pcFit(); return r; },
    pcOpen() { return !this.pcMob && !this.inv.shut; },
    pcTabs() { const e = $('#itabs'); document.body.classList.toggle('inv', this.pcOpen()); $('#side').dataset.tab = this.inv.tab; const h = this.pcMob ? '' : `<div class="seg">${[['bag', 'Bag'], ['eq', 'Equipped']].map(([k, n]) => `<button class="${this.inv.tab === k ? 'on' : ''}" data-a="itab:${k}" aria-pressed="${this.inv.tab === k}">${n}</button>`).join('')}</div><button class="b ivx" data-a="bag" aria-label="Hide the inventory" title="Hide (I)">×</button>`; if (h !== this.pcTabH) { this.pcTabH = h; e.innerHTML = h; } $('#mapbox [data-a=bag]').setAttribute('aria-expanded', this.pcOpen()); $('#mapbox [data-a=bag]').classList.toggle('on', this.pcOpen()); },
    pcFit() { // hur mycket plats rutorna i hörnen tar, så att resten av skärmen kan lägga sig bredvid
      if (this.pcMob) return; const h = $('#hud').getBoundingClientRect(), m = $('#mapbox').getBoundingClientRect(), pw = this.pcOpen() ? $('#side').getBoundingClientRect().width : 0, v = {'--hud':h.bottom, '--hudw':h.width, '--mapw':m.width, '--mapb':m.bottom, '--pr':pw}, k = Object.values(v).map(Math.round).join(); if (k === this.pcK) return; this.pcK = k; for (const n in v) document.documentElement.style.setProperty(n, Math.round(v[n]) + 'px');
    },
    invToggle(on) { this.inv.shut = on === undefined ? !this.inv.shut : !on; this.invSave(); snd('click'); this.sel = -1; $('#tip').hidden = true; if (!this.inv.shut) G.dirty = true; this.pcTabs(); this.pcFit(); this.pcDots(); },
    pcDots() { if (this.pcMob || !G.p) return; const shut = this.inv.shut, any = s => [...document.querySelectorAll('#side nav ' + s)].some(e => !e.hidden); $('#mapbox .nwi').hidden = !(shut && G.nwN()); $('#mapbox .mni').hidden = !(any('.bpt') || shut && ['.lvlup', '.tpt', '.ppt'].some(any)); },
    eqRow(k) { // en plats i Equipped: stor bild, namn och vad den ger
      const it = G.p.eq[k], d = it && ITEMS[it.id]; return `<div class="eqr"><button class="slot ${it && d.set ? 'rset' : it && it.r ? 'r' + it.r : ''} ${it && d.lvl > G.p.lvl ? 'low' : ''}" data-a="eq:${k}" data-t="eq:${k}" aria-label="${it ? esc(G.itemName(it)) : SLOTS[k]}">${it ? ic(d.icon, 48) + (it.up ? `<b>+${it.up}</b>` : '') + (it.lk ? '<i class="lki"></i>' : '') + (it.br ? `<i class="bri${G.brUse(it) ? ' new' : ''}"></i>` : '') : ''}</button><p data-t="eq:${k}">${it ? `<b style="color:${col(it)}">${G.itemName(it)}</b><span>${this.short(d, it.up, it.r, it.il)}</span>` : `<b class="mut">${SLOTS[k]}</b><span>Nothing here yet</span>`}</p></div>`;
    },
    refresh(...a) { const dirty = G.dirty, r = o.refresh.apply(this, a); if (dirty && G.p && !this.pcMob && this.inv) { $('#eq').innerHTML = Object.keys(SLOTS).map(k => this.eqRow(k)).join(''); this.pcDots(); this.pcFit(); } return r; },
    act(a, e) { if (a === 'bag' && !this.pcMob) return this.invToggle(); const [k, v] = a.split(':'); if (k === 'itab') { this.inv.tab = v === 'eq' ? 'eq' : 'bag'; this.invSave(); snd('click'); this.sel = -1; $('#tip').hidden = true; return this.pcTabs(); } return o.act.call(this, a, e); },
    key(e) { if (e.code === 'KeyI' && G.on && !this.win && !this.pcMob && !e.repeat && !/INPUT|TEXTAREA/.test(e.target.tagName) && !e.ctrlKey && !e.metaKey && !e.altKey) { SFX.unlock(); return this.invToggle(); } return o.key.call(this, e); },
    w_help(...a) { return o.w_help.apply(this, a).replace("Windows</dt><dd>C character", 'Windows</dt><dd>I inventory, C character'); },
  });
}
