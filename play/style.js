// Samma stil överallt: allt som ritas med kod hamnar i samma bildpunkter som figurerna och får samma korniga yta.
'use strict';
// Gör en färdigritad bild kornig, med hårda kanter och färre toner. Skuggor får vara halvgenomskinliga men i tydliga steg
const grit = (v, a = .13, sd = 7) => {
  const c = v.getContext('2d'), w = v.width, h = v.height, I = c.getImageData(0, 0, w, h), D = I.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, A = D[i + 3]; if (!A) continue; const top = Math.max(D[i], D[i + 1], D[i + 2]);
    if (A < 255) { if (top < 40) { D[i + 3] = Math.min(255, Math.round((A + ((x + y) % 2 ? 9 : -9)) / 42) * 42); continue; } D[i + 3] = A > 127 ? 255 : 0; if (A < 128) continue; }
    if (top < 26) continue; const n = (hv(x + sd, y + sd * 3) % 256) / 255 - .5, m = (hv((x >> 1) + sd * 5, y + 90) % 256) / 255 - .5, l = 1 + (n * .65 + m * .55) * 2 * a, d = ((x & 1) * 2 + (y & 1) * 3) % 4 * 2 - 3;
    for (let j = 0; j < 3; j++) D[i + j] = Math.max(0, Math.min(255, Math.round((D[i + j] * l + d) / 9) * 9));
  }
  const o = mk(w, h); o.getContext('2d').putImageData(I, 0, 0); return o;
};
const SEAM = /volcanic_(floor|wall)|floor_nerves|x\/plasma/, ROCK = /volcanic_wall/; // bilder vars skarvar göms, och väggar som är naturligt berg
{
  let lay = null, lc = null;
  Object.assign(View, {
    // Ritar f i spelets egna bildpunkter i stället för skärmens. X, Y, w, h är ytan den får ta plats på. here = ytan ligger i figurens egna mått
    pxl(X, Y, w, h, f, op, here) {
      const c = this.c, k = this.k; if (k < 2 || c === lc) return f(c); const a = here ? 0 : ((this.ox % k) + k) % k, b = here ? 0 : ((this.oy % k) + k) % k;
      let x0 = Math.floor((X + a) / k) * k - a, y0 = Math.floor((Y + b) / k) * k - b, x1 = X + w, y1 = Y + h; if (!here) { x0 = Math.max(x0, -a); y0 = Math.max(y0, -b); x1 = Math.min(x1, this.cv.width); y1 = Math.min(y1, this.cv.height); }
      const W = Math.ceil((x1 - x0) / k), H = Math.ceil((y1 - y0) / k); if (W < 1 || H < 1) return;
      if (!lay) { lay = mk(64); lc = lay.getContext('2d'); } if (lay.width < W || lay.height < H) { lay.width = Math.max(lay.width, W); lay.height = Math.max(lay.height, H); }
      lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalAlpha = 1; lc.globalCompositeOperation = 'source-over'; lc.imageSmoothingEnabled = false; lc.clearRect(0, 0, W + 1, H + 1); lc.save(); lc.setTransform(1 / k, 0, 0, 1 / k, -x0 / k, -y0 / k); this.c = lc;
      try { f(lc); } finally { this.c = c; lc.restore(); } c.save(); if (op) c.globalCompositeOperation = op; c.imageSmoothingEnabled = false; c.drawImage(lay, 0, 0, W, H, x0, y0, W * k, H * k); c.restore();
    },
    // En fylld rundel av hela bildpunkter: skuggor och rök
    blob(x, y, a, b, f) { const c = this.c, k = this.k, A = Math.max(1, Math.round(a / k)), B = Math.max(0, Math.round(b / k)), X = Math.round(x / k) * k, Y = Math.round(y / k) * k; c.fillStyle = f; for (let j = -B; j <= B; j++) { const w = Math.round(A * Math.sqrt(1 - (j / (B + .6)) ** 2)); if (w) c.fillRect(X - w * k, Y + j * k, w * 2 * k, k); } },
    // ---------- Vatten ----------
    // En ruta vatten med rundad strand, tunt skum och mjuk övergång till djupet. Varje ruta ritas en gång per läge och sparas
    water(M, x, y, X, Y, wave) {
      const S = this.wt && this.wtM === M && this.wtV === M.ver ? this.wt : (this.wtM = M, this.wtV = M.ver, this.wt = new Map()), f = wave ^ (hv(x, y) & 1), id = M.i(x, y) * 2 + f; let v = S.get(id); if (!v) { if (S.size > 900) S.clear(); S.set(id, v = this.waterArt(M, x, y, f)); } this.c.drawImage(v, X, Y, this.T, this.T);
    },
    waterArt(M, x, y, f) {
      const wet = (a, b) => 'wb'.includes(M.gr(a, b)), deep = (a, b) => M.gr(a, b) === 'w' && wet(a + 1, b) && wet(a - 1, b) && wet(a, b + 1) && wet(a, b - 1), land = [], dp = []; let near = '', any = 0, dn = 0;
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const l = wet(x + i, y + j) ? 0 : 1, d = deep(x + i, y + j) ? 1 : 0; land.push(l); dp.push(d); if (l && (!near || !i || !j)) near = M.gr(x + i, y + j); any |= l; dn += d; }
      const v = mk(32), c = v.getContext('2d'), put = (q, s, n = 0) => { const i = sprite(s, n); q.drawImage(atlasImg, i % ATLAS_COLS * 32, (i / ATLAS_COLS | 0) * 32, 32, 32, 0, 0, 32, 32); }, D = f ? 'dngn/water/deep_water' : 'dngn/water/deep_water2'; put(c, dn === 9 ? D : GROUND.w.s); if (!any && (!dn || dn === 9)) return v;
      const at = (C, u, w) => { const X = u | 0, Y = w | 0, p = u - X, q = w - Y; return (C[Y * 3 + X] * (1 - p) + C[Y * 3 + X + 1] * p) * (1 - q) + (C[Y * 3 + 3 + X] * (1 - p) + C[Y * 3 + 4 + X] * p) * q; };
      const part = (s, n, F) => { const m = mk(32), l = mk(32), I = new ImageData(32, 32); for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) I.data[(j * 32 + i) * 4 + 3] = F(i, j); m.getContext('2d').putImageData(I, 0, 0); const q = l.getContext('2d'); put(q, s, n); q.globalCompositeOperation = 'destination-in'; q.drawImage(m, 0, 0); c.drawImage(l, 0, 0); };
      if (dn && dn < 9) part(D, 0, (i, j) => { const z = at(dp, (i + .5) / 32 + .5, (j + .5) / 32 + .5) + (vnoise((x * 32 + i) / 9, (y * 32 + j) / 9) - .5) * .5; return z > .62 ? 255 : z > .42 && (i + j) % 2 ? 150 : z > .5 ? 110 : 0; });
      if (any) { // z: bildpunkter från strandkanten, räknat från land
        const z = (i, j) => (.5 - at(land, (i + .5) / 32 + .5, (j + .5) / 32 + .5)) * 32 + (vnoise((x * 32 + i) / 7, (y * 32 + j) / 7) - .5) * 7, E = 3.5, I = new ImageData(32, 32), snow = /[IiZs]/.test(near), L = []; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (land[j * 3 + i + 4]) L.push([i * 32 + 16, j * 32 + 16, M.gr(x + i, y + j), i && j ? 9 : 0]);
        const by = (i, j) => { let b = 1e9, g = near; for (const [a, e, q, w] of L) { const d = Math.max(0, Math.abs(i - a) - 16, 0) + Math.max(0, Math.abs(j - e) - 16) + w; if (d < b) { b = d; g = q; } } return g; }; // stranden tar marken från närmaste granne
        for (const g of new Set(L.map(l => l[2]))) { const [s, n] = this.floorOf(M, x, y, g, hv(x, y) % 3); part(s, n, (i, j) => z(i, j) < E && by(i, j) === g ? 255 : 0); }
        for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { const q = z(i, j) - E, h = hv(x * 32 + i, y * 32 + j), r = vnoise((x * 32 + i) / 4 + f * 5, (y * 32 + j) / 4), w = 2.4 + r * 1.8 + f * .8; let k = null;
          if (q < -2.2) continue; if (q < 0) k = [18, 11, 8, snow ? 60 : 105]; else if (q < 1.1) k = [9, 16, 22, 215]; else if (Math.abs(q - w) < .65 && r > .3) k = [206, 232, 232, 205]; else if (q < w) k = [120, 186, 190, 70 + h % 30]; else if (q < 8 && (h % 8) > q - 1) k = [96, 170, 172, 44]; if (k) I.data.set(k, (j * 32 + i) * 4); }
        const m = mk(32); m.getContext('2d').putImageData(I, 0, 0); c.drawImage(m, 0, 0);
      } return v;
    },
  });
  // ---------- Mark och berg utan rutnät, stränder runt lava, plasma och tomrum ----------
  const F9 = (C, u, w) => { const X = u | 0, Y = w | 0, p = u - X, q = w - Y; return (C[Y * 3 + X] * (1 - p) + C[Y * 3 + X + 1] * p) * (1 - q) + (C[Y * 3 + 3 + X] * (1 - p) + C[Y * 3 + 4 + X] * p) * q; };
  const from = (I, w = 32) => { const m = mk(w); m.getContext('2d').putImageData(I, 0, 0); return m; }, cut = (m, f) => { const l = mk(32), q = l.getContext('2d'); f(q); q.globalCompositeOperation = 'destination-in'; q.drawImage(m, 0, 0); q.globalCompositeOperation = 'source-over'; return l; };
  const WALL = (M, x, y) => !M.in(x, y) || M.b[M.i(x, y)] > 1 && /wall/.test(M.o[M.i(x, y)]), SN = 6; // SN = hur många rutor den skarvlösa bilden är bred innan den börjar om
  const EDGE = { // z = bildpunkter ut från stranden. Svarar med färg och täckning, eller null
    L: (z, r) => z < 1.6 ? [24, 9, 7, 235] : z < 3 + r * 1.5 ? [104, 22, 10, 255] : z < 4.4 + r * 2 ? [206, 62, 14, 255] : z < 5.6 + r * 2.4 ? [255, 214, 92, 255] : null,
    X: (z, r) => z < 1.4 ? [9, 16, 26, 235] : z < 2.6 + r ? [28, 96, 130, 255] : z < 3.8 + r * 1.6 ? [206, 250, 255, 255] : null,
    V: z => z < 1.4 ? [8, 7, 16, 235] : null,
  };
  const DIM = (C, i, j) => Math.min(150, F9(C, (i + .5) / 32 + .5, Math.max(0, (j - 5.5) / 32 + .5)) * 280); // skuggan runt berget följer den rundade kanten
  Object.assign(View, {
    rockDim(c, M, x, y, X, Y) { const C = []; let any = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { C.push(WALL(M, x + i, y + j) ? 1 : 0); any |= M.in(x + i, y + j) && ROCK.test(M.o[M.i(x + i, y + j)]); } if (!any) return false; const I = new ImageData(32, 32); for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) I.data.set([4, 2, 8, DIM(C, i, j)], (j * 32 + i) * 4); c.drawImage(from(I), X, Y); return true; },
    // Bilder med mörka kanter runt varje ruta ger ett synligt rutnät. Här täcks skarvarna av samma bild flyttad en halv ruta, en gång per marksort
    seam(s) {
      const S = this.sms || (this.sms = new Map()); let v = S.get(s); if (v) return v; const w = SN * 32, W = n => (n % SN + SN) % SN, c = (v = mk(w)).getContext('2d'), e = k => Math.min(k % 32, 31 - k % 32);
      for (const [dx, dy, on] of [[0, 0, null], [16, 0, (i, j) => e(i) < 4 + vnoise(j / 3, i >> 5) * 4], [0, 16, (i, j) => e(j) < 4 + vnoise(i / 3, 70 + (j >> 5)) * 4], [16, 16, (i, j) => e(i) + e(j) < 9 + vnoise(i / 3, j / 3) * 4]]) {
        const l = mk(w), q = l.getContext('2d'); for (let y = -1; y < SN; y++) for (let x = -1; x < SN; x++) { const k = sprite(s, hv(W(x) + dx, W(y) + dy * 3) & 0xffff); q.drawImage(atlasImg, k % ATLAS_COLS * 32, (k / ATLAS_COLS | 0) * 32, 32, 32, x * 32 + dx, y * 32 + dy, 32, 32); }
        if (on) { const I = new ImageData(w, w); for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) I.data[(j * w + i) * 4 + 3] = on(i, j) ? 255 : 0; q.globalCompositeOperation = 'destination-in'; q.drawImage(from(I, w), 0, 0); } c.drawImage(l, 0, 0);
      } S.set(s, v); return v;
    },
    // Ritar en ruta mark, eller en del av den, på X, Y. x, y är rutan på kartan
    tile(c, s, v, x, y, X, Y, sx = 0, sy = 0, w = 32, h = 32) { if (SEAM.test(s)) c.drawImage(this.seam(s), (x % SN + SN) % SN * 32 + sx, (y % SN + SN) % SN * 32 + sy, w, h, X + sx, Y + sy, w, h); else { const i = sprite(s, v); c.drawImage(atlasImg, i % ATLAS_COLS * 32 + sx, (i / ATLAS_COLS | 0) * 32 + sy, w, h, X + sx, Y + sy, w, h); } },
    // En ruta lava, plasma eller tomrum med rundad strand. Svarar med rutan och, för lava, skenet som pulserar ovanpå
    poolArt(M, x, y, g) {
      const v = mk(32), c = v.getContext('2d'), land = [], L = []; this.tile(c, GROUND[g].s, hv(x, y) & 0xffff, x, y, 0, 0);
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = M.gr(x + i, y + j), l = q && q !== g && (!WALL(M, x + i, y + j) || ROCK.test(M.o[M.i(x + i, y + j)])) ? 1 : 0; land.push(l); if (l) L.push([i * 32 + 16, j * 32 + 16, q, i && j ? 9 : 0]); }
      const z = (i, j) => (.5 - F9(land, (i + .5) / 32 + .5, (j + .5) / 32 + .5)) * 32 + (vnoise((x * 32 + i) / 7, (y * 32 + j) / 7) - .5) * 7 - 3.5, I = new ImageData(32, 32), B = new ImageData(32, 32), up = g === 'V' && land[1] && parseInt(GROUND[M.gr(x, y - 1)].c.slice(1), 16);
      if (L.length) {
        const own = {}, by = (i, j) => { let b = 1e9, k = g; for (const [a, e, q, w] of L) { const d = Math.max(0, Math.abs(i - a) - 16) + Math.max(0, Math.abs(j - e) - 16) + w; if (d < b) { b = d; k = q; } } return k; };
        for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { const n = (j * 32 + i) * 4, d = z(i, j), r = vnoise((x * 32 + i) / 4, (y * 32 + j) / 4); if (d < 0) { const k = by(i, j); (own[k] = own[k] || new ImageData(32, 32)).data[n + 3] = 255; if (d > -1.5) I.data.set([12, 7, 8, 120], n); continue; }
          let k = EDGE[g](d, r); if (up && d >= 1.4 && j < 20) { const e = z(i, j - 9 - (r * 4 | 0)); if (j < 9 + (r * 4 | 0) || e < 0) { const t = (.62 - .035 * d) * (.75 + (hv((x * 32 + i) >> 1, (y * 32 + j) >> 1) % 9) / 18); if (d < 12) k = [(up >> 16) * t, (up >> 8 & 255) * t, (up & 255) * t, 255]; } } if (k) I.data.set(k, n); }
        for (const k in own) { const [s, n] = this.floorOf(M, x, y, k, hv(x, y)); c.drawImage(cut(from(own[k]), q => this.tile(q, s, n & 0xffff, x, y, 0, 0)), 0, 0); } c.drawImage(from(I), 0, 0);
      }
      if (g !== 'L') return [v, null]; for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) if (!L.length || z(i, j) > 4) B.data.set([255, 200, 70, 30 + vnoise((x * 32 + i) / 13, (y * 32 + j) / 13) * 110 & ~7], (j * 32 + i) * 4); return [v, from(B)];
    },
    // Berg som växer ihop: rundade hörn, mörkare framsida och ljus kant upptill. Varje ruta ritas en gång och sparas
    rock(M, x, y, X, Y) { const S = this.rk && this.rkM === M && this.rkV === M.ver ? this.rk : (this.rkM = M, this.rkV = M.ver, this.rk = new Map()), id = M.i(x, y); let v = S.get(id); if (!v) { if (S.size > 900) S.clear(); S.set(id, v = this.rockArt(M, x, y)); } this.c.drawImage(v, X, Y, this.T, this.T); },
    rockArt(M, x, y) {
      const C = [], I = new ImageData(32, 32), D = new ImageData(32, 32); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) C.push(WALL(M, x + i, y + j) ? 1 : 0); const full = C.every(q => q);
      const z = (i, j) => full ? 16 : (F9(C, (i + .5) / 32 + .5, Math.min(1.99, (j + .5) / 32 + .5)) - .5) * 32 + (vnoise((x * 32 + i) / 6, (y * 32 + j) / 6) - .5) * 5 - 1.5;
      for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { const n = (j * 32 + i) * 4, d = z(i, j); if (d < 0) { D.data.set([4, 2, 8, DIM(C, i, j)], n); continue; } I.data[n + 3] = 255;
        const lo = !C[7] && j > 19 || !full && j < 24 && z(i, j + 8) < 0, hi = !full && (j ? z(i, j - 1) < 0 || z(i, Math.max(0, j - 2)) < 0 : !C[1]); D.data.set(d < 1.2 ? [10, 3, 5, 235] : hi || !C[1] && d < 2.6 ? [255, 150, 110, 70] : lo ? [12, 3, 8, 165] : [22, 8, 12, 126], n); }
      const v = cut(from(I), q => this.tile(q, M.o[M.i(x, y)], 0, x, y, 0, 0)); v.getContext('2d').drawImage(from(D), 0, 0); return v;
    },
  });
  // Effekter som förut ritades i skärmens bildpunkter. box ger ytan de behöver, null = inget att rita eller låt den vara
  const at = (V, x, y, r) => { const T = V.T; return [(x + .5 - r) * T - V.ox, (y + .5 - r) * T - V.oy, r * 2 * T, r * 2 * T]; }, join = B => { if (!B.length) return null; const x = Math.min(...B.map(b => b[0])), y = Math.min(...B.map(b => b[1])); return [x, y, Math.max(...B.map(b => b[0] + b[2])) - x, Math.max(...B.map(b => b[1] + b[3])) - y]; };
  const low = (n, box, op, here) => { const o = View[n]; View[n] = function (...a) { const b = box(this, ...a); return b ? this.pxl(...b, () => o.apply(this, a), typeof op === 'function' ? op(...a) : op, here) : o.apply(this, a); }; };
  const own = V => [-V.T * 2, -V.T * 2.2, V.T * 5, V.T * 4.6], soul = (V, p) => at(V, p.px, p.py, 1.8);
  low('aura', own, null, 1); low('ascBack', own, p => (p.evo5 || p.evo4 || p.evo3) === 'void' ? null : 'lighter', 1); low('ascFront', (V, p, X, Y) => [X - V.T * 1.6, Y - V.T * 1.8, V.T * 4.2, V.T * 4.2], null, 1);
  low('lights', soul); low('spirits', soul); low('ascHold', (V, m, X, Y) => [X - V.T, Y - V.T, V.T * 3, V.T * 3], null, 1);
  low('ascGround', V => join([...G.ascZ.map(z => at(V, z.px ?? z.x, z.py ?? z.y, z.r + 1.4)), ...(G.lampL || []).map(q => at(V, q.x, q.y, 1.6))]));
  low('slashes', V => join(V.sl.map(s => at(V, s.on ? s.on.px : s.x, s.on ? s.on.py : s.y, (s.r || 1) + .6))));
  low('spot', (V, q, X, Y) => [X - V.T * .3, Y - V.T * .3, V.T * 1.6, V.T * 1.6]);
  low('line', V => { const w = G.p.cast; return w && w.st !== 'go' ? join([at(V, G.p.px, G.p.py - .4, 1.8), at(V, w.s.x, w.s.y, 1.4)]) : null; });
  { const o = View.legFx; View.legFx = function (c, f, q, T, ox, oy) { const b = f.ring ? at(this, f.x, f.y, f.r + .6) : join([at(this, f.x, f.y, 1), at(this, f.x2, f.y2, 1)]); this.pxl(...b, l => o.call(this, l, f, q, T, ox, oy), 'lighter'); }; }
}
