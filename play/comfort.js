// Bekvämligheter: låsta föremål, sälj efter kvalitet, automatisk dryck, senaste timmen och den uppdelade menyn.
// Sparas: it.lk (låst), p.sq (sälj upp till, 0 till 3), p.ap (dryck under så här många procent, 0 = av), p.hr (senaste timmen), p.hud (raden på skärmen)
'use strict';
const HOUR = {slot:300, n:12, min:120}; // tolv fack om fem spelade minuter, siffror visas efter två minuter
const SELLQ = ['Common', 'Uncommon', 'Rare', 'Epic'], AUTOP = [0, 20, 30, 40, 50];
{
  const o = {}; for (const k of ['sell', 'simple', 'vaultSell', 'tick', 'gainXp', 'kill', 'give', 'wbTick', 'start']) o[k] = G[k];
  Object.assign(G, {
    // ---------- Lås och sälj ----------
    canLock(it) { return !!it && SLOTS_EQ.includes(ITEMS[it.id].slot) && !ITEMS[it.id].leg; },
    lock(it) { if (!this.canLock(it)) return false; if (it.lk) delete it.lk; else it.lk = 1; snd('equip'); this.say(`${this.itemName(it)} is ${it.lk ? 'locked and cannot be sold' : 'no longer locked'}.`, '#ffe08a'); this.dirty = true; this.save(); return true; },
    sell(i, all) { const it = this.p.inv[i]; if (it && it.lk) { this.say('It is locked. Unlock it first.', '#ff9a8a'); return; } return o.sell.call(this, i, all); },
    vaultSell(i) { const it = (this.p.vault || [])[i]; if (it && it.lk) { this.say('It is locked. Unlock it first.', '#ff9a8a'); return false; } return o.vaultSell.call(this, i); },
    simple(it) { return !it.lk && o.simple.call(this, it); },
    upgrade(it) { // bättre än det som bärs nu, räknat i skada, rustning och hälsa. Vapen för en annan klass räknas inte
      const p = this.p, d = ITEMS[it.id]; if (d.slot === 'weapon' && d.type !== WTYPE[p.cls] || !setFits(d, p.cls)) return false; if (!p.eq[d.slot] && !(d.slot === 'shield' && p.eq.weapon && ITEMS[p.eq.weapon.id].two)) return true;
      const c = this.compare(it), v = Object.fromEntries(c.diff), k = (a, b) => (v[a] || 0) / Math.max(1, b); return k('dps', this.dps()) + (CASTER(p.cls) ? k('mag', p.mag) : 0) + k('def', p.def) * .6 + k('hp', p.mhp) + (CASTER(p.cls) ? k('crit', 100) : 0) > .005;
    },
    isCommon(it) { const d = ITEMS[it.id]; return d.slot === 'junk' || SLOTS_EQ.includes(d.slot) && !it.lk && !it.up && !d.set && !d.leg && !d.uniq && (it.r || 0) <= (this.p.sq || 0) && !this.upgrade(it); },
    // ---------- Automatisk dryck ----------
    tick(dt, ...a) { const r = o.tick.call(this, dt, ...a), p = this.p; if (p && p.ap && p.hp > 0 && p.hp < p.mhp * p.ap / 100 && !(p.cds.potion > 0) && this.on && !this.vowOn('dry') && this.count('heal')) this.quick('hp'); return r; },
    // ---------- Senaste timmen ----------
    hrNow() { const p = this.p, i = Math.floor(p.played / HOUR.slot), z = ((this.zone && this.zone.n) || this.map.name || 'Askheim').slice(0, 40), H = p.hr || (p.hr = []); let b = H[H.length - 1]; if (!b || b.i !== i || b.z !== z) { b = H.find(x => x.i === i && x.z === z); if (!b) { b = {i, z, t:0, x:0, g:0, k:0}; H.push(b); p.hr = H.filter(x => x.i > i - HOUR.n).slice(-60); } } return b; },
    gainXp(n, m) { if (this.on && n > 0) this.hrNow().x += n; return o.gainXp.call(this, n, m); },
    give(it) { if (it.id === 'gold' && this.on) this.hrNow().g += it.n; return o.give.call(this, it); },
    kill(m) { if (this.on && !m.minion) this.hrNow().k++; return o.kill.call(this, m); },
    wbTick() { o.wbTick.call(this); this.hrNow().t++; },
    start(d) { o.start.call(this, d); const p = this.p; if (!Array.isArray(p.hr)) p.hr = []; p.hr = p.hr.filter(b => b && typeof b.z === 'string' && [b.i, b.t, b.x, b.g, b.k].every(Number.isFinite)); p.sq = [0, 1, 2, 3].includes(p.sq) ? p.sq : 0; p.ap = AUTOP.includes(p.ap) ? p.ap : 0; },
    hour() { // per timme, totalt och per plats
      const now = Math.floor(this.p.played / HOUR.slot), l = (this.p.hr || []).filter(b => b.i > now - HOUR.n), sum = l => l.reduce((a, b) => ({t:a.t + b.t, x:a.x + b.x, g:a.g + b.g, k:a.k + b.k}), {t:0, x:0, g:0, k:0}), rate = s => ({t:s.t, x:Math.round(s.x / s.t * 3600), g:Math.round(s.g / s.t * 3600), k:Math.round(s.k / s.t * 3600)});
      const all = sum(l), by = [...new Set(l.map(b => b.z))].map(z => ({z, ...sum(l.filter(b => b.z === z))})).filter(b => b.t >= HOUR.min && b.k).map(b => ({z:b.z, ...rate(b)})).sort((a, b) => b.x - a.x); return all.t >= HOUR.min ? {...rate(all), by} : null;
    },
  });
}
const short_ = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'k' : String(n);
if (typeof UI !== 'undefined') {
  const act = UI.act, open = UI.open, char = UI.w_char, frame = UI.frame;
  Object.assign(UI, {
    frame() { frame.call(this); const e = $('#rate'), p = G.p; if (!e || !p) return; e.hidden = !p.hud || !G.on; if (p.hud) { const h = G.hour(); e.textContent = h ? `${short_(h.x)} XP, ${short_(h.g)} gold per hour` : 'Measuring your progress'; } },
    open(w, d) { if (w === 'char') this.chTab = 'hero'; if (w === 'menu' && this.win !== 'menu' && G.trRun()) this.mtab = 'world'; return open.call(this, w, d); },
    act(a, e) {
      const [k, v] = a.split(':'), p = G.p;
      if (this.held) { this.held = false; return; } // trycket som låste föremålet ska inte också använda det
      if (k === 'lock') { G.lock(p.inv[+v]); this.refresh(); return this.render(); }
      if (k === 'sellq') { p.sq = +v; snd('click'); G.save(); return this.render(); }
      if (k === 'ap') { p.ap = +v; snd('click'); G.save(); return this.render(); }
      if (k === 'hud') { p.hud = p.hud ? 0 : 1; snd('click'); G.save(); this.frame(); return this.render(); }
      if (k === 'mtab') { this.mtab = v; snd('click'); if (this.win !== 'menu') return this.open('menu'); return this.render(); }
      if (k === 'chtab') { this.chTab = v; snd('click'); this.render(); const b = $('#win .body'); if (b) b.scrollTop = 0; return; }
      return act.call(this, a, e);
    },
    segs(act, l, on, c = '') { return `<div class="seg ${c}">${l.map(([k, n]) => `<button class="b ${k === on ? 'on' : ''}" data-a="${act}:${k}" aria-pressed="${k === on}">${n}</button>`).join('')}</div>`; },
    lockBtn(it, i) { return G.canLock(it) ? `<button class="b lkb ${it.lk ? 'on' : ''}" data-a="lock:${i}" aria-pressed="${!!it.lk}" aria-label="${it.lk ? 'Unlock' : 'Lock'} ${esc(G.itemName(it))}"><i class="lki ${it.lk ? '' : 'op'}"></i></button>` : ''; },
    // ---------- Character: Hero och Progress ----------
    w_char() { const t = this.segs('chtab', [['hero', 'Hero'], ['prog', 'Progress']], this.chTab || 'hero', 'jt'); if (this.chTab === 'prog') return this.box(esc(G.p.name), t + this.progress()); return char.call(this).replace(/(<div class="body"[^>]*>)/, '$1' + t); },
    progress() {
      const p = G.p, h = G.hour(), left = G.xpBar()[1] - G.xpBar()[0], tm = s => s < 60 ? 'under a minute' : s < 5400 ? Math.max(1, Math.round(s / 60)) + ' min' : (s / 3600).toFixed(1) + ' hours', n = x => x.toLocaleString('en-US');
      return `<h3>Your last hour</h3>${h ? `<p class="mut">${h.t >= 3300 ? 'Counted over your last hour of play.' : `Worked out from your last ${tm(h.t)} of play.`}</p><div class="prg"><div><b>${n(h.x)}</b><span>XP per hour</span></div><div><b>${n(h.g)}</b><span>Gold found per hour</span></div><div><b>${n(h.k)}</b><span>Kills per hour</span></div></div>${h.x ? `<p>At this pace you ${G.capped() ? 'get the next Phoenix Shard' : `reach level ${p.lvl + 1}`} in <b>${tm(left / h.x * 3600)}</b>.</p>` : ''}${h.by.length ? `<h3>Where it pays off</h3><table class="ptb"><tr><th>Place</th><th>XP/h</th><th>Gold/h</th><th>Kills/h</th></tr>${h.by.slice(0, 8).map((b, i) => `<tr class="${i ? '' : 'top'}"><td>${esc(b.z)}</td><td>${short_(b.x)}</td><td>${short_(b.g)}</td><td>${short_(b.k)}</td></tr>`).join('')}</table>` : ''}` : '<p class="mut">Play for a couple of minutes and your numbers show up here.</p>'}<div class="all">${btn('hud', p.hud ? 'Hide from the game screen' : 'Show on the game screen')}</div>`;
    },
    // ---------- Menyn ----------
    menuTabs() { return [['hero', 'Hero'], ['world', 'World'], ['set', 'Settings']]; },
    w_menu() {
      const p = G.p, t = this.mtab || 'hero', on = (k, n, v) => btn(k, `${n}: ${v ? 'on' : 'off'}`), M = {
        hero:() => [btn('win:char', 'Character'), Tips.open('tree') && btn('win:tree', 'Talents'), Tips.open('tree') && btn('win:skills', 'Skills'), Tips.open('cards') && btn('win:cards', 'Collection'), G.gemOpen() && btn('win:gems', 'Gem Pouch'), Tips.open('pet') && btn('win:pet', 'Companion'), btn('win:jobs', 'Professions'), p.vault && btn('win:chest', 'Chest'), (p.won || G.laps()) && btn('win:rebirth', 'Rebirth', G.rbReady() ? 'go' : '')],
        world:() => [btn('win:map', 'Map'), btn('win:quests', 'Quests'), p.dly && btn('win:dly', 'Bounties', G.dlyReady() ? 'go' : ''), Tips.open('town') && btn('win:town', 'Emberhold'), G.dgOpen() && btn('win:vault', 'Dungeons', G.p.dg && G.p.dg.at && !G.p.dg.at.done ? 'go' : ''), p.nem && btn('win:nem', 'Nemesis'), p.leg && btn('win:legend', 'Legends', G.legLive().some(k => G.legReady(k)) ? 'go' : ''), G.trRun() && btn('trleave', 'Leave The Trials')],
        set:() => [on('aa', 'Auto attack', p.aa), on('auto', 'Autoloot', p.auto), on('mus', 'Music', Music.on), on('snd', 'Sound', SFX.on), on('hud', 'Progress on screen', p.hud), document.fullscreenEnabled && btn('full', 'Fullscreen'), btn('code', 'Save code'), btn('win:help', 'Help')],
      };
      const more = t === 'set' ? `<h3>Drink a Health Potion on its own</h3><p class="mut">When your health falls below this. It uses the potions in your bag.</p>${this.segs('ap', AUTOP.map(n => [n, n ? n + '%' : 'Off']), p.ap || 0, 'w5')}<p class="mut">${Cloud.note()}</p><button class="ver" data-a="win:patch">${VERSION}<span>Patch Notes</span></button>` : t === 'hero' && p.lvl >= 3 ? `<p class="awaynow">${ic(JOBS[p.idle].icon, 20)}<span>${this.idleLine()}</span></p>` : '';
      return this.box('Paused', `${this.segs('mtab', this.menuTabs(), t, 'jt w' + this.menuTabs().length)}${M[t] ? `<div class="menu duo">${M[t]().filter(Boolean).join('')}</div>${more}` : this.menuMore(t)}`, btn('quit', 'Save and quit') + btn('close', 'Resume', 'go'));
    },
    menuMore() { return ''; },
  });
  // Håll in ett föremål för att låsa det
  let t = 0, at = null; const stop = () => { clearTimeout(t); t = 0; };
  document.addEventListener('pointerdown', e => {
    UI.held = false; stop(); const b = e.button === 0 && e.target.closest('[data-t^="inv:"],[data-t^="eq:"]'); if (!b || !G.p || e.target.closest('.lkb,[data-a^="sellto"]')) return; const [k, v] = b.dataset.t.split(':'), it = k === 'inv' ? G.p.inv[+v] : G.p.eq[v]; if (!G.canLock(it)) return; at = [e.clientX, e.clientY];
    t = setTimeout(() => { t = 0; if ((k === 'inv' ? G.p.inv[+v] : G.p.eq[v]) !== it) return; UI.held = true; G.lock(it); $('#tip').hidden = true; UI.sel = -1; UI.refresh(); if (UI.win) UI.render(); }, 500);
  }, true);
  document.addEventListener('pointermove', e => { if (t && Math.hypot(e.clientX - at[0], e.clientY - at[1]) > 9) stop(); }, true); for (const n of ['pointerup', 'pointercancel', 'scroll']) document.addEventListener(n, stop, true);
  document.addEventListener('click', e => { if (UI.held) { UI.held = false; e.stopPropagation(); e.preventDefault(); } }, true);
}
