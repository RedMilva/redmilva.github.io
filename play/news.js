// Version och Patch Notes. Mindre uppdatering: +0.1 (1.9 följs av 1.10). Större: nästa heltal. Nyast först, skrivet på engelska för spelaren.
// Installationsprogrammet läser versionen härifrån (tools/bygg-windows.sh).
'use strict';
const VERSION = 'Beta 14.4', NEWS_KEY = 'askheim-news';
const PATCH = [
  {v:'Beta 14.4', d:'December 28, 2026', t:'Room for the name', l:[
    ['A page for reports', 'Report a problem now tells you where to post it: in a comment on the page for Mournwright on itch.io.'],
    ['Title screen on phones', 'The sound button no longer covers the name of the game.'],
    ['Safari and Brave', 'On itch.io the game opens in a tab of its own there, so your heroes are still around the next time.'],
  ]},
  {"v":"Beta 14.3","d":"December 28, 2026","t":"Mournwright is out","l":[["Five classes","Warrior, Hunter, Mage, Necromancer and Paladin. Each has its own skills and talent trees, and at level 8 you choose a path."],["A long road","It starts with rats in a meadow, and it goes on well past the dragon."],["One hundred levels","Your class evolves five times on the way. What you do decides what you can become."],["Rebirth","Start over at level 1 and keep a bonus for good."],["Loot with a mind of its own","Sets, legendary weapons, gems, and brands that change how a skill works."],["A town to rebuild","Raise Emberhold from the ash, buy a house and bring home a companion."],["Five difficulties","From Spark, where everyone begins, to Ashfall."],["Tell us what broke","Report a problem is on the title screen. Post it in a comment on the itch.io page."]]},
];
const News = {
  seen() { try { return localStorage.getItem(NEWS_KEY); } catch (e) { return VERSION; } },
  mark() { try { localStorage.setItem(NEWS_KEY, VERSION); } catch (e) {} },
  show() { if (this.seen() === VERSION) return; UI.open('patch'); }, // en gång efter varje uppdatering, när en hjälte som redan finns fortsätter
};
Object.assign(UI, {
  w_patch() {
    News.mark(); return this.box('Patch Notes', `${PATCH.map((o, i) => `<section class="pn ${i ? '' : 'new'}"><h3>${o.v}<em>${o.d}</em></h3><h4>${o.t}</h4><ul>${o.l.map(([a, b]) => `<li><b>${a}</b> ${b}</li>`).join('')}</ul></section>`).join('')}`, btn(G.on ? 'close' : 'close:title', G.on ? 'Close' : 'Back', 'go'));
  },
});
{ const old = G.newGame; G.newGame = function (...a) { News.mark(); return old.apply(this, a); }; } // en ny hjälte behöver inte läsa vad som har ändrats
