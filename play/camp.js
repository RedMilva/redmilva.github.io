// Samlarlägret: Forager Eskil samlar material medan spelet är stängt (eller telefonen ligger i fickan).
'use strict';
const AWAY_MIN = 600; // sekunder borta innan något räknas
const CAMP = {h:[8, 10, 12, 16, 20, 24], mul:[1, 1.3, 1.6, 2, 2.5, 3], gold:3, ember:4, gear:5};
BUILDINGS.camp = {n:'Foragers\' Camp', who:'Forager Eskil', icon:'item/misc/misc_lantern', m:['hide', 'bone'], d:'Eskil gathers materials for you while you are away from the game.', l:[
  'Eskil gathers 30% more, for up to 10 hours at a time', 'Eskil gathers 60% more, for up to 12 hours', 'Eskil gathers twice as much, for up to 16 hours, and also brings gold', 'Eskil gathers 150% more, for up to 20 hours, and also finds Ember Shards', 'Eskil gathers three times as much, for up to 24 hours. After 8 hours he also brings a piece of rare gear']};
FOLK.push({id:'eskil', tot:0, x:50, y:69});
NPCS.eskil = {n:'Forager Eskil', s:'mon/unique/crazy_yiuf', win:'camp', hi:'You sleep. I walk. Somehow we both come home with full pockets.'};
Object.assign(G, {
  campMats:['hide', 'bone', 'iron'],
  campRate(l = this.tl('camp')) { const L = this.p.lvl; return {mat:(5 + L * .6) * CAMP.mul[l], gold:l >= CAMP.gold ? L * 14 : 0, ember:l >= CAMP.ember ? .5 + L * .02 : 0}; }, // per timme
  setGather(k) { if (!this.campMats.includes(k)) return; this.p.gath = k; snd('click'); this.save(); },
  // sek = hur länge hjälten har varit borta. Ger materialen direkt och sparar en rapport som visas i ett eget fönster
  away(sek) {
    const p = this.p; if (!(sek >= AWAY_MIN)) return null; const l = this.tl('camp'), cap = CAMP.h[l], h = Math.min(cap, sek / 3600), r = this.campRate(), n = Math.max(1, Math.round(r.mat * h)), side = this.campMats.filter(k => k !== p.gath)[Math.floor(Math.random() * 2)], o = {h, full:sek / 3600 >= cap, mats:{[p.gath]:n, [side]:Math.round(n * .25)}, gold:Math.round(r.gold * h), item:null};
    const e = Math.floor(r.ember * h); if (e) o.mats.ember = e; for (const [k, v] of Object.entries(o.mats)) if (v) this.addMat(k, v); p.gold += o.gold;
    if (l >= CAMP.gear && h >= 8) { const id = this.randomGear({lvl:p.lvl}), it = id && this.forgeLoot(id, 'boss', p.lvl); if (it && this.give(it)) o.item = it; }
    this.awayRep = o; this.seenAt = Date.now(); this.dirty = true; this.save(); return o;
  },
  awayTick() { // en stängd skärm märks som ett hopp i klockan
    const now = Date.now(), d = (now - (this.seenAt ?? now)) / 1000; this.seenAt = now; if (d >= AWAY_MIN) this.away(d);
  },
});
