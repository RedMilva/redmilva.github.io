// Spelet på redmilva.com/play/ (tools/webb.mjs --sajt). Körs efter web.js och finns inte på itch.io.
// Spelet kan läggas på hemskärmen. I iPhone får det då en egen lagring, skild från Safari: den rensas inte efter en vecka utan spel, men hjälten måste flyttas dit med en sparkod.
// På Android och datorn delar appen lagring med webbläsaren, så där följer hjältarna med av sig själva.
'use strict';
{
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || /Macintosh/.test(ua) && navigator.maxTouchPoints > 1, mob = ios || /Android/.test(ua);
  Object.assign(WEB, {app:navigator.standalone === true || matchMedia('(display-mode: standalone)').matches, ios, ask:null, fresh:false, codes:{}, got:''});
  const o = {title:UI.w_title, act:UI.act, key:UI.key, note:Cloud.note}, name = mob ? 'Add to your home screen' : 'Install as an app';
  const redraw = () => { if (UI.win === 'title' && !G.on) UI.render(); };
  document.head.insertAdjacentHTML('beforeend', '<style>.hsteps{margin:0;padding-left:22px;display:grid;gap:10px}.hsteps+.mut{margin-top:14px}.hcopy{display:grid;gap:8px;margin:10px 0 16px}</style>');

  addEventListener('beforeinstallprompt', e => { e.preventDefault(); WEB.ask = e; redraw(); });
  addEventListener('appinstalled', () => { WEB.ask = null; redraw(); });
  if (WEB.app && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  // Ny version: hämtas i bakgrunden och används vid nästa start. Titelskärmen erbjuder den direkt, en pågående omgång störs aldrig
  if (navigator.serviceWorker) {
    const had = !!navigator.serviceWorker.controller; let t = Date.now(); navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) { WEB.fresh = true; redraw(); } });
    navigator.serviceWorker.register('sw.js', {updateViaCache:'none'}).then(r => { document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - t > 36e5) { t = Date.now(); r.update().catch(() => {}); } }); }).catch(() => {});
  }

  Cloud.note = () => WEB.mem || WEB.bad ? o.note() : WEB.app ? ios && !Cloud.heroes().length ? 'Played in Safari before? Bring your hero here with a save code.' : 'Saved in this app. Keep a save code as a backup.' : ios ? 'Safari can clear your heroes after a week away. On your home screen they stay.' : o.note();
  Object.assign(UI, {
    w_title() {
      const h = o.title.call(this), b = WEB.fresh ? btn('hemny', 'Start the new version') : !WEB.app && (ios || WEB.ask) ? btn('hem', name) : ''; return b ? h.replace('<p class="mut">', b + '<p class="mut">') : h;
    },
    w_hem() {
      const l = Cloud.heroes(), move = l.length ? `<h3>First, copy your hero</h3><p>The game on your home screen starts empty. Bring your hero along with a save code.</p><div class="hcopy">${l.map(s => btn('hemkod:' + (s.hid || 'local'), WEB.got === (s.hid || 'local') ? 'Copied: ' + esc(s.name) : `Copy ${this.heroLine(s)}`)).join('')}</div><p id="hemmsg" role="status" class="mut">${WEB.got === '!' ? 'It could not be copied here. Start the hero and use Save code in the menu.' : ''}</p><h3>Then add the game</h3>` : '';
      return this.box(name, `${move}<ol class="hsteps"><li>Tap <b>Share</b>. In Safari it can be behind the three dots by the address.</li><li>Scroll down and tap <b>Add to Home Screen</b>.</li><li>Leave <b>Open as Web App</b> on if you see it, and tap <b>Add</b>.</li><li>Start Mournwright from your home screen${l.length ? ', tap <b>Use a save code</b> and paste' : ''}.</li></ol><p class="mut">It fills the whole screen, works without a connection, and Safari does not clear it.</p>`, btn('close:title', 'Back'));
    },
    act(a, e) {
      if (a === 'hemny') { location.reload(); return; }
      if (a === 'hem') {
        snd('click'); if (WEB.ask) { const q = WEB.ask; WEB.ask = null; q.prompt().catch(() => {}); return redraw(); }
        WEB.got = ''; WEB.codes = {}; for (const s of Cloud.heroes()) SaveCode.make(s).then(c => { WEB.codes[s.hid || 'local'] = c; }).catch(() => {}); return this.open('hem'); // koderna görs i förväg, Safari kopierar bara i själva trycket
      }
      if (a.startsWith('hemkod:')) { const k = a.slice(7), c = WEB.codes[k]; snd('click'); return (c ? navigator.clipboard.writeText(c) : Promise.reject()).then(() => { WEB.got = k; }, () => { WEB.got = '!'; }).then(() => { if (this.win === 'hem') this.render(); }); }
      return o.act.call(this, a, e);
    },
    key(e) { if (e.code === 'Escape' && this.win === 'hem') return this.title(); return o.key.call(this, e); },
  });
}
