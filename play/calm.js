// Lugnare strider: vilka skadesiffror som syns, och om skärmen skakar. Sparas på enheten som textstorleken, så att mobil och dator kan ha olika.
'use strict';
{
  const KEY = 'askheim-calm', text = G.text, draw = View.draw, menu = UI.w_menu, act = UI.act, C = {n:0, s:1}; // n: 0 alla, 1 bara crits och stora träffar, 2 inga. s: 1 = skakar
  try { const [n, s] = (localStorage.getItem(KEY) || '0,1').split(',').map(Number); C.n = [0, 1, 2].includes(n) ? n : 0; C.s = s === 0 ? 0 : 1; } catch (e) {}
  G.calm = C;
  G.text = function (t, x, y, c, big, dot) { if (C.n && /^\d[\d.,]*[kKmM]?!?$/.test(String(t)) && (C.n === 2 || !big)) return; return text.call(this, t, x, y, c, big, dot); };
  View.draw = function (time) { if (!C.s) G.shake = 0; return draw.call(this, time); };
  Object.assign(UI, {
    w_menu() {
      const h = menu.call(this); return this.mtab === 'set' ? h.replace('<h3>', () => `<h3>Damage numbers</h3>${this.segs('calmn', [[0, 'All'], [1, 'Crits only'], [2, 'None']], C.n, 'w3')}<h3>Screen shake</h3>${this.segs('calms', [[1, 'On'], [0, 'Off']], C.s, 'w2')}<h3>`) : h;
    },
    act(a, e) {
      const [k, v] = a.split(':'); if (k !== 'calmn' && k !== 'calms') return act.call(this, a, e);
      if (k === 'calmn') C.n = [0, 1, 2].includes(+v) ? +v : 0; else C.s = +v ? 1 : 0; try { localStorage.setItem(KEY, C.n + ',' + C.s); } catch (e) {} snd('click'); return this.render();
    },
  });
}
