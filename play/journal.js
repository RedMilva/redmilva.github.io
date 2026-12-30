// Journalen: alla memories, loggar och ekon i fyra kapitel. Lästa går att läsa om, resten visar var de finns och kan följas med pilen.
'use strict';
const JR = [
  {n:'The Frozen Ruins', c:'What burned the world, and who gave the order.', a:0, b:8, t:'logs'},
  {n:'The Ashen Coast', c:'Those who fled the fire, and what they found in the sea.', a:8, b:14, t:'logs2'},
  {n:'The Lantern', c:'The ship that left in the dark, and what it carried.', a:14, b:21, t:'logs3'},
  {n:'The Shattered Worlds', c:'Who built it all, and why.', a:ECHO0, b:ECHO0 + 10, t:'echo'},
];
{
  const o = {}; for (const k of ['folSpec', 'build', 'readNote']) o[k] = G[k];
  Object.assign(G, {
    build(...a) { const r = o.build.apply(this, a); this.jrAt = {}; for (const [id, M] of Object.entries(this.maps)) if (id !== 'world' && id !== 'dun') for (const q of M.notes || []) this.jrAt[q.i] = {map:id, x:q.x, y:q.y}; return r; },
    jrOn() { return this.p.notes.length > 0 || this.opened().some(id => (this.maps[id].notes || []).length > 0); },
    jrSpot(i) { const q = this.jrAt[i]; return q && this.opened().includes(q.map) ? q : null; },
    folSpec(f = this.p.fol) { if (!f || f.k !== 'note') return o.folSpec.call(this, f); const i = +f.i, q = !this.p.notes.includes(i) && this.jrSpot(i); return q ? {t:i >= ECHO0 ? 'Page' : i > 13 ? 'Log' : 'Memory', s:this.maps[q.map].n, at:q} : null; },
    readNote(q) { const p = this.p; if (p.fol && p.fol.k === 'note' && +p.fol.i === q.i) { p.fol = null; if (this.goT && this.goT.id === 'fol') this.goStop(); this.dirty = true; } return o.readNote.call(this, q); },
  });
}
if (typeof UI !== 'undefined') {
  const o = {}; for (const k of ['act', 'w_menu', 'w_note', 'questMore']) o[k] = UI[k];
  const found = () => [...G.p.notes].filter(i => NOTES[i]).sort((a, b) => a - b);
  Object.assign(UI, {
    jrWhere(i) { // var en som saknas finns
      if (i >= ECHO0 && i < ECHO0 + 10) return G.swOpen() || G.p.sw ? `In a world at distance ${ECHO_D[i - ECHO0]}` : 'Beyond the Star Map of the Lantern'; const q = G.jrAt[i], M = q && G.maps[q.map]; return !M ? 'Somewhere out there' : G.jrSpot(i) ? M.n : `${M.n}, which you cannot reach yet`;
    },
    w_journal() {
      const p = G.p, l = found(), i = this.data;
      if (Number.isInteger(i) && l.includes(i)) { const at = l.indexOf(i), go = (n, t) => btn(n === undefined ? 'none' : 'jr:' + n, t, n === undefined ? 'no' : ''); return this.box(NOTES[i].t, `<p class="mut">${JR.find(c => i >= c.a && i < c.b).n}</p><p class="note">${NOTES[i].d}</p><p class="mut">${at + 1} of ${l.length} found.</p>`, btn('jr:all', 'Journal') + go(l[at - 1], 'Previous') + go(l[at + 1], 'Next')); }
      return this.box('Journal', `<p class="mut">${l.length} of ${G.noteN()} found. Walk onto a glowing crystal to read it.</p>${JR.filter(c => !c.if || c.if()).map(c => {
        const n = l.filter(i => i >= c.a && i < c.b).length, t = TITLES.find(t => t.id === c.t), got = p.titles.includes(c.t), nr = []; for (let i = c.a; i < c.b; i++) nr.push(i); const from = c.t === 'logs2' && l.filter(i => i < 8).length < 8 ? ', together with those from the Frozen Ruins' : '';
        return `<section class="jrc"><h3>${c.n}<em class="${n === nr.length ? 'ok' : ''}">${n} of ${nr.length}</em></h3><p class="mut">${c.c}</p><p class="${got ? 'up' : ''}">${got ? 'Title earned' : 'Find them all' + from}: <b>${t.n}</b>, +${t.at.main} ${ATTR[MAIN[p.cls]].n}</p><div class="mem">${nr.map(i => l.includes(i) ? `<button class="b" data-a="jr:${i}">${NOTES[i].t}</button>` : `<div class="jrq"><span>${NOTES[i].t.split(':')[0]}<small>${this.jrWhere(i)}</small></span>${this.folBtn('note', i)}</div>`).join('')}</div></section>`;
      }).join('')}`);
    },
    w_note(...a) { return o.w_note.apply(this, a).replace(/<div class="foot">/, m => m + btn('jr:all', 'Journal')); },
    w_menu(...a) { const h = o.w_menu.apply(this, a); return this.mtab === 'world' && G.jrOn() ? h.replace(/<button class="b[^"]*" data-a="win:quests"[^>]*>.*?<\/button>/, m => m + btn('win:journal', `Journal<small>${found().length} of ${G.noteN()}</small>`)) : h; },
    questMore(...a) { return o.questMore.apply(this, a).replace(/<h3>Memories, .*?<\/h3><div class="mem">.*?<\/div>/s, () => `<h3>Journal</h3><p>${found().length} of ${G.noteN()} memories found.</p>${btn('win:journal', 'Open your journal')}`); },
    act(a, e) { const [k, v] = a.split(':'); if (k === 'jr') { snd('click'); this.open('journal', v === 'all' ? null : +v); return; } return o.act.call(this, a, e); },
  });
}
