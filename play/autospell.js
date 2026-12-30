// Auto spells: håll in en spellknapp så används den av sig själv. p.asp = id på de spells som är på, valet ligger kvar.
// Rör aldrig monster som inte redan slåss, och sparar mana till den helande spellen om den också är på.
'use strict';
const ASP = {heal:.6, save:.45, big:24, step:.15, // helande under 60 % hälsa, räddande under 45 %. big = återhämtning från vilken en spell sparas till grupper, elitmonster och bossar
  r:{whirl:1, bstorm:2, slam:2, shout:3, nova:2, world:3, trap:3, deep1:4, reap1:2, root3:2, star4:6, root4:3, army:5, rage:3, ward:5, march:6}};
{
  const o = {}; for (const k of ['start', 'snap', 'tick']) o[k] = G[k];
  Object.assign(G, {
    aspOn(id) { return this.p.asp.includes(id); },
    aspSet(id, on = !this.aspOn(id)) {
      const p = this.p, s = SPELLS.find(s => s.id === id); if (!s || on === this.aspOn(id)) return; if (on) p.asp.push(id); else p.asp.splice(p.asp.indexOf(id), 1);
      snd('click'); this.say(`Auto ${s.n} ${on ? 'on' : 'off'}.`, on ? '#ffd35a' : '#c9b9a0'); this.dirty = true; this.save();
    },
    aspFoes() { const p = this.p; return this.mons.filter(m => m.hp > 0 && (m.aggro || m === p.tgt) && !this.untouchable(m) && cheb(m, p) <= 8); },
    aspWant(s, E) { // ska spellen användas just nu? E = fienderna som redan slåss
      const p = this.p, k = s.kind || s.id, hp = p.hp / p.mhp; if (s.heal) return hp < ASP.heal; if (!E.length) return false; if (k === 'endure1' || k === 'endure2') return hp < ASP.save && E.some(m => cheb(m, p) <= 5);
      const near = r => E.filter(m => cheb(m, p) <= r && this.map.los(p.x, p.y, m.x, m.y));
      if (k === 'raise') return p.way !== 'night' && (!this.dead.length || !!this.corpseNear(p, DEAD.reach) && this.serving().length < this.deadCap()); if (k === 'march') return this.dead.length > 0; if (k === 'souls' && (p.soul || 0) < 3) return false;
      if (k === 'roll' || k === 'blink') return near(1).length > 0;
      const t = s.tgt && p.tgt, l = s.tgt ? [t] : near(k === 'whirl' && p.k.free ? 2 : ASP.r[k] || 3); if (s.tgt && !t || !l.length) return false; if ((k === 'charge' || k === 'star3' && WTYPE[p.cls] === 'melee') && cheb(t, p) < 2 && k === 'charge') return false;
      return s.cd < ASP.big || l.some(m => m.d.boss || m.d.el) || (s.tgt ? E.filter(m => cheb(m, t) <= 2).length : l.length) > 1;
    },
    aspTick() {
      const p = this.p; if (!p.asp.length || p.hp <= 0 || p.act > 0 || p.cast || p.talk) return; const b = this.bar().filter(s => this.aspOn(s.id)).sort((x, y) => (y.heal || 0) - (x.heal || 0)); if (!b.length) return;
      const E = this.aspFoes(), keep = b[0].heal ? this.manaOf(b[0]) : 0;
      for (const s of b) {
        if ((p.cds[s.id] || 0) > 0 || p.mp < this.manaOf(s) + (s.heal ? 0 : keep)) continue; const was = p.tgt;
        if (s.tgt) { const r = s.rng || p.rng; if (!(E.includes(p.tgt) && this.canHit(p.tgt, r))) { const t = E.filter(m => this.canHit(m, r)).sort((a, b) => cheb(a, p) - cheb(b, p))[0]; if (!t) continue; p.tgt = t; } }
        const go = this.aspWant(s, E); if (p.tgt !== was && was) { const t = p.tgt; if (go) { this.cast(s.id); if (was.hp > 0) p.tgt = was; else p.tgt = t; return; } } if (go) { if (this.cast(s.id)) return; } p.tgt = was;
      }
    },
    tick(dt, ...a) { const r = o.tick.call(this, dt, ...a); if (this.on && !this.paused && this.p && (this.aspT = (this.aspT || 0) - dt) <= 0) { this.aspT = ASP.step; this.aspTick(); } return r; },
    start(d) { const l = (Array.isArray(d.asp) ? d.asp : []).filter((x, i, a) => a.indexOf(x) === i && SPELLS.some(s => s.id === x)); this.aspT = 0; o.start.call(this, {...d, asp:l}); this.p.asp = l; },
    snap() { const s = o.snap.call(this); s.asp = [...(this.p.asp || [])]; return s; },
  });
}
if (typeof UI !== 'undefined') {
  const skills = UI.w_skills, act = UI.act, help = UI.w_help, key = UI.key, HOLD = 450;
  Object.assign(UI, {
    aspH:null, // {id, t} medan en spellknapp hålls in. Raden ritas inte om då, annars försvinner knappen under fingret
    aspDown(id) { this.aspUp(); this.aspH = {id, t:setTimeout(() => { const h = this.aspH; this.aspH = null; if (h && G.on && !this.win && G.knows(SPELLS.find(s => s.id === id))) { G.aspSet(id); this.refresh(); } G.dirty = true; }, HOLD)}; $(`#hot [data-cd="${id}"]`)?.classList.add('hold'); },
    aspUp() { const h = this.aspH; if (!h) return null; clearTimeout(h.t); this.aspH = null; G.dirty = true; return h.id; },
    key(e) { const r = key.call(this, e); if (!e.repeat && G.on && !this.win && /^Digit[1-5]$/.test(e.code) && !/INPUT|TEXTAREA/.test(e.target.tagName) && !e.ctrlKey && !e.metaKey && !e.altKey) { const s = G.bar()[+e.code[5] - 1]; if (s) this.aspDown(s.id); } return r; },
    w_skills() {
      const b = G.bar(), row = `<div class="bar5 aspb">${b.map(s => `<button class="b ${G.aspOn(s.id) ? 'on' : ''}" data-a="asp:${s.id}" aria-pressed="${G.aspOn(s.id)}" aria-label="Auto ${s.n}">Auto ${G.aspOn(s.id) ? 'on' : 'off'}</button>`).join('')}</div><p class="mut">A skill on Auto is used for you when enemies are near. You can also hold its button while you play.</p>`;
      return skills.call(this).replace(/(<div class="bar5[^>]*>.*?<\/div>)/, (_, x) => x + row);
    },
    w_help() { return help.call(this).replace('<dt>Skills</dt>', `<dt>Auto skills</dt><dd>Hold ${this.touch ? 'a skill button' : 'a skill button or its number'} until it turns gold. The skill is then used for you when enemies are near. Healing waits until you are hurt. Hold again to turn it off</dd><dt>Skills</dt>`); },
    act(a, e) { const [k, v] = a.split(':'); if (k === 'asp') { G.aspSet(v); this.refresh(); return this.render(); } if (k === 'sp' && e && e.type === 'click' && e.detail > 0) return; return act.call(this, a, e); }, // tryck på spellknappen tas om hand nedan
  });
  // Spellen används när knappen släpps.
  let pid = null; document.addEventListener('pointerdown', e => { const b = e.button === 0 && e.target.closest('#hot [data-a^="sp:"]'); if (!b || !G.on || UI.win) return; SFX.unlock(); pid = e.pointerId; const s = SPELLS[+b.dataset.a.slice(3)]; if (s) UI.aspDown(s.id); });
  addEventListener('pointerup', e => { if (e.pointerId !== pid) return; pid = null; const id = UI.aspUp(); if (!id || !G.on || UI.win) return; const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('#hot [data-a^="sp:"]'); if (b && SPELLS[+b.dataset.a.slice(3)].id === id) UI.act('sp:' + SPELLS.findIndex(s => s.id === id)); });
  for (const n of ['pointercancel', 'blur']) addEventListener(n, () => { pid = null; UI.aspUp(); }); addEventListener('keyup', e => { if (/^Digit[1-5]$/.test(e.code)) UI.aspUp(); });
  TIPS.push({id:'asp', t:'Let a skill use itself', m:'Hold a skill button until it turns gold. The skill is then used for you when enemies are near. Hold it again to turn it off.', k:'Hold a skill button or its number until it turns gold. The skill is then used for you when enemies are near. Hold it again to turn it off.', on:p => p.lvl >= 5 && !G.mons.some(m => m.aggro), off:p => p.asp.length > 0});
}
