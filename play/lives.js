// Löften vid Rebirth och historiken över hjältens liv.
// p.vow = {k, s} löftet i det här livet, s: 0 pågår, 1 hållet, 2 brutet. p.vows = {löfte: antal gånger hållet}.
// p.life = {t, d, l, m, e, x, h} det pågående livet: speltid och dödsfall när det började, level när räkningen började, {level: sekunder}, sekunder till The Architect, x = The Architect föll innan räkningen började, h = räknat från mitten av livet.
// p.lives = tidigare liv, äldst först: {n, c, w, l, t, d, b, m, e, v, p}. p:1 = räknat från mitten av livet.
'use strict';
const VOWS = {
  dry:{n:'Dry Throat', i:'item/potion/ruby', d:'No health or mana potions. Meals, elixirs and healing skills are fine.'},
  lone:{n:'The Lone Path', i:'gui/spells/summoning/call_canine_familiar', d:'No companion fights beside you. What your animals at home give you still counts.'},
  scorch:{n:'Scorched World', i:'gui/spells/fire/ring_of_flames', d:'Monsters have 40% more health and hit 25% harder.', hp:1.4, dmg:1.25},
  mortal:{n:'Few Deaths', i:'gui/spells/necromancy/deaths_door', d:'Die three times at most. Falling in The Trials does not count.', max:3},
  clock:{n:'Against the Clock', i:'gui/spells/enchantment/haste', d:'Finish within three hours of play. Time away from the game does not count.', t:10800},
};
const VOW_K = Object.keys(VOWS), VOW = {main:8, again:2, reps:5}, LIFE = {step:10, top:100, max:60};
const span = s => { s = Math.max(0, Math.round(s)); if (s < 60) return s + ' sec'; const m = Math.round(s / 60), h = Math.floor(m / 60); return h ? `${h} h${m % 60 ? ` ${m % 60} min` : ''}` : m + ' min'; };
TITLES.push({id:'oath', n:'Oathkeeper', d:'Keep all five vows', ok:p => !!p.vows && VOW_K.every(k => p.vows[k] > 0), at:{main:8, vit:8}});
{
  const o = {}; for (const k of ['start', 'snap', 'rebirth', 'rbPerks', 'rbSlow', 'tune', 'hurtP', 'petSpawn', 'drink', 'die', 'recMake', 'today']) o[k] = G[k];
  const int = (v, max) => Number.isFinite(v) ? Math.max(0, Math.min(max, Math.round(v))) : 0, marks = m => { const r = {}; if (m && typeof m === 'object') for (let l = LIFE.step; l <= LIFE.top; l += LIFE.step) if (Number.isFinite(m[l]) && m[l] > 0) r[l] = int(m[l], 1e8); return r; }, hard = new WeakMap();
  Object.assign(G, {
    vowOn(k) { const v = this.p && this.p.vow; return !!v && v.s === 0 && v.k === k; },
    vowGain(k) { const n = (this.p.vows || {})[k] || 0; return n > VOW.reps ? 0 : n ? VOW.again : VOW.main; }, // första gången ger mest, sedan lite till och med den sjätte
    vowMain(V = this.p.vows || this.vowNew || {}) { return VOW_K.reduce((a, k) => a + (V[k] ? VOW.main + VOW.again * Math.min(VOW.reps, V[k] - 1) : 0), 0); },
    lifeT() { return Math.max(0, this.p.played - this.p.life.t); },
    lifeD() { return Math.max(0, this.p.deaths - this.p.life.d); },
    lifeB() { return BOSS_L.filter(k => this.p.killed[k]).length; },
    vowLeft() { // hur det går för löftet, i ord
      const p = this.p, v = p.vow; if (!v || v.s) return ''; if (v.k === 'mortal') { const n = VOWS.mortal.max - this.lifeD(); return n > 0 ? `You may still die ${n > 1 ? n + ' times' : 'once'}` : 'You may not die again'; } if (v.k === 'clock') return `${span(VOWS.clock.t - this.lifeT())} left`; return 'Kept so far';
    },
    vowGoal() { const p = this.p, l = [p.lvl < this.rbLvl() ? `reach level ${this.rbLvl()}` : '', p.ended ? '' : 'defeat the Architect'].filter(Boolean); return l.join(' and '); },
    vowEnd(s, why) { // s: 1 hållet, 2 brutet. Regeln släpper i båda fallen
      const p = this.p, v = p.vow; if (!v || v.s) return false; const V = VOWS[v.k], g = this.vowGain(v.k), had = p.mhp; v.s = s;
      if (s === 1) { p.vows[v.k] = (p.vows[v.k] || 0) + 1; this.recalc(); p.hp += Math.max(0, p.mhp - had); snd('quest'); this.sys('Vow kept: ' + V.n, [g ? `+${g} ${ATTR[MAIN[p.cls]].n}, forever.` : 'You have proven this many times over.', 'The rule is lifted for the rest of this life.']); this.titles(null); } else { snd('dead'); this.sys('Vow broken: ' + V.n, [why, 'Nothing else is lost. You can take it again in your next life.']); }
      if (v.k === 'lone') this.petSpawn(); this.dirty = true; this.save(); return true;
    },
    rbSlow() { // en gång i sekunden: tiderna i det här livet och löftet
      o.rbSlow.call(this); const p = this.p, L = p.life; if (!L) return; for (let l = LIFE.step; l <= Math.min(p.lvl, LIFE.top); l += LIFE.step) if (l > L.l && !L.m[l]) L.m[l] = Math.max(1, Math.round(this.lifeT())); if (p.ended && !L.e && !L.x) L.e = Math.max(1, Math.round(this.lifeT()));
      const v = p.vow; if (!v || v.s) return; if (this.rbReady()) this.vowEnd(1); else if (v.k === 'clock' && this.lifeT() > VOWS.clock.t) this.vowEnd(2, 'Three hours have passed.');
    },
    rbPerks(K) { o.rbPerks.call(this, K); K.main += this.vowMain(); },
    // ---------- Reglerna ----------
    tune(...a) { const d = o.tune.apply(this, a); if (!this.vowOn('scorch')) return d; let h = hard.get(d); if (!h) hard.set(d, h = {...d, hp:Math.round(d.hp * VOWS.scorch.hp)}); return h; },
    hurtP(amt, ...a) { return o.hurtP.call(this, this.vowOn('scorch') ? amt * VOWS.scorch.dmg : amt, ...a); },
    petSpawn() { if (this.vowOn('lone')) { this.pet = null; return; } return o.petSpawn.call(this); },
    drink(it) { const d = it && ITEMS[it.id]; if (d && (d.heal || d.mana) && !d.elx && !d.meal && this.vowOn('dry')) { this.say('You have vowed to drink no potions.', '#ff9a8a'); return false; } return o.drink.call(this, it); },
    die(m) { const was = this.p.deaths, r = o.die.call(this, m); if (this.p.deaths > was && this.vowOn('mortal') && this.lifeD() > VOWS.mortal.max) this.vowEnd(2, 'You have died more than three times.'); return r; },
    recMake(m) { const r = o.recMake.call(this, m); if (r && this.vowOn('dry')) { r.tips = r.tips.filter(t => !/Potion/.test(t)); if (!r.tips.length) r.tips.push('A close fight. Cook meals before you go, and use a healing skill early.'); } return r; },
    today() { const l = o.today.call(this), v = this.p.vow; if (v && !v.s) { const at = l.findIndex(x => x.g === 'do'); l.splice(at < 0 ? l.length : at + 1, 0, {g:'do', i:VOWS[v.k].i, t:'Your vow: ' + VOWS[v.k].n, s:`${this.vowLeft()}. To keep it: ${this.vowGoal() || 'wait a moment'}`, a:['win:rebirth', 'Open']}); } return l; },
    // ---------- Livet som gått ----------
    lifeRow() { const p = this.p, L = p.life; return {n:this.laps() + 1, c:p.cls, w:p.way || '', l:p.lvl, t:Math.round(this.lifeT()), d:this.lifeD(), b:this.lifeB(), m:{...L.m}, e:L.e || 0, v:p.vow ? p.vow.k + p.vow.s : '', p:L.h ? 1 : 0}; },
    rebirth(c, vow = null) {
      if (!this.rbReady() || !CLASSES[c]) return o.rebirth.call(this, c); this.rbSlow(); const row = this.lifeRow(), old = this.p.lives, r = o.rebirth.call(this, c); if (!r) return r; const p = this.p;
      p.lives = [...old, row].slice(-LIFE.max); p.life = {t:p.played, d:p.deaths, l:1, m:{}, e:0}; p.vow = Object.hasOwn(VOWS, vow) ? {k:vow, s:0} : null;
      if (p.vow) { this.enter(this.map.id, p.x, p.y); this.sys('You have made a vow: ' + VOWS[vow].n, [VOWS[vow].d, `Keep it until you ${this.vowGoal()}, and get +${this.vowGain(vow)} ${ATTR[MAIN[c]].n} forever.`]); } this.dirty = true; this.save(); return r;
    },
    start(d) {
      const V = d.vows && typeof d.vows === 'object' ? d.vows : {}, W = {}, v = d.vow; for (const k of VOW_K) { const n = int(V[k], 999); if (n) W[k] = n; } d.vows = this.vowNew = W; d.vow = v && typeof v === 'object' && Object.hasOwn(VOWS, v.k) && d.rb && [0, 1, 2].includes(v.s) ? {k:v.k, s:v.s} : null;
      const list = (Array.isArray(d.lives) ? d.lives : []).filter(q => q && typeof q === 'object' && Object.hasOwn(CLASSES, q.c)).slice(-LIFE.max).map(q => ({n:int(q.n, 9999), c:q.c, w:Object.hasOwn(PATHS, q.w || '-') ? q.w : '', l:int(q.l, 999), t:int(q.t, 1e8), d:int(q.d, 1e6), b:int(q.b, 99), m:marks(q.m), e:int(q.e, 1e8), v:typeof q.v === 'string' && Object.hasOwn(VOWS, q.v.slice(0, -1)) && /[012]$/.test(q.v) ? q.v : '', p:q.p ? 1 : 0}));
      const L = d.life, ok = L && typeof L === 'object' && Number.isFinite(L.t); d.lives = list; o.start.call(this, d); const p = this.p; p.lives = list; p.vows = W; p.vow = d.vow;
      p.life = ok ? {t:Math.max(0, Math.min(p.played, L.t)), d:int(L.d, p.deaths), l:Math.max(1, int(L.l, 999)), m:marks(L.m), e:int(L.e, 1e8), ...(L.x ? {x:1} : {}), ...(L.h ? {h:1} : {})} : this.laps() ? {t:p.played, d:p.deaths, l:Math.max(1, p.lvl), m:{}, e:0, ...(p.ended ? {x:1} : {}), ...(p.lvl > 1 ? {h:1} : {})} : {t:0, d:0, l:p.lvl, m:{}, e:0, ...(p.ended ? {x:1} : {})}; // en hjälte från före uppdateringen: första livet är känt från början, senare liv räknas från nu
    },
    snap() { const s = o.snap.call(this), p = this.p; s.vow = p.vow || null; s.vows = p.vows || {}; s.life = p.life || null; s.lives = p.lives || []; return s; },
  });
}
if (typeof UI !== 'undefined') {
  const o = {act:UI.act, rb:UI.w_rebirth, box:UI.rbBox, open:UI.open, pet:UI.w_pet, dead:UI.w_dead}, main = () => ATTR[MAIN[UI.rcls && UI.win === 'rebirth' ? UI.rcls : G.p.cls]].n, SAY = ['Under way', 'Kept', 'Broken'];
  Object.assign(UI, {
    open(w, d) { if (w !== 'rebirth' || this.win !== 'rebirth') { this.rvow = null; this.vdrop = false; } return o.open.call(this, w, d); },
    act(a, e) {
      const [k, v] = a.split(':');
      if (k === 'rebirth' && v === 'yes') { this.rsure = false; this.sq = []; if (G.rebirth(this.rcls || G.p.cls, this.rvow)) { this.rvow = null; this.close(); } return; }
      if (k === 'vow') { this.rvow = Object.hasOwn(VOWS, v) ? v : null; snd('click'); return this.render(); } if (k === 'vowdrop') { if (v === 'yes') { G.vowEnd(2, 'You gave it up.'); this.sq = []; this.vdrop = false; } else this.vdrop = v !== 'no'; snd('click'); return this.render(); }
      return o.act.call(this, a, e);
    },
    vowBox() { // löftet i det här livet
      const v = G.p.vow; if (!v) return ''; const V = VOWS[v.k]; return `<div class="vow s${v.s}">${ic(V.i, 40)}<p><b>Your vow: ${V.n}</b><span>${V.d}</span><em>${v.s ? SAY[v.s] + (v.s === 1 ? '. The rule is lifted' : '') : `${G.vowLeft()}. To keep it: ${G.vowGoal() || 'wait a moment'}`}</em></p>${v.s || this.win !== 'rebirth' ? '' : this.vdrop ? `<div class="vdr"><span>Give it up for this life?</span>${btn('vowdrop:no', 'No')}${btn('vowdrop:yes', 'Give up')}</div>` : btn('vowdrop:ask', 'Give up')}</div>`;
    },
    vowPick() { // valet inför nästa liv
      const c = this.rvow, card = (k, i, n, d, g) => `<button class="card vw ${c === k ? 'on' : ''}" data-a="vow:${k || 'none'}" aria-pressed="${c === k}">${ic(i, 40)}<span><b>${n}</b><i>${d}</i>${g ? `<em>${g}</em>` : ''}</span></button>`;
      return `<h3>Take a vow?</h3><p class="mut">A vow makes your next life harder. Keep it until you can be reborn again and it makes you stronger forever. If it breaks you lose nothing, and you can give it up at any time.</p><div class="vws">${card(null, 'gui/spells/enchantment/invisibility', 'No vow', 'A new life like any other.', '')}${VOW_K.map(k => { const n = G.p.vows[k] || 0, g = G.vowGain(k); return card(k, VOWS[k].i, VOWS[k].n, VOWS[k].d, `${g ? `+${g} ${main()}` : 'No more bonus'}${n ? `. Kept ${n > 1 ? n + ' times' : 'once'}` : ''}`); }).join('')}</div>`;
    },
    rbBox() { const h = o.box.call(this); return h ? h.replace(/<\/div>$/, () => `${G.vowMain() ? `<p class="mut">From your vows: +${G.vowMain()} ${main()}.</p>` : ''}${btn('win:lives', 'Your lives')}</div>${this.vowBox()}`) : h; },
    w_rebirth(...a) {
      let h = o.rb.apply(this, a); const V = this.rvow && VOWS[this.rvow]; if (this.rsure && G.rbReady()) return V ? h.replace('<p class="pts">', () => `<p>Your vow: <b>${V.n}</b>. ${V.d}</p><p class="pts">`) : h;
      if (G.rbReady()) h = h.replace(/<h3>Who will you be\?<\/h3>[\s\S]*?<\/button><\/div>/, m => m + this.vowPick()); // valet visas först när det går att födas på nytt
      const kept = VOW_K.filter(k => G.p.vows[k]).length; return h.replace(/<div class="need">/, m => this.vowBox() + m).replace(/<div class="rbfp">|<div class="rbc">/, m => (G.rbReady() ? '' : `<p class="mut">When you are reborn you can take a vow, a harder rule for your next life with a lasting bonus.${kept ? ` You have kept ${kept} of ${VOW_K.length}.` : ''}</p>`) + `<p>${btn('win:lives', 'Your lives')}</p>` + m);
    },
    w_pet(...a) { const h = o.pet.apply(this, a); return G.vowOn('lone') ? h.replace(/<\/h2>/, m => m + '<p class="vno">Your vow keeps every companion at home in this life.</p>') : h; },
    w_dead(...a) { const h = o.dead.apply(this, a), v = G.p.vow; return v && v.k === 'mortal' && v.s !== 1 ? h.replace(/<p class="mut">/, m => `<p class="vno">Your vow, ${VOWS.mortal.n}: ${v.s ? 'broken' : G.vowLeft().replace(/^You/, 'you')}.</p>` + m) : h; },
    // ---------- Your Lives ----------
    w_lives() {
      const p = G.p, now = G.lifeRow(), old = p.lives, last = old[old.length - 1], all = BOSS_L.length, nm = q => q.w ? PATHS[q.w].n : CLASSES[q.c].n, tag = q => q.v ? `<small class="vt s${q.v.slice(-1)}">${VOWS[q.v.slice(0, -1)].n}: ${SAY[+q.v.slice(-1)].toLowerCase()}</small>` : '';
      const best = Math.min(...[...old, now].filter(q => q.e && !q.p).map(q => q.e)), keys = []; for (let l = LIFE.step; l <= LIFE.top; l += LIFE.step) if (now.m[l] || last && last.m[l]) keys.push(l);
      const diff = (a, b) => !a || !b ? '' : Math.abs(a - b) < 60 ? 'the same' : `<span class="${a < b ? 'up' : 'dn'}">${span(Math.abs(a - b))} ${a < b ? 'faster' : 'slower'}</span>`, line = (n, a, b) => `<tr><td>${n}</td><td>${a ? span(a) : '-'}</td>${last ? `<td>${b ? span(b) : '-'}</td><td>${diff(a, b)}</td>` : ''}</tr>`;
      const rows = keys.map(l => line('Level ' + l, now.m[l], last && last.m[l])).join('') + (now.e || last && last.e ? line('The Architect', now.e, last && last.e) : '');
      const card = (q, cur) => `<div class="lf${cur ? ' cur' : ''}"><h3>${ic(CLASSES[q.c].icon, 32)}<span>${cur ? 'This life' : `Life ${q.n}`}<small>${nm(q)}</small></span></h3><dl><div><dt>Level</dt><dd>${q.l}</dd></div><div><dt>Time</dt><dd>${span(q.t)}</dd></div><div><dt>Bosses</dt><dd>${q.b} of ${all}</dd></div><div><dt>Deaths</dt><dd>${q.d}</dd></div></dl>${q.e ? `<p class="mut">The Architect fell after ${span(q.e)}${q.e === best && !q.p && old.length ? '. <b class="up">Your best</b>' : ''}</p>` : ''}${q.p ? '<p class="mut">Counted from the middle of this life.</p>' : ''}${tag(q)}</div>`;
      const miss = now.n - 1 - old.length; return this.box('Your Lives', `${card(now, 1)}${rows ? `<h3>How fast you got there</h3><table class="ptb lft"><tr><th></th><th>This life</th>${last ? `<th>Life ${last.n}</th><th></th>` : ''}</tr>${rows}</table>` : '<p class="mut">Your time to every tenth level is written down here.</p>'}
        ${old.length || miss > 0 ? '<h3>Earlier lives</h3>' : `<p class="mut">When you are reborn, this life is saved here, so you can see how much faster the next one goes.</p>`}${[...old].reverse().map(q => card(q)).join('')}${miss > 0 && old.length < LIFE.max ? `<p class="mut">${miss > 1 ? `Your first ${miss} lives were` : 'Your first life was'} lived before anyone kept count.</p>` : ''}`, btn('win:rebirth', 'Rebirth') + btn('close', 'Close', 'go'));
    },
  });
}
