// Raden med aktiva bonusar: små bilder med tiden kvar, uppe till höger på datorn och bredvid porträttet på mobilen. Peka eller tryck för vad den gör.
'use strict';
const BUFF_MAX = 12, buffTime = s => s >= 5400 ? Math.round(s / 3600) + 'h' : s >= 100 ? Math.ceil(s / 60) + 'm' : Math.max(1, Math.ceil(s)) + 's';
Object.assign(G, {
  buffs() { // [{i:id, s:bild, n:namn, d:text, t:sekunder kvar, k:'bad' | 'long' | ''}] med det som snart tar slut först
    const p = this.p, l = [], sp = id => SPELLS.find(s => s.id === id), add = (i, s, n, d, t, k = '') => { if (t > 0) l.push({i, s, n, d, t, k}); }, skill = (id, t) => { const s = sp(id); if (s) add(id, s.icon, s.n, s.d, t); };
    skill('rage', p.rage); skill('bstorm', p.bst); skill('march', p.march); skill('wings', p.wings); skill('bulw', p.bulw);
    if (p.aeg > 0) skill('aegis', p.aeg); else if (p.ward > 0) add('ward', 'gui/spells/air/deflect_missiles', 'Shield', `Takes the next ${Math.round(p.ward).toLocaleString('en-US')} damage for you.`, p.wardT || 1);
    for (const [k, t] of [['endure1', p.stand], ['endure2', p.undy], ['reap2', p.reap], ['town1', p.watch], ['town2', p.hearth]]) if (t > 0) { const q = SPELLS.find(s => s.kind === k && s.cls === p.cls); if (q) add(k, q.icon, q.n, q.d, t); }
    if (p.fr > 0 && p.k.frenzy) add('fr', 'gui/spells/enchantment/haste', `Frenzy ${p.fr}`, `You attack ${Math.round(p.fr * p.k.frenzy)}% faster. Every kill adds to it.`, p.frT);
    add('poison', 'gui/spells/poison/poison_arrow', 'Poisoned', 'You lose health until it wears off.', p.poison, 'bad'); add('slow', 'gui/spells/ice/freeze', 'Slowed', 'You move slower.', p.slow, 'bad');
    if (p.elx) { const d = ITEMS[p.elx.id]; add('elx', d.icon, d.n, d.d + '.', p.elx.t, 'long'); } if (p.meal && DISH[p.meal.id]) { const d = DISH[p.meal.id]; add('meal', d.icon, d.n, d.t + '.', p.meal.t, 'long'); }
    if (p.rst > 0) add('rst', 'item/food/bread_ration', 'Rested', `+${RST.xp}% XP from monsters.`, p.rst, 'long'); if (p.sg && p.sg.th > 0) add('thanks', 'item/misc/misc_box', 'A grateful town', `Emberhold sells ${Math.round(SG.thank.price * 100)}% cheaper and you get ${SG.thank.xp}% more XP.`, p.sg.th, 'long');
    const N = NIGHT, c = p.clk || 0; if (this.nightOut() && c < N.len - N.dawn) { const b = !!(p.nt && p.nt.blood), pc = x => Math.round((x - 1) * 100); add('night', b ? MONSTERS.varn.s : 'mon/undead/shadow', b ? 'Blood Moon' : 'Night', b ? 'The best loot there is, and monsters that never stop coming.' : `Monsters outdoors hit harder, but give ${pc(N.xp)}% more XP and ${pc(N.gold)}% more gold.`, N.len - N.dawn - c, b ? 'bad' : 'long'); }
    const o = {'':0, bad:1, long:2}; return l.sort((a, b) => o[a.k] - o[b.k] || a.t - b.t).slice(0, BUFF_MAX);
  },
});
if (typeof UI !== 'undefined') {
  const frame = UI.frame, tip = UI.tip, init = UI.init;
  Object.assign(UI, {
    init(...a) { $('#stage').insertAdjacentHTML('beforeend', '<div id="buffs" role="list" aria-label="Active bonuses" hidden></div>'); return init.apply(this, a); },
    frame(...a) {
      const r = frame.apply(this, a), e = $('#buffs'); if (!e) return r; const l = G.on && G.p && G.p.hp > 0 ? G.buffs() : [], sig = l.map(b => b.i + b.n + b.k).join(); e.hidden = !l.length;
      if (sig !== this.bfSig) { this.bfSig = sig; e.innerHTML = l.map(b => `<i class="bf ${b.k}" role="listitem" data-t="buff:${b.i}" aria-label="${esc(b.n)}">${ic(b.s, 26)}<b></b></i>`).join(''); } l.forEach((b, i) => { const q = e.children[i].lastElementChild, t = buffTime(b.t); if (q.textContent !== t) q.textContent = t; }); return r;
    },
    buffInfo(id) { const b = G.buffs().find(b => b.i === id); return b && [b.n, b.k === 'bad' ? '#ff8a75' : '#ffe08a', b.d, b.t >= 100 ? `${Math.ceil(b.t / 60)} minutes left.` : `${Math.ceil(b.t)} ${Math.ceil(b.t) > 1 ? 'seconds' : 'second'} left.`]; },
  });
}
