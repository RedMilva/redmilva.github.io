// Farliga nätter: dygnet går medan man spelar. När det mörknar jagar nattens monster hjälten utanför Emberhold, och allt utomhus slår hårdare men ger mer.
'use strict';
const NIGHT = {lvl:5, day:600, dusk:40, night:270, dawn:40, xp:1.5, xpMax:1, xpMin:.1, gold:1.5, bite:1.2, gear:.14, gearN:.24, ember:.3, boss:.55, cap:l => l < 9 ? 2 : l < 16 ? 3 : 4, gap:[6, 11]};
NIGHT.len = NIGHT.day + NIGHT.dusk + NIGHT.night + NIGHT.dawn;
// Hur mycket hälsa och hur hårda slag ett vanligt monster har på varje nivå. Nattens monster är andelar av det, så att de passar hjälten från level 5 och uppåt
const NREF = {hp:curve([[5, 83], [6, 123], [8, 206], [9, 240], [11, 490], [13, 900], [17, 1950], [20, 3300], [25, 5700], [30, 11500], [35, 16500], [40, 24500], [50, 63000], [60, 195000]]), dmg:curve([[5, 9], [6, 13], [8, 24], [9, 30], [11, 50], [13, 78], [17, 120], [20, 165], [25, 265], [30, 400], [35, 540], [40, 710], [50, 1250], [60, 2200]])};
Object.assign(MONSTERS, {
  gloomcat:{n:'Gloomcat', lvl:5, night:1, s:'mon/demons/shadow_imp', hp:.42, dmg:[.42,.62], int:1.1, spd:3.7, xp:50, gold:[5,12], sight:9, pack:1, res:{eld:1.3}, loot:[]},
  shade:   {n:'Hollow Shade', lvl:5, night:1, s:'mon/undead/shadow', hp:.9, dmg:[.75,1.1], int:1.6, spd:2.9, xp:50, gold:[5,12], sight:9, leech:.3, res:{fysisk:.85,gift:0,eld:1.35}, say:['It is so quiet without you.','Put out your light.'], loot:[['mp1',.1]]},
  wisp:    {n:'Grave Wisp', lvl:5, night:1, s:'mon/undead/flying_skull', hp:.55, dmg:[.6,.9], int:2, spd:2.7, xp:50, gold:[5,12], sight:9, rng:5, keep:3, proj:'effect/magic_dart#', elem:'is', res:{gift:0,is:.5,eld:1.3}, loot:[['mp1',.15]]},
  eater:   {n:'Lantern-Eater', lvl:5, night:1, s:'mon/undead/eidolon', hp:1.7, dmg:[1,1.45], int:2.2, spd:2.3, xp:50, gold:[8,18], sight:9, slam:{r:1,cd:6,wind:1.1,dmg:2}, res:{gift:0,energi:1.3}, say:['I ate the light in the last village too.'], loot:[['hp1',.2]]},
  harrow:  {n:'Old Harrow, the Reaper', lvl:8, night:1, boss:1, big:2, s:'mon/demons/reaper', hp:9, dmg:[.95,1.4], int:1.6, spd:3, xp:800, gold:[300,500], sight:12, res:{gift:0,eld:1.25}, slam:{r:2,cd:7,wind:1.2,dmg:2.2}, summon:{m:'shade',n:1,cd:20}, phases:[{at:.65, do:'mist', n:'Behind you', t:'Harrow steps out of the dark next to you. Leave the red when he lands!', say:'You are late.'}, {at:.3, do:'quake', n:'The last harvest', t:'His scythe cuts the ground in rings. Step through them between the waves!', say:'Everything ripens.', set:{int:.85}}], say:['I came for the others. Then I saw your light.'], loot:[]},
  vesper:  {n:'Vesper, the Moon-Eater', lvl:8, night:1, boss:1, big:2, s:'mon/animals/ghost_moth', hp:8, dmg:[.85,1.25], int:1.4, spd:3.3, xp:800, gold:[300,500], sight:12, elem:'is', res:{is:0,gift:0,eld:1.35}, breath:{len:4,cd:6.5,wind:1.1,dmg:2.1,el:'is',fx:'effect/cloud_cold#'}, phases:[{at:.6, do:'fly', n:'Across the moon', t:'Vesper takes to the air. Keep moving and stay off the frozen ground!', say:'Mrrrrrr.', sec:8}, {at:.25, do:'rain', n:'Falling moonlight', t:'Cold light falls where you stand. Never stop moving!', say:'Mrrrrrrrrr!'}], say:['Mrrrr.'], loot:[]},
});
Object.assign(ITEMS, {
  nblantern:{n:'Harrow\'s Lantern', slot:'amulet', def:5, crit:3, leech:.05, price:2600, lvl:8, uniq:1, icon:'item/misc/misc_lantern', perk:{khp:3}, perkT:'Each kill restores 3% of your health'},
  nbveil:   {n:'Moon-Eater\'s Veil', slot:'helmet', def:8, crit:5, price:3000, lvl:8, uniq:1, icon:'item/armour/headgear/hat1', doll:'player/head/hood_white2', perk:{critd:20}, perkT:'Critical hits deal 20% more damage'},
});
const NB_K = {harrow:{it:'nblantern', hi:'A bell rings, and there are no bells here.'}, vesper:{it:'nbveil', hi:'Something large has flown in front of the moon.'}}, NIGHT_M = ['gloomcat', 'shade', 'wisp', 'eater'];
Object.assign(MAT_OF, {gloomcat:'hide', shade:'bone', wisp:'bone', eater:'iron', harrow:'bone', vesper:'hide'});
COLLECT.night = {n:'Creatures of the Night', w:'Outside Emberhold after dark', night:1, m:[...NIGHT_M, ...Object.keys(NB_K)], b:{critd:6}, t:'Critical hits deal #% more damage'};
const nightKills = p => NIGHT_M.reduce((n, k) => n + (p.kills[k] || 0), 0);
TITLES.push({id:'nwalk', n:'Nightwalker', d:'Kill 40 creatures of the night', ok:p => nightKills(p) >= 40, at:{main:4}}, {id:'nlords', n:'Dawnbringer', d:'Defeat Old Harrow and Vesper', ok:p => p.killed.harrow && p.killed.vesper, at:{main:6, vit:4}});

