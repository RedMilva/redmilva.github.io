// Peka på (mus) eller tryck på (pekskärm) ett material i en kostnad: vad det heter, hur mycket hjälten har och var det finns.
'use strict';
if (typeof UI !== 'undefined') {
  const tip = UI.tip, init = UI.init, cost = UI.cost, needs = UI.needs;
  Object.assign(UI, {
    matInfo(k, v) { // [namn, färg, hur många eller en rad text, var]
      if (k === 'buff') return this.buffInfo(v);
      if (k === 'gem') { const q = gemOf(v), g = q ? GEMS[q.k] : GEMS[v]; return g && [q ? gemName(q.k, q.l) : g.n, g.c, q ? `${gemText(q.k, q.l)}. You have ${G.gemN(q.k, q.l)}.` : GEM_L.map((n, i) => `${n} +${g.v[i]}%`).join(', ') + ` ${g.t}.`, G.gemWhereT(q ? q.k : v)]; }
      if (k === 'food') { const f = FISH[v]; return FOODS[v] && [FOODS[v].n, '#ffe0a0', G.foodN(v), f ? `${WATER[f.at].w}${f.lvl > 1 ? `, from Fishing level ${f.lvl}` : ''}.${f.when ? ` ${WHEN[f.when]}.` : ''}` : 'From animals you defeat.']; }
      if (v === 'gold') return ['Gold', '#ffd35a', G.p.gold, 'From monsters, quests and everything you sell.'];
      const m = MATS[v]; if (!m) return null; const deep = m.ore && G.p.deep ? ` Your deepest floor is ${G.p.deep}.` : ''; return [m.n, m.c, G.p.mat[v] || 0, `From ${m.from}.${m.ore ? ` Walk up to the vein to mine it.${deep}` : ''}`];
    },
    tip(el, stick) {
      const [k, v] = (el && el.dataset.t || '').split(':'), i = ['mat', 'food', 'gem', 'buff'].includes(k) && G.p && this.matInfo(k, v); if (!i) return tip.call(this, el, stick);
      const t = $('#tip'); t.innerHTML = `<b style="color:${i[1]}">${i[0]}</b><p>${typeof i[2] === 'number' ? 'You have ' + i[2].toLocaleString('en-US') : i[2]}</p><p class="mut">${i[3]}</p>`; t.hidden = false; t.scrollTop = 0;
      if (stick) { const r = el.getBoundingClientRect(), up = r.top - t.offsetHeight - 8; t.style.left = Math.max(8, Math.min(r.left - 20, innerWidth - t.offsetWidth - 8)) + 'px'; t.style.top = Math.max(8, up >= 8 ? up : Math.min(r.bottom + 8, innerHeight - t.offsetHeight - 8)) + 'px'; }
    },
    cost(c) { const l = Object.keys(c); let i = 0; return cost.call(this, c).replace(/<i class(?!="ic)/g, () => `<i data-t="mat:${l[i++]}" class`); },
    needs(k) { const l = Object.keys(DISH[k].need); let i = 0; return needs.call(this, k).replace(/<i class(?!="ic)/g, () => `<i data-t="food:${l[i++]}" class`).replace(/ title="[^"]*"/g, ''); },
    init(...a) {
      document.addEventListener('click', e => { const m = this.touch && e.target.closest('[data-t^="mat:"],[data-t^="food:"],[data-t^="gem:"],[data-t^="buff:"]'); if (!m || m.closest('[data-a]')) return; const id = m.dataset.t; e.stopImmediatePropagation(); if (this.sel === id) { this.sel = -1; $('#tip').hidden = true; } else { this.sel = id; this.tip(m, true); } }, true);
      return init.apply(this, a);
    },
  });
}
