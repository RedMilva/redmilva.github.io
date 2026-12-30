// Brands: fynd kan bära ett brännmärke som ändrar hur en förmåga fungerar. Hjalma lyfter av märket (föremålet går åt), sparar det i The Book of Brands
// och bränner in det på det hjälten bär, mot guld. Boken hör till hjälten och finns kvar efter en Rebirth.
// it.br = [märke, rang 1 till 5, 1 om Hjalma har bränt in det]. p.brs = {märke: rang i boken}. G.br = {märke: styrka just nu} räknas ut i recalc.
// Svårighetsgrader: ge ett märke dif:n så faller det först från grad n (G.brDif), och fyll på BR.dif med chansen (find) och extra rang per grad.
'use strict';
const BR = {lvl:8, smith:2, max:5, slots:['boots', 'helmet', 'amulet', 'armor'], find:[0, 0, .1, .18, .3], src:{boss:2, set:1}, gold:7, per:.5, rb:60, c:'#ff8f4a',
  w:[3, 2, .4], // hur gärna ett märke faller: nytt, på väg, färdigt
  dif:[{find:1, rank:0}], score:[.03, .008], coal:45, mana:12, fifth:5};
const BRANDS = {}, BRN = (of, l) => { for (const [k, s, n, t, a, b, icon] of l) BRANDS[k] = {of, s, n, t, a, b, icon:icon || SPELLS.find(q => q.id === s).icon, dif:0}; };
// [id, förmåga, namn, text, styrka på rang 1, styrka på rang 5]
BRN(null, [
  ['kindle', null, 'Pass It On', 'When you kill something, a flame leaps to the nearest enemy for #% damage.', 40, 80, 'gui/spells/fire/sticky_flame'],
  ['coal', null, 'The Last Coal', 'When you fall below 35% health, you get a shield worth #% of your health and burn everything next to you. Once every 45 seconds.', 12, 28, 'gui/spells/fire/ring_of_flames'],
  ['breath', null, 'Deep Breath', 'Your healing skill also restores #% of your mana, once every 12 seconds.', 10, 22, 'gui/spells/air/swiftness'],
  ['fifth', null, 'Every Fifth Word', 'Every fifth skill you use drops a burning star on the enemy, hitting everything next to it for #% damage.', 120, 240, 'gui/spells/fire/bolt_of_magma'],
  // De tre som följer med ända upp: de gäller evolutionernas spells, som tar över raden på högre level
  ['grow', null, 'Growing Pains', 'Every skill from an evolution also bursts, hitting everything within two tiles of its target for #% damage.', 100, 200, 'gui/spells/transmutation/dragon_form'],
  ['again', null, 'Say It Again', 'Skills from your class path and your evolutions are ready #% sooner.', 8, 20, 'gui/spells/enchantment/haste'],
  ['settle', null, 'Old Roots', 'Every skill from an evolution heals you for #% of your health.', 3, 6, 'gui/spells/summoning/summon_forest']]);
for (const k of ['grow', 'again', 'settle']) BRANDS[k].evo = 1;
BRN(null, [ // faller bara från Wildfire och Ashfall, det de gör står i dif.js
  ['dry', null, 'Dry Season', 'Your critical hits set the enemy on fire for #% damage over three seconds. If it dies burning, the fire moves to everything next to it.', 60, 120, 'gui/spells/fire/ignite_poison'],
  ['crowd', null, 'The More the Merrier', 'You deal #% more damage for every enemy within three tiles of you, up to five.', 2, 4, 'gui/spells/fire/inner_flame'],
  ['stoke', null, 'Keep Moving', 'Every ten steps, your next hit bursts for #% damage to everything next to it.', 80, 160, 'gui/spells/fire/throw_flame'],
  ['snow', null, 'Grey Snow', 'In a fight, burning ash falls on up to four enemies near you every three seconds, for #% damage.', 35, 70, 'gui/spells/fire/fire_storm'],
  ['toash', null, 'To Ash', 'Enemies below #% health burn to ash at once. Bosses do not.', 6, 12, 'gui/spells/fire/fireball'],
  ['rise', null, 'Not Like This', 'A blow that would kill you leaves you with #% health instead, and burns everything next to you. Once every three minutes.', 20, 40, 'gui/spells/necromancy/deaths_door']]);
for (const k of ['dry', 'crowd', 'stoke']) BRANDS[k].dif = 3;
for (const k of ['snow', 'toash', 'rise']) BRANDS[k].dif = 4;
BRN('warrior', [
  ['wrally', 'rally', 'Loud Exhale', 'Second Breath also strikes everything next to you for #% weapon damage and slows it.', 40, 80],
  ['wpower', 'power', 'One for You, One for You', 'Power Strike leaps on to two more enemies for #% weapon damage. Alone, the enemy is struck again.', 50, 100],
  ['wcharge', 'charge', 'Through the Door', 'Charge lands with a shockwave that hits everything within two tiles for #% weapon damage.', 70, 140],
  ['wwhirl', 'whirl', 'Come Closer', 'Whirlwind drags in enemies from three tiles away and hits everything next to you again for #% weapon damage.', 35, 70],
  ['wshout', 'shout', 'Answer Me', 'Breaking Roar gives you a shield worth #% of your health for each enemy that hears it, up to six.', 2, 4],
  ['wslam', 'slam', 'It Was Not Finished', 'A second after Ground Slam the ground breaks again, for #% weapon damage within three tiles.', 60, 120],
  ['wbstorm', 'bstorm', 'No Reason to Stop', 'Bladestorm lasts # seconds longer.', 1, 3],
  ['wworld', 'world', 'The Crack Stays Open', 'Worldbreaker leaves the ground burning for 5 seconds, for #% weapon damage every second.', 30, 60]]);