Object.assign(G, {
  darkness() { const t = this.p.clk ?? 0, N = NIGHT; return t < N.day ? 0 : t < N.day + N.dusk ? (t - N.day) / N.dusk : t < N.len - N.dawn ? 1 : 1 - (t - N.len + N.dawn) / N.dawn; },
  outdoors() { return this.map.id === 'surface' || this.map.id === 'snow' || this.map.id === 'coast'; },
  isNight() { return this.darkness() >= .5; },
  nightOut() { return this.p.lvl >= NIGHT.lvl && this.outdoors() && this.isNight(); },
  // Nattens värden räknas fram ur NREF. Anropas av tune()
  nightTune(b, d, L) { const h = NREF.hp(Math.min(L, 60)) * Math.pow(1.12, Math.max(0, L - 60)), a = NREF.dmg(Math.min(L, 60)) * Math.pow(1.06, Math.max(0, L - 60)); d.hp = b.hp * h; d.dmg = b.dmg.map(v => v * a); for (const k of ['slam', 'breath']) if (b[k]) d[k] = {...b[k], dmg:b[k].dmg * a}; },
  nightTick(dt) {
    const p = this.p, N = NIGHT; if (p.lvl < N.lvl) return; if (p.clk == null) { p.clk = N.day - 90; p.nt = {n:0}; }
    const t0 = p.clk, was = t0 >= N.day, boss = this.nbM && this.nbM.hp > 0 && this.nbM.aggro && this.mons.includes(this.nbM); let t = t0 + dt; if (boss && t0 < N.len - N.dawn && t >= N.len - N.dawn) t = t0; // gryningen väntar på striden
    p.clk = t % N.len; const nt = p.nt || (p.nt = {n:0});
    if (!was && t >= N.day) { Object.assign(nt, {k:0, b:0, died:0, hint:0}); snd('howl'); if (!nt.seen) { nt.seen = 1; this.sys('Night is falling', ['Stronger monsters hunt outside Emberhold after dark.', 'Kills outdoors give 50% more XP and gold, and better loot.', 'Emberhold is always safe. Elder Birger lets you rest until dawn.']); } else this.say('Night is falling. Something stirs outside Emberhold.', '#b9b4ff'); }
    if (t0 < N.len - N.dawn && t >= N.len - N.dawn) this.dawn();
    if ((this.nT = (this.nT ?? 3) - dt) > 0) return; this.nT = 1; if (!this.nightOut() || t0 > N.len - N.dawn) return this.nightClear(20);
    this.nightClear(20); if (this.map.id !== 'surface' || this.safe(p.x, p.y)) return;
    if (!nt.b && p.lvl >= 8 && t0 > N.day + N.dusk + N.night * .35) { nt.b = 1; if (!(p.killed.harrow && p.killed.vesper) && !nt.miss || Math.random() < N.boss) { nt.miss = 1; this.nightBoss(); } else nt.miss = 0; }
    if (this.nbM && this.nbM.hp > 0 && this.nbM.aggro || (this.nS = (this.nS ?? 4) - 1) > 0) return; this.nS = rint(...N.gap); if (this.mons.filter(m => m.night && !m.minion).length >= N.cap(p.lvl)) return; this.nightSpawn();
  },
  nightSpot(a, b) { const m = this.map, p = this.p, seen = this.wbSeen || (this.wbSeen = this.maps.surface.reach(this.maps.surface.start.x, this.maps.surface.start.y)); for (let i = 0; i < 90; i++) { const x = p.x + rint(-b, b), y = p.y + rint(-b, b); if (cheb({x, y}, p) >= a && m.in(x, y) && seen[m.i(x, y)] && this.free(x, y) && !this.safe(x, y)) return [x, y]; } return null; },
  nightSpawn(k) {
    const p = this.p; k = k || NIGHT_M[Math.min(p.lvl < 7 ? 1 : 3, rint(0, 3))]; const s = this.nightSpot(7, 10); if (!s) return; const lvl = p.lvl + (Math.random() < .35 ? 1 : 0);
    for (let i = k === 'gloomcat' ? Math.min(3, 1 + (p.lvl / 7 | 0)) : 1; i > 0; i--) { const m = this.spawnAt({m:k, lvl, x:s[0], y:s[1]}, true); if (!m) return; m.night = 1; this.addFx('effect/cloud_black_smoke', m.x, m.y, .6); if (Math.random() < .7) { m.aggro = true; m.seen = 6; } }
  },
  nightBoss() { if (this.nbM && this.nbM.hp > 0 && this.mons.includes(this.nbM)) return; const p = this.p; p.nt.b = 1; const l = Object.keys(NB_K), left = l.filter(k => !p.killed[k]), o = left.length ? left : l, k = o[rint(0, o.length - 1)], s = this.nightSpot(9, 13); if (!s) { p.nt.b = 0; return; } const m = this.spawnAt({m:k, lvl:p.lvl + (p.lvl < 12 ? 1 : 2), x:s[0], y:s[1]}, true); if (!m) return; m.night = m.nb = 1; this.nbM = m; snd('howl'); snd('boss'); this.sys(m.d.n, [NB_K[k].hi, 'It is close, and it leaves at dawn.', 'Emberhold is safe if you are not ready.']); },
  nightGone(m) { this.occ.delete(this.map.i(m.x, m.y)); this.mons.splice(this.mons.indexOf(m), 1); m.hp = 0; if (this.p.tgt === m) { this.p.tgt = null; this.p.chase = false; } this.addFx('effect/cloud_black_smoke', m.x, m.y, .6); },
  nightClear(r) { for (const m of [...this.mons]) if (m.night && !m.nb && (cheb(m, this.p) > r || !this.isNight())) this.nightGone(m); },
  dawn() { // det som är kvar löses upp, och den som slagits hela natten får sin lön
    const p = this.p, nt = p.nt; for (const m of [...this.mons]) if (m.night) this.nightGone(m); this.nbM = null; const k = nt.k || 0; snd('dawn'); if (k >= 5 && !nt.died) { nt.n = (nt.n || 0) + 1; const q = Math.min(1, k / 15), x = Math.round(xpNeed(p.lvl) * .12 * q), e = 1 + Math.round((2 + p.lvl / 8) * q); this.addMat('ember', e); this.gainXp(x); this.sys('You survived the night', [k + ' creatures slain.', `+${x} XP and +${e} Ember Shard${e > 1 ? 's' : ''}.`]); } else this.say('Dawn breaks. The creatures of the night are gone.', '#ffe08a'); this.save();
  },
  canRest() { return this.p.lvl >= NIGHT.lvl && this.home() && this.p.clk != null; },
  rest() { const p = this.p, N = NIGHT; if (!this.canRest()) return false; const day = p.clk < N.day; p.clk = day ? N.day - 1 : 0; if (!day) { p.nt.k = 0; for (const m of [...this.mons]) if (m.night) this.nightGone(m); this.nbM = null; } p.hp = p.mhp; p.mp = p.mmp; snd(day ? 'howl' : 'dawn'); this.sys(day ? 'You wake at dusk' : 'You wake at dawn', ['Rested and ready.']); this.save(); return true; },
  nightKill(m) { const p = this.p; if (m.night && !m.minion && p.nt) { p.nt.k = (p.nt.k || 0) + 1; if (!m.nb && Math.random() < NIGHT.ember) this.addMat('ember', 1 + (p.lvl / 20 | 0), m, .65); } if (m === this.nbM) this.nbM = null; },
  nbLoot(m) { const p = this.p, id = NB_K[m.k].it, own = p.inv.some(i => i.id === id) || Object.values(p.eq).some(i => i && i.id === id), l = []; if (!own || Math.random() < .4) { const it = this.forgeLoot(id, 'set', m.d.lvl), k = MAIN[p.cls]; it.af = [[k, Math.max(1, Math.round(AFFIX[k].v(it.il || 10) * rnd(1, 1.3)))], ...it.af.filter(a => a[0] !== k).slice(0, 2)]; l.push(it); } const g = this.randomGear(m.d); if (g) l.push(this.forgeLoot(g, 'boss', m.d.lvl)); return l; },
});
