// Fler följeslagare: sex vilda djur att tämja, träning, och stallet bredvid huset i Emberhold.
// Djuren ligger i p.pets under sitt eget id, precis som wolf och drake: {n, l, xp, tr:{s, t, b}}. p.stl = stallets steg 0-3.
'use strict';
// s bild, lvl hjältens level då djuret dyker upp, at [karta, x, y] ungefär var, food [material, antal], dps och hp mot vargens, gift bonus medan det följer med
const BEASTS = {
  raven: {n:'Ash Raven', nm:'Munin', s:'pet/raven/UNUSED/monsters/raven', c:'#9fb4ff', lvl:8, at:['surface', 92, 47], food:['bone', 8], ease:1, dps:.92, hp:.8, take:.1, rng:1, el:'fysisk', big:.9, gift:['gold', 6], where:'near the old graves, east of Emberhold',
    d:'It has been following you for days. It says that you were following it.', lure:'It tilts its head at the bones in your hand.', role:'Finds gold and blinds your enemies.',
    a:[['Peck', 'Dives at your target'], ['Blind', 'Goes for the eyes every 10 seconds. The enemy deals 25% less damage for 5 seconds'], ['Unkindness', 'Calls its friends every 14 seconds. They strike up to four enemies']]},
  fox:   {n:'Ember Fox', nm:'Saffron', s:'pet/fox/mon/animals/jackal', c:'#ff9a4a', lvl:12, at:['surface', 40, 96], food:['hide', 10], ease:.95, dps:1.1, hp:.85, take:.1, rng:1, el:'fysisk', big:.95, gift:['crit', 2], where:'in the burnt fields, southwest of Emberhold',
    d:'Stole your lunch, then came back to complain about the bread.', lure:'It pretends not to have noticed you. It has noticed you.', role:'Hits hard and digs up materials.',
    a:[['Bite', 'Quick, and gone again'], ['Throat Snap', 'Bites for double damage every 8 seconds and leaves the enemy bleeding'], ['Keen Nose', 'Has a chance to dig up materials when an enemy falls']]},
  bear:  {n:'Cinder Bear', nm:'Bruna', s:'pet/bear/mon/animals/black_bear', c:'#d59a62', lvl:15, at:['surface', 32, 34], food:['hide', 20], ease:.88, dps:.8, hp:1.6, take:.28, rng:1, el:'fysisk', big:1.15, gift:['hp', 3], where:'in the northern woods, on the way to the trolls',
    d:'Slept through the fire. Woke up in a bad mood and has kept it.', lure:'It breathes out slowly. The trees lean away.', role:'Takes a large part of the damage meant for you.',
    a:[['Swipe', 'Slow, and very hard to forget'], ['Maul', 'Hits everything around it every 10 seconds and stuns for a moment'], ['Mother Bear', 'When you are below 40% health it takes 60% of the damage for 5 seconds. Every 25 seconds']]},
  rime:  {n:'Rime Beast', nm:'Frost', s:'mon/animals/ice_beast', c:'#a8e4ff', lvl:21, at:['snow', 60, 38], food:['iron', 20], ease:.82, dps:1, hp:1.1, take:.18, rng:1, el:'is', big:1.05, gift:['critd', 6], where:'in The Frozen Ruins',
    d:'The machine made it to guard a door. The door is gone. It is open to offers.', lure:'Frost creaks as it turns its head.', role:'Slows and freezes groups.',
    a:[['Frost Claw', 'Every hit slows'], ['Cold Breath', 'Breathes over a group every 8 seconds and slows it'], ['Standstill', 'Freezes everything around your target every 16 seconds']]},
  turtle:{n:'Reef Turtle', nm:'Atoll', s:'pet/reef/mon/animals/snapping_turtle', c:'#7fe0c4', lvl:27, at:['coast', 74, 24], food:['bone', 30], ease:.78, dps:.65, hp:1.8, take:.24, rng:1, el:'is', big:1.05, gift:['def', 5], where:'on The Ashen Coast',
    d:'Older than the coast. It remembers when this was the middle of a field.', lure:'One eye opens. This takes a while.', role:'Shields you and washes enemies away.',
    a:[['Snap', 'Worth the wait'], ['Borrowed Shell', 'Gives you a shield worth 15% of your health every 16 seconds when you are hurt'], ['High Tide', 'A wave hits everything around your target every 15 seconds and slows it']]},
  moth:  {n:'Lantern Moth', nm:'Glimmer', s:'pet/moth/mon/animals/ghost_moth', c:'#ffd97a', lvl:32, at:['hull', 58, 14], food:['ember', 12], ease:.72, dps:.75, hp:.8, take:.08, rng:4, el:'energi', big:.95, gift:['xp', 3], bolt:'effect/magic_dart#', where:'in The Broken Hull of the Lantern',
    d:'It has circled the ship\'s lamp for three hundred years. You are the first other light.', lure:'Dust falls from its wings and does not land.', role:'Heals you and strikes from a distance.',
    a:[['Spark', 'Strikes from a distance'], ['Golden Dust', 'Heals 8% of your health every 10 seconds when you are hurt'], ['Blinding Lamp', 'Flares every 15 seconds. Enemies around your target are hurt and take 20% more damage from you for 5 seconds']]},
};
const BST_K = Object.keys(BEASTS), BST = {l:[1, 10, 20], fall:3, back:90, free:2}; // l = level för förmågorna, free = platser utan stall
const STABLE = [null, {g:15000, n:'A Pen and a Roof', cap:4, xp:.25, d:'Room for 4 tamed animals. Companions that rest get 25% of the XP, and you can train them'}, {g:80000, n:'A Proper Stable', cap:6, xp:.5, d:'Room for all 6. Companions that rest get 50% of the XP'}, {g:300000, n:'The Emberhold Menagerie', cap:6, xp:.75, d:'Resting companions get 75% of the XP, and half of their gift works even while they rest'}];
// Träning: tre banor, tio steg var. Steg n kräver att djuret är level 3n.
const TRAIN = {s:{n:'Strength', v:3, t:'damage'}, t:{n:'Toughness', v:4, t:'health'}, b:{n:'Bond', v:3, t:'faster abilities'}}, TRAIN_MAX = 10;
const giftText = (b, v) => `+${+v.toFixed(1)}% ${{gold:'gold from monsters', crit:'critical chance', hp:'maximum health', critd:'critical damage', def:'armor', xp:'XP'}[b.gift[0]]}`;
for (const [k, b] of Object.entries(BEASTS)) { NPCS['wild_' + k] = {n:b.n, s:b.s, win:'tame', wild:k}; PET_FOOD[k] = [b.food[0], Math.ceil(b.food[1] / 2)]; }
NPCS.tove = {n:'Stablehand Tove', s:'mon/unique/maud', win:'stable', hi:'Animals are easy. Be calm, bring food, and never pretend. People could learn from that.'};
FOLK.push({id:'tove', tot:0, x:66, y:69});
TITLES.push({id:'tamer', n:'Beastfriend', d:'Tame three wild animals', ok:p => !!p.pets && BST_K.filter(k => p.pets[k]).length > 2, at:{main:3, vit:2}}, {id:'ark', n:'Keeper of the Wild', d:'Tame all six wild animals', ok:p => !!p.pets && BST_K.every(k => p.pets[k]), at:{main:8, vit:8}});
{
  const o = {}; for (const k of ['petLook', 'petStats', 'petAct', 'petTick', 'petTake', 'petKill', 'petXp', 'petCall', 'petSlow', 'petFresh', 'rbPerks', 'townLook', 'start', 'snap', 'enter']) o[k] = G[k];
  Object.assign(G, {
    bstAt:{}, bstGone:{},
    petIds() { const P = this.p.pets; return P ? ['wolf', 'drake', ...BST_K].filter(k => P[k]) : []; },
    bstN() { return this.petIds().filter(k => BEASTS[k]).length; },
    bstCap() { return this.p.stl ? STABLE[this.p.stl].cap : BST.free; },
    petTr(o, k) { return o && o.tr && o.tr[k] || 0; },
    // ---------- Gåvan: en liten bonus, hel från den som följer med och halv från de som vilar när stallet är färdigt ----------
    giftOf(id) { const q = this.p.pets[id], b = BEASTS[id]; return b.gift[1] * (.5 + Math.min(60, this.petEff(q)) / 40); },
    rbPerks(K) { o.rbPerks.call(this, K); const P = this.p.pets; if (!P) return; for (const k of BST_K) if (P[k]) { const f = P.act === k ? 1 : this.p.stl > 2 ? .5 : 0; if (f) K[BEASTS[k].gift[0]] += this.giftOf(k) * f; } },
    petLook(id, q) { const b = BEASTS[id]; return b ? {s:b.s, big:b.big, c:b.c, kind:b.n} : q ? o.petLook.call(this, id, q) : o.petLook.call(this, id); },
    petStats(id = this.p.pets.act, q = this.p.pets[id]) {
      const b = BEASTS[id], p = this.p; let s; if (b) { const l = this.petEff(q); s = {l, st:0, dps:this.petDps(l) * b.dps, mhp:Math.round(p.mhp * PET.hp * (.6 + .4 * Math.min(1, l / p.lvl)) * b.hp), take:b.take, rng:b.rng}; } else s = o.petStats.call(this, id, q);
      s.dps *= 1 + this.petTr(q, 's') * TRAIN.s.v / 100; s.mhp = Math.round(s.mhp * (1 + this.petTr(q, 't') * TRAIN.t.v / 100)); return s;
    },
    petCall(id) { const r = o.petCall.call(this, id); if (r) { this.recalc(); this.penLook(); } return r; },
    petTake(d, m) { const a = this.pet; if (!a || !(a.guardT > this.time)) return o.petTake.call(this, d, m); const t = a.st.take; a.st.take = .6; const r = o.petTake.call(this, d, m); a.st.take = t; return r; },
    petTick(dt) { const a = this.pet, n = a && this.petTr(a.o, 'b'); if (n) for (const k in a.ab) a.ab[k] -= dt * n * TRAIN.b.v / 100; return o.petTick.call(this, dt); },
    petAct(a, m) {
      const b = BEASTS[a.id]; if (!b) return o.petAct.call(this, a, m); const p = this.p, l = a.st.l, near = (c, r) => this.mons.filter(x => x.hp > 0 && x.aggro && !this.untouchable(x) && cheb(x, c) <= r), A = l >= BST.l[1], B = l >= BST.l[2], hurt = p.hp < p.mhp * .85, k = a.id;
      const wave = (c, r, fx) => { for (const [i, j] of this.around(c.x, c.y, r, true)) if (!this.map.opaque(i, j)) this.addFx(fx, i, j, .5, cheb({x:i, y:j}, c) * .07); }, line = q => this.fx.push({line:1, x:a.px, y:a.py, x2:q.px, y2:q.py, dur:.3, t:0});
      if (B && a.ab.b <= 0) {
        if (k === 'raven') { a.ab.b = 14; snd('howl'); near(m, 4).slice(0, 4).forEach((q, i) => this.later.push({t:i * .12, f:() => { if (q.hp > 0) { line(q); this.addFx('effect/cloud_gloom', q.x, q.y, .3); this.petHit(q, 1.5); } }})); a.cd = .8; return; }
        if (k === 'bear' && p.hp < p.mhp * .4) { a.ab.b = 25; a.guardT = this.time + 5; snd('boss'); a.yell = {t:'GRRRAAH!', a:0}; this.addFx('misc/halo', a.x, a.y, .6); }
        if (k === 'rime') { a.ab.b = 16; snd('ice'); const c = {x:m.x, y:m.y}; wave(c, 2, 'effect/cloud_cold#'); for (const q of near(c, 2)) this.petHit(q, 1.8, z => { z.slow = Math.max(z.slow, 4); z.frozen = Math.max(z.frozen, z.d.boss ? .3 : 1.5); }); a.cd = .8; return; }
        if (k === 'turtle') { a.ab.b = 15; snd('ice'); const c = {x:m.x, y:m.y}; wave(c, 2, 'effect/cloud_cold#'); for (const q of near(c, 2)) this.petHit(q, 2.2, z => { z.slow = Math.max(z.slow, 4); }); a.cd = .8; return; }
        if (k === 'moth') { a.ab.b = 15; snd('fire'); const c = {x:m.x, y:m.y}; wave(c, 2, 'effect/cloud_magic_trail#'); for (const q of near(c, 2)) this.petHit(q, 1.6, z => { z.crs = Math.max(z.crs || 0, this.time + 5); }); a.cd = .8; return; }
      }
      if (A && a.ab.a <= 0) {
        if (k === 'raven') { a.ab.a = 10; this.lungeTo(a, m); snd('hit', 'melee', true); this.petHit(m, 1.3, z => { z.weak = Math.max(z.weak || 0, this.time + 5); this.text('blinded', z.x, z.y - .3, b.c); }); a.cd = .8; return; }
        if (k === 'fox') { a.ab.a = 8; this.lungeTo(a, m); snd('hit', 'melee', true); this.petHit(m, 2.2, z => { z.dot = {n:4, t:1, el:'fysisk', a:Math.max(z.dot?.a || 0, a.st.dps * .15)}; }); a.cd = .8; return; }
        if (k === 'bear' && near(a, 1).length) { a.ab.a = 10; snd('boom'); this.shake = Math.max(this.shake || 0, .15); wave(a, 1, 'effect/cloud_calc_dust#'); for (const q of near(a, 1)) this.petHit(q, 1.8, z => { z.frozen = Math.max(z.frozen, z.d.boss ? .2 : .8); }); a.cd = .9; return; }
        if (k === 'rime') { a.ab.a = 8; snd('ice'); const c = {x:m.x, y:m.y}; wave(c, 1, 'effect/cloud_cold#'); for (const q of near(c, 1)) this.petHit(q, 1.4, z => { z.slow = Math.max(z.slow, 4); }); a.cd = .8; return; }
        if (k === 'turtle' && hurt) { a.ab.a = 16; p.ward = Math.max(p.ward || 0, Math.round(p.mhp * .15)); p.wardT = 8; snd('heal'); this.addFx('misc/halo', p.x, p.y, .6); this.text('shell', p.x, p.y - .3, b.c); }
        if (k === 'moth' && hurt) { a.ab.a = 10; const h = Math.round(p.mhp * .08); p.hp = Math.min(p.mhp, p.hp + h); this.text('+' + h, p.x, p.y, '#7dff8a', true); this.addFx('effect/cloud_magic_trail#', p.x, p.y, .5); snd('heal'); }
      }
      if (a.cd > 0) return; a.cd = PET.int; this.lungeTo(a, m); if (b.bolt) return this.shoot(b.bolt, a, m, () => this.petHit(m, 1), b.el); this.petHit(m, 1, k === 'rime' ? z => { z.slow = Math.max(z.slow, 2); } : null);
    },
    petXp(id, n) { const P = this.p.pets, q = P && P[id], was = q ? q.l : 0; o.petXp.call(this, id, n); if (!q || q.l === was) return; const b = BEASTS[id]; if (b) { for (const i of [1, 2]) if (q.l >= BST.l[i] && was < BST.l[i]) this.sys(`${q.n} has learned ${b.a[i][0]}`, [b.a[i][1] + '.']); this.recalc(); } },
    petKill(m, xp) {
      o.petKill.call(this, m, xp); const P = this.p.pets; if (!P || m.minion) return; const s = STABLE[this.p.stl || 0]; if (s) for (const k of this.petIds()) if (k !== P.act) this.petRest(P[k], xp * s.xp);
      const a = this.pet; if (P.act === 'fox' && a && !(a.down > 0) && a.st.l >= BST.l[2] && Math.random() < (m.d.boss ? 1 : .08)) { const k = Math.random() < .12 ? 'ember' : ['hide', 'bone', 'iron'][rint(0, 2)]; this.addMat(k, k === 'ember' ? 1 : rint(2, 4), a, -.4); snd('coin'); }
    },
    petRest(q, n) { if (q.l >= this.p.lvl) return; q.xp += n; while (q.l < this.p.lvl && q.xp >= xpNeed(q.l)) { q.xp -= xpNeed(q.l); q.l++; } if (q.l >= this.p.lvl) q.xp = 0; }, // växer i lugn och ro, utan rutor på skärmen
    // ---------- De vilda ----------
    bstWild(k) { const b = BEASTS[k], P = this.p.pets; return this.p.lvl >= b.lvl && !(P && P[k]); },
    bstSpot(k) { // närmaste öppna ruta som går att nå, räknas ut en gång per djur
      if (k in this.bstAt) return this.bstAt[k]; const [id, tx, ty] = BEASTS[k].at, m = this.maps[id]; if (!m) return null; const seen = m.reach(m.start.x, m.start.y); let b = null, bs = 1e9;
      for (let y = 2; y < m.h - 2; y++) for (let x = 2; x < m.w - 2; x++) { const s = Math.hypot(x - tx, y - ty); if (s >= bs || !seen[m.i(x, y)] || m.solid(x, y) || DIR8.some(([a, c]) => m.solid(x + a, y + c)) || m.npcs.some(n => cheb(n, {x, y}) < 3) || m.portals.some(n => cheb(n, {x, y}) < 4) || (m.spots || []).some(n => cheb(n, {x, y}) < 2)) continue; bs = s; b = {x, y}; } return this.bstAt[k] = b;
    },
    bstPlace() {
      for (const k of BST_K) { const m = this.maps[BEASTS[k].at[0]]; if (!m) continue; const id = 'wild_' + k, on = this.bstWild(k) && !(this.bstGone[k] > this.time), was = m.npcs.some(n => n.id === id); if (on === was) continue; if (!on) { m.npcs = m.npcs.filter(n => n.id !== id); continue; } const f = this.bstSpot(k); if (f && !(this.map === m && (cheb(f, this.p) < 1 || this.occ.has(m.i(f.x, f.y))))) m.npcs.push({id, wild:1, ...f}); }
    },
    petSlow() {
      o.petSlow.call(this); this.bstPlace(); const p = this.p; if (this.mons.some(m => m.aggro)) return; const k = BST_K.find(k => this.bstWild(k) && !p.bsk.includes(k)); if (k && (this.map.id === 'surface' || this.map.id === BEASTS[k].at[0])) { p.bsk.push(k); snd('howl'); this.sys(BEASTS[k].n + ' sighted', [`A wild animal has been seen ${BEASTS[k].where}.`, `Bring ${BEASTS[k].food[1]} ${MATS[BEASTS[k].food[0]].n}, and patience.`]); this.save(); }
    },
    tameCan(k) { const b = BEASTS[k]; return !this.bstWild(k) ? 'gone' : this.bstN() >= this.bstCap() ? 'room' : (this.p.mat[b.food[0]] || 0) < b.food[1] ? 'food' : this.mons.some(m => m.aggro && cheb(m, this.p) < 10) ? 'fight' : ''; },
    tameFlee(k) { this.bstGone[k] = this.time + BST.back; this.bstPlace(); snd('no'); this.say(`${BEASTS[k].n} ran off. It will be back in a minute or two.`, '#ff9a8a'); },
    tameJoin(k, name) {
      const p = this.p, b = BEASTS[k]; if (this.tameCan(k)) return false; p.mat[b.food[0]] -= b.food[1]; const P = p.pets = p.pets || {}; P[k] = {n:this.petName(name, b.nm), l:Math.max(1, p.lvl - 3), xp:0}; P.act = k; this.bstPlace(); this.petSpawn(); this.recalc(); this.penLook(); snd('quest'); for (let i = 0; i < 4; i++) this.addFx('effect/cloud_magic_trail#', p.x, p.y, .6, i * .1);
      this.sys(P[k].n + ' joins you', [b.role, `While it follows you: ${giftText(b, this.giftOf(k))}.`]); this.titles(null); this.save(); return true;
    },
    // ---------- Stallet ----------
    stlUp() { const p = this.p, s = STABLE[(p.stl || 0) + 1]; if (!s || !this.hsL() || !this.home() || p.gold < s.g) return false; p.gold -= s.g; p.stl = (p.stl || 0) + 1; this.townLook(); this.recalc(); snd('forge'); snd('level'); this.sys(s.n, [s.d + '.', ...(p.stl === 1 ? ['It stands next to your house in Emberhold.'] : [])]); this.save(); return true; },
    trCost(q, k) { const n = this.petTr(q, k) + 1; return n > TRAIN_MAX ? null : {n, l:n * 3, g:Math.round(120 * Math.pow(n, 2.2) / 10) * 10}; },
    petTrain(id, k) { const p = this.p, q = p.pets && p.pets[id], c = q && TRAIN[k] && this.trCost(q, k); if (!c || !p.stl || !this.home() || q.l < c.l || p.gold < c.g) return false; p.gold -= c.g; q.tr = {s:0, t:0, b:0, ...q.tr}; q.tr[k] = c.n; snd('level'); this.petFresh(); this.dirty = true; this.save(); return true; },
    penLook() { // hagen bredvid huset: de som vilar står där
      const m = this.maps && this.maps.surface, l = this.p.stl || 0; if (!m || !l) return; m.rect(67, 67, 6, 6, (x, y) => m.set(x, y, 'm')); for (const y of [67, 68, 70, 71, 72]) m.put(67, y, 'x/fence', 1); for (const x of [68, 69, 70, 71, 72]) m.put(x, 72, 'x/fence', 1); m.put(69, 68, 'x/hay', 1); m.put(70, 68, 'x/hay', 1); for (const x of [68, 69, 70, 71]) m.put(x, 67, 'x/fence', 1); if (l > 2) m.put(72, 67, 'dngn/blue_fountain', 1);
      const P = this.p.pets, S = [[71, 69], [69, 71], [72, 70], [70, 70], [72, 71], [71, 71], ...(l > 2 ? [] : [[72, 67]])]; if (P) this.petIds().filter(k => k !== P.act).slice(0, S.length).forEach((k, i) => m.put(...S[i], this.petLook(k, P[k]).s, 1)); m.img = m.big = null;
      const p = this.p; if (this.map === m && m.solid(p.x, p.y)) { const f = this.freeNear(66, 68); if (f) this.jump(...f); }
    },
    townLook() { o.townLook.call(this); this.penLook(); },
    start(d) {
      this.bstGone = {}; for (const m of Object.values(this.maps)) m.npcs = m.npcs.filter(n => !n.wild); d = {...d, stl:Math.max(0, Math.min(3, Math.floor(+d.stl) || 0)), bsk:Array.isArray(d.bsk) ? d.bsk.filter(k => BEASTS[k]) : []};
      if (d.pets) for (const q of Object.values(d.pets)) if (q && q.tr) for (const k in TRAIN) q.tr[k] = Math.max(0, Math.min(TRAIN_MAX, Math.floor(+q.tr[k]) || 0)); o.start.call(this, d); this.bstPlace(); this.townLook();
    },
    snap() { const s = o.snap.call(this); s.stl = this.p.stl || 0; s.bsk = [...(this.p.bsk || [])]; return s; },
  });
}
if (typeof UI !== 'undefined') {
  const act = UI.act, key = UI.key, close = UI.close, open = UI.open;
  const cat = m => m === 'calm' ? 'It looks away. Hold to come closer.' : m === 'warn' ? 'Its ears go up. Let go!' : 'It is watching you. Stand still.';
  Object.assign(UI, {
    tm:null, stSel:null,
    // ---------- Tämjandet: håll in när djuret tittar bort, släpp när det tittar på dig ----------
    w_tame() {
      const id = this.data, k = NPCS[id] && NPCS[id].wild, b = BEASTS[k]; if (!b) return this.box('Wild animal', '<p>It is gone.</p>'); const T = this.tm, no = G.tameCan(k), [fk, fn] = b.food, have = G.p.mat[fk] || 0;
      if (T && T.done) return this.box(b.n, `<div class="tame won" style="--c:${b.c}"><div class="tpic">${ic(b.s, 128)}</div></div><p>It takes the food out of your hand. Then it waits for you to start walking.</p><label class="nm">Give it a name<input id="pname" maxlength="12" autocomplete="off" placeholder="${b.nm}"></label><p>${b.role} While it follows you: <b class="up">${giftText(b, b.gift[1] * (.5 + Math.min(60, Math.max(1, G.p.lvl - 3)) / 40))}</b>.</p>`, btn('tamejoin', 'Take it with you', 'go'));
      if (T) return this.box(b.n, `<div class="tame ${T.mood}" style="--c:${b.c}"><div class="tpic">${ic(b.s, 128)}<i>${T.mood === 'calm' ? '' : '!'}</i></div><p class="tmo" role="status">${cat(T.mood)}</p><div class="bar q"><i style="width:${T.t}%"></i><span>Trust</span></div><p class="tsp">${this.tmPaws()}</p></div>`, btn('close', 'Back away') + `<button class="b go thold" data-a="none" aria-label="Hold to come closer">Hold to come closer</button>`);
      return this.box(b.n, `<div class="chat">${ic(b.s, 96)}<div><p>${b.lure}</p><p class="mut">${b.d}</p></div></div><p><b style="color:${b.c}">${b.role}</b></p><p>Come closer while it looks away, and stand still when it looks at you. If you scare it three times it runs off for a while.</p><p>It wants <b class="${have >= fn ? 'up' : 'dn'}">${fn} ${MATS[fk].n}</b>. You have ${have}. It only eats if it trusts you.</p>${no === 'room' ? `<p class="bad">You have no room for more animals. ${G.p.stl ? 'Ask Stablehand Tove to build a bigger stable' : G.hsL() ? 'Ask Stablehand Tove in Emberhold to build a stable' : 'Buy a house in Emberhold, and Stablehand Tove can build a stable next to it'}.</p>` : no === 'fight' ? '<p class="bad">Not while something is hunting you.</p>' : ''}`, btn('close', 'Leave it alone') + btn(no ? 'none' : 'tamego', 'Approach', no ? 'no' : 'go'));
    },
    tmPaws() { const T = this.tm; return [0, 1, 2].map(i => `<span class="${i < T.sp ? 'x' : ''}">${i < T.sp ? '✕' : '●'}</span>`).join('') + `<em>${BST.fall - T.sp} ${BST.fall - T.sp > 1 ? 'tries' : 'try'} left</em>`; },
    tmStart(k) { this.tmStop(); this.tm = {k, t:0, mood:'calm', left:1.6, sp:0, hold:false, over:0, at:performance.now()}; this.render(); this.tmI = setInterval(() => this.tmTick(), 40); },
    tmStop() { clearInterval(this.tmI); this.tmI = 0; this.tm = null; },
    tmTick(dt) {
      const T = this.tm; if (!T || T.done) return; if (this.win !== 'tame') return this.tmStop(); const now = performance.now(), b = BEASTS[T.k]; dt = dt ?? Math.min(.1, (now - T.at) / 1000); T.at = now; const was = T.mood;
      if ((T.left -= dt) <= 0) { if (T.mood === 'calm') { T.mood = 'warn'; T.left = .42 + .25 * b.ease; } else if (T.mood === 'warn') { T.mood = 'eyes'; T.left = rnd(.8, 1.5); } else { T.mood = 'calm'; T.left = rnd(1.1, 2.4); } }
      if (T.mood === 'eyes' && T.hold) { if ((T.over += dt) > .18) { T.over = 0; T.hold = false; T.sp++; T.t = Math.max(0, T.t - 30); snd('no'); if (T.sp >= BST.fall) { const k = T.k; this.tmStop(); this.close(); return G.tameFlee(k); } } } else { T.over = 0; if (T.hold) T.t = Math.min(100, T.t + 24 * b.ease * dt); }
      if (T.t >= 100) { T.done = true; clearInterval(this.tmI); this.tmI = 0; snd('quest'); return this.render(); }
      const e = $('#win .tame'); if (!e) return; if (was !== T.mood) { e.className = 'tame ' + T.mood; $('.tmo', e).textContent = cat(T.mood); $('.tpic i', e).textContent = T.mood === 'calm' ? '' : '!'; if (T.mood === 'warn') snd('tip'); } $('.bar i', e).style.width = T.t + '%'; if (T.shown !== T.sp) { T.shown = T.sp; $('.tsp', e).innerHTML = this.tmPaws(); } $('#win .thold')?.classList.toggle('on', T.hold);
    },
    key(e) { if (this.win === 'tame' && this.tm && !this.tm.done && e.code === 'Space') { e.preventDefault(); if (!e.repeat) this.tm.hold = true; return; } return key.call(this, e); },
    close(...a) { this.tmStop(); return close.apply(this, a); },
    open(w, d) { this.tmStop(); return open.call(this, w, d); },
    // ---------- Stallet ----------
    stbNote() { return G.p.stl ? `Companions that rest get ${nr(STABLE[G.p.stl].xp * 100)}% of the XP you earn.` : 'Only the one that follows you gains XP. A stable next to your house changes that.'; },
    w_stable() {
      const p = G.p, P = p.pets || {}, l = p.stl || 0, s = STABLE[l + 1], home = G.home(), hs = G.hsL(), ok = s && hs && home && p.gold >= s.g, ids = G.petIds(), sel = P[this.stSel] ? this.stSel : P.act || ids[0];
      const card = k => { const L = G.petLook(k, P[k]); return `<button class="b stc ${k === sel ? 'on' : ''}" data-a="stsel:${k}" aria-pressed="${k === sel}">${ic(L.s, 48)}<b>${esc(P[k].n)}</b><small>Level ${P[k].l}${k === P.act ? '<br>With you' : ''}</small></button>`; };
      const train = () => { const q = P[sel]; return `<h3>Train ${esc(q.n)}</h3>${Object.entries(TRAIN).map(([k, t]) => { const c = G.trCost(q, k), n = G.petTr(q, k), can = c && home && q.l >= c.l && p.gold >= c.g; return `<div class="row"><p><b>${t.n} ${n} of ${TRAIN_MAX}</b><span>+${n * t.v}% ${t.t}${c ? `, next +${c.n * t.v}%` : ''}${c && q.l < c.l ? `. <em>Needs level ${c.l}</em>` : ''}</span></p>${c ? btn(can ? `sttr:${sel}*${k}` : 'none', c.g.toLocaleString('en-US') + ' g', can ? 'go' : 'no') : '<em class="ok">Done</em>'}</div>`; }).join('')}`; };
      return this.box('Stablehand Tove', `<div class="chat">${ic(NPCS.tove.s, 64)}<p>${NPCS.tove.hi}</p></div>${l ? `<h3>${STABLE[l].n}<em class="ok"> step ${l} of 3</em></h3><p>${STABLE[l].d}.</p>` : ''}
        ${s ? `<section class="bld"><div class="bh"><div><h3>${l ? 'Next: ' : ''}${s.n}</h3><p>${s.d}.</p></div></div><p>Price: <b class="${p.gold >= s.g ? 'up' : 'dn'}">${s.g.toLocaleString('en-US')} gold</b>. You have ${p.gold.toLocaleString('en-US')}.</p>${hs ? btn(ok ? 'stlup' : 'none', l ? 'Build it' : 'Build a stable', ok ? 'go' : 'no') : '<p class="bad">The stable stands next to your house. Buy one from Builder Edda first.</p>'}</section>` : ''}
        <h3>Your companions<em> ${G.bstN()} of ${G.bstCap()} tamed animals</em></h3>${ids.length ? `<div class="stcs">${ids.map(card).join('')}</div>${sel !== P.act ? `<div class="all">${btn('stcall:' + sel, `Take ${esc(P[sel].n)} with you`, 'go')}</div>` : ''}${l ? train() : '<p class="mut">Build a stable to train them.</p>'}` : '<p class="mut">You travel alone, for now.</p>'}${this.bstList()}`, btn('win:pet', 'Companion') + btn('close', 'Close'));
    },
    bstList() { const P = G.p.pets || {}; return `<h3>Wild animals<em> ${G.bstN()} of ${BST_K.length} tamed</em></h3>${BST_K.map(k => { const b = BEASTS[k], has = !!P[k], see = G.p.lvl >= b.lvl; return `<div class="row ${has || see ? '' : 'low'}">${ic(b.s, 32)}<p><b style="color:${b.c}">${has ? esc(P[k].n) : see ? b.n : '???'}</b><span>${has ? `${b.role} ${giftText(b, G.giftOf(k))}` : see ? `${b.role} Seen ${b.where}. Wants ${b.food[1]} ${MATS[b.food[0]].n}` : `Appears at level ${b.lvl}`}</span></p>${has ? '<em class="ok">Tamed</em>' : ''}</div>`; }).join('')}`; },
    act(a, e) {
      const [k, v] = a.split(':'), again = () => { const y = $('#win .body')?.scrollTop || 0; this.refresh(); this.render(); if ($('#win .body')) $('#win .body').scrollTop = y; };
      if (k === 'tamego') { const w = NPCS[this.data]?.wild; if (w && !G.tameCan(w)) { snd('click'); this.tmStart(w); } return; } if (k === 'tamejoin') { const w = this.tm && this.tm.k, n = $('#pname').value; if (w && G.tameJoin(w, n)) this.close(); return; }
      if (k === 'stlup') { if (G.stlUp()) again(); return; } if (k === 'stsel') { this.stSel = v; snd('click'); return again(); } if (k === 'stcall') { G.petCall(v); return again(); } if (k === 'sttr') { const [i, t] = v.split('*'); if (G.petTrain(i, t)) again(); return; } return act.call(this, a, e);
    },
  });
  document.addEventListener('pointerdown', e => { if (UI.tm && !UI.tm.done && e.target.closest('.thold')) { e.preventDefault(); UI.tm.hold = true; } }); for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { if (UI.tm) UI.tm.hold = false; }); addEventListener('keyup', e => { if (e.code === 'Space' && UI.tm) UI.tm.hold = false; });
  TIPS.push({id:'wild', t:'A wild animal', m:'It might follow you if it learns to trust you. Tap it, and be patient.', k:'It might follow you if it learns to trust you. Click it, and be patient.', on:() => !G.mons.some(m => m.aggro) && G.map.npcs.some(n => n.wild && cheb(n, G.p) < 7), off:() => UI.win === 'tame'});
}
