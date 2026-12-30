// Webbversionen (itch.io). Läggs till av tools/webb.mjs och finns inte i Windows-spelet eller på testlänken.
// Hjältarna ligger i localStorage som vanligt. På itch.io delar alla spel samma lagring (5 MB), så varje sparning får även en kopia i IndexedDB.
// Safari och Brave glömmer allt från en inbäddad sida när de stängs. I en egen flik sparas det som vanligt, så där leder titelskärmen dit.
// Finns det redan en hjälte följer den med som en sparkod efter # i adressen (skickas aldrig till någon server) och spelaren får bekräfta den.
'use strict';
{
  document.head.insertAdjacentHTML('beforeend', '<style>a.webtab{display:block;box-sizing:border-box;text-decoration:none;text-align:center}</style>');
  const ua = navigator.userAgent, inFrame = window.top !== window, safari = /iPhone|iPad|iPod/.test(ua) || /Macintosh/.test(ua) && navigator.maxTouchPoints > 1 || /Safari\//.test(ua) && !/Chrome|Chromium|Android/.test(ua);
  Object.assign(WEB, {db:null, bad:false, told:false, shaky:inFrame && (safari || !!navigator.brave), steps:[10, 25, 50, 75, 100], KEY:'askheim-web',
    open() { return new Promise((k, n) => { const r = indexedDB.open('askheim', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => k(r.result); r.onerror = r.onblocked = () => n(r.error); }); },
    put(k, v) { if (!this.db) return Promise.resolve(false); return new Promise(ok => { try { const t = this.db.transaction('s', 'readwrite'); if (v === null) t.objectStore('s').delete(k); else t.objectStore('s').put(v, k); t.oncomplete = () => ok(true); t.onerror = t.onabort = () => ok(false); } catch (e) { ok(false); } }); },
    all() { return new Promise((k, n) => { const m = new Map(), r = this.db.transaction('s').objectStore('s').openCursor(); r.onsuccess = () => { const c = r.result; if (!c) return k(m); m.set(c.key, c.value); c.continue(); }; r.onerror = () => n(r.error); }); },
    async start() { // hjältar som bara finns i kopian läggs bland de andra. Cloud.heroes väljer den som spelats längst
      try {
        this.db = await this.open(); const m = await this.all(); if (m.has('account')) try { Acc.merge(JSON.parse(m.get('account'))); Acc.save(); } catch (e) {}
        for (const [k, v] of m) if (k !== 'account') try { const s = checkSave(JSON.parse(v)); if (s.hid === k && !Acc.load().gone[k]) Cloud.all.set(k, {save:s, ses:'', played:s.played || 0}); } catch (e) {}
        Cloud.show();
      } catch (e) { this.db = null; }
    },
    async kept(hid, played, put) { // blev det verkligen sparat någonstans?
      const s = G.hasSave(), here = !this.mem && !!s && s.hid === hid && (s.played || 0) >= played; this.bad = !(await put) && !here;
      if (this.bad && !this.told && G.on) { this.told = true; G.sys('Your hero is not being saved', ['This browser does not let the game save here.', 'Copy a save code from the menu before you stop.']); }
    },
    remind() { // sparkoden är enda vägen mellan webbläsare, och den enda säkra i Safari
      const p = G.p; if (!G.on || !p || UI.win || p.played < 60) return; let d = {}; try { d = JSON.parse(localStorage.getItem(this.KEY)) || {}; } catch (e) {}
      const l = this.shaky ? Math.floor(p.lvl / 3) * 3 : this.steps.filter(s => s <= p.lvl).pop() || 0; if (!l || (d[p.hid] || 0) >= l) return; d[p.hid] = l; try { localStorage.setItem(this.KEY, JSON.stringify(d)); } catch (e) {}
      G.sys('Keep your hero safe', this.shaky ? ['This browser can forget your hero when it closes.', 'Copy a save code from the menu before you stop.'] : [`Your hero is saved in this ${this.app ? 'app' : 'browser'} only.`, 'A save code from the menu is a copy you can keep.']);
    },
  });
  const o = {init:Cloud.init, save:G.save, gone:G.heroGone, acc:Acc.save, act:UI.act, title:UI.w_title};
  WEB.link = ''; WEB.here = false;
  WEB.carry = async function () { // koden görs i förväg, länken måste vara klar när man trycker
    const s = Cloud.heroes()[0], id = s ? s.hid + ':' + s.played : ''; if (!this.shaky || this.id === id) return; this.id = id; let c = ''; try { if (s) c = '#h=' + await SaveCode.make(s); } catch (e) {} if (c.length > 6e4 || this.id !== id) c = ''; this.link = c; const a = document.getElementById('webtab'); if (a) a.href = this.url();
  };
  WEB.url = function () { return location.href.split('#')[0] + this.link; };
  WEB.arrive = async function () { // den egna fliken tar emot hjälten
    const m = /^#h=(ASK[\w-]+)$/.exec(location.hash); if (!m || inFrame) return; history.replaceState(null, '', location.href.split('#')[0]); let s; try { s = await SaveCode.read(m[1]); } catch (e) { return; }
    const q = Cloud.heroes().find(h => h.hid === s.hid); if (UI.win !== 'title' || Acc.load().gone[s.hid] || q && (q.played || 0) >= (s.played || 0)) return; UI.open('code'); UI.imp = s; UI.codeBad = null; UI.render();
  };
  Cloud.init = function () { WEB.start().then(() => { WEB.arrive(); }); setInterval(() => WEB.remind(), 5000); return o.init.call(this); };
  Cloud.note = () => WEB.mem || WEB.bad ? 'This browser does not let the game save. Copy a save code before you stop.' : WEB.shaky ? 'This browser can forget your heroes when it closes. Copy a save code from the menu before you stop.' : 'Saved in this browser only. Keep a save code as a backup.';
  G.save = function () {
    const r = o.save.call(this), p = this.p; if (!p || this.accDead || !p.hid) return r; let t; try { t = JSON.stringify(this.snap()); } catch (e) { return r; }
    if (Cloud.all.has(p.hid)) Cloud.all.set(p.hid, {save:JSON.parse(t), ses:'', played:p.played}); WEB.kept(p.hid, JSON.parse(t).played || 0, WEB.put(p.hid, t)); return r;
  };
  G.heroGone = function (hid) { const r = o.gone.call(this, hid); if (r) WEB.put(hid, null); return r; };
  Acc.save = function () { const r = o.acc.call(this); WEB.put('account', JSON.stringify(this.load())); return r; };
  UI.w_title = function () {
    const h = o.title.call(this); if (!WEB.shaky) return h; WEB.carry(); if (WEB.here) return h; const n = Cloud.heroes().length;
    return h.replace(/<button class="b[^"]*" data-a="(?:cont|new|code|win:heroes)[^"]*">.*?<\/button>/gs, '').replace(/<p class="mut">.*?<\/p>/s, `<a class="b big webtab" id="webtab" href="${esc(WEB.url())}" target="_blank" rel="noopener">${n ? 'Continue' : 'Play'}<small>Opens in a tab of its own</small></a><p class="mut">This browser only remembers your hero there.</p><button class="ver" data-a="webhere"><span>Play here without saving</span></button>`);
  };
  UI.act = function (a, e) { if (a === 'webhere') { WEB.here = true; snd('click'); return this.render(); } return o.act.call(this, a, e); };
}
