// Blood Moon: ungefär var sjunde natt är månen röd. Fler och farligare monster, mycket bättre loot (men inte mer XP) och en egen boss.
// p.nt.m = nätter kvar till nästa, p.nt.blood = 1 medan den pågår. Allt annat är nattens vanliga regler (night.js) med högre siffror.
'use strict';
const BLOOD = {lvl:8, first:3, gap:[6, 8], xp:1, xpMax:.5, xpMin:.03, gold:2.5, gear:.24, gearN:.45, ember:.55, cap:2, speed:[3, 6], el:.18, gems:3, k:8};
Object.assign(MONSTERS, {
  redhound:{n:'Red Hound', lvl:8, night:1, s:'mon/animals/hell_hound', hp:.7, dmg:[.6,.9], int:1.1, spd:3.9, xp:60, gold:[8,16], sight:10, pack:1, res:{gift:.5,is:1.3}, loot:[]},
  thrall:  {n:'Moonstruck Thrall', lvl:8, night:1, s:'mon/undead/flayed_ghost', hp:1.25, dmg:[.9,1.3], int:1.7, spd:3, xp:60, gold:[8,16], sight:10, leech:.6, res:{gift:0,energi:1.3}, say:['The moon said your name.','It does not hurt after the first night.'], loot:[['hp1',.15]]},
  varn:    {n:'Varn, Heir of the Red Moon', lvl:8, night:1, boss:1, big:2, s:'mon/unique/jory', hp:10.5, dmg:[1,1.45], int:1.4, spd:3.4, xp:1000, gold:[400,700], sight:13, leech:.25, res:{gift:0,eld:1.3,mork:.5}, slam:{r:2,cd:6.5,wind:1.1,dmg:2.1}, summon:{m:'thrall',n:1,cd:18}, phases:[{at:.7, do:'mist', n:'Between two heartbeats', t:'Varn turns to mist and steps out next to you. Leave the red before the mist settles!', say:'Hold still. This is a courtesy.'}, {at:.35, do:'rain', n:'Red rain', t:'Blood falls from the moon where you stand. Never stop moving!', say:'Drink, Askheim. Drink!', set:{int:.9}}], say:['Seven nights I have waited for a guest.'], loot:[]},
});
Object.assign(ITEMS, {nbtreads:{n:'Treads of the Red Heir', slot:'boots', def:8, move:.08, leech:.03, price:3600, lvl:8, uniq:1, icon:'item/armour/boots2_jackboots', doll:'player/boots/middle_brown3', perk:{frenzy:3}, perkT:'Each kill gives 3% attack speed for 6 seconds, up to five times'}});
Object.defineProperty(NB_K, 'varn', {value:{it:'nbtreads', hi:'The moon has a visitor, and the visitor has come down.'}, enumerable:false}); // syns inte bland de vanliga nattbossarna
const BLOOD_M = ['redhound', 'thrall']; Object.assign(MAT_OF, {redhound:'hide', thrall:'bone', varn:'bone'});
COLLECT.blood = {n:'Children of the Red Moon', w:'Outdoors under the Blood Moon', night:1, m:[...BLOOD_M, 'varn'], b:{haste:3}, t:'+#% attack speed'};
TITLES.push({id:'varn', n:'Moonslayer', d:'Defeat Varn, Heir of the Red Moon', ok:p => p.killed.varn, at:{main:6, vit:6}});
{ // nattens siffror läses på många ställen, så de räknas fram i stället för att bytas ut
  const base = {...NIGHT}, red = () => !!(G.p && G.p.nt && G.p.nt.blood); for (const k of ['xp', 'gold', 'gear', 'gearN', 'ember']) Object.defineProperty(NIGHT, k, {get:() => red() ? BLOOD[k] : base[k]});
  Object.defineProperty(NIGHT, 'boss', {get:() => red() ? 1 : base.boss}); Object.defineProperty(NIGHT, 'gap', {get:() => red() ? BLOOD.speed : base.gap}); NIGHT.cap = l => base.cap(l) * (red() ? BLOOD.cap : 1);
  const o = {}; for (const k of ['nightTick', 'dawn', 'nightSpot', 'nightSpawn', 'nightBoss', 'nbLoot', 'rest']) o[k] = G[k];
  Object.assign(G, {
    redMoon() { return red(); },
    // Nattens egna monster ger tillsammans högst ungefär xpMax av en level per natt (röd måne: en halv), hur fort man än dödar dem. nt.bx = så stor del av en level de gett hittills
    moonXp(m) { return m.night && !m.nb && this.p.nt ? Math.max(red() ? BLOOD.xpMin : NIGHT.xpMin, 1 - (this.p.nt.bx || 0) / (red() ? BLOOD.xpMax : NIGHT.xpMax)) : m.night && red() ? Math.max(BLOOD.xpMin, 1 - (this.p.nt.bx || 0) / BLOOD.xpMax) : 1; },
    moonGot(m, n) { if (m.night && this.p.nt && (red() || !m.nb)) this.p.nt.bx = (this.p.nt.bx || 0) + n / xpNeed(this.p.lvl); },
    bloodIn() { const p = this.p; return p.lvl < BLOOD.lvl ? null : p.nt && p.nt.blood ? 0 : Math.max(1, (p.nt && p.nt.m) ?? BLOOD.first); },
    nightTick(dt) {
      const p = this.p, t = p.clk; if (t != null && p.nt && t < NIGHT.day && t + dt >= NIGHT.day) p.nt.bx = 0; if (t != null && p.nt && p.lvl >= BLOOD.lvl && t < NIGHT.day && t + dt >= NIGHT.day) { // skymningen avgör om månen är röd
        const nt = p.nt; nt.m = (nt.m ?? BLOOD.first) - 1; nt.blood = 0; if (nt.m <= 0) { nt.blood = 1; nt.bx = 0; nt.m = rint(...BLOOD.gap); nt.miss = 1; snd('boss'); this.sys('The Blood Moon rises', ['Twice as many monsters hunt outdoors, and they are stronger.', 'Much more gold, better gear and three times the gems.', 'Emberhold is safe. So is your bed.']); }
      }
      const was = t != null && t < NIGHT.day; o.nightTick.call(this, dt); if (was && p.clk >= NIGHT.day && !red() && p.nt.m === 1 && p.lvl >= BLOOD.lvl) this.say('The moon has a red edge tonight. Tomorrow it will be whole.', '#ff9a8a'); if (!red() || this.map.id === 'surface' || !this.nightOut() || t > NIGHT.len - NIGHT.dawn) return; if ((this.bT = (this.bT ?? 2) - dt) > 0) return; this.bT = 1; // ruinerna och kusten har annars inga nattmonster
      const nt = p.nt; if (!nt.b && t > NIGHT.day + NIGHT.dusk + NIGHT.night * .35) { nt.b = 1; this.nightBoss(); } if (this.nbM && this.nbM.hp > 0 && this.nbM.aggro || (this.nS = (this.nS ?? 4) - 1) > 0) return; this.nS = rint(...NIGHT.gap); if (this.mons.filter(m => m.night && !m.minion).length < NIGHT.cap(p.lvl)) this.nightSpawn();
    },
    nightSpot(a, b) { const m = this.map; if (m.id === 'surface') return o.nightSpot.call(this, a, b); const p = this.p, seen = m.nSeen || (m.nSeen = m.reach(m.start.x, m.start.y)); for (let i = 0; i < 90; i++) { const x = p.x + rint(-b, b), y = p.y + rint(-b, b); if (cheb({x, y}, p) >= a && m.in(x, y) && seen[m.i(x, y)] && this.free(x, y)) return [x, y]; } return null; },
    nightSpawn(k) {
      if (!red()) return o.nightSpawn.call(this, k); const p = this.p, s = this.nightSpot(7, 10); if (!s) return; k = k || (Math.random() < .5 ? BLOOD_M[rint(0, 1)] : NIGHT_M[rint(0, 3)]);
      for (let i = k === 'gloomcat' || k === 'redhound' ? Math.min(3, 1 + (p.lvl / 9 | 0)) : 1; i > 0; i--) { const lvl = p.lvl + rint(0, 1), el = Math.random() < BLOOD.el ? ['swift', 'savage', 'blood'].filter(e => ELITES[e])[rint(0, 2)] : null, m = this.spawnAt({m:k, lvl, x:s[0], y:s[1], ...(el ? {d:this.tune(k, lvl, el)} : {})}, true); if (!m) return; m.night = 1; this.addFx('effect/cloud_fire#', m.x, m.y, .5); if (Math.random() < .8) { m.aggro = true; m.seen = 6; } }
    },
    nightBoss() {
      if (!red()) return o.nightBoss.call(this); const p = this.p; if (this.nbM && this.nbM.hp > 0 && this.mons.includes(this.nbM)) return; p.nt.b = 1; const s = this.nightSpot(9, 13); if (!s) { p.nt.b = 0; return; } const m = this.spawnAt({m:'varn', lvl:p.lvl + 2, x:s[0], y:s[1]}, true); if (!m) return;
      m.night = m.nb = 1; this.nbM = m; snd('howl'); snd('boss'); this.sys(m.d.n, [NB_K.varn.hi, 'It leaves at dawn.', 'Emberhold is safe if you are not ready.']);
    },
    nbLoot(m) { const l = o.nbLoot.call(this, m); if (m.k === 'varn') { const tier = this.p.killed.captain ? 4 : this.p.killed.ymmr ? 3 : this.p.ended ? 2 : this.p.deepW ? 1 : 0, s = this.setPiece(SET_SLOTS, tier, m.d.lvl), g = this.randomGear(m.d); if (s) l.push(s); if (g) l.push(this.forgeLoot(g, 'boss', m.d.lvl)); if (this.p.lvl >= GEM_LVL) this.gemDrop(m, 2); } return l; },
    gemLuck(m) { return (red() && (m.night || this.nightOut()) ? BLOOD.gems : 1) * this.wMul('gem'); },
    dawn() { const p = this.p, nt = p.nt, was = red(), k = nt.k || 0, ok = !nt.died; o.dawn.call(this); if (!was) return; nt.blood = 0; if (k >= BLOOD.k && ok) { const e = 4 + (p.lvl / 4 | 0); this.addMat('ember', e); for (let i = 0; i < 3 && p.lvl >= GEM_LVL; i++) this.addGem(...this.gemRoll(p.lvl)); this.sys('You outlasted the Blood Moon', [`+${e} Ember Shards${p.lvl >= GEM_LVL ? ' and three gems' : ''}.`, `The next one rises in ${nt.m} nights.`]); } this.save(); },
    rest() { const nt = this.p.nt, was = red(), r = o.rest.call(this); if (r && was && nt.blood) { nt.blood = 0; nt.m = 2; } return r; }, // den som sover igenom den får en ny chans snart
  });
}