BRN('hunter', [
  ['hmend', 'mend', 'Busy Hands', 'Patch Up also sends an arrow at up to three enemies for #% weapon damage.', 35, 70],
  ['haimed', 'aimed', 'Out the Other Side', 'Precision Shot flies on to two more enemies for #% weapon damage. Alone, the enemy is hit again.', 50, 100],
  ['hmulti', 'multi', 'Two Up the Sleeve', 'Split Shot sends two extra arrows at your target for #% weapon damage each.', 30, 60],
  ['hroll', 'roll', 'Something I Left Behind', 'Disengage leaves a bomb where you stood. It hits everything within two tiles for #% weapon damage.', 90, 180],
  ['hrain', 'rain', 'More on the Way', 'Rain of Arrows ends with one more volley for #% weapon damage, and slows what it hits.', 60, 120],
  ['hfan', 'fan', 'And the Other Hand', 'Fan of Arrows is followed by a second one for #% weapon damage.', 45, 90]]);
BRN('mage', [
  ['mheal', 'heal', 'Borrowed Light', 'Healing Light also leaves a shield worth #% of your health for 8 seconds.', 6, 12],
  ['mfire', 'fire', 'It Likes You Too', 'Firebolt jumps on to two more enemies for #% spell damage. Alone, the enemy burns again.', 25, 50],
  ['mfrost', 'frost', 'Broken Glass', 'Frostbolt shatters and hits everything next to the target for #% spell damage.', 45, 90],
  ['mnova', 'nova', 'The Long Winter', 'A second after Frost Nova, the cold comes back for #% spell damage within three tiles.', 55, 110],
  ['mball', 'ball', 'Crumbs', 'Fireball throws three sparks at enemies near the target, for #% spell damage each.', 30, 60],
  ['mchain', 'chain', 'Not Done Yet', 'Chain Lightning strikes up to three enemies near the target once more, for #% spell damage.', 45, 90]]);
BRN('necro', [
  ['nknit', 'knit', 'Somebody Else Pays', 'Grave Mending also hurts up to three enemies near you for #% spell damage.', 30, 60],
  ['nraise', 'raise', 'Mind the Bones', 'Raise Dead throws bones at everything within three tiles of you for #% spell damage.', 35, 70],
  ['ndbolt', 'dbolt', 'Three Shadows', 'Shadow Bolt goes on to two more enemies for #% spell damage. Alone, the enemy is hit again.', 25, 50],
  ['nhex', 'hex', 'It Gets Worse', 'Curse of Frailty hurts everything it touches for #% spell damage every second for 5 seconds.', 20, 40],
  ['ndrain', 'drain', 'Thirsty Work', 'Drain Life also drinks from two enemies near the target for #% spell damage.', 60, 120],
  ['nburst', 'burst', 'The Neighbors Too', 'Half a second after Corpse Explosion the ground bursts again, for #% spell damage next to the target.', 45, 90]]);
BRN('paladin', [
  ['phands', 'hands', 'Warm Hands', 'Lay on Hands also sends light at up to three enemies for #% weapon damage.', 35, 70],
  ['psmite', 'smite', 'It Rings Twice', 'Smite leaps on to two more enemies for #% weapon damage. Alone, the enemy is struck again.', 50, 100],
  ['pjudge', 'judge', 'Case Closed', 'The hammer of Judgement bursts and hits everything next to the target for #% weapon damage.', 60, 120],
  ['phallow', 'hallow', 'Wipe Your Feet', 'Holy Ground opens with a flash that hits everything within two tiles for #% weapon damage and slows it.', 70, 140],
  ['pflying', 'flying', 'It Comes Back', 'Flying Shield returns to you and hits everything within two tiles for #% weapon damage.', 60, 120],
  ['pdawn', 'dawn', 'Good Morning Again', 'A second after Break of Dawn the sun rises once more, for #% weapon damage within three tiles.', 110, 220]]);
