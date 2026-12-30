// Sidouppdraget till The Deep: Birger skickar ner hjälten till den första väktaren när The Ash Dragon är besegrad. Ligger bredvid huvuduppdragen och stoppar dem aldrig.
'use strict';
const DEEPQ = {t:'What the Rift Let Out', floor:5, f:.3, gold:4000, ember:8, c:'#c79bff', at:{x:COURT.p[2][0], y:COURT.p[2][1] + 2},
  d:'The dragon was lying on something. Now that she is gone, a rift stands open in the Gate Court outside the south gate, and at night I hear something walking up a stair. Go down into the Deep. Five floors below, the first warden guards the way. Defeat it, so that we know it can be done.'};
Object.assign(G, {
  // null = finns inte än, offer = Birger har det, on = pågår, done = belöning väntar, over = klart
  deepQ() { const p = this.p; return p.dq === 2 ? 'over' : p.dq === 1 ? (p.deepW || 0) >= DEEPQ.floor ? 'done' : 'on' : p.killed.dragon ? 'offer' : null; },
  deepAct() {
    const p = this.p, s = this.deepQ(); if (!this.home()) return false; if (s === 'offer') { p.dq = 1; snd('quest'); }
    else if (s === 'done') { const id = this.randomGear({lvl:p.lvl}), it = id && this.forgeLoot(id, 'boss', p.lvl); p.dq = 2; p.gold += DEEPQ.gold; this.addMat('ember', DEEPQ.ember); if (it && !this.give(it)) { this.loot.set(this.map.id + ':' + this.map.i(p.x, p.y), {x:p.x, y:p.y, map:this.map.id, t:this.time + 9999, items:[it]}); this.say('Your bag is full. The reward is on the ground.', '#ff9a8a'); } snd('coin'); if (it) this.say('You received ' + this.itemName(it) + '.', '#ffe08a'); this.gainXp(Math.round(xpNeed(p.lvl) * DEEPQ.f)); }
    else return false; this.dirty = true; this.save(); return true;
  },
  deepGoal() { const s = this.deepQ(); return s === 'done' ? {x:58, y:62} : s === 'on' ? DEEPQ.at : null; }, // var det pekar på ytan
});
