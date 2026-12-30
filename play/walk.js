// Hjälten går på riktigt: fyra riktningar, ben och armar som rör sig i takt med stegen. Allt sätts ihop av samma bilder som klädseln, så att vapen, rustning, garderob och Rebirth-set följer med.
// En klädsel (View.fig) sparar sina färdiga rutor tills något byts. Riktning: d = mot oss, u = från oss, r och l = åt sidan. Fas 0 till 7 är ett helt steg med båda benen, -1 är stilla.
'use strict';
{
  const S = 32, mk = () => Object.assign(document.createElement('canvas'), {width:S, height:S}), tmp = mk(), dark = mk();
  // Rader av en del, flyttade i sidled rad för rad: så svänger ett ben utan att bilden blir suddig. mir = spegelvänd
  const rows = (c, src, sx, y0, w, y1, f, mir) => { for (let y = y0; y <= y1; y++) { const [dx, dy, dw = w] = f(y); if (mir) { c.save(); c.scale(-1, 1); c.drawImage(src, sx, y, w, 1, -(dx + dw), dy, dw, 1); c.restore(); } else c.drawImage(src, sx, y, w, 1, dx, dy, dw, 1); } };
  const wipe = c => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, S, S); return c; };
  const shade = (src, a) => { const c = wipe(dark.getContext('2d')); c.drawImage(src, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(0,0,0,${a})`; c.fillRect(0, 0, S, S); c.globalCompositeOperation = 'source-over'; return dark; };
  const layer = (...ks) => { const v = mk(), c = v.getContext('2d'); let n = 0; for (const k of ks) if (k && ATLAS[k]) { const i = sprite(k); c.drawImage(atlasImg, i % ATLAS_COLS * S, (i / ATLAS_COLS | 0) * S, S, S, 0, 0, S, S); n++; } return n ? v : null; };
  const dress = View.dressUp;
  Object.assign(View, {
    dressUp(p, cv = this.doll) { dress.call(this, p, cv); cv.fig = {p, m:new Map()}; }, // rutorna görs om först när de behövs
    // Delarna: kropp (hud, byxor, stövlar, rustning), huvud, händer och det som sitter på ryggen
    figParts(p) {
      const L = LOOKS[p.look] || LOOKS[0], d = s => G.wrDoll(p, s), arm = d('armor'), robe = /robe_/.test(arm || ''), E2 = DEEDS[p.evo5 || p.evo4 || p.evo3 || p.evo2], E1 = DEEDS[p.evo4 || p.evo1], hel = d('helmet'), top = hel || L.hair, col = DOLL_C[top] || ['#6b5844', 1];
      return {robe, body:layer(L.base, !robe && LEGS, d('boots'), arm), feet:robe && layer(L.base, d('boots')), head:layer(top), hel:!!hel, col:col[0], shut:!hel || col[1], hand:layer(d('weapon')), off:layer(d('shield')), back:layer(E2 && E2.wing, E1 && E1.cape), wing:layer(E2 && E2.wing), cape:layer(E1 && E1.cape)};
    },
    figFrame(cv, dir, ph) {
      const f = cv.fig, key = dir + ph, old = f && f.m.get(key); if (!f || old || !atlasImg.complete) return old || cv; const q = f.q || (f.q = this.figParts(f.p)), v = mk(), c = v.getContext('2d'), t = ph < 0 ? 0 : ph / 8 * Math.PI * 2, go = ph >= 0; c.imageSmoothingEnabled = false; f.m.set(key, v);
      if (dir === 'd' || dir === 'u') {
        const s = Math.sin(t), up = go ? Math.abs(s) > .5 ? -1 : 0 : 0, L = go ? -Math.round(Math.max(0, s) * 3) : 0, R = go ? -Math.round(Math.max(0, -s) * 3) : 0, aL = up + (go ? Math.round(s * 1.2) : 0), aR = up - (go ? Math.round(s * 1.2) : 0), b = dir === 'u', K = c; if (b) { c.translate(S, 0); c.scale(-1, 1); }
        const hands = () => { if (q.hand) K.drawImage(q.hand, 0, aL); if (q.off) K.drawImage(q.off, 0, aR); }, back = () => { if (q.back) K.drawImage(q.back, 0, up); };
        if (b) hands(); else back();
        const leg = src => { K.drawImage(src, 0, 20, 16, 12, 0, 20 + L, 16, 12); K.drawImage(src, 16, 20, 16, 12, 16, 20 + R, 16, 12); };
        if (q.robe) { leg(q.feet); rows(K, q.body, 4, 20, 24, 28, y => [4 + (go ? Math.round(s * (y - 19) * .13) : 0), y + (up && y < 24 ? up : 0)]); } else leg(q.body);
        const body = b ? shade(q.body, .16) : q.body; K.drawImage(body, 0, 0, 11, 20, 0, aL, 11, 20); K.drawImage(body, 21, 0, 11, 20, 21, aR, 11, 20); K.drawImage(body, 11, 0, 10, 20, 11, up, 10, 20); if (up) K.drawImage(body, 11, 19, 10, 1, 11, 19, 10, 1);
        if (q.head) K.drawImage(q.head, 0, up); if (b && q.shut) { K.fillStyle = q.col; K.fillRect(13, 3 + up, 5, 5); K.fillStyle = 'rgba(0,0,0,.28)'; K.fillRect(13, 6 + up, 5, 2); K.fillStyle = 'rgba(255,255,255,.16)'; K.fillRect(14, 3 + up, 2, 1); }
        if (b) back(); else hands(); return v;
      }
      // Från sidan, alltid åt höger. Åt vänster är det andra handen som är närmast oss, och bilden vänds till sist
      const lf = dir === 'l', s = Math.sin(t), up = go ? Math.abs(Math.cos(t)) < .5 ? -1 : 0 : 0; if (lf) { c.translate(S, 0); c.scale(-1, 1); }
      const near = lf ? q.off : q.hand, far = lf ? q.hand : q.off, src = q.body, leg = (im, w, h) => rows(c, im, 15, 20, 10, 31, y => [Math.round(12 - (y - 20) * .27 + w * (y - 19) * .42), y - (go && y > 23 ? Math.round(Math.max(0, h) * 2) : 0)]);
      const arm = (im, w, m) => rows(c, im, m ? 21 : 4, 9, 7, 19, y => [Math.round(12 + (y - 9) * (.5 + w)), y + up], m), hold = (im, w, m) => { if (!im) return; const dx = Math.round(12 + 8 * w); if (m) { c.save(); c.translate(S, 0); c.scale(-1, 1); c.drawImage(im, -dx, up); c.restore(); } else c.drawImage(im, dx, up); };
      const wn = near ? .3 + (go ? s * .12 : 0) : go ? s * .42 : 0, wf = far ? .3 - (go ? s * .12 : 0) : go ? -s * .42 : 0;
      if (far) hold(far, wf + .35, !lf); arm(shade(src, .38), wf, !lf); if (q.wing) c.drawImage(q.wing, 0, 0, 16, 32, -3, up, 14, 32); if (q.cape) rows(c, q.cape, 4, 0, 24, 31, y => [Math.round(6 - (go ? (y - 8) * .16 : 0)), y + up, 11]);
      const L = go ? s : 0, H = go ? Math.cos(t) : 0; if (q.robe) { leg(shade(q.feet, .35), -L * .6, -H); leg(q.feet, L * .6, H); rows(c, src, 8, 18, 16, 28, y => [Math.round(11 + (go ? -(y - 20) * .1 + s * (y - 20) * .1 : 0)), y, 10]); } else { leg(shade(src, .4), -L, -H); leg(src, L, H); }
      if (up) rows(c, src, 11, 19, 10, 19, y => [12, y, 8]); rows(c, src, 11, 8, 10, 20, y => [12, y + (y < 20 ? up : 0), 8]); rows(c, src, 11, 0, 10, 8, y => [12, y + up, 9]); if (q.head) c.drawImage(q.head, 1, up); if (q.shut) { c.fillStyle = q.col; c.fillRect(13, 3 + up, 2, 5); c.fillRect(15, 3 + up, 1, 3); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(13, 6 + up, 2, 2); }
      arm(src, wn, lf); if (near) hold(near, wn, lf); return v;
    },
    // Åt vilket håll figuren tittar: dit den går, eller mot den som den slår
    figDir(a) {
      let x = 0, y = 0, k = 1; if (a.mv) { x = a.x - a.mv.fx; y = a.y - a.mv.fy; } else if (a.lunge > 0) { x = a.lx || 0; y = a.ly || 0; } else if (a.isP && a.tgt && a.tgt.hp > 0 && a.combat > 0 && cheb(a, a.tgt) <= (a.rng || 1)) { x = a.tgt.px - a.px; y = a.tgt.py - a.py; }
      if (x || y) a.dir = Math.abs(x) >= Math.abs(y) * .8 ? x < 0 ? 'l' : 'r' : y < 0 ? 'u' : 'd'; return a.dir || (a.dir = 'd');
    },
    figNow(a, cv) { const d = this.figDir(a); if (!a.mv) return this.figFrame(cv, d, -1); if (a.mv !== a.mvF) { a.mvF = a.mv; a.ft = !a.ft; } return this.figFrame(cv, d, ((a.ft ? 4 : 0) + Math.min(3, a.mv.t * 4 | 0)) % 8); }, // ett ben per ruta, i takt med farten
  });
}
