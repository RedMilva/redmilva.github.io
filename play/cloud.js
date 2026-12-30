// Sparningar som inte försvinner: en kopia på spelarens konto (testlänken), den förra hjälten i webbläsaren, och en sparkod att kopiera.
// Regel: en sparning skrivs aldrig över av en annan hjälte eller av en äldre version av samma hjälte.
'use strict';
const OLD_KEY = 'askheim-save-old', PUSH_T = 25000;
const newHid = () => 'h' + Date.now().toString(36) + Math.floor(performance.now() * 1000 % 1e9).toString(36);
const Cloud = {
  state:'off', col:null, all:new Map(), ses:newHid(), last:0, timer:0, busy:false, dirty:false, lvl:0, // state: off, wait, on, err
  async init() {
    if (!window.claude || !claude.use) return; this.state = 'wait'; this.show(); const late = setTimeout(() => { if (this.state === 'wait') { this.slow = true; this.show(); } }, 10000);
    try {
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]), id = db && user && await user.id(); if (!id) { this.state = 'off'; return this.show(); }
      this.col = db.collection('data/users/' + id);
      this.col.onSnapshot(s => { for (const d of s.docs) { if (d.id === 'account') { Acc.pull(d.data()); continue; } const v = this.read(d.data()); if (v) this.all.set(d.id, v); } Acc.tidy(this.col); if (!s.metadata.fromCache) { clearTimeout(late); this.state = 'on'; if (this.dirty) this.touch(); } this.show(); }, () => { this.state = 'err'; this.show(); });
    } catch (e) { this.state = 'err'; this.show(); }
  },
  read(d) { try { return d && typeof d.s === 'string' ? {save:checkSave(JSON.parse(d.s)), ses:d.ses, played:+d.played || 0} : null; } catch (e) { return null; } },
  show() { if (UI.win === 'title' || UI.win === 'code') { const t = $('#code'), v = t && t.value; UI.render(); if (v) $('#code').value = v; } },
  touch(now) { // sparas högst var 25:e sekund, och genast när man lämnar spelet eller går upp i level
    this.dirty = true; if (this.state !== 'on') return; const w = now ? 0 : Math.max(0, PUSH_T - (Date.now() - this.last)); if (this.timer && !now) return; clearTimeout(this.timer); this.timer = setTimeout(() => { this.timer = 0; this.push(); }, w);
  },
  async push() {
    if (this.busy) { this.again = true; return; } const p = G.p; if (!this.dirty || this.state !== 'on' || !p || p.played < 20) return; this.busy = true; this.last = Date.now();
    try {
      const o = G.snap(), ref = this.col.doc(o.hid), q = await ref.get(); if (q.metadata.fromCache) return; const r = q.exists && this.read(q.data());
      if (r && r.ses !== this.ses && r.played > o.played + 1) { // samma hjälte har spelats längre på en annan enhet: behåll båda
        this.all.set(o.hid, r); if (G.p === p) { p.hid = newHid(); G.sys('Two versions of this hero', ['Your account has a version that is further along.', 'Both are kept. You find the other one on the title screen.']); this.again = true; } return;
      }
      this.dirty = false; await ref.set({v:1, s:JSON.stringify(o), name:o.name, lvl:o.lvl, played:o.played, at:Date.now(), ses:this.ses}); this.all.set(o.hid, {save:o, ses:this.ses, played:o.played}); this.fail = 0;
    } catch (e) { this.dirty = true; this.fail = (this.fail || 0) + 1; if (e && ['revoked', 'not_granted', 'capability_disabled', 'capability_removed', 'quota_exceeded'].includes(e.code)) this.state = 'err'; }
    finally { this.busy = false; if (this.again) { this.again = false; this.touch(true); } }
  },
  // Alla hjältar som går att fortsätta med, senast spelad först. Finns samma hjälte på flera ställen vinner den som kommit längst
  heroes() {
    const m = new Map(), add = s => { if (!s) return; const k = s.hid || 'local', o = m.get(k); if (!o || (s.played || 0) > (o.played || 0)) m.set(k, s); };
    add(G.hasSave()); try { add(checkSave(JSON.parse(localStorage.getItem(OLD_KEY)))); } catch (e) {} for (const v of this.all.values()) add(v.save); return [...m.values()].sort((a, b) => (b.seen || 0) - (a.seen || 0));
  },
  note() { return this.state === 'on' ? 'Your heroes are saved on your account.' : this.state === 'wait' ? this.slow ? 'Your account cannot be reached yet. Heroes saved there will show up here.' : 'Looking for heroes saved on your account…' : window.claude ? 'Saved in this browser only. Keep a save code as a backup.' : 'Saved on this device.'; },
};
// Kastar fel om sparningen inte går att lita på. Koder kan komma från vem som helst
function checkSave(s) {
  const bad = () => { throw Error('save'); }, it = i => i === null || i && typeof i === 'object' && Object.hasOwn(ITEMS, i.id); if (!s || typeof s !== 'object' || Array.isArray(s) || !Object.hasOwn(CLASSES, s.cls) || typeof s.name !== 'string' || !(Number.isInteger(s.lvl) && s.lvl >= 1 && s.lvl < 1000) || !Array.isArray(s.inv) || !s.eq || !s.at) bad();
  if (!s.inv.every(i => i && it(i)) || !Object.values(s.eq).every(it) || !(s.vault || []).every(it) || !['x', 'y', 'xp', 'gold'].every(k => Number.isFinite(s[k]))) bad(); if (s.hid !== undefined && !/^h[a-z0-9]{4,40}$/.test(s.hid)) bad();
  const walk = (o, d, pet) => { if (d > 12) bad(); for (const [k, v] of Object.entries(o)) { if (/[<>"'&]/.test(k)) bad(); if (typeof v === 'string') { if (k !== 'name' && !(pet && k === 'n') && /[<>"&]/.test(v) || v.length > 60) bad(); } else if (v && typeof v === 'object') walk(v, d + 1, pet || k === 'pets'); } }; walk(s, 0); s.name = s.name.slice(0, 14); if (typeof TEST_KEY === 'undefined') delete s.tst; return s; // utan testläget (spelarnas version) är en testhjälte en vanlig hjälte
}
// ---------- Sparkoden: ASK1-kontrollsumma-innehåll ----------
const SaveCode = {
  sum(t) { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0).toString(36); },
  async pipe(b, s) { return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer()); },
  async make(o) { const t = JSON.stringify(o); let b = new TextEncoder().encode(t), v = 0; try { b = await this.pipe(b, new CompressionStream('deflate-raw')); v = 1; } catch (e) {} let s = ''; for (const c of b) s += String.fromCharCode(c); return `ASK${v}-${this.sum(t)}-${btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`; },
  async read(c) { const m = /^ASK([01])-([a-z0-9]+)-([\w-]+)$/.exec(c.replace(/\s+/g, '')); if (!m || m[3].length > 4e5) throw Error('code'); const s = atob(m[3].replace(/-/g, '+').replace(/_/g, '/')); let b = Uint8Array.from(s, c => c.charCodeAt(0)); if (m[1] === '1') b = await this.pipe(b, new DecompressionStream('deflate-raw')); const t = new TextDecoder().decode(b); if (this.sum(t) !== m[2]) throw Error('code'); return checkSave(JSON.parse(t)); },
};
const localSave = G.save;
Object.assign(G, {
  save() {
    if (!this.p) return; const o = this.hasSave(), p = this.p; // en annan hjälte på platsen flyttas undan i stället för att skrivas över
    if (o && o.hid !== p.hid && !(!o.hid && o.name === p.name && o.cls === p.cls && (o.played || 0) <= p.played) && (o.played || 0) > 20) try { localStorage.setItem(OLD_KEY, JSON.stringify(o)); } catch (e) {}
    localSave.call(this); const up = p.lvl !== Cloud.lvl; Cloud.lvl = p.lvl; Cloud.touch(up);
  },
  load(hid) { const l = Cloud.heroes(), s = hid ? l.find(s => (s.hid || 'local') === hid) : l[0]; if (!s) return false; this.start(JSON.parse(JSON.stringify(s))); this.save(); return true; },
});
Object.assign(UI, {
  heroLine(s) { return `${esc(s.name)}, ${s.evo1 ? evoOf(s) : s.way ? PATHS[s.way].n : CLASSES[s.cls].n}, level ${+s.lvl}`; },
  w_code() {
    const s = this.imp, play = G.p && this.codeMade; return this.box('Save code', s ? `<p>This code holds <b>${this.heroLine(s)}</b>.</p><p class="mut">${G.p || Cloud.heroes().length ? 'Your current hero is kept and stays on the title screen.' : ''}</p>` :
      (play ? `<p>Copy this code and keep it somewhere safe, such as your notes. It brings ${esc(G.p.name)} back exactly as now, on this device or any other.</p><textarea id="mycode" class="code" readonly aria-label="Your save code">${this.codeMade}</textarea><div class="cbtn">${btn('codecopy', this.copied || 'Copy code', 'go')}</div>` : '') + `<h3>Use a code</h3><p class="mut">Paste a code from another device.</p><textarea id="code" class="code" aria-label="Paste a save code" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ASK1-"></textarea>${this.codeBad ? '<p class="bad" role="alert">That code does not work. Make sure you copied all of it.</p>' : ''}<div class="cbtn">${btn('coderead', 'Use code')}</div><p class="mut">${Cloud.note()}</p>`,
      s ? btn('codeno', 'Back') + btn('codeyes', 'Play this hero', 'go') : btn(G.on ? 'win:menu' : 'close:title', 'Back'));
  },
  async code(k) {
    if (k === 'code') { this.imp = this.codeBad = this.copied = null; this.codeMade = null; if (G.on && G.p) { G.save(); this.codeMade = await SaveCode.make(G.snap()); } this.open('code'); }
    if (k === 'codecopy') { const t = $('#mycode'); try { await navigator.clipboard.writeText(this.codeMade); this.copied = 'Copied'; } catch (e) { t.focus(); t.select(); t.setSelectionRange(0, t.value.length); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} this.copied = ok ? 'Copied' : 'Select the code and copy it'; } const b = $('[data-a=codecopy]'); if (b) b.textContent = this.copied; }
    if (k === 'coderead') { const v = $('#code').value; try { this.imp = await SaveCode.read(v); this.codeBad = false; } catch (e) { this.imp = null; this.codeBad = true; } if (this.win === 'code') { this.render(); if (this.codeBad) $('#code').value = v; } }
    if (k === 'codeno') { this.imp = null; this.render(); }
    if (k === 'codeyes') {
      const s = this.imp, b = Cloud.heroes().find(h => h.hid && h.hid === s.hid), back = G.p && G.snap(); if (!s) return; if (G.p) G.save(); if (b && (b.played || 0) > (s.played || 0) + 1) s.hid = newHid(); // en äldre kopia blir en egen hjälte
      try { G.start(s); G.snap(); } catch (e) { if (back) G.start(back); G.on = false; this.imp = null; this.codeBad = true; return this.render(); } this.imp = null; this.sq = []; G.save(); this.close();
    }
  },
});
