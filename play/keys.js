// Egna tangenter på datorn, även musens extraknappar. Spelets alla lyssnare arbetar med fasta koder (KeyM, Space och så vidare).
// Här översätts det man trycker på till den fasta koden innan någon annan ser det. Sparas per enhet i askheim-keys = {<fast kod>:[<vald kod>, <text>]}.
'use strict';
const KB_KEY = 'askheim-keys', KB = [
  ['Moving', [['KeyW', 'Up'], ['KeyS', 'Down'], ['KeyA', 'Left'], ['KeyD', 'Right']]],
  ['Fighting', [['Space', 'Attack'], ['Tab', 'Next target'], ['Digit1', 'Skill 1'], ['Digit2', 'Skill 2'], ['Digit3', 'Skill 3'], ['Digit4', 'Skill 4'], ['Digit5', 'Skill 5'], ['KeyR', 'Swap skill set'], ['KeyQ', 'Health potion'], ['KeyE', 'Mana potion'], ['KeyT', 'Scroll of Return'], ['KeyF', 'Pick up loot']]],
  ['Windows', [['KeyI', 'Inventory'], ['KeyM', 'Map'], ['KeyG', 'Search'], ['KeyC', 'Character'], ['KeyK', 'Talents'], ['KeyL', 'Quests'], ['KeyY', 'Today'], ['KeyU', 'Bosses'], ['KeyN', 'Bounties'], ['KeyB', 'Collection'], ['KeyV', 'Emberhold'], ['KeyP', 'Companion'], ['KeyJ', 'Professions'], ['KeyH', 'Help']]],
  ['View', [['NumpadAdd', 'Zoom in'], ['NumpadSubtract', 'Zoom out']]],
], KB_ALL = KB.flatMap(g => g[1].map(a => a[0])), KB_NAME = Object.fromEntries(KB.flatMap(g => g[1]));
const KB_NO = /^(Escape|Arrow|Control|Alt|Meta|OS|F(5|11|12)$|ContextMenu|Unidentified|$)/, KB_MOUSE = {1:'Mouse3', 3:'Mouse4', 4:'Mouse5'};
const kbText = (c, key) => ({Space:'Space', Tab:'Tab', Enter:'Enter', NumpadEnter:'Num Enter', NumpadAdd:'Num +', NumpadSubtract:'Num -', NumpadMultiply:'Num *', NumpadDivide:'Num /', NumpadDecimal:'Num .', ShiftLeft:'Left Shift', ShiftRight:'Right Shift', CapsLock:'Caps Lock', Backspace:'Backspace'})[c] || (/^Mouse/.test(c) ? 'Mouse ' + c[5] : /^Numpad\d/.test(c) ? 'Num ' + c[6] : /^Digit/.test(c) ? c[5] : key && key.length === 1 && key.trim() ? key.toUpperCase() : /^Key/.test(c) ? c[3] : c.replace(/([a-z])([A-Z])/g, '$1 $2'));
if (typeof UI !== 'undefined') {
  const o = {}; for (const k of ['init', 'refresh', 'w_menu', 'w_help', 'act', 'open', 'close', 'render']) o[k] = UI[k];
  Object.assign(UI, {
    kb:{}, kbBack:{}, kbWait:null,
    kbLoad() { let d = {}; try { d = JSON.parse(localStorage.getItem(KB_KEY)) || {}; } catch (e) {} const m = {}, used = new Set(); for (const c of KB_ALL) { const v = d[c]; if (Array.isArray(v) && typeof v[0] === 'string' && typeof v[1] === 'string' && !KB_NO.test(v[0]) && v[0] !== c && !used.has(v[0])) { m[c] = [v[0].slice(0, 20), v[1].slice(0, 14)]; used.add(v[0]); } } for (const c of KB_ALL) if (!m[c] && used.has(c)) { /* en ny handling i en uppdatering kan ha en tangent som redan är vald: då får den tangenten som blev ledig */ const t = KB_ALL.find(x => m[x] && m[x][0] === c); if (used.has(t)) { this.kb = {}; return this.kbMake(); } m[c] = [t, kbText(t)]; used.add(t); } this.kb = m; this.kbMake(); },
    kbMake() { this.kbBack = Object.fromEntries(Object.entries(this.kb).map(([c, v]) => [v[0], c])); },
    kbSave() { this.kbMake(); try { if (Object.keys(this.kb).length) localStorage.setItem(KB_KEY, JSON.stringify(this.kb)); else localStorage.removeItem(KB_KEY); } catch (e) {} },
    kbOf(c) { return this.kb[c] ? this.kb[c][0] : c; }, kbLabel(c) { return this.kb[c] ? this.kb[c][1] : kbText(c); },
    kbSet(c, phys, text) { // två handlingar byter tangent med varandra om den redan används, så att ingen blir utan
      const was = [this.kbOf(c), this.kbLabel(c)], other = KB_ALL.find(x => x !== c && this.kbOf(x) === phys), put = (x, v) => { if (v[0] === x) delete this.kb[x]; else this.kb[x] = v; }; put(c, [phys, text]); if (other) put(other, was); this.kbSave(); return other || null;
    },
    // Vad ett tryck betyder: den fasta koden, null när tangenten har flyttats bort, eller undefined när inget är ändrat
    kbSee(code) { const c = this.kbBack[code]; return c || (this.kb[code] ? null : undefined); },
    kbSend(type, c, e) { const ev = new KeyboardEvent(type, {code:c, key:'', repeat:!!e.repeat, shiftKey:e.shiftKey, bubbles:true, cancelable:true}); ev.kbx = 1; (e.target && e.target.dispatchEvent && document.contains(e.target) ? e.target : document.body).dispatchEvent(ev); },
    kbTake(code, key) { // svaret på "Press a key"
      const c = this.kbWait; if (code === 'Escape') { this.kbWait = null; this.kbMsg = ''; return this.render(); } if (KB_NO.test(code)) { this.kbMsg = 'That key is used by the game or by Windows. Try another one.'; return this.render(); }
      this.kbWait = null; const t = kbText(code, key), other = this.kbSet(c, code, t); this.kbMsg = other ? `${KB_NAME[c]} is now ${t}. ${KB_NAME[other]} moved to ${this.kbLabel(other)}.` : `${KB_NAME[c]} is now ${t}.`; snd('equip'); this.render(); this.refresh();
    },
    kbKey(e, down) {
      if (e.kbx) return; const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); }; if (this.kbWait) { stop(); if (down && !e.repeat) this.kbTake(e.code, e.key); return; }
      if (/INPUT|TEXTAREA/.test(e.target.tagName || '') || e.ctrlKey || e.metaKey || e.altKey || this.win && /^(Space|Tab|Enter)$/.test(e.code)) return; const c = this.kbSee(e.code); if (c === undefined) return; stop(); if (c) this.kbSend(down ? 'keydown' : 'keyup', c, e);
    },
    kbMouse(e, down) { const code = KB_MOUSE[e.button]; if (!code) return; const c = this.kbBack[code]; if (!this.kbWait && !c) return; e.preventDefault(); e.stopImmediatePropagation(); if (this.kbWait) { if (down) this.kbTake(code); return; } if (!/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) this.kbSend(down ? 'keydown' : 'keyup', c, {target:document.body, shiftKey:e.shiftKey}); },
    init(...a) {
      this.kbLoad(); addEventListener('keydown', e => this.kbKey(e, true), true); addEventListener('keyup', e => this.kbKey(e, false), true); addEventListener('mousedown', e => this.kbMouse(e, true), true); addEventListener('mouseup', e => this.kbMouse(e, false), true);
      addEventListener('pointerdown', e => { if (KB_MOUSE[e.button] && (this.kbWait || this.kbBack[KB_MOUSE[e.button]])) e.stopImmediatePropagation(); }, true); addEventListener('auxclick', e => { if (KB_MOUSE[e.button]) e.preventDefault(); }, true); return o.init.apply(this, a);
    },
    // Texterna på knapparna längst ner följer med
    refresh(...a) { const l = [...document.querySelectorAll('kbd[data-kb]')]; for (const k of l) { k.textContent = k.dataset.kb; delete k.dataset.kb; } o.refresh.apply(this, a); if (!Object.keys(this.kb).length) return; const m = {Space:'Space', Q:'KeyQ', E:'KeyE', T:'KeyT', R:'KeyR', I:'KeyI', 1:'Digit1', 2:'Digit2', 3:'Digit3', 4:'Digit4', 5:'Digit5'}; for (const k of document.querySelectorAll('#hot kbd,#mapbox kbd')) { const c = m[k.dataset.k || k.textContent]; if (c && this.kb[c]) { k.dataset.kb = k.textContent; k.textContent = this.kbLabel(c); } } },
    // ---------- Fönstret ----------
    w_keys() {
      const w = this.kbWait; return this.box('Keys', `<p class="mut">${w ? `Press the key or mouse button you want for <b>${KB_NAME[w]}</b>. Esc leaves it as it was.` : 'Click a key to change it. The side buttons and the wheel button of your mouse work too. The arrow keys always move you, and Esc always opens the menu.'}</p>${this.kbMsg ? `<p class="up kbm" role="status">${esc(this.kbMsg)}</p>` : ''}${KB.map(([n, l]) => `<h3>${n}</h3><div class="kbs">${l.map(([c, t]) => `<div><span>${t}</span><button class="b ${w === c ? 'go' : this.kb[c] ? 'on' : ''}" data-a="kb:${c}" aria-label="${t}: ${esc(this.kbLabel(c))}">${w === c ? 'Press a key' : esc(this.kbLabel(c))}</button></div>`).join('')}</div>`).join('')}`, btn(Object.keys(this.kb).length ? 'kbreset' : 'none', 'Reset all', Object.keys(this.kb).length ? '' : 'no') + btn('close', 'Close', 'go'));
    },
    w_menu() { const h = o.w_menu.call(this); return (this.mtab || 'hero') === 'set' && !this.touch ? h.replace(/<button class="b[^"]*" data-a="win:help"/, m => btn('win:keys', 'Keys') + m) : h; },
    w_help() { const h = o.w_help.call(this); if (this.touch) return h; return h.replace('<dl class="keys">', () => `${Object.keys(this.kb).length ? '<p class="mut">You have changed some keys. The list below shows the usual ones.</p>' : ''}<div class="all">${btn('win:keys', 'Change keys')}</div><dl class="keys">`); },
    open(w, d) { this.kbWait = null; this.kbMsg = ''; return o.open.call(this, w, d); }, close(...a) { this.kbWait = null; return o.close.apply(this, a); },
    act(a, e) {
      const [k, v] = a.split(':'); if (this.kbWait && k !== 'kb') this.kbWait = null; if (k === 'kb') { if (!KB_NAME[v]) return; const y = $('#win .body').scrollTop; this.kbWait = this.kbWait === v ? null : v; this.kbMsg = ''; snd('click'); this.render(); $('#win .body').scrollTop = y; document.activeElement?.blur?.(); return; }
      if (k === 'kbreset') { this.kb = {}; this.kbSave(); this.kbMsg = 'All keys are back to normal.'; snd('click'); this.refresh(); return this.render(); } return o.act.call(this, a, e);
    },
    render(...a) { const y = this.win === 'keys' && $('#win .body') ? $('#win .body').scrollTop : 0, r = o.render.apply(this, a); if (y && this.win === 'keys' && $('#win .body')) $('#win .body').scrollTop = y; return r; },
  });
  // Tipsen säger den tangent som gäller nu
  for (const t of TIPS) if (typeof t.k === 'string') { const k = t.k, m = [...k.matchAll(/\b(press|Press|Hold|hold) (Space|[A-Z1-5])\b/g)]; if (m.length) Object.defineProperty(t, 'k', {get:() => k.replace(/\b(press|Press|Hold|hold) (Space|[A-Z1-5])\b/g, (_, a, b) => `${a} ${UI.kbLabel(b === 'Space' ? b : (/\d/.test(b) ? 'Digit' : 'Key') + b)}`)}); }
}
