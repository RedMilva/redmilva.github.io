// Monster, följeslagare och bybor går på riktigt. Ett monster är en enda bild, så rutorna skärs ut ur den: GAIT i atlas.js säger vilken sorts kropp det är och var benen sitter (mäts i tools/atlas.py).
// b två ben, r mantel eller kjol, q fyra ben, m många ben, l ormar och larver, f vingar, g svävar, j hoppar, o klumpar. Byborna har egna delar och går i fyra riktningar som hjälten (walk.js)
'use strict';
{
  const S = 32, mk = () => Object.assign(document.createElement('canvas'), {width:S, height:S}), N = 8, R = Math.round, cut = new Map(), folk = new Map();
  const LOOP = {f:14, g:5, l:0}; // rutor i sekunden för dem som rör sig även när de står stilla
  const FR = {
    // Ett ben i taget lyfts och sätts fram, kroppen gungar och armarna svänger åt var sitt håll
    b(c, im, s, co, [, y0, cx, x0, x1]) {
      const up = Math.abs(s) > .5 ? -1 : 0, w = x1 - x0, h = S - y0, lift = Math.max(2, R(h * .28)), a = x0 + R(w * .26), b = x1 - R(w * .26), arm = w > 13 ? R(s * 1.2) : 0;
      const leg = (x, n, q, f) => c.drawImage(im, x, y0, n, h, x + R(f), y0 - R(Math.max(0, q) * lift), n, h);
      leg(0, cx + 1, s, -Math.max(0, s)); leg(cx + 1, S - cx - 1, -s, -Math.max(0, -s)); c.drawImage(im, 0, y0 - 2, S, 3, 0, y0 - 2, S, 3); // skarven vid höften
      c.drawImage(im, 0, 0, a, y0 + 1, 0, up + arm, a, y0 + 1); c.drawImage(im, b, 0, S - b, y0 + 1, b, up - arm, S - b, y0 + 1); c.drawImage(im, a, 0, b - a, y0 + 1, a, up, b - a, y0 + 1);
    },
    // Fållen svänger och fötterna syns turvis
    r(c, im, s, co, [, y0, cx, , , y1]) {
      const up = Math.abs(s) > .5 ? -1 : 0, f = y1 - 2; for (let y = S - 1; y >= y0; y--) { const q = (y - y0 + 1) / (S - y0), d = R(s * q * 1.6); if (y < f) c.drawImage(im, 0, y, S, 1, d, y, S, 1); else { c.drawImage(im, 0, y, cx + 1, 1, d, y - R(Math.max(0, s) * 2), cx + 1, 1); c.drawImage(im, cx + 1, y, S - cx - 1, 1, cx + 1 + d, y - R(Math.max(0, -s) * 2), S - cx - 1, 1); } }
      c.drawImage(im, 0, y0 - 2, S, 3, 0, y0 - 2, S, 3); c.drawImage(im, 0, 0, S, y0 + 1, 0, up, S, y0 + 1);
    },
    // Fram- och bakben svänger mot varandra. De bortre benen är samma ben, mörkare och i motsatt takt
    q(c, im, s, co, [, y0, cx, x0, x1, y1]) {
      const up = Math.abs(co) < .5 ? -1 : 0, h = y1 - y0 + 1, far = dark(im);
      const legs = (src, k) => { for (let y = y0; y < S; y++) { const q = Math.min(1, (y - y0) / h), d = k * q * 3.2, l = k * co; c.drawImage(src, 0, y, cx, 1, R(d), y - R(Math.max(0, l) * q * 1.6), cx, 1); c.drawImage(src, cx, y, S - cx, 1, cx - R(d), y - R(Math.max(0, -l) * q * 1.6), S - cx, 1); } };
      legs(far, -s); legs(im, s); c.drawImage(im, 0, 0, S, y0 + 1, 0, up, S, y0 + 1); if (up) c.drawImage(im, 0, y0, S, 1, 0, y0, S, 1);
    },
    // Benen utanför kroppen rör sig i grupper, varannan upp och varannan ner
    m(c, im, s, co, [, y0, cx, x0, x1]) { const m = (x0 + x1) / 2, w = (x1 - x0) / 2, up = Math.abs(s) > .7 ? -1 : 0; for (let x = 0; x < S; x++) { const d = Math.abs(x - m) / w, k = d < .3 ? .5 : 1, g = (x / 3 | 0) % 2 ? s : -s; c.drawImage(im, x, y0, 1, S - y0, x, y0 + R(g * k * 1.8), 1, S - y0); } c.drawImage(im, 0, y0 - 2, S, 4, 0, y0 - 2, S, 4); c.drawImage(im, 0, 0, S, y0 + 1, 0, up, S, y0 + 1); },
    // En våg genom kroppen, störst längst ner
    l(c, im, s, co, [, , , , , y1], t) { for (let y = 0; y < S; y++) c.drawImage(im, 0, y, S, 1, R(Math.sin(t + y * .42) * (.35 + 1.25 * Math.min(1, y / y1))), y, S, 1); },
    // Vingarna slår: ju längre ut från kroppen, desto mer
    f(c, im, s, co, [, , , x0, x1, y1]) { c.drawImage(im, 0, y1 + 1, S, S - y1 - 1, 0, y1 + 1, S, S - y1 - 1); const m = (x0 + x1) / 2, w = (x1 - x0) / 2; for (let x = 0; x < S; x++) { const d = Math.max(0, Math.abs(x - m) / w - .22); c.drawImage(im, x, 0, 1, y1 + 1, x, R(s * d * 4.6 - s * .8), 1, y1 + 1); } },
    // Svävar: gungar, och nederdelen fladdrar
    g(c, im, s, co, [, , , , , y1], t) { const u = R(s); for (let y = 0; y < S; y++) { const q = Math.max(0, y / y1 - .55) * 2; c.drawImage(im, 0, y, S, 1, R(Math.sin(t - y * .5) * q * 1.3), y + u, S, 1); } },
  };
  const dk = mk(); const dark = im => { const c = dk.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, S, S); c.drawImage(im, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(0,0,0,.42)'; c.fillRect(0, 0, S, S); return dk; };
  const tile = i => { const v = mk(); v.getContext('2d').drawImage(atlasImg, i % ATLAS_COLS * S, (i / ATLAS_COLS | 0) * S, S, S, 0, 0, S, S); return v; }, pose = View.pose;
  Object.assign(View, {
    // En färdig ruta. base = en omfärgad bild (väckta döda), key skiljer den från originalet
    gaitCut(s, ph, base, key = '') {
      const g = GAIT[s], f = g && FR[g[0]]; if (!f || !atlasImg.complete) return null; const id = s + key + ph; let v = cut.get(id); if (v) return v; if (cut.size > 900) cut.clear();
      const b0 = s + key + '-'; let b = cut.get(b0); if (!b) cut.set(b0, b = base || tile(sprite(s))); v = mk(); const c = v.getContext('2d'), t = ph / N * Math.PI * 2; c.imageSmoothingEnabled = false; f(c, b, Math.sin(t), Math.cos(t), g, t); cut.set(id, v); return v;
    },
    // Vilken ruta figuren är i just nu, eller null när den ska ritas som den är
    gaitPh(a, s, time) {
      const g = GAIT[s]; if (!g || !FR[g[0]] || a.frozen > 0 || a.down > 0 || a.hp <= 0) return -1; const k = g[0], own = LOOP[k]; if (own && !document.hidden) return (time * own + (a.gx || (a.gx = 1 + (a.x * 5 + a.y * 3) % N)) | 0) % N;
      if (!a.mv) return -1; if (a.mv !== a.mvF) { a.mvF = a.mv; a.ft = !a.ft; } const q = Math.min(3, a.mv.t * 4 | 0); return k === 'm' ? q * 2 % N : (a.ft ? 4 : 0) + q;
    },
    gaitSrc(a, s, time, base, key) { const ph = this.gaitPh(a, s, time); return ph < 0 ? null : this.gaitCut(s, ph, base, key); },
    // Byborna: samma delar som hjälten har, men färdiga i atlasen
    folkFig(s) {
      let v = folk.get(s); if (v || !atlasImg.complete || !ATLAS[s + '_b']) return v || null; const p = w => ATLAS[s + '_' + w] ? tile(sprite(s + '_' + w)) : null, col = DOLL_C[s + '_h'] || ['#6b5844', 1], c = p('c'); v = tile(sprite(s));
      v.fig = {m:new Map(), q:{robe:!!ATLAS[s + '_f'], body:p('b'), feet:p('f'), head:p('h'), hel:false, col:col[0], shut:true, hand:p('x'), off:null, back:c, wing:null, cape:c}}; folk.set(s, v); return v;
    },
    // De som går själva i Emberhold: riktningen och stegen kommer av hur långt de har flyttat sig
    folkStep(f, s) {
      const v = this.folkFig(s); if (!v) return null; const dx = f.px - (f.lx0 ?? f.px), dy = f.py - (f.ly0 ?? f.py), l = Math.hypot(dx, dy); f.lx0 = f.px; f.ly0 = f.py; if (l > 1) return this.figFrame(v, f.fd || 'd', -1);
      if (f.mv && l > 0) { f.fd = Math.abs(dx) >= Math.abs(dy) * .8 ? dx < 0 ? 'l' : 'r' : dy < 0 ? 'u' : 'd'; f.walked = ((f.walked || 0) + l) % 2; } else if (!f.mv && f.tx) f.fd = Math.abs(G.p.px - f.px) >= Math.abs(G.p.py - f.py) ? G.p.px < f.px ? 'l' : 'r' : G.p.py < f.py ? 'u' : 'd';
      return this.figFrame(v, f.fd || 'd', f.mv ? f.walked * 4 % N | 0 : -1);
    },
    pose(a, time) {
      const k = a.d && GAIT[a.d.s] && GAIT[a.d.s][0], fo = a.d && !a.isP && ATLAS[a.d.s + '_b']; if (!a.mv || !k && !fo) return pose.call(this, a, time); const m = a.mv, T = this.T; a.mv = null; let o; try { o = pose.call(this, a, time); } finally { a.mv = m; }
      const q = Math.sin(Math.min(1, m.t) * Math.PI); if (k === 'j') { o.y -= q * T * .24; o.sy *= .94 + q * .14; o.sx *= 1.04 - q * .08; } else if (k === 'o') { const z = Math.sin(m.t * Math.PI * 2); o.sy *= 1 + z * .1; o.sx *= 1 - z * .08; } return o;
    },
  });
}