const brSk = k => BRANDS[k].s ? SPELLS.find(s => s.id === BRANDS[k].s).n : 'a skill from an evolution';
const BR_K = Object.keys(BRANDS), BR_S = Object.fromEntries(BR_K.filter(k => BRANDS[k].s).map(k => [BRANDS[k].s, k]));
const brVal = (k, r) => { const b = BRANDS[k], v = b.a + (b.b - b.a) * (r - 1) / (BR.max - 1); return b.b < 10 ? Math.round(v * 2) / 2 : Math.round(v); }, brText = (k, r) => BRANDS[k].t.replace('#', brVal(k, r)), brName = (k, r) => `${BRANDS[k].n} ${ROMAN[r]}`;
const brOk = b => Array.isArray(b) && Object.hasOwn(BRANDS, b[0]) && Number.isInteger(b[1]) && b[1] >= 1 && b[1] <= BR.max;
{
  const o = {}; for (const k of ['recalc', 'cast', 'kill', 'hurtP', 'forgeLoot', 'start', 'snap', 'isCommon', 'simple', 'sellAsk', 'keeps', 'gearScore', 'pickup', 'findAll', 'cdOf']) o[k] = G[k];
  Object.assign(G, {
    br:{}, brT:-99, brM:-99, brN:0,
    // ---------- Boken och det som bärs ----------
    brMine(k) { return !BRANDS[k].of || BRANDS[k].of === this.p.cls; },
    brHave(k) { return (this.p.brs || {})[k] || 0; },
    brList() { return BR_K.filter(k => this.brMine(k)).sort((a, b) => !BRANDS[a].of - !BRANDS[b].of); }, // klassens egna först
    brOpen() { const p = this.p; return !!p && (p.lvl >= BR.lvl || this.laps() > 0); },
    brDif() { return 0; }, // svårighetsgraden, se dif.js
    brUse(it) { return !!it && brOk(it.br) && !it.br[2] && this.brMine(it.br[0]) && this.brHave(it.br[0]) < BR.max; }, // märket är värt att lyfta av
    brHeld(it) { return !!it && !!it.br && (!!it.br[2] || this.brUse(it)); }, // säljs aldrig i klump
    recalc() {
      if (this.p) { const br = {}; for (const s of BR.slots) { const it = this.p.eq[s]; if (it && brOk(it.br) && this.brMine(it.br[0])) br[it.br[0]] = Math.max(br[it.br[0]] || 0, brVal(it.br[0], it.br[1])); } this.br = br; } return o.recalc.call(this);
    },
    brLive(k) { const s = BRANDS[k].s; return BRANDS[k].evo ? this.bar().some(s => s.evo) : !s || this.onBar(s); }, // gör märket något med spellsen som används nu?
    gearScore(goal) { let v = o.gearScore.call(this, goal); const g = (GOALS[goal] || GOALS[0]).a; for (const s of BR.slots) { const it = this.p.eq[s]; if (it && brOk(it.br) && this.br[it.br[0]] && this.brLive(it.br[0])) v += (BR.score[0] + BR.score[1] * it.br[1]) * g; } return v; },
    // ---------- Fynden ----------
    brPick(lvl) {
      const p = this.p, l = BR_K.filter(k => this.brMine(k) && BRANDS[k].dif <= this.brDif() && (!BRANDS[k].evo || p.evo1) && (!BRANDS[k].s || SPELLS.find(s => s.id === BRANDS[k].s).lvl <= Math.max(p.lvl, lvl))), w = l.map(k => BR.w[this.brHave(k) >= BR.max ? 2 : this.brHave(k) ? 1 : 0]); let x = Math.random() * w.reduce((a, b) => a + b, 0), i = 0; while (i < l.length - 1 && (x -= w[i]) >= 0) i++;
      return [l[i], Math.min(BR.max, 1 + Math.floor(Math.random() ** 1.5 * Math.min(BR.max, 1 + lvl / 25)) + BR.dif[this.brDif()].rank)];
    },
    forgeLoot(id, src, lvl = 0) { const it = o.forgeLoot.call(this, id, src, lvl); if (this.brOpen() && BR.slots.includes(ITEMS[id].slot) && Math.random() < BR.find[it.r || 0] * (BR.src[src] || 1) * BR.dif[this.brDif()].find) it.br = this.brPick(Math.max(lvl, ITEMS[id].lvl || 1)); return it; },
    pickup(l, quiet) {
      const n = new Set(this.p.inv), r = o.pickup.call(this, l, quiet); for (const it of this.p.inv) if (!n.has(it) && this.brUse(it)) { const [k, q] = it.br, h = this.brHave(k); snd('quest'); this.sys(h ? 'Brand found' : 'New brand found', [brName(k, q), brText(k, q), `On ${this.itemName(it)}. Hjalma can lift it off.`]); } return r;
    },
    isCommon(it) { return !this.brHeld(it) && o.isCommon.call(this, it); }, simple(it) { return !this.brHeld(it) && o.simple.call(this, it); }, keeps(it) { return this.brUse(it) || o.keeps.call(this, it); },
    sellAsk(it) { return !!it && !it.lk && !this.p.nask && this.brHeld(it) || o.sellAsk.call(this, it); },
    // ---------- Hos Hjalma ----------
    brFull(it) { return Math.min(BR.max, Math.max(it.br[1], this.brHave(it.br[0]) + 1)); }, // varje nytt fynd höjer märket minst en rang
    brFinds() { const p = this.p; return [...p.inv, ...(p.vault || [])].filter(it => this.brUse(it)); }, // väskan och kistan
    brPlain(it) { const d = ITEMS[it.id]; return !it.lk && !d.set && !d.uniq && !it.up && !this.ofBit(it) && !this.wants(it.id) && !this.upgrade(it); }, // inget att fundera på
    brLift(it) {
      const p = this.p; if (!this.home() || this.tl('smith') < BR.smith || it.lk || !this.brFinds().includes(it)) return false; const k = it.br[0], r = this.brFull(it); this.gemPull(it);
      p.brs[k] = r; for (const l of [p.inv, p.vault || []]) { const i = l.indexOf(it); if (i >= 0) l.splice(i, 1); } snd('forge'); this.say(`${brName(k, r)} is in your book.`, BR.c); this.dirty = true; this.save(); return true;
    },
    brLiftAll() { let n = 0; for (const it of this.brFinds()) if (this.brPlain(it) && this.brUse(it) && this.brLift(it)) n++; return n; },
    brCost(it, k) { const L = ITEMS[it.id].rb ? Math.max(BR.rb, this.p.lvl) : Math.max(BR.lvl, it.il || ITEMS[it.id].lvl || 1); return Math.round(BR.gold * L * L * (1 + BR.per * (this.brHave(k) - 1)) / 50) * 50; },
    brOn(k, not) { return BR.slots.find(s => s !== not && this.p.eq[s] && this.p.eq[s].br && this.p.eq[s].br[0] === k); }, // bärs märket redan på en annan del?
    brBurn(slot, k) {
      const p = this.p, it = p.eq[slot], r = this.brHave(k); if (!this.home() || this.tl('smith') < BR.smith || !BR.slots.includes(slot) || !it || !r || !this.brMine(k) || this.brOn(k, slot) || it.br && it.br[0] === k && it.br[1] >= r) return false;
      const c = this.brCost(it, k); if (p.gold < c) { this.say('You cannot afford that.', '#ff9a8a'); return false; } p.gold -= c; it.br = [k, r, 1]; snd('forge'); this.addFx('effect/cloud_fire#', p.x, p.y, .5); this.recalc(); this.say(`${brName(k, r)} is burned into your ${ITEMS[it.id].n}.`, BR.c); this.save(); return true;
    },
    // ---------- I strid ----------
    brNear(c, r, not) { return this.mons.filter(m => m !== not && m.hp > 0 && !this.untouchable(m) && cheb(m, c) <= r && this.map.los(c.x, c.y, m.x, m.y)).sort((a, b) => cheb(a, c) - cheb(b, c)); },
    brHit(k, m, mult, el) { // samma skala som evolutionernas förmågor, men tänder inga följder
      if (!m || m.hp <= 0) return 0; const p = this.p; if (CASTER(p.cls)) return this.hurt(m, this.spellPow(14) * mult, el || (p.cls === 'necro' ? 'mork' : 'eld'), {boom:1, br:k});
      const sure = p.sure, r = this.roll(mult * (1 + p.k.skill / 100)); p.sure = sure; r.mix = !el && p.cls !== 'paladin' && !!p.wp.elem; return this.hurt(m, r.a, el || (p.cls === 'paladin' ? 'ljus' : p.wp.elem || 'fysisk'), {...r, boom:1, br:k});
    },
    brRing(c, r, w = 0, col = BR.c) { this.fx.push({ring:col, x:c.x, y:c.y, r:r + .7, dur:.45, t:-w}); },
    brLater(t, f) { const M = this.map; this.later.push({t, f:() => { if (this.map === M && this.p.hp > 0) f(); }}); },
    brBeam(a, b, col = BR.c) { this.fx.push({beam:col, x:a.px ?? a.x, y:(a.py ?? a.y) - .2, x2:b.px, y2:b.py, dur:.28, t:0}); },
    brCast(k, t, v) { // t = {m, x, y}: målet och rutan där det stod
      const p = this.p, w = v / 100, H = (m, e) => this.brHit(k, m, w, e), all = (c, r, e, f) => { for (const m of this.brNear(c, r)) { H(m, e); if (m.hp > 0 && f) f(m); } }, slow = m => { m.slow = Math.max(m.slow, 3); };
      const leap = (n, d, e, col) => this.brLater(d, () => { const l = this.brNear(t, 3, t.m).slice(0, n); if (!l.length && t.m && t.m.hp > 0) l.push(t.m); if (l.length) snd('zap'); for (const m of l) { this.brBeam(m === t.m ? p : t, m, col); H(m, e); } });
      const three = (e, col, r = 5) => { const l = this.brNear(p, r).filter(m => m.aggro).slice(0, 3); if (l.length) snd('zap'); for (const m of l) { this.brBeam(p, m, col); H(m, e); } };
      switch (k) {
        case 'wrally': this.brRing(p, 1); all(p, 1, null, slow); break;
        case 'wpower': case 'haimed': leap(2, .3); break; case 'psmite': leap(2, .3, null, PAL.c); break; case 'mfire': leap(2, .5, 'eld'); break; case 'ndbolt': leap(2, .5, 'mork', '#b79cff'); break;
        case 'wcharge': this.brRing(p, 2); snd('boom'); all(p, 2); break;
        case 'wwhirl': for (const m of this.brNear(p, 3)) if (cheb(m, p) > 1 && !m.d.boss && !m.d.still && !m.dum) { this.drag(m, p); m.aggro = true; m.seen = 6; } this.brRing(p, 1, .1); this.brLater(.2, () => { snd('swing'); all(p, 1); }); break;
        case 'wshout': { const n = Math.min(6, this.brNear(p, 3).length); if (n) this.brWard(n * w, 8); break; }
        case 'wslam': this.brLater(1, () => { snd('boom'); this.shake = Math.max(this.shake, .25); this.brRing(p, 3); all(p, 3); }); break;
        case 'wbstorm': p.bst += v; break;
        case 'wworld': { const c = {x:p.x, y:p.y}; for (let i = 1; i <= 5; i++) this.brLater(i, () => { for (const [a, b] of this.around(c.x, c.y, 3)) if ((a + b + i) % 2 && !this.map.opaque(a, b)) this.addFx('effect/cloud_fire#', a, b, .6); all(c, 3); }); break; }
        case 'hmend': three(); break; case 'phands': three(null, PAL.c); break; case 'nknit': three('mork', '#b79cff'); break;
        case 'hmulti': for (const d of [.18, .34]) this.brLater(d, () => { const m = t.m; if (m && m.hp > 0) this.shoot('arrow', p, m, () => H(m)); }); break;
        case 'hroll': { const c = {x:t.fx, y:t.fy}; this.addFx('effect/cloud_calc_dust#', c.x, c.y, .5); this.brLater(.6, () => { snd('boom'); this.brRing(c, 2); for (const [a, b] of this.around(c.x, c.y, 1, true)) this.addFx('effect/cloud_fire#', a, b, .4); all(c, 2); }); break; }
        case 'hrain': this.brLater(1.4, () => { snd('bow'); for (const [a, b] of this.around(t.x, t.y, 2, true)) if (!this.map.opaque(a, b)) this.addFx('effect/arrow4', a, b, .22, Math.random() * .1); all(t, 2, null, slow); }); break;
        case 'hfan': { const a0 = Math.atan2(t.y - p.y, t.x - p.x); this.brLater(.45, () => { snd('bow'); for (const m of this.brNear(p, p.rng + 1)) { const q = Math.abs(Math.atan2(m.y - p.y, m.x - p.x) - a0); if (Math.min(q, Math.PI * 2 - q) < .7) this.shoot('arrow', p, m, () => H(m)); } }); break; }
        case 'mheal': this.brWard(w, 8); break;
        case 'mfrost': this.brLater(.45, () => { snd('ice'); this.brRing(t, 1, 0, '#9fe0ff'); all(t, 1, 'is', slow); }); break;
        case 'mnova': this.brLater(1, () => { snd('ice'); this.brRing(p, 3, 0, '#9fe0ff'); for (const [a, b] of this.around(p.x, p.y, 3)) if (!this.map.opaque(a, b)) this.addFx('effect/cloud_cold#', a, b, .4); all(p, 3, 'is', slow); }); break;
        case 'mball': this.brLater(.6, () => { const l = this.brNear(t, 3); if (l.length) for (let i = 0; i < 3; i++) { const m = l[i % l.length]; this.shoot('effect/flame#', {x:t.x, y:t.y, px:t.x, py:t.y - .3}, m, () => H(m, 'eld')); } }); break;
        case 'mchain': this.brLater(.6, () => { const l = this.brNear(t, 3).slice(0, 3); if (l.length) snd('zap'); let c = p; for (const m of l) { this.brBeam(c, m, '#a9d4ff'); c = m; H(m, 'energi'); } }); break;
        case 'nraise': this.brRing(p, 3, 0, '#d8d2bd'); all(p, 3, 'mork'); break;
        case 'nhex': { const l = this.brNear(t, 1); for (let i = 1; i <= 5; i++) this.brLater(i, () => { for (const m of l) if (this.mons.includes(m)) { this.addFx('effect/cloud_neg#', m.x, m.y, .25); H(m, 'mork'); } }); break; }
        case 'ndrain': for (const m of this.brNear(t, 3, t.m).slice(0, 2)) { this.brBeam(p, m, '#ff7a8a'); const d = H(m, 'mork'), h = Math.round(Math.min(p.mhp * .04, d * .25)); if (h > 0) p.hp = Math.min(p.mhp, p.hp + h); } break;
        case 'nburst': this.brLater(.6, () => { snd('boom'); this.brRing(t, 1, 0, '#b79cff'); all(t, 1, 'mork'); }); break;
        case 'pjudge': this.brLater(.5, () => { snd('boom'); this.brRing(t, 1, 0, PAL.c); all(t, 1); }); break;
        case 'phallow': this.brRing(p, 2, 0, PAL.c); all(p, 2, null, slow); break;
        case 'pflying': this.brLater(1, () => { snd('hit', 'melee', true); this.brRing(p, 2, 0, PAL.c); all(p, 2); }); break;
        case 'pdawn': this.brLater(1, () => { snd('boom'); this.brRing(p, 3, 0, PAL.c); all(p, 3); }); break;
      }
    },
    brWard(part, t) { const p = this.p, n = Math.round(p.mhp * part); p.ward = Math.round(Math.max(Math.max(0, p.ward || 0), Math.min(p.mhp * .4, Math.max(0, p.ward || 0) + n))); p.wardT = Math.max(p.wardT || 0, t); this.addFx('misc/halo', p.x, p.y, .5); this.dirty = true; },
    cast(id) {
      const p = this.p, B = this.br, any = Object.keys(B).length, s = any && SPELLS.find(s => s.id === id); if (!s) return o.cast.call(this, id); const k = BR_S[id], fx = p.x, fy = p.y; let m = p.tgt; if (s.tgt && !(m && this.canHit(m, s.rng || p.rng))) m = this.mons.filter(m => this.canHit(m, s.rng || p.rng)).sort((a, b) => cheb(a, p) - cheb(b, p))[0];
      const t = {m, x:m ? m.x : fx, y:m ? m.y : fy, px:m ? m.x : fx, py:m ? m.y : fy, fx, fy}; if (!o.cast.call(this, id)) return false; if (!this.on) return true;
      if (s.evo && B.settle) { const n = Math.round(p.mhp * B.settle / 100); p.hp = Math.min(p.mhp, p.hp + n); this.text('+' + n, p.x, p.y, '#7dff8a'); }
      if (s.evo && B.grow) this.brLater(.35, () => { const c = !s.tgt ? {x:p.x, y:p.y} : m && m.hp > 0 ? {x:m.x, y:m.y} : t; snd('boom'); this.brRing(c, 2); for (const q of this.brNear(c, 2)) this.brHit('grow', q, B.grow / 100); });
      if (B[k]) this.brCast(k, t, B[k]);
      if (B.breath && s.heal && this.time - this.brM >= BR.mana) { this.brM = this.time; const n = Math.round(p.mmp * B.breath / 100); p.mp = Math.min(p.mmp, p.mp + n); this.text('+' + n, p.x, p.y - .4, '#8ab4ff'); }
      if (B.fifth && ++this.brN >= BR.fifth) { const q = m && m.hp > 0 && this.mons.includes(m) ? m : this.brNear(p, 6).filter(m => m.aggro)[0]; if (!q) this.brN = BR.fifth - 1; else { this.brN = 0; this.fx.push({beam:BR.c, x:q.px + 1.5, y:q.py - 5, x2:q.px, y2:q.py, dur:.3, t:0}); const c = {x:q.x, y:q.y}; this.brLater(.3, () => { snd('boom'); this.shake = Math.max(this.shake, .15); this.brRing(c, 1); for (const [a, b] of this.around(c.x, c.y, 1, true)) if (!this.map.opaque(a, b)) this.addFx('effect/cloud_fire#', a, b, .4); for (const m of this.brNear(c, 1)) this.brHit('fifth', m, B.fifth / 100, 'eld'); }); } }
      return true;
    },
    cdOf(s) { return o.cdOf.call(this, s) * (this.br.again && (s.evo || s.path) ? 1 - this.br.again / 100 : 1); },
    kill(m) { const c = {x:m.x, y:m.y, px:m.px, py:m.py}, r = o.kill.call(this, m), v = this.br.kindle; if (v && this.on) this.brLater(.15, () => { const q = this.brNear(c, 4).filter(q => q.aggro)[0]; if (q) { this.brBeam(c, q); this.addFx('effect/cloud_fire#', q.x, q.y, .3); this.brHit('kindle', q, v / 100, 'eld'); } }); return r; },
    hurtP(...a) { const r = o.hurtP.apply(this, a), p = this.p, v = this.br.coal; if (v && this.on && p.hp > 0 && p.hp < p.mhp * .35 && this.time - this.brT >= BR.coal) { this.brT = this.time; snd('fire'); this.brWard(v / 100, 8); this.brRing(p, 1); for (const [x, y] of this.around(p.x, p.y, 1)) this.addFx('effect/cloud_fire#', x, y, .5); this.text('The Last Coal', p.x, p.y - .8, BR.c, true); this.brLater(.05, () => { for (const m of this.brNear(p, 1)) this.brHit('coal', m, 1, 'eld'); }); } return r; },
    // ---------- Sparning ----------
    start(d) {
      const b = d.brs && typeof d.brs === 'object' ? d.brs : {}, brs = {}; for (const k of BR_K) if (Number.isInteger(b[k]) && b[k] > 0) brs[k] = Math.min(BR.max, b[k]); this.br = {}; this.brT = this.brM = -99; this.brN = 0;
      for (const it of [...Object.values(d.eq || {}), ...(d.inv || []), ...(d.vault || [])]) if (it && it.br !== undefined && !brOk(it.br)) delete it.br; o.start.call(this, {...d, brs}); this.p.brs = brs; this.recalc();
    },
    snap() { const s = o.snap.call(this); s.brs = {...(this.p.brs || {})}; return s; },
  });
  if (o.findAll) G.findAll = function () { const l = o.findAll.call(this); if (this.brOpen()) for (const k of this.brList()) l.push({g:'Brand', i:BRANDS[k].icon, n:BRANDS[k].n, c:BR.c, d:`${brText(k, this.brHave(k) || 1)} ${this.brHave(k) ? `Rank ${ROMAN[this.brHave(k)]} in your book.` : 'Not found yet.'}`, a:['win:brands', 'Open'], w:'brand power book hjalma'}); return l; };
}
if (typeof UI !== 'undefined') {
  const o = {}; for (const k of ['af', 'act', 'w_menu', 'w_skills', 'menuMore', 'tip', 'askHtml']) o[k] = UI[k];
  const pips = r => `<i class="brp" aria-label="Rank ${r} of ${BR.max}">${Array.from({length:BR.max}, (_, i) => `<i class="${i < r ? 'on' : ''}"></i>`).join('')}</i>`;
  Object.assign(UI, {
    brS:null, brA:null, // vald plats, föremål som väntar på ett ja
    af(it, sep, a, b) { const h = o.af.call(this, it, sep, a, b); if (!it.br || !brOk(it.br)) return h; const t = `<b class="brn">${brName(...it.br)}</b>`; return h ? b && h.endsWith(b) ? h.slice(0, -b.length) + sep + t + b : h + sep + t : a + t + b; },
    brTip(it) { if (!it.br || !brOk(it.br)) return ''; const [k, r, own] = it.br, use = G.brUse(it); return `<p class="brt"><b>${brName(k, r)}</b>${brText(k, r)}${!G.brMine(k) ? `<small>Only works for a ${CLASSES[BRANDS[k].of].n}</small>` : !G.brLive(k) ? `<small>Sleeps while ${brSk(k)} is not among your active skills</small>` : ''}${use ? `<small>${G.brHave(k) ? 'Raises the brand in your book' : 'Not in your book yet'}. Hjalma can lift it off</small>` : own ? '<small>Burned in by Hjalma</small>' : ''}</p>`; },
    brRow(k) { // en rad i boken
      const r = G.brHave(k), b = BRANDS[k], on = G.brOn(k); return `<div class="row brr ${r ? '' : 'low'}">${ic(b.icon, 32)}<p><b class="brn">${b.n}</b>${pips(r)}<span>${brText(k, r || 1)}</span>${on ? `<span class="up">On your ${SLOTS[on].toLowerCase()}, rank ${ROMAN[G.p.eq[on].br[1]]}</span>` : r && !G.brLive(k) ? `<span>${brSk(k)} is not among your active skills right now</span>` : ''}${r ? '' : '<span>Not found yet</span>'}</p></div>`;
    },
    brBook() { const l = G.brList(), n = l.filter(k => G.brHave(k)).length; return `<h3 class="brh"><span>The Book of Brands</span><em>${n} of ${l.length}</em></h3><p class="mut">Every time you lift a brand you already have, it gains at least one rank, up to ${ROMAN[BR.max]}. The book stays with you through every Rebirth.</p>${l.filter(k => G.brHave(k)).concat(l.filter(k => !G.brHave(k))).map(k => this.brRow(k)).join('')}`; },
    w_brands() { return this.box('Brands', `<p class="mut">Rare, epic and legendary boots, helmets, amulets and armor can carry a brand, a power that changes how a skill works. Bosses carry them more often. Hjalma lifts them off and burns them into the gear you wear.</p>${this.brBook()}`, btn('close', 'Close', 'go')); },
    brandTab() {
      const p = G.p; if (G.tl('smith') < BR.smith) return `<p class="mut">Hjalma can lift the brand off a find and burn it into the gear you wear. The Smithy must be level ${BR.smith} first.</p>${btn('win:town', 'Rebuild Emberhold', 'go')}`; const sl = this.brS && p.eq[this.brS] ? this.brS : null;
      if (sl) { const it = p.eq[sl], now = it.br, l = G.brList().filter(k => G.brHave(k)); return `<div class="made" style="--c:${col(it)}">${ic(ITEMS[it.id].icon, 48)}<div><b style="color:${col(it)}">${G.itemName(it)}</b>${now ? `<p><b class="brn">${brName(...now)}</b></p>` : '<p class="mut">No brand yet</p>'}</div></div>${G.brUse(it) ? `<p class="bad">The brand on this piece is not fully in your book. If you burn in another one it is lost. Take the piece off to lift it first.</p>` : now ? '<p class="mut">A new brand replaces the old one. The old one stays in your book.</p>' : ''}${l.map(k => { const b = BRANDS[k], r = G.brHave(k), at = G.brOn(k, sl), same = now && now[0] === k && now[1] >= r, c = G.brCost(it, k); return `<div class="row brr">${ic(b.icon, 32)}<p><b class="brn">${brName(k, r)}</b><span>${brText(k, r)}</span>${at ? `<span>Already on your ${SLOTS[at].toLowerCase()}</span>` : !G.brLive(k) ? `<span class="dn">Not among your active skills</span>` : ''}</p>${same ? '<em>On</em>' : at ? '' : btn(p.gold >= c ? 'brburn:' + k : 'none', c.toLocaleString('en-US') + ' g', p.gold >= c ? 'go' : 'no')}</div>`; }).join('') || '<p>Your book is empty. Lift a brand off something you have found first.</p>'}<div class="all">${btn('brslot:', 'Back')}</div>`; }
      const F = G.brFinds(), n = F.filter(it => G.brPlain(it)).length; if (this.brA && !F.includes(this.brA)) this.brA = null;
      const find = (it, i) => { const [k, r] = it.br, h = G.brHave(k), to = G.brFull(it), ask = this.brA === it; return `<div class="row brr ${ask ? 'ask' : ''}">${ic(ITEMS[it.id].icon, 32)}<p><b class="brn">${BRANDS[k].n}</b><span>${h ? `Rank ${ROMAN[h]} becomes ${ROMAN[to]}` : `New, rank ${ROMAN[to]}`}. ${brText(k, to)}</span><span>On <b style="color:${col(it)}">${G.itemName(it)}</b>${(p.vault || []).includes(it) ? ', in your chest' : ''}</span>${ask ? `<span class="bad">This piece is ${G.upgrade(it) ? 'better than what you wear' : 'hard to replace'}, and it is used up. Lift the brand anyway?</span>` : ''}</p>${it.lk ? '<em>Locked</em>' : ask ? `<span class="tdb">${btn('brlift:' + i, 'Lift it')}${btn('brkeep', 'Keep', 'go')}</span>` : btn('brlift:' + i, 'Lift', 'go')}</div>`; };
      return `<p class="mut">Hjalma lifts a brand off a find for free, but the piece is used up. Burning it into what you wear costs gold.</p><h3>What you wear</h3>${BR.slots.map(s => { const it = p.eq[s]; if (!it) return `<div class="row low"><p><b>${SLOTS[s]}</b><span>Nothing here yet</span></p></div>`; const b = it.br, up = b && b[2] && G.brMine(b[0]) && G.brHave(b[0]) > b[1]; return `<div class="row brr">${ic(ITEMS[it.id].icon, 32)}<p><b style="color:${col(it)}">${G.itemName(it)}</b><span>${b ? `<b class="brn">${brName(...b)}</b> ${brText(b[0], b[1])}` : 'No brand yet'}</span>${up ? '<span class="up">Your book has a higher rank</span>' : ''}</p>${btn('brslot:' + s, b ? 'Change' : 'Burn in', b && !up ? '' : 'go')}</div>`; }).join('')}
        <h3>Ready to lift</h3>${n > 1 ? `<div class="all">${btn('brall', `Lift ${n} from simple gear`, 'go')}</div>` : ''}${F.map(find).join('') || '<p class="mut">Nothing right now. Look for brands on rare gear and better.</p>'}${this.brBook()}`;
    },
    askHtml(...a) { const h = o.askHtml.apply(this, a), it = this.ask && this.ask.it; if (!h || !it || !G.brHeld(it)) return h; const d = ITEMS[it.id], t = `<p class="bad">It carries ${brName(...it.br)}${it.br[2] ? ', which you paid Hjalma for' : '. Hjalma can lift it into your book first'}.</p>`; return (d.set || d.uniq ? h : h.replace('Sell this unique item?', 'Sell this branded piece?').replace('There is only one way to get it', 'It has a power of its own')).replace('<div class="askb">', t + '<div class="askb">'); },
    w_menu() { const h = o.w_menu.call(this); return G.brOpen() ? h.replace(/<button class="b[^"]*" data-a="win:jobs"/, m => btn('win:brands', 'Brands') + m) : h; },
    w_skills() { let h = o.w_skills.call(this); for (const k in G.br) { const s = BRANDS[k].s && SPELLS.find(s => s.id === BRANDS[k].s), it = Object.values(G.p.eq).find(i => i && i.br && i.br[0] === k); if (s && it) h = h.replace(`<br>${s.d}<strong`, () => `<br>${s.d}<i class="brt"><b>${brName(...it.br)}</b>${brText(...it.br)}</i><strong`); } return h; },
    tip(el, stick) { o.tip.call(this, el, stick); const [k, v] = (el && el.dataset.t || '').split(':'); if (k !== 'sp' || !G.p) return; const s = SPELLS[+v], b = s && BR_S[s.id], it = b && G.br[b] && Object.values(G.p.eq).find(i => i && i.br && i.br[0] === b); if (it) $('#tip').insertAdjacentHTML('beforeend', this.brTip(it)); },
    menuMore(t) { const h = o.menuMore.call(this, t); return t === 'test' ? h.replace(/(<button class="b[^"]*" data-a="tgear")/, m => btn('brtest', 'Fill the Book of Brands') + m) : h; },
    act(a, e) {
      const [k, v] = a.split(':'), done = () => { this.refresh(); this.render(); }; if (k === 'tab') this.brS = this.brA = null;
      if (k === 'brslot') { this.brS = v || null; this.brA = null; snd('click'); this.render(); $('#win .body').scrollTop = 0; return; } if (k === 'brburn') { if (G.brBurn(this.brS, v)) this.brS = null; done(); $('#win .body').scrollTop = 0; return; }
      if (k === 'brlift') { const it = G.brFinds()[+v]; if (!it) return this.render(); if (!G.brPlain(it) && this.brA !== it) { this.brA = it; snd('click'); return this.render(); } this.brA = null; G.brLift(it); return done(); } if (k === 'brkeep') { this.brA = null; snd('click'); return this.render(); } if (k === 'brall') { G.brLiftAll(); return done(); }
      if (k === 'brtest' && G.p.tst) { for (const b of G.brList()) G.p.brs[b] = BR.max; snd('quest'); return this.open('brands'); } return o.act.call(this, a, e);
    },
  });
  TIPS.push({id:'brand', t:'A branded piece', m:'It has a power that changes a skill. Hjalma can lift it off, keep it in a book and burn it into the gear you wear.', on:p => p.inv.some(it => G.brUse(it)) && !G.mons.some(m => m.aggro), off:p => Object.keys(p.brs || {}).length > 0});
}
