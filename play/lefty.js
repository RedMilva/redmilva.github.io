'use strict';
// ---------- Vänsterhänt läge: hela spelplanen speglas. Mobil: knapparna till vänster, styrspaken till höger. Dator: panelen till vänster, och tangenter till höger på tangentbordet ----------
const HAND_KEY = 'askheim-hand', HAND_K = {Digit6:'Digit1', Digit7:'Digit2', Digit8:'Digit3', Digit9:'Digit4', Digit0:'Digit5', Comma:'KeyQ', Period:'KeyE', Slash:'Tab', Enter:'Space'}, HAND_T = {1:'6', 2:'7', 3:'8', 4:'9', 5:'0', Q:',', E:'.'};
if (typeof UI !== 'undefined') {
  const o = {}; for (const k of ['layout', 'w_menu', 'w_help', 'act', 'key', 'refresh']) o[k] = UI[k];
  Object.assign(UI, {
    handLoad() { let v = 0; try { v = localStorage.getItem(HAND_KEY) === '1' ? 1 : 0; } catch (e) {} this.lefty = v; },
    joySide(x) { return this.lefty ? x > innerWidth * .5 : x < innerWidth * .5; },
    layout() { if (this.lefty === undefined) this.handLoad(); document.body.classList.toggle('lefty', !!this.lefty); return o.layout.call(this); },
    w_menu() { const h = o.w_menu.call(this); return this.mtab === 'set' ? h.replace('<h3>', () => `<h3>Main hand</h3>${this.segs('hand', [[0, 'Right-handed'], [1, 'Left-handed']], this.lefty ? 1 : 0, 'jt')}<p class="mut">${this.touch ? 'Left-handed puts the buttons on the left and the movement thumb on the right.' : 'Left-handed moves the panel to the left. Move with the arrow keys, use skills with 6 to 0, potions with comma and period, and attack with Enter. The usual keys still work.'}</p><h3>`) : h; },
    w_help() { const h = o.w_help.call(this); return !this.lefty ? h : this.touch ? h.replace('in the lower left', 'in the lower right') : h.replace('<dl class="keys">', '<p class="mut">Left-handed: arrow keys to move, 6 to 0 for skills, comma and period for potions, slash for the next target, Enter to attack.</p><dl class="keys">'); },
    act(a, e) { const [k, v] = a.split(':'); if (k !== 'hand') return o.act.call(this, a, e); this.lefty = +v ? 1 : 0; try { localStorage.setItem(HAND_KEY, String(this.lefty)); } catch (x) {} snd('click'); this.layout(); View.resize?.(); G.dirty = true; this.refresh(); return this.render(); },
    key(e) { const c = this.lefty && G.on && !this.win && !/INPUT|TEXTAREA|BUTTON/.test(e.target.tagName) && HAND_K[e.code]; if (!c) return o.key.call(this, e); e.preventDefault(); return o.key.call(this, {code:c, key:e.key, target:e.target, repeat:e.repeat, ctrlKey:e.ctrlKey, metaKey:e.metaKey, altKey:e.altKey, preventDefault() {}}); },
    refresh(...a) { o.refresh.apply(this, a); const l = !!this.lefty; for (const k of document.querySelectorAll('#hot kbd')) { if (l && HAND_T[k.textContent]) { k.dataset.k = k.textContent; k.textContent = HAND_T[k.textContent]; } else if (!l && k.dataset.k) { k.textContent = k.dataset.k; delete k.dataset.k; } } },
  });
  const t = typeof TIPS !== 'undefined' && TIPS.find(t => t.id === 'move'); if (t) { const m = t.m; Object.defineProperty(t, 'm', {get:() => UI.lefty ? m.replace('lower left', 'lower right') : m}); }
  addEventListener('keyup', e => { const c = UI.lefty && HAND_K[e.code]; if (!c) return; if (/^Digit/.test(c)) UI.aspUp(); if (c === 'Space') UI.release(); UI.keys.delete(c); });
}
