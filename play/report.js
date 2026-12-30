// Rapportera fel: ett fönster där spelaren skriver vad som hände och kopierar en färdig rapport. Inget skickas av sig själv.
// Rapporten har version, dator, hjältens läge och de senaste felen (ERRS, samlas in från första raden i index.html).
// REPORT är platsen för rapporterna. Samma sida för Windows och webben, url ger en länk i fönstret. tools/webb.mjs --rapport byter den.
'use strict';
const REPORT = {url:'https://redmilva.itch.io/mournwright', to:'Paste it in a comment on the page for this game.', open:true};
{
  const o = {}; for (const k of ['w_title', 'w_menu', 'act', 'init', 'key']) o[k] = UI[k];
  const zone = () => G.map && (G.map.name || G.map.id) || '?';
  Object.assign(G, {
    // Allt utom sparkoden. Hjältens namn behövs inte och följer inte med
    reportText(what) {
      const p = this.on && this.p, s = p || Cloud.heroes()[0], ua = navigator.userAgent, l = [`Mournwright report`, `Version: ${VERSION}`, `System: ${(/\(([^)]*)\)/.exec(ua) || [0, ua])[1]}, ${/Electron/.test(ua) ? 'installed game' : 'browser'}, ${innerWidth} x ${innerHeight}`];
      if (s) l.push(`Hero: ${CLASSES[s.cls].n}, level ${s.lvl}${s.rb && s.rb.n ? `, Rebirth ${s.rb.n}` : ''}, played ${Math.round((s.played || 0) / 60)} min${s.dif ? `, ${DIF[s.dif.on] ? DIF[s.dif.on].n : s.dif.on}` : ''}`);
      l.push(p ? `Place: ${zone()} (${Math.round(p.x)}, ${Math.round(p.y)})` : 'Place: title screen', '', 'What happened:', String(what || '').trim() || '(nothing written)', '', 'Errors:');
      l.push(...(ERRS.length ? ERRS.map(e => `- ${e.n > 1 ? `(${e.n} times) ` : ''}${e.t}`) : ['none']));
      return l.join('\n');
    },
  });
  Object.assign(UI, {
    rp:{t:'', hero:false, msg:''},
    w_title() { return o.w_title.call(this).replace(/<button class="ver".*?<\/button>/, h => `<div class="trow">${h}<button class="ver" data-a="report"><span>Report a problem</span></button></div>`); },
    w_menu() { return o.w_menu.call(this).replace(btn('win:help', 'Help'), h => h + btn('report', 'Report a problem')); },
    w_report() {
      const r = this.rp, has = G.on || Cloud.heroes().length; return this.box('Report a problem', `<label for="rptxt">What happened, and what were you doing just before?</label><textarea id="rptxt" class="code" maxlength="2000" placeholder="I opened the chest and the screen went black.">${esc(r.t)}</textarea>
        <p class="mut">The version, your hero's level and place, and any errors are added for you. Nothing is sent until you send it yourself.${REPORT.open ? ' Others can read what you post, so leave out anything private.' : ''}</p>${has ? `<div class="all" style="margin:12px 0">${btn('rphero', `Include a copy of my hero: ${r.hero ? 'yes' : 'no'}`)}</div><p class="mut">A copy helps when something is wrong with the hero, but makes the report long.</p>` : ''}
        <p id="rpmsg" role="status">${esc(r.msg)}</p>${REPORT.url ? /Electron/.test(navigator.userAgent) ? `<p class="mut">Reports go here: ${esc(REPORT.url)}</p>` : `<p><a href="${esc(REPORT.url)}" target="_blank" rel="noopener">Open the page for reports</a></p>` : ''}`, btn(G.on ? 'win:menu' : 'close:title', 'Back') + btn('rpcopy', 'Copy report', 'go'));
    },
    async rpCopy() {
      const r = this.rp; let t = G.reportText(r.t); if (r.hero) { const s = G.on ? G.snap() : Cloud.heroes()[0]; if (s) t += '\n\nHero:\n' + await SaveCode.make(s); }
      let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { const a = document.createElement('textarea'); a.value = t; a.readOnly = true; a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select(); a.setSelectionRange(0, t.length); try { ok = document.execCommand('copy'); } catch (x) {} a.remove(); }
      r.msg = ok ? 'Copied. ' + REPORT.to : 'It could not be copied here. Take a picture of the screen instead.'; if (this.win === 'report') this.render(); return t;
    },
    act(a, e) {
      if (a === 'report') { this.rp.msg = ''; return this.open('report'); } if (a === 'rphero') { this.rp.hero = !this.rp.hero; this.rp.msg = ''; snd('click'); return this.render(); } if (a === 'rpcopy') { snd('click'); return this.rpCopy(); } return o.act.call(this, a, e);
    },
    key(e) { if (e.code === 'Escape' && this.win === 'report' && !G.on && e.target.tagName !== 'TEXTAREA') return this.title(); return o.key.call(this, e); },
    init(...a) { const r = o.init.apply(this, a); document.addEventListener('input', e => { if (e.target.id === 'rptxt') { this.rp.t = e.target.value; this.rp.msg = ''; const m = $('#rpmsg'); if (m) m.textContent = ''; } }); return r; },
  });
}
