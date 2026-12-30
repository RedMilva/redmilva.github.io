// Loggen: allt som visas i rutorna uppe på skärmen och raderna nere till vänster, så att inget går förlorat när en strid avbryter.
// G.lb = [{h, t:[rader], c, w}], h bara för rutorna. Rutorna sparas per hjälte i askheim-log, utseendet i askheim-logview.
'use strict';
const LB = {max:150, keep:60, key:'askheim-log', view:'askheim-logview', skip:/^(Walking to|You stop|You have arrived|Auto attack|Your bag is full|You cannot|You need|Not |There is no|Something is in the way|Something has noticed)/};
{
  const o = {}; for (const k of ['say', 'sys', 'start', 'save']) o[k] = G[k];
  const load = hid => { try { const d = JSON.parse(localStorage.getItem(LB.key)); return d && d.hid === hid && Array.isArray(d.l) ? d.l.filter(e => e && typeof e.h === 'string' && Array.isArray(e.t) && e.t.every(t => typeof t === 'string') && Number.isFinite(e.w)).slice(-LB.keep) : []; } catch (e) { return []; } };
  Object.assign(G, {
    lb:[], lbN:0,
    lbAdd(e) { e.w = Date.now(); this.lb.push(e); if (this.lb.length > LB.max) { const i = this.lb.findIndex(e => !e.h); this.lb.splice(i >= 0 && this.lb.filter(e => e.h).length <= LB.keep ? i : 0, 1); } this.lbN++; },
    say(t, c, ...r) { const x = o.say.call(this, t, c, ...r); if (!LB.skip.test(t)) { const l = this.lb[this.lb.length - 1]; if (l && !l.h && l.t[0] === t) { l.n = (l.n || 1) + 1; l.w = Date.now(); this.lbN++; } else this.lbAdd({t:[String(t)], c}); } return x; },
    sys(t, l, ...r) { const n = this.lbN, x = o.sys.call(this, t, l, ...r); this.lbAdd({h:String(this.mkH && l && this.mkH.includes(l[0]) ? 'Marked loot found' : t), t:(l || []).map(String)}); return x; },
    start(d) { const x = d.tst ? [] : load(d.hid); this.lb = x; this.lbN = 0; const r = o.start.call(this, d); return r; },
    save(...a) { const r = o.save.apply(this, a), p = this.p; if (p && p.hid && !p.tst) try { localStorage.setItem(LB.key, JSON.stringify({hid:p.hid, l:this.lb.filter(e => e.h).slice(-LB.keep)})); } catch (e) {} return r; },
  });
}
if (typeof UI !== 'undefined') {
  const o = {}; for (const k of ['init', 'act', 'refresh', 'w_menu', 'w_help']) o[k] = UI[k];
  const hm = w => new Date(w).toLocaleTimeString('en-GB', {hour:'2-digit', minute:'2-digit'});
  Object.assign(UI, {
    lbV:null,
    lbLoad() { let v = {}; try { v = JSON.parse(localStorage.getItem(LB.view)) || {}; } catch (e) {} this.lbV = {shut:!!v.shut, all:!!v.all}; },
    lbSave() { try { localStorage.setItem(LB.view, JSON.stringify(this.lbV)); } catch (e) {} },
    lbRows() { const l = G.lb.filter(e => this.lbV.all || e.h); return l.length ? l.map(e => e.h ? `<div class="lbh"><time>${hm(e.w)}</time><b>${esc(e.h)}</b>${e.t.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : `<div class="lbs"><time>${hm(e.w)}</time><span${/^#[0-9a-f]{3,8}$/i.test(e.c || '') ? ` style="color:${e.c}"` : ''}>${esc(e.t[0])}${e.n > 1 ? ` (${e.n})` : ''}</span></div>`).join('') : '<p class="mut">Finds, titles, bosses and news end up here.</p>'; },
    lbTabs() { return `<span class="lbt">${[[0, 'Important'], [1, 'All']].map(([v, n]) => `<button class="${+this.lbV.all === v ? 'on' : ''}" data-a="lbtab:${v}" aria-pressed="${+this.lbV.all === v}">${n}</button>`).join('')}</span>`; },
    lbDraw() {
      const e = $('#lbook'); if (!e) return; const mob = document.body.classList.contains('mob'), on = !mob && G.on && !!G.p; e.hidden = !on; const V = this.lbV, open = on && !V.shut; document.body.classList.toggle('lbon', open); document.body.classList.toggle('lball', open && V.all); if (!on) return;
      const n = G.lb.filter(e => e.h).length; if (V.shut) { const nw = G.lb.filter(e => e.h && e.w > (this.lbSeen || 0)).length, k = 'x' + nw; if (this.lbK === k) return; this.lbK = k; e.className = 'shut'; e.innerHTML = `<button class="b" data-a="lbshut" aria-expanded="false">Log${nw ? `<em>${nw}</em>` : ''}</button>`; return; }
      const k = `${G.lbN}.${G.p.hid}.${V.all}.${n}`; if (this.lbK === k) return; const was = e.querySelector('.lbl'), low = !was || was.scrollHeight - was.scrollTop - was.clientHeight < 24, top = was ? was.scrollTop : 0; this.lbK = k; e.className = ''; e.innerHTML = `<div class="lbb">${this.lbTabs()}<button class="lbx" data-a="lbshut" aria-expanded="true" aria-label="Minimize the log" title="Minimize">_</button></div><div class="lbl">${this.lbRows()}</div>`; const l = e.querySelector('.lbl'); l.scrollTop = low ? l.scrollHeight : top; this.lbSeen = Date.now();
    },
    w_log() { return this.box('Log', `${this.lbTabs()}<div class="lbw">${G.lb.length ? this.lbRows().split(/(?=<div class="lb[hs]">)/).reverse().join('') : this.lbRows()}</div>`); },
    refresh(...a) { const r = o.refresh.apply(this, a); this.lbDraw(); return r; },
    w_menu(...a) { const h = o.w_menu.apply(this, a); return this.mtab === 'world' ? h.replace(/<button class="b[^"]*" data-a="win:quests"[^>]*>.*?<\/button>/, m => m + btn('win:log', 'Log')) : h; },
    w_help(...a) { return o.w_help.apply(this, a).replace('</dl>', () => `<dt>Log</dt><dd>${document.body.classList.contains('mob') ? 'Everything you have found and heard is in the menu, under World' : 'Everything you have found and heard is in the lower left corner. Minimize it whenever you want'}</dd></dl>`); },
    act(a, e) {
      const [k, v] = a.split(':'); if (k === 'lbshut') { this.lbV.shut = !this.lbV.shut; this.lbSeen = Date.now(); this.lbK = null; this.lbSave(); snd('click'); return this.lbDraw(); }
      if (k === 'lbtab') { this.lbV.all = v === '1'; this.lbK = null; this.lbSave(); snd('click'); this.lbDraw(); const l = $('#lbook .lbl'); if (l) l.scrollTop = l.scrollHeight; if (this.win === 'log') this.render(); return; } return o.act.call(this, a, e);
    },
    init(...a) { this.lbLoad(); return o.init.apply(this, a); },
  });
}
