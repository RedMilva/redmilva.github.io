// Set-samlingen: varje set-del som hittats räknas för alltid, även om den säljs. p.sb = {<föremål>:1}, följer med genom Rebirth.
'use strict';
const SB = {main:3, dmg:5, hp:5}; // per komplett set, och per klass när alla dess set är kompletta
const setsOf = c => Object.keys(SETS).filter(k => SETS[k].of === c && !SETS[k].rb).sort((a, b) => TIER(SETS[a]) - TIER(SETS[b]));
const SET_FROM = {boots:'Warchief Grumm', helmet:'the Hollow King', amulet:'the Hollow King', armor:'the Ash Dragon'};
const setFrom = (id, sl) => { const s = SETS[id]; return s.rb ? 'Forged by Hjalma after a Rebirth' : s.any ? 'From the attacks on Emberhold' : s.s7 ? 'the Shattered Worlds, level 76 and up' : s.s6 ? 'the Shattered Worlds, level 52 and up' : s.far ? 'the Shattered Worlds' : s.deep ? 'Wardens of the Deep' : s.ship ? {boots:'Oriel', helmet:'Oriel', amulet:'Foreman Nine'}[sl] || 'the Captain' : s.coast ? {boots:'Captain Cinderbeard', helmet:'Captain Cinderbeard', amulet:'the Drowned Queen'}[sl] || 'Ymmr' : s.ruin ? {boots:'the Gatewarden', helmet:'the Gatewarden'}[sl] || 'the Architect' : SET_FROM[sl]; };
TITLES.push({id:'sets1', n:'Tailor\'s Nightmare', d:'Find every piece of every set of one class', ok:p => !!p.sb && Object.keys(CLASSES).some(c => G.sbClass(c)), at:{main:5, vit:3}}, {id:'sets4', n:'Worn by Everyone', d:'Find every set piece in the world', ok:p => !!p.sb && Object.keys(CLASSES).every(c => G.sbClass(c)), at:{main:15, vit:10}});
Object.assign(G, {
  sbHas(i) { return !!(this.p.sb && this.p.sb[i]); },
  sbCount(id) { return SET_SLOTS.filter(s => this.sbHas(id + '_' + s)).length; },
  sbFull(id) { return this.sbCount(id) === SET_SLOTS.length; },
  sbClass(c) { return setsOf(c).every(id => this.sbFull(id)); },
  sbDone() { return Object.keys(SETS).filter(id => this.sbFull(id)).length; },
  sbClasses() { return Object.keys(CLASSES).filter(c => this.sbClass(c)).length; },
  sbAdd(i, quiet) { // sant om delen var ny
    const p = this.p, s = ITEMS[i] && ITEMS[i].set; if (!s || this.sbHas(i)) return false; p.sb = p.sb || {}; p.sb[i] = 1; this.dirty = true; if (quiet) return true;
    if (this.sbFull(s)) { const h = p.mhp, c = SETS[s].of, all = !!c && this.sbClass(c); this.recalc(); p.hp += Math.max(0, p.mhp - h); snd('level'); this.sys('Set collected: ' + SETS[s].n, [`Forever: +${SB.main} ${ATTR[MAIN[p.cls]].n}.`, ...(all ? [`Every ${CLASSES[c].n} set found: +${SB.dmg}% damage and +${SB.hp}% health, forever.`] : [])]); this.titles(null); this.save(); }
    else this.say(`New for your set collection: ${this.sbCount(s)} of ${SET_SLOTS.length} in ${SETS[s].n}.`, SET_C); return true;
  },
  sbScan(quiet) { const p = this.p; let n = 0; for (const it of [...Object.values(p.eq), ...p.inv, ...(p.vault || [])]) if (it && this.sbAdd(it.id, quiet)) n++; return n; },
});
{
  const o = {}; for (const k of ['give', 'start', 'rbPerks', 'wbTick', 'setPiece']) o[k] = G[k];
  Object.assign(G, {
    give(it) { const r = o.give.call(this, it); if (r && ITEMS[it.id] && ITEMS[it.id].set) this.sbAdd(it.id); return r; },
    start(d) { // en äldre sparning får räkna med allt den redan har
      o.start.call(this, d); const p = this.p, first = !d.sb; if (!p.sb || typeof p.sb !== 'object') p.sb = {}; for (const k of Object.keys(p.sb)) if (!ITEMS[k] || !ITEMS[k].set) delete p.sb[k]; const n = this.sbScan(true); if (n) { this.recalc(); this.titles(null); if (first) this.sys('Set collection', [`You already have ${n} set ${n > 1 ? 'pieces' : 'piece'}, and every one of them counts.`, 'See Collection and Sets.']); }
    },
    rbPerks(K) { o.rbPerks.call(this, K); if (!this.p.sb) return; const c = this.sbClasses(); K.main += SB.main * this.sbDone(); K.dmg += SB.dmg * c; K.spell += SB.dmg * c; K.hp += SB.hp * c; },
    wbTick() { o.wbTick.call(this); this.sbScan(); }, // delar som kommit in på annat sätt än genom loot
    setPiece(slots, tier, lvl, dup) { // det som aldrig hittats kommer först
      const p = this.p, id = setsOf(p.cls).find(k => TIER(SETS[k]) === tier), fresh = slots.filter(s => !this.sbHas(id + '_' + s)); return o.setPiece.call(this, fresh.length ? fresh : slots, tier, lvl, dup);
    },
  });
}
