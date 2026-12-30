// Webbversionen, körs före allt annat. Webbläsare som stänger av lagringen helt (blockerade kakor i en inbäddad sida) kastar fel redan när localStorage nämns.
// Då får spelet en plats i minnet i stället, så att det går att spela, och web.js säger att hjälten inte sparas.
'use strict';
const WEB = {mem:false};
try { const k = 'askheim-probe'; localStorage.setItem(k, '1'); localStorage.removeItem(k); } catch (e) {
  let there = false; try { there = !!window.localStorage; } catch (x) {}
  if (!there) { // en full lagring går fortfarande att läsa och får ligga kvar
    WEB.mem = true; const m = new Map(); Object.defineProperty(window, 'localStorage', {configurable:true, value:{getItem:k => m.has(k) ? m.get(k) : null, setItem:(k, v) => { m.set(String(k), String(v)); }, removeItem:k => { m.delete(k); }, clear:() => m.clear(), key:i => [...m.keys()][i] ?? null, get length() { return m.size; }}});
  }
}
