// Rebirth: börja om från level 1 i en svårare värld och behåll en bonus för alltid. Utrustningen väntar i en kista i Emberhold.
'use strict';
const RB = {show:15, lvl:25, step:5, main:6, over:.5, xp:20, overXp:1, cap:30, hp:.25, dmg:.2, loot:.35, gold:15, up:2, upMax:6, full:15, none:18}; // per varv. over = extra för varje level över kravet
TITLES.push({id:'reborn', n:'Twice Born', d:'Be reborn', ok:p => p.rb && p.rb.n >= 1, at:{main:3, vit:3}}, {id:'reborn3', n:'The Wheel Turns', d:'Be reborn three times', ok:p => p.rb && p.rb.n >= 3, at:{main:6, vit:6}});
Object.assign(G, {
  laps() { return this.p.rb ? this.p.rb.n : 0; },
  rbLvl() { return RB.lvl + RB.step * this.laps(); },
  rbReady() { return this.p.lvl >= this.rbLvl() && !!this.p.ended; },
  rbGain(l = this.p.lvl) { const o = Math.max(0, Math.min(RB.cap, l - this.rbLvl())); return {main:RB.main + Math.floor(o * RB.over), xp:RB.xp + Math.floor(o * RB.overXp)}; }, // vad nästa varv ger
  rbSoon() { return this.p.lvl >= RB.show || this.laps() > 0; }, // förhandsvisningen väntar tills hjälten har kommit en bit
  rbPerks(K) { const r = this.p.rb; if (!r) return; K.main += r.main; K.xp += r.xp; K.gold += RB.gold * r.n; },
  rbTune(d) { const n = this.laps(); if (!n) return; const a = 1 + RB.dmg * n; d.hp *= 1 + RB.hp * n; d.dmg = d.dmg.map(v => v * a); for (const k of ['slam', 'breath']) if (d[k]) d[k] = {...d[k], dmg:d[k].dmg * a}; },
  // De första områdena börjar på högre level för varje varv. Fullt till och med level 15, borta vid The Frozen Ruins
  rbUp(l) { return this.p ? Math.round(Math.min(RB.upMax, RB.up * this.laps()) * Math.max(0, Math.min(1, (RB.none - l) / (RB.none - RB.full)))) : 0; },
  monLvl(k) { return MONSTERS[k].lvl + this.rbUp(MONSTERS[k].lvl); },
  // Allt som hör till livet börjar om, allt som är samlat följer med
  rebirth(cls) {
    const p = this.p; if (!this.rbReady() || !CLASSES[cls]) return false; const g = this.rbGain(), r = p.rb || {n:0, main:0, xp:0}, c = CLASSES[cls], start = Object.values(CLASSES).flatMap(c => [c.w, c.extra[0]]).concat('tunic'), wear = it => !!it && SLOTS_EQ.includes(ITEMS[it.id].slot), gear = it => wear(it) && !(start.includes(it.id) && !it.r && !it.up && !it.br); // startutrustningen får man ny
    const d = this.snap(), at = {...c.at}; for (const id of p.titles) { const t = TITLES.find(t => t.id === id); if (t) for (const [k, v] of Object.entries(this.real(t.at, cls))) at[k] += v; }
    Object.assign(d, {cls, lvl:1, xp:0, at, pts:0, sk:{}, way:null, gift:null, evo1:null, evo2:null, evo3:null, evo4:null, evo5:null, deeds:{void:p.deeds.void || 0}, q:0, qn:0, qa:false, killed:{}, won:false, ended:false, deepEnd:0, shipEnd:0, dq:0, meal:null, ruins:0, deep:0, deepW:0, deepR:this.riftTop(), bty:{}, elx:null, cv:null, wb:null, clk:null, map:'surface', depth:0, x:this.maps.surface.start.x, y:this.maps.surface.start.y,
      rb:{n:r.n + 1, main:r.main + g.main, xp:r.xp + g.xp}, vault:[...(p.vault || []), ...Object.values(p.eq).filter(gear), ...p.inv.filter(gear)], eq:{weapon:{id:c.w, n:1, up:0}, shield:c.extra[0] ? {id:c.extra[0], n:1, up:0} : null, armor:{id:'tunic', n:1, up:0}, helmet:null, boots:null, amulet:null}, inv:p.inv.filter(it => !wear(it) && ITEMS[it.id].slot !== 'key'), seen:Date.now()});
    delete d.hp; delete d.mp; if (d.tr) d.tr.run = null; if (d.nt) d.nt = {n:d.nt.n || 0, seen:d.nt.seen}; if (d.tips) for (const k of ['points', 'talent', 'deeds']) d.tips[k] = 1; this.start(d); const q = this.p; for (let i = 0; i < 8; i++) this.addFx('effect/cloud_magic_trail#', q.x, q.y, .8, i * .12); snd('level'); snd('boss'); this.shake = .6;
    this.sys('Rebirth ' + q.rb.n, [`${c.n}, level 1. You remember everything.`, `Forever: +${q.rb.main} ${ATTR[MAIN[cls]].n} and +${q.rb.xp}% XP.`, 'Your old gear waits in your chest in Emberhold.']); this.titles(null); this.save(); return true;
  },
  // ---------- Kistan ----------
  vaultLvl(it) { if (ITEMS[it.id].leg) return ITEMS[it.id].lvl; return Math.min(LVL_MAX, Math.max(ITEMS[it.id].lvl || 1, it.il || 0)); }, // delar från Djupet är starkare än sitt namn och väntar längre
  vaultReady() { const v = this.p.vault; return v ? v.filter(it => this.vaultLvl(it) <= this.p.lvl).length : 0; },
  vaultTake(i) { const p = this.p, it = (p.vault || [])[i]; if (!it || !this.home() || this.vaultLvl(it) > p.lvl) return false; if (this.bagFull()) { this.say('Your bag is full.', '#ff9a8a'); return false; } p.vault.splice(i, 1); p.inv.push(it); snd('equip'); this.dirty = true; this.save(); return true; },
  vaultSell(i) { const p = this.p, it = (p.vault || [])[i]; if (!it || ITEMS[it.id].leg || !this.home()) return false; p.vault.splice(i, 1); p.gold += this.sellPrice(it); snd('coin'); this.dirty = true; this.save(); return true; },
  vaultStore(i) { const p = this.p, it = p.inv[i]; if (!it || !this.home() || !this.bulky(it)) return false; p.inv.splice(i, 1); (p.vault = p.vault || []).push(it); snd('equip'); this.dirty = true; this.save(); return true; },
  rbSlow() { // säger till en gång när det går att födas på nytt, och när något i kistan passar igen
    const p = this.p; if (this.rbReady() && p.rbTold !== this.laps() && !this.mons.some(m => m.aggro)) { p.rbTold = this.laps(); snd('quest'); this.sys('You can be reborn', ['Start again at level 1, and be stronger for good.', 'See Rebirth in the menu, whenever you want.']); this.save(); }
    if (p.vault && p.vault.length && this.vaultAt !== p.lvl) { const n = this.vaultReady(), had = this.vaultN; this.vaultAt = p.lvl; this.vaultN = n; if (n > (had || 0)) this.say(`${n} ${n > 1 ? 'things' : 'thing'} in your chest in Emberhold can be worn at your level.`, '#ffe08a'); }
  },
});
