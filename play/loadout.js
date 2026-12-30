// Aktiva förmågor: högst fem åt gången, resten ger en liten passiv bonus. Två uppsättningar: en för grupper, en för bossar.
// p.ld = {on:0|1, l:[null eller fem id, samma]}. null betyder att uppsättningen följer Systemets förslag.
'use strict';
const BAR = 5, LOADS = [{n:'Crowds', icon:'gui/spells/enchantment/cause_fear', d:'for groups of enemies'}, {n:'Bosses', icon:'gui/spells/necromancy/symbol_of_torment', d:'for bosses and elites'}];
// Passiva bonusar: [perk, värde]. pow är vapenskada eller magi beroende på klass.
const PASS = {
  rally:['hp', 5], power:['pow', 4], charge:['move', 4], whirl:['pow', 4], shout:['def', 8], slam:['pow', 5], bstorm:['haste', 5], world:['pow', 6],
  mend:['hp', 5], aimed:['crit', 3], trap:['def', 6], multi:['pow', 4], roll:['move', 4], rain:['haste', 4], fan:['pow', 5], sky:['crit', 5],
  heal:['hp', 5], fire:['fire', 4], frost:['ice', 5], lance:['pow', 4], nova:['def', 10], ball:['fire', 4], chain:['pow', 4], meteor:['pow', 6],
  knit:['hp', 5], raise:['mhp', 6], dbolt:['dark', 4], hex:['def', 8], drain:['hp', 4], burst:['pow', 4], plague:['dark', 5], army:['mdmg', 8],
  bash:['def', 8], rage:['haste', 6], blink:['crit', 4], pierce:['pow', 5], ash:['fire', 5], ward:['mp', 10], march:['mdmg', 8], feast:['mhp', 8], souls:['pow', 5],
  hunt1:['crit', 4], deep1:['def', 8], reap1:['hp', 5], endure1:['hp', 6], town1:['pow', 4], hunt2:['pow', 6], deep2:['pow', 5], reap2:['haste', 6], endure2:['hp', 8], town2:['pow', 5],
  star3:['pow', 6], void3:['crit', 5], root3:['hp', 7], star4:['pow', 7], void4:['crit', 6], root4:['def', 14], star5:['pow', 8], void5:['haste', 8], root5:['hp', 10],
};
const PASS_T = {hp:'maximum health', mp:'maximum mana', def:'armor', dmg:'weapon damage', spell:'spell damage', crit:'critical chance', haste:'attack speed', move:'movement speed', fire:'fire damage', ice:'ice damage', dark:'shadow damage', mdmg:'damage from your dead', mhp:'health for your dead'};
// Förslagen, viktigast först: [grupper, bossar]. way, evo1 och evo2 är vägens och evolutionernas förmågor.
const SK_REC = {
  warrior:['rally evo5 slam evo4 evo3 evo1 bstorm world whirl way evo2 shout power charge', 'rally evo5 power evo3 evo4 way evo1 evo2 bstorm slam whirl charge shout world'],
  hunter:['mend evo5 rain evo4 evo3 evo1 fan multi sky way evo2 trap aimed roll', 'mend evo5 aimed evo3 evo4 way evo1 evo2 rain fan multi trap roll sky'],
  mage:['heal evo5 ball chain evo4 evo3 lance evo1 way nova meteor fire frost evo2', 'heal evo5 fire lance evo3 evo4 way evo1 evo2 frost ball chain meteor nova'],
  necro:['knit raise evo5 burst evo4 evo3 plague way hex dbolt army evo1 drain evo2', 'knit raise evo5 evo3 dbolt evo4 way evo1 drain evo2 hex plague burst army'],
};
for (const c in SK_REC) SK_REC[c] = SK_REC[c].map(s => s.split(' '));
Object.assign(G, {
  known() { return this.kit().filter(s => this.knows(s)); },
  recBar(i) { // de fem viktigaste, alltid med minst en områdesförmåga
    const k = this.known(), pick = t => k.find(s => t === 'way' ? s.path : /^evo\d$/.test(t) ? s.evo === +t[3] : s.id === t), late = s => (i ? ['root4', 'star4'] : ['void3', 'void4']).includes(s.kind), l0 = SK_REC[this.p.cls][i].map(pick).filter(Boolean), all = [...l0.filter(s => !late(s)), ...l0.filter(late)], r = all.slice(0, BAR), wide = s => s.aoe && s.cd <= 40;
    if (!r.some(wide)) { const a = all.find(wide); if (a) r[r.length - 1] = a; } return r;
  },
  bar(i = this.p.ld.on) { // en egen uppsättning fylls på med förslaget när något saknas
    const own = this.p.ld.l[i], rec = this.recBar(i); if (!own) return rec; const k = this.known(), r = own.map(id => k.find(s => s.id === id)).filter(Boolean); for (const s of [...rec, ...k]) if (r.length < BAR && !r.includes(s)) r.push(s); return r.slice(0, BAR);
  },
  onBar(id) { return this.bar().some(s => s.id === id); },
  manySkills() { return this.known().length > BAR; },
  passive(s) { // magiker och nekromantiker lever på sina förmågor, så deras skadebonusar är större
    const p = this.p, c = CASTER(p.cls); let [k, v] = PASS[s.kind || s.id]; if (p.way === 'night' && (k === 'mdmg' || k === 'mhp')) return ['spell', v]; if (k === 'pow') k = c ? 'spell' : 'dmg'; return [k, c && ['spell', 'fire', 'ice', 'dark'].includes(k) ? v * (p.cls === 'mage' ? 3 : 2) : v];
  },
  passiveText(s) { const [k, v] = this.passive(s); return `+${v}% ${PASS_T[k]}`; },
  ldCalm() { return !this.mons.some(m => m.aggro && m.hp > 0 && cheb(m, this.p) < 12); },
  ldBusy() { if (this.ldCalm()) return false; this.say('Not while something is hunting you.', '#ff9a8a'); snd('no'); return true; },
  ldSwap(i) { const L = this.p.ld; if (i === L.on || this.ldBusy()) return false; L.on = i; this.recalc(); snd('equip'); this.say(`Skills for ${LOADS[i].n.toLowerCase()} ready.`, '#ffe08a'); return true; },
  ldPut(slot, id) { // lägger en förmåga på en plats, byter plats om den redan ligger där
    const L = this.p.ld, i = L.on, b = this.bar().map(s => s.id), s = this.known().find(s => s.id === id); if (!s || slot < 0 || slot >= b.length || b[slot] === id || this.ldBusy()) return false; const at = b.indexOf(id); if (at >= 0) b[at] = b[slot]; b[slot] = id; L.l[i] = b; this.recalc(); snd('equip'); this.save(); return true;
  },
  ldAuto() { const L = this.p.ld; if (!L.l[L.on] || this.ldBusy()) return false; L.l[L.on] = null; this.recalc(); snd('equip'); this.save(); return true; },
});
{
  const o = {}; for (const k of ['start', 'rbPerks', 'cast']) o[k] = G[k]; const fresh = () => ({on:0, l:[null, null]});
  Object.assign(G, {
    start(d) { const q = d.ld, first = !q, ok = q && Array.isArray(q.l); this.ldNew = ok ? {on:q.on === 1 ? 1 : 0, l:[0, 1].map(i => Array.isArray(q.l[i]) ? q.l[i].filter(x => typeof x === 'string').slice(0, BAR) : null)} : fresh(); o.start.call(this, {...d, ld:this.ldNew}); this.p.ld = this.ldNew; this.recalc(); if (first && this.manySkills()) this.sys('Five active skills', ['You now fight with five skills at a time.', 'Every other skill you know gives a passive bonus.', 'See Talents and then Skills.']); },
    rbPerks(K) { o.rbPerks.call(this, K); const p = this.p; if (!p.ld) p.ld = this.ldNew || fresh(); const b = this.bar(); for (const s of this.known()) if (!b.includes(s)) { const [k, v] = this.passive(s); K[k] += v; } },
    cast(id) { return this.onBar(id) ? o.cast.call(this, id) : false; },
  });
}
