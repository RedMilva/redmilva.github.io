// Händelser ute i världen: en karavan som anfalls, en vilsen bybo, någon i en bur och en handlare som inte stannar länge.
// p.ev = {t:sekunder utomhus kvar till nästa, o:sorterna som är kvar i omgången, n:{sort:klarade}, w:otur med föremålen, f:[räddade som bor i Emberhold], c:händelsen just nu eller null}
// c = {k, m:kartan, x, y, left:sekunder kvar, st:'wait'|'on', who, l:handlarens varor, dn:fall, i:kinder}. this.evR är striden just nu och sparas aldrig: den som stänger spelet mitt i får börja om på samma plats.
'use strict';
const EV_C = '#ffa23e', EV = {lvl:5, first:150, gap:[420, 660], stay:420, near:7, xp:.2, killXp:320, hp:1.15, dmg:1.05, waves:[5, 7, 8], guards:9, amb:[6, 8], wag:2.1, bite:11, help:2.2, star:[[.65, 3], [.3, 2]],
  gold:[0, 45, 75, 120], em:[0, 2, 4, 7], own:[0, .08, .16, .28], luck:.05};
const EV_K = {
  car:{n:'A caravan under attack', s:'mon/animals/yak', hi:'Bandits have stopped a wagon on the road.', go:'Stand by the wagon until they give up.', it:'evboots'},
  vil:{n:'Someone is lost', s:'mon/human', hi:'Somebody is calling for help, not very loudly.', go:'Walk them home. Something will try to stop you.', it:'evlamp'},
  pri:{n:'Someone in a cage', s:'mon/human', hi:'A camp has taken a prisoner.', go:'Defeat every guard to open the cage.', it:'evhood'},
  tra:{n:'A trader nobody knows', s:'x/folk19', hi:'A stranger has unrolled a carpet in the middle of nowhere.', go:'Everything on it is for sale, until they leave.', it:'evcoat'},
}, EV_L = Object.keys(EV_K);
// Föremålen som bara finns i händelserna. Passar alla klasser och får alltid klassens main stat
Object.assign(ITEMS, {
  evboots:{n:'Long Road Boots', slot:'boots', def:6, move:.16, price:3200, lvl:5, uniq:1, icon:'item/armour/boots1_brown', doll:'player/boots/middle_ybrown', perk:{gold:12}, perkT:'You find 12% more gold'},
  evlamp: {n:'Lamp for the Way Home', slot:'amulet', def:4, crit:3, price:3200, lvl:5, uniq:1, icon:'item/misc/misc_lamp', perk:{low:10}, perkT:'Take 10% less damage below 35% health'},
  evhood: {n:'Lockpicker\'s Hood', slot:'helmet', def:8, crit:3, price:3400, lvl:5, uniq:1, icon:'item/armour/headgear/hat2', doll:'player/head/hood_green', perk:{eb:12}, perkT:'Deal 12% more damage to elites and bosses'},
  evcoat: {n:'Coat of Forty Pockets', slot:'armor', def:18, price:4200, lvl:5, uniq:1, icon:'item/armour/leather_armour1', doll:'player/body/leather_heavy', perk:{dodge:5}, perkT:'You dodge 5% more attacks'},
});
// De som kan flytta till Emberhold. b = vad deras tacksamhet är värd, för alltid
const EV_FOLK = [
  {id:'r_baker', n:'Baker Agda', s:'x/folk10', x:49, y:62, b:{hp:2}, t:'+2% maximum health', a:'I only went out for flour. That was on Tuesday.', l:['Real bread. With a crust. You would not believe what they have been eating here.', 'I count the loaves every evening. There is always one missing. I blame the cat.']},
  {id:'r_mason', n:'Mason Edvard', s:'x/folk11', x:38, y:62, b:{def:4}, t:'+4% armor', a:'I followed a good stone. Then another good stone.', l:['Whoever built this wall was in a hurry. I respect that. I will fix it.', 'Stone does not lie. It just takes a very long time to say anything.']},
  {id:'r_nurse', n:'Nurse Ronja', s:'x/folk12', x:69, y:55, b:{hp:2}, t:'+2% maximum health', a:'I was looking for a patient. Now I suppose I am one.', l:['Drink water. Sleep. Stop getting bitten. That will be all.', 'I have seen worse. Not on somebody who was still walking.']},
  {id:'r_clerk', n:'Clerk Joar', s:'x/folk13', x:44, y:56, b:{gold:6}, t:'+6% gold', a:'The map was correct. The world was wrong.', l:['I have started a list of who owes you money. It is short. The other list is not.', 'Everything in its place. Except the goat. The goat goes where it wants.']},
  {id:'r_scout', n:'Scout Runar', s:'x/folk14', x:72, y:58, b:{crit:1}, t:'+1% critical chance', a:'I am a scout. Please do not tell anyone about this.', l:['I was never lost. I was exploring in a circle.', 'Aim for where it hurts. If you do not know where, ask it.']},
  {id:'r_teach', n:'Teacher Maja', s:'x/folk15', x:59, y:49, b:{xp:3}, t:'+3% XP from monsters', a:'I taught geography, if you can believe that.', l:['Today the children learned to count to ten. Tomorrow we do goblins.', 'There are no stupid questions. There are a few stupid caves.']},
  {id:'r_arms', n:'Old Sergeant Britt', s:'x/folk16', x:63, y:66, b:{dmg:2, spell:2}, t:'+2% weapon and spell damage', a:'I had them surrounded. All of them. From the inside.', l:['Shoulders down. Feet apart. Now hit it as if it owes you a goat.', 'I retired once. I did not care for it.']},
  {id:'r_star', n:'Stargazer Ylva', s:'x/folk17', x:61, y:49, b:{main:8}, t:'+8 main stat', a:'I was looking up. That was the whole problem.', l:['There is a new light up there. It was not on my map last year, and I think it is looking back.', 'The stars say you will be fine. They are very far away, though.']},
];
const EV_WHO = ['Pilgrim Anders', 'Tinker Saga', 'Shepherd Olof', 'Widow Greta', 'Messenger Kim', 'Fiddler Stig'], EV_WS = ['x/folk1', 'x/folk4', 'x/folk0', 'x/folk6', 'x/folk3', 'x/folk7'], EV_WA = ['I thought I knew a shortcut.', 'It was a very convincing sign.', 'My sheep are fine. I am the problem.', 'I was told to turn left at the big tree. They are all big trees.', 'The letter is only four months late.', 'I played them a song. They put me in a corner.'];
const evWho = i => i < EV_FOLK.length ? EV_FOLK[i] : {n:EV_WHO[i - EV_FOLK.length], s:EV_WS[i - EV_FOLK.length], a:EV_WA[i - EV_FOLK.length]};
for (const f of EV_FOLK) { NPCS[f.id] = {n:f.n, s:f.s, win:'evfolk', lines:f.l}; FOLK.push({id:f.id, tot:0, x:f.x, y:f.y}); }
NPCS.evcar = {n:'Carter Holger', s:'x/folk18', win:'evcar', hi:'They want the wagon. I want the wagon. Somebody has to be disappointed.'}; NPCS.evwag = {n:'The Wagon', s:'item/misc/misc_box', win:'evcar'};
NPCS.evwho = {n:'Someone', s:'mon/human', win:'evwho'}; NPCS.evtra = {n:'The Quiet Trader', s:'x/folk19', win:'evtra', hi:'I am never here twice. Well, I am. But never the same here.'};
TITLES.push({id:'ev5', n:'Friend of the Road', d:'Help out in 5 events in the world', ok:p => !!p.ev && evDone(p) >= 5, at:{main:3, vit:3}}, {id:'evall', n:'Everyone Came Home', d:'Bring all eight lost people to Emberhold', ok:p => !!p.ev && p.ev.f.length >= EV_FOLK.length, at:{main:8, vit:6}});
const evDone = p => EV_L.reduce((n, k) => n + (k === 'tra' ? 0 : p.ev.n[k] || 0), 0);
if (typeof TROPHIES !== 'undefined') for (const [n, name, icon, b] of [[10, 'A Wagon Wheel', 'item/armour/shields/buckler1', {gold:5}], [30, 'Thirty Thank-You Notes', 'item/scroll/scroll-blue', {hp:3}]]) { const k = 'e_' + n; TROPHIES[k] = {g:'Out in the world', n:name, icon, b, has:p => !!p.ev && evDone(p) >= n, how:`Help out in ${n} events in the world`}; TRO_K.push(k); }
{
  const o = {}; for (const k of ['start', 'snap', 'enter', 'townLook', 'wbTick', 'tick', 'ai', 'hurt', 'die', 'nemFlee', 'rbPerks', 'today', 'folSpec', 'rebirth', 'sgStart']) o[k] = G[k];
  const IDS = ['evcar', 'evwag', 'evwho', 'evtra'], num = (v, lo, hi) => Number.isFinite(+v) ? Math.max(lo, Math.min(hi, +v)) : lo, pick = l => l[rint(0, l.length - 1)], fmt = n => n.toLocaleString('en-US');
  Object.assign(G, {
    evOpen() { return !!this.p && this.p.lvl >= EV.lvl; },
    evOut(M = this.map) { return !!M && (['surface', 'snow', 'coast'].includes(M.id) || !!M.world); }, // där händelser kan dyka upp: under bar himmel och i de krossade världarna
    evCur() { const c = this.p && this.p.ev && this.p.ev.c; return c && c.m === this.map.id ? c : null; },
    evHome(M = this.map) { if (M.id === 'surface') return {x:55, y:65}; const t = M.world ? null : doorTo(M, 'surface'); return t ? {x:t.x, y:t.y} : {x:M.start.x, y:M.start.y}; },
    evFar(q, M = this.map) { if (M.id !== 'surface') return cheb(q, this.evHome(M)); const t = TOWN; return Math.max(0, t.x - q.x, q.x - t.x - t.w + 1, t.y - q.y, q.y - t.y - t.h + 1); }, // steg kvar hem: till muren, eller till porten på andra kartor
    evAt() { // dit pilen pekar
      const c = this.evCur(), r = this.evR; if (!c) return null; if (c.k === 'vil' && c.st === 'on' && r && r.v) return r.v.down || cheb(r.v, this.p) > 8 ? {x:r.v.x, y:r.v.y} : this.evHome(); return {x:c.x, y:c.y};
    },
    // ---------- Var ----------
    evSpot(k) {
      const M = this.map, p = this.p, seen = M.reach(p.x, p.y), bad = M.spawns.filter(s => MONSTERS[s.m] && s.at !== Infinity && (MONSTERS[s.m].boss || this.monLvl(s.m) > p.lvl + 2)), ok = (x, y) => M.in(x, y) && seen[M.i(x, y)] && this.free(x, y) && !this.safe(x, y); let best = null, bs = 1e9;
      for (let i = 0; i < 500; i++) {
        const x = rint(Math.max(2, p.x - 38), Math.min(M.w - 3, p.x + 38)), y = rint(Math.max(2, p.y - 38), Math.min(M.h - 3, p.y + 38)), q = {x, y}; if (!ok(x, y) || !ok(x + 1, y) || !ok(x, y + 1) || !ok(x - 1, y)) continue; const d = cheb(q, p), h = this.evFar(q); if (d < 11 || k === 'vil' && (h < 22 || h > 60) || M.portals.some(t => cheb(t, q) < 5) || M.npcs.some(n => cheb(n, q) < 5) || bad.some(s => cheb(s, q) < 9)) continue;
        let s = 0; for (const [a, b] of this.around(x, y, 4)) if (M.solid(a, b)) s += 1; if (s > 26) continue; s += Math.abs(d - 20) * .4 + rnd(0, 5); if (s < bs) { bs = s; best = q; }
      } return best;
    },
    // ---------- När ----------
    evNext() { const e = this.p.ev; if (!e.o.length) { e.o = [...EV_L].sort(() => Math.random() - .5); if (e.o[0] === e.last) e.o.push(e.o.shift()); } return e.o[0]; },
    evStart(k = this.evNext()) {
      const p = this.p, e = p.ev, q = this.evSpot(k); if (!q) return false; const i = e.o.indexOf(k); if (i >= 0) e.o.splice(i, 1); e.last = k; const c = e.c = {k, m:this.map.id, x:q.x, y:q.y, left:EV.stay, st:'wait', dn:0, i:this.evKinds()};
      if (k === 'vil' || k === 'pri') { const l = EV_FOLK.map((f, i) => i).filter(i => !e.f.includes(EV_FOLK[i].id)); c.who = l.length ? pick(l) : EV_FOLK.length + rint(0, EV_WHO.length - 1); } if (k === 'tra') c.l = this.evStock(); this.evPlace(); const K = EV_K[k], z = this.map.world ? '' : ` in ${zoneAt(this.map, q.x, q.y).n}`;
      snd(k === 'tra' ? 'coin' : 'horn'); this.sys(K.n, [K.hi, K.go, `Follow the orange arrow on your map${z ? `. It is${z}` : ''}.`]); this.dirty = true; this.save(); return true;
    },
    evKinds() { // två sorters fiender som hör hemma här
      const M = this.map, L = this.p.lvl; if (M.id === 'surface') return L < 8 ? ['goblin', 'slinger'] : pick([['orc', 'slinger'], ['orcwar', 'slinger'], ['skel', 'ghoul']]); const l = [...new Set(M.spawns.map(s => s.m))].filter(k => { const b = MONSTERS[k]; return b && !b.boss && !b.still && !b.summon && b.spd > 1; }).sort(() => Math.random() - .5); return l.length ? l.slice(0, 2) : ['orc', 'slinger'];
    },
    // ---------- Sätta ut och ta bort ----------
    evPlace() {
      this.evWipe(); const c = this.evCur(), M = this.map; if (!c) return; if (c.st === 'on') c.st = 'wait'; this.evR = {w:0, q:0, mad:0};
      if (c.who !== undefined) Object.assign(NPCS.evwho, {n:evWho(c.who).n, s:evWho(c.who).s}); const put = (id, x, y, more) => M.npcs.push({id, x, y, ev:1, ...more});
      if (c.k === 'car') { put('evwag', c.x, c.y, {nd:1}); put('evwag', c.x + 1, c.y, {nd:1}); const f = [[c.x - 1, c.y], [c.x, c.y + 1], [c.x + 2, c.y], [c.x, c.y - 1]].find(([x, y]) => M.in(x, y) && !M.solid(x, y)); if (f) put('evcar', ...f); } else put(c.k === 'tra' ? 'evtra' : 'evwho', c.x, c.y, c.k === 'pri' ? {nd:1} : {});
      const p = this.p; if (M.npcs.some(n => n.ev && n.x === p.x && n.y === p.y)) { const f = this.freeNear(p.x, p.y); if (f) this.jump(...f); } for (const m of [...this.mons]) if (M.npcs.some(n => n.ev && n.x === m.x && n.y === m.y)) { const f = this.freeNear(m.x, m.y); if (f) { this.occ.delete(M.i(m.x, m.y)); Object.assign(m, {x:f[0], y:f[1], px:f[0], py:f[1], mv:null}); this.occ.set(M.i(...f), m); } }
    },
    evWipe() { for (const M of Object.values(this.maps)) if (M && M.npcs) M.npcs = M.npcs.filter(n => !IDS.includes(n.id)); for (const m of [...this.mons || []]) if (m.ev) this.nightGone(m); this.evR = null; const t = this.p && this.p.talk; if (t && IDS.includes(t.id)) this.p.talk = null; },
    evOver(t = 1) { const e = this.p.ev; e.c = null; e.t = Math.round(rint(...EV.gap) * t); if (e.fast) e.t = 15; this.evWipe(); this.dirty = true; this.save(); },
    // ---------- Fienderna ----------
    evTune(k, el) {
      const L = Math.max(5, this.p.lvl), d = this.trTune(k, 1, el, L), soft = Math.pow(.987, Math.max(0, L - 60)) * Math.min(1, .55 + (L - 5) * .065); d.hp = Math.max(1, Math.round(d.hp * EV.hp * soft)); const D = EV.dmg * Math.min(1, .6 + (L - 5) * .06); d.dmg = d.dmg.map(v => v * D); for (const q of ['slam', 'breath', 'call']) if (d[q]) d[q] = {...d[q], dmg:d[q].dmg * D}; if (d.healer) d.healer = Math.round(d.healer * EV.hp * soft);
      d.xp = Math.max(1, Math.round(xpNeed(L) / EV.killXp * (el ? 2.5 : 1))); d.gold = [Math.ceil(L * .4), Math.ceil(L)].map(v => v * (el ? 3 : 1)); return d;
    },
    evSend(n, at, r0, r1, el, wake) { // n fiender runt en punkt, på rutor som går att nå därifrån
      const M = this.map, c = this.p.ev.c, seen = M.reach(at.x, at.y), l = this.around(at.x, at.y, r1, true).filter(([x, y]) => cheb({x, y}, at) >= r0 && seen[M.i(x, y)] && this.free(x, y) && !this.safe(x, y) && cheb({x, y}, this.p) > 1).sort(() => Math.random() - .5), es = Object.keys(ELITES).filter(k => this.p.lvl > 7 || k !== 'storm' && k !== 'ember'); let k = 0;
      for (let i = 0; i < n && i < l.length; i++) { const id = c.i[i % 3 === 2 ? 1 % c.i.length : 0], [x, y] = l[i], m = this.spawnAt({m:id, x, y, once:1, d:this.evTune(id, i < el ? pick(es) : null)}, true); if (!m) continue; m.ev = c.k; m.sp = {x, y, once:1}; if (wake) { m.aggro = true; m.seen = 9; m.vt = i % 3 ? 1 : 0; } this.addFx('effect/cloud_black_smoke', x, y, .5); k++; } this.dirty = true; return k;
    },
    evLeft() { return this.mons.filter(m => m.ev && m.hp > 0).length; },
    evHunt(m, dt, T, hit) { // gå mot något annat än hjälten och slå på det
      const d = m.d; m.atkCd -= dt; m.frozen -= dt; m.slow -= dt; for (const k in m.ab) m.ab[k] -= dt; if (!this.glide(m, dt) || m.frozen > 0) return; if (m.wind > 0) { m.wind -= dt; return; } const t = T.sort((a, b) => cheb(a, m) - cheb(b, m))[0], r = Math.min(4, d.rng || 1), n = cheb(t, m), see = r < 2 || this.map.los(m.x, m.y, t.x, t.y);
      if (n <= r && see) { if (m.atkCd <= 0) { m.atkCd = d.int * rnd(.9, 1.1) * (m.slow > 0 ? 1.4 : 1); this.lungeTo(m, t); const v = d.int * (d.el ? 1.5 : 1) * rnd(.85, 1.15); if (r > 1 && n > 1) this.shoot(d.proj || 'effect/stone_arrow0', m, {px:t.px ?? t.x, py:t.py ?? t.y}, () => hit(v)); else hit(v); } return; }
      const sp = d.spd * (m.slow > 0 ? .5 : 1), cur = Math.hypot(m.x - t.x, m.y - t.y), l = DIR8.map(([x, y]) => [x, y, Math.hypot(m.x + x - t.x, m.y + y - t.y)]).sort((a, b) => a[2] - b[2]); if (this.map.los(m.x, m.y, t.x, t.y)) for (const [x, y, q] of l.slice(0, 3)) if (q < cur && this.step(m, x, y, sp)) return;
      if ((m.think = (m.think || 0) - dt) > 0) return; const w = this.findPath(m, t.x, t.y, 1, 300); if (!(w && w.length && this.step(m, w[0][0] - m.x, w[0][1] - m.y, sp))) m.think = .4;
    },
    ai(m, dt) {
      const c = m.ev && this.evCur(), r = this.evR; if (!c || !r) return o.ai.call(this, m, dt); if (m.mad > 0) m.mad -= dt; if (c.k === 'pri' || c.st !== 'on') return o.ai.call(this, m, dt); m.aggro = true; m.seen = 9; m.sp.x = m.x; m.sp.y = m.y; const d = cheb(m, this.p);
      if (c.k === 'car' && !(m.mad > 0 && d <= 8) && d > 1) return this.evHunt(m, dt, [{x:c.x, y:c.y}, {x:c.x + 1, y:c.y}], v => this.evBite(v)); if (c.k === 'vil' && m.vt && r.v && !r.v.down && !(m.mad > 0) && cheb(m, r.v) < 12) return this.evHunt(m, dt, [r.v], v => this.evBite(v)); return o.ai.call(this, m, dt);
    },
    hurt(m, a, el, opt) { if (m && m.ev && !(opt && opt.dot)) m.mad = 4; return o.hurt.call(this, m, a, el, opt); },
    evBite(v) { // vagnen eller den man följer hem får stryk
      const c = this.evCur(), r = this.evR; if (!c || !r || c.st !== 'on') return; const n = v * (c.k === 'car' ? EV.wag : EV.bite); r.hp = Math.max(0, r.hp - n); r.hit = this.time; if (c.k === 'car') { this.addFx('effect/cloud_calc_dust#', c.x + rnd(0, 1), c.y, .35); if (r.hp <= 0) this.evFail('The wagon is lost', ['Carter Holger got away. The wagon did not.', 'Another road, another day.']); return; }
      const w = r.v; if (!w || w.down) return; w.flash = .15; if (r.hp <= 0) { w.down = 1; w.up = 0; w.mv = null; w.px = w.x; w.py = w.y; c.dn++; snd('die'); this.say(`${NPCS.evwho.n} is down. Stand close to help them up.`, '#ff9a8a'); }
    },
    evFail(t, l) { snd('dead'); this.sys(t, l); this.evOver(.6); },
    // ---------- Var sekund och varje ruta ----------
    tick(dt, ...a) { const r = o.tick.call(this, dt, ...a); if (this.on && !this.paused && this.p && this.p.ev && this.p.ev.c) this.evTick(dt); return r; },
    evTick(dt) {
      const c = this.evCur(), r = this.evR, p = this.p; if (!c || !r || p.hp <= 0) return; const d = cheb(c, p);
      if (c.k === 'car') {
        if (c.st === 'wait') { if (d <= EV.near && !this.sgR) { c.st = 'on'; Object.assign(r, {hp:100, w:0, t:2.5}); this.say('Carter Holger: They are coming back! Stay close to the wagon!', EV_C); snd('horn'); this.dirty = true; } return; }
        if (d > 18) { if ((r.away = (r.away || 0) + dt) > 8) return this.evFail('You left the caravan', ['The bandits did not.']); } else r.away = 0;
        if (r.t > 0) { if ((r.t -= dt) <= 0) { r.w++; r.n = this.evSend(EV.waves[r.w - 1], c, 5, 8, r.w - 1, true); this.text(`WAVE ${r.w}`, p.x, p.y - 1, EV_C, true); snd('warn'); } return; }
        if (!this.evLeft()) { if (r.w >= EV.waves.length) return this.evWin(r.hp / 100 >= EV.star[0][0] ? 3 : r.hp / 100 >= EV.star[1][0] ? 2 : 1); r.t = 3; this.dirty = true; } return;
      }
      if (c.k === 'pri') { if (!r.g) { if (d <= 13) { r.g = this.evSend(EV.guards, c, 1, 4, 2, false) || 1; r.t0 = this.time; } } else if (!this.evLeft()) this.evWin(this.time - r.t0 < 60 ? 3 : 2); else if (d > 26) { for (const m of [...this.mons]) if (m.ev) this.nightGone(m); r.g = 0; } return; }
      if (c.k === 'vil' && c.st === 'on') this.evWalk(dt, c, r);
    },
    evLead() { // den vilsne följer med
      const c = this.evCur(), M = this.map; if (!c || c.k !== 'vil' || c.st !== 'wait' || this.sgR) return false; M.npcs = M.npcs.filter(n => n.id !== 'evwho'); const D = c.D = c.D || this.evFar(c); c.st = 'on'; c.left = Math.max(c.left, 240);
      this.evR = {hp:100, D, amb:c.amb || 0, v:{x:c.x, y:c.y, px:c.x, py:c.y, mv:null, face:1, flash:0, down:0, up:0, d:{n:NPCS.evwho.n, s:NPCS.evwho.s}}}; snd('quest'); this.say(`${NPCS.evwho.n} follows you. ${M.id === 'surface' ? 'Go back to Emberhold' : 'Go back the way you came in'}.`, EV_C); this.dirty = true; this.save(); return true;
    },
    evWalk(dt, c, r) {
      const v = r.v, p = this.p, H = this.evHome(), d = cheb(v, p); v.flash -= dt; c.x = v.x; c.y = v.y; if (v.down) { if (d <= 1) { if ((v.up += dt) >= EV.help) { v.down = 0; r.hp = 60; snd('quest'); this.say(`${NPCS.evwho.n} is back on their feet.`, '#7dff8a'); } } else v.up = Math.max(0, v.up - dt); return; }
      if (!this.evLeft()) r.hp = Math.min(100, r.hp + 6 * dt); const home = this.map.id === 'surface' ? this.safe(v.x, v.y) || this.safe(p.x, p.y) && d <= 6 : cheb(v, H) <= 3; if (home) return this.evWin(c.dn ? c.dn > 1 ? 1 : 2 : 3);
      const left = this.evFar(v); if (r.amb < 2 && left < r.D * (r.amb ? .38 : .78) && left > 5 && d <= 6 && !this.evLeft()) { r.amb++; c.amb = r.amb; if (this.evSend(EV.amb[r.amb - 1], v, 3, 5, r.amb > 1 ? 1 : 0, true)) { this.say(r.amb > 1 ? 'More of them! Keep them off your friend.' : 'An ambush! Keep them off your friend.', '#ffb26b'); snd('warn'); } }
      if (!this.glide(v, dt)) return; if (v.x === p.x && v.y === p.y) return this.petAside(v, 5); const busy = this.evLeft() > 0; if (d > (busy ? 1 : 2) && d < 20) this.petGo(v, p, 1, Math.max(4, this.playerSpeed() * 1.08)); else if (d >= 20 && !(r.lag > this.time)) { r.lag = this.time + 12; this.say(`${NPCS.evwho.n} has lost sight of you. The arrow shows the way back.`, '#ff9a8a'); }
    },
    // ---------- Belöningen ----------
    evWin(st) {
      const p = this.p, e = p.ev, c = e.c, k = c.k, L = p.lvl, w = c.who !== undefined ? evWho(c.who) : null, l = [], its = [], put = it => { if (!this.give(it)) (p.vault = p.vault || []).push(it); }; e.n[k] = (e.n[k] || 0) + 1; const x = Math.round(xpNeed(L) * EV.xp * [0, .6, .8, 1][st]);
      const gold = Math.round(L * EV.gold[st] * (1 + p.k.gold / 100)), em = EV.em[st] + Math.floor(L / 20); put({id:'gold', n:gold}); this.addMat('ember', em); l.push(`${fmt(gold)} gold, ${em} Ember Shards`); if (st > 1 && L >= GEM_LVL) { const g = this.gemRoll(L); this.addGem(...g); l.push(gemName(...g)); }
      for (let i = 0; i < (st > 2 ? 2 : 1); i++) { const g = this.randomGear({lvl:L}); if (g) its.push(this.forgeLoot(g, 'boss', L)); } if (Math.random() < EV.own[st] + (e.w || 0) * EV.luck) { its.push(this.evOwn(EV_K[k].it)); e.w = 0; } else e.w = Math.min(20, (e.w || 0) + 1); for (const it of its) { put(it); l.push(this.itemName(it)); }
      const f = w && w.id && !e.f.includes(w.id) ? w : null; if (f) { e.f.push(f.id); const h = p.mhp; this.recalc(); p.hp += Math.max(0, p.mhp - h); this.townLook(); } snd('level'); for (let i = 0; i < 8; i++) this.addFx('effect/cloud_magic_trail#', p.x + rint(-2, 2), p.y + rint(-2, 2), .7, i * .1);
      this.evOver(); this.sys(k === 'car' ? ['', 'The wagon still rolls', 'The caravan is safe', 'Not a scratch on the wagon'][st] : k === 'pri' ? 'The cage is open' : 'Safe and sound', [...(f ? [`${f.n} moves to Emberhold.`, `Forever: ${f.t}.`] : w ? [`${w.n} thanks you and walks on.`] : ['Carter Holger pays you, and then a little more.']), l.join(', ') + '.']); this.text('+' + x + ' xp', p.x, p.y - .5, '#fff'); this.gainXp(x); this.titles(null); this.dirty = true; this.save();
    },
    evOwn(id) { const p = this.p, it = this.forgeLoot(id, 'set', p.lvl), m = MAIN[p.cls]; it.af = [[m, Math.max(1, Math.round(AFFIX[m].v(it.il || 10) * rnd(1, 1.3)))], ...it.af.filter(a => a[0] !== m).slice(0, 2)]; return it; },
    // ---------- Handlaren ----------
    evStock() { // ett eget föremål, något till klassen, en gem och en låda
      const p = this.p, L = p.lvl, Q = L * L + 20, w = n => Math.max(50, +n.toPrecision(2)), l = [], has = i => [...p.inv, ...(p.vault || []), ...Object.values(p.eq)].some(q => q && q.id === i), own = EV_L.map(k => EV_K[k].it), miss = own.filter(i => !has(i)); l.push({t:'gear', it:this.evOwn(miss.includes('evcoat') ? 'evcoat' : pick(miss.length ? miss : own)), c:w(Q * 45)});
      const g = this.randomGear({lvl:L}); if (g) l.push({t:'gear', it:this.forgeLoot(g, 'boss', L), c:w(Q * 14)}); if (L >= GEM_LVL) { const [k, v] = this.gemRoll(L); l.push({t:'gem', k, l:v, c:w(Q * [4, 9, 20, 45, 90][v])}); } l.push({t:'ember', n:6 + Math.floor(L / 2), c:w(Q * 4)}, {t:'box', c:w(Q * 16)}); return l;
    },
    evBuy(i) {
      const p = this.p, c = this.evCur(), q = c && c.k === 'tra' && c.l[i]; if (!q || q.s) return false; if (p.gold < q.c) { this.say('You cannot afford that.', '#ff9a8a'); return false; } if ((q.t === 'gear' || q.t === 'box') && this.p.inv.filter(it => this.bulky(it)).length >= this.bagMax()) { this.say('Your bag is full.', '#ff9a8a'); return false; }
      p.gold -= q.c; q.s = 1; if (q.t === 'gear') this.give(q.it); if (q.t === 'gem') this.addGem(q.k, q.l); if (q.t === 'ember') this.addMat('ember', q.n);
      if (q.t === 'box') { const L = p.lvl, n = rint(0, 2), s = n === 0 && this.setPiece(SET_SLOTS, this.bmTier(), L); if (s) { delete s.gm; this.give(s); q.got = this.itemName(s); } else if (n === 1 && L >= GEM_LVL) { const a = [0, 1, 2].map(() => this.gemRoll(L)); for (const g of a) this.addGem(...g); q.got = a.map(g => gemName(...g)).join(', '); } else { const l = [0, 1].map(() => this.randomGear({lvl:L})).filter(Boolean).map(g => this.forgeLoot(g, 'boss', L)); for (const it of l) if (!this.give(it)) (p.vault = p.vault || []).push(it); q.got = l.map(it => this.itemName(it)).join(' and '); } this.say(`In the box: ${q.got}.`, '#ffe08a'); }
      if (!c.b) { c.b = 1; this.p.ev.n.tra = (this.p.ev.n.tra || 0) + 1; } snd('coin'); snd('quest'); this.recalc(); this.dirty = true; this.save(); return true;
    },
    // ---------- Inkoppling i resten av spelet ----------
    wbTick() {
      o.wbTick.call(this); const p = this.p, e = p.ev; if (!e || !this.evOpen() || p.hp <= 0) return; const c = e.c;
      if (c) { if (c.st === 'on') return; if (--c.left <= 0 && !(this.evR && this.evR.g && this.evLeft() && cheb(c, p) < 14)) { if (typeof UI !== 'undefined' && UI.win === 'evtra') { c.left = 5; return; } this.say(c.k === 'tra' ? 'The trader has rolled up the carpet and left.' : c.k === 'car' ? 'The caravan found another road.' : `${evWho(c.who).n} found the way without you.`, EV_C); this.evOver(.7); } return; }
      if (!this.evOut() || this.home() || this.sgR || this.trRun()) return; if ((e.t = (e.t || 0) - 1) > 0) return; if (p.combat > 0 || this.mons.some(m => m.aggro && m.d.boss)) { e.t = 4; return; } if (!this.evStart()) e.t = 20;
    },
    enter(id, ...a) { if (this.p && this.p.ev && this.p.ev.c && this.map && this.on) { const c = this.p.ev.c; if (c.k === 'car' && c.st === 'on') this.evFail('You left the caravan', ['The bandits did not.']); else if (this.map.world) this.evOver(.5); else if (c.st === 'on') { c.st = 'wait'; c.left = Math.max(c.left, 240); this.say(`${evWho(c.who).n} waits where you left them.`, EV_C); } } if (this.p && this.p.ev) this.evWipe(); const r = o.enter.call(this, id, ...a); if (this.p && this.p.ev) this.evPlace(); return r; },
    die(m) { const c = this.evCur(); if (c && c.st === 'on' && c.k === 'car') this.evOver(.6); return o.die.call(this, m); },
    sgStart() { const c = this.p.ev && this.p.ev.c; if (c && c.m === 'surface' && cheb(c, {x:55, y:60}) < 40) this.evOver(.3); return o.sgStart.call(this); },
    nemFlee(m) { return m.ev ? false : o.nemFlee.call(this, m); },
    rbPerks(K) { o.rbPerks.call(this, K); const e = this.p.ev || this.evNew; if (e) for (const f of EV_FOLK) if (e.f.includes(f.id)) for (const [k, v] of Object.entries(f.b)) K[k] += v; },
    townLook() { o.townLook.call(this); const e = this.p.ev || this.evNew, m = this.maps.surface; m.npcs = m.npcs.filter(n => !n.id.startsWith('r_') || e && e.f.includes(n.id)); },
    folSpec(f = this.p.fol) { if (f && f.k === 'ev') { const c = this.p.ev && this.p.ev.c, a = c && (this.evAt() || c); return c ? {t:EV_K[c.k].n, s:c.st === 'on' ? 'Happening now' : `${mins(c.left)} left`, at:{map:c.m, x:a.x, y:a.y}} : null; } return o.folSpec.call(this, f); },
    today() { const l = o.today.call(this), e = this.p.ev; if (!e || !this.evOpen()) return l; const c = e.c; if (c) l.unshift({g:'now', i:c.who !== undefined ? evWho(c.who).s : EV_K[c.k].s, t:EV_K[c.k].n, s:`${c.st === 'on' ? 'Happening now' : `${mins(c.left)} left`}${this.maps[c.m] && !this.maps[c.m].world ? ', ' + zoneAt(this.maps[c.m], c.x, c.y).n : ''}`, f:['ev']}); else l.push({g:'next', i:'item/misc/misc_box', t:'Something happens out there', s:`After about ${mins(e.t)} outdoors${e.f.length < EV_FOLK.length ? `. ${e.f.length} of ${EV_FOLK.length} lost people have moved to Emberhold` : ''}`}); return l; },
    rebirth(...a) { const e = this.p.ev; if (e && e.c) this.evOver(1); return o.rebirth.apply(this, a); },
    start(d) {
      this.evR = null; const s = d.ev && typeof d.ev === 'object' ? d.ev : {}, ids = EV_FOLK.map(f => f.id), n = s.n && typeof s.n === 'object' ? s.n : {}, c = s.c && typeof s.c === 'object' ? s.c : null; const e = this.evNew = {t:num(s.t ?? EV.first, 0, EV.gap[1]), o:(Array.isArray(s.o) ? s.o : []).filter((k, i, a) => EV_L.includes(k) && a.indexOf(k) === i), n:Object.fromEntries(EV_L.map(k => [k, num(n[k], 0, 1e6) | 0])), w:num(s.w, 0, 20) | 0, f:[...new Set(Array.isArray(s.f) ? s.f : [])].filter(i => ids.includes(i)), c:null, ...(EV_L.includes(s.last) ? {last:s.last} : {}), ...(d.tst && s.fast ? {fast:1} : {})}; d.ev = e;
      const M = c && ['surface', 'snow', 'coast'].includes(c.m) && EV_L.includes(c.k) && this.maps[c.m], ok = q => q && Number.isFinite(q.c) && (q.t === 'gear' ? q.it && Object.hasOwn(ITEMS, q.it.id) : q.t === 'gem' ? !!GEMS[q.k] && q.l >= 0 && q.l < 5 : q.t === 'ember' ? q.n > 0 : q.t === 'box');
      if (M && Number.isInteger(c.x) && Number.isInteger(c.y) && M.in(c.x, c.y) && !M.solid(c.x, c.y) && c.left > 0 && Array.isArray(c.i) && c.i.length && c.i.every(k => Object.hasOwn(MONSTERS, k)) && (c.k !== 'tra' || Array.isArray(c.l) && c.l.every(ok)) && (!['vil', 'pri'].includes(c.k) || Number.isInteger(c.who) && c.who >= 0 && c.who < EV_FOLK.length + EV_WHO.length)) e.c = {...c, left:num(c.left, 1, EV.stay), st:'wait', dn:num(c.dn, 0, 99) | 0, amb:num(c.amb, 0, 2) | 0, D:num(c.D, 0, 200) | 0};
      o.start.call(this, d); const p = this.p; p.ev = e; if (typeof e.c === 'object' && e.c && e.c.who < EV_FOLK.length && e.f.includes(EV_FOLK[e.c.who].id)) e.c = null; this.townLook(); this.evPlace(); const f = p.hp >= p.mhp - 1; this.recalc(); if (f) p.hp = p.mhp;
    },
    snap() { const s = o.snap.call(this); s.ev = JSON.parse(JSON.stringify(this.p.ev)); if (s.ev.c && this.maps[s.ev.c.m] && s.ev.c.m === 'world') s.ev.c = null; return s; },
  });
}
