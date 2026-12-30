// Startskärmens levande bild: natt över det brända Askheim, dina hjältar runt lägerelden, monster på åsen bakom och en drake över staden.
// Allt ritas i låg upplösning (S skärmpunkter per ruta) och ligger bakom #win. Marken följer nederkanten av .cast på titelskärmen, knapparna ligger under marken.
// Går bara när en av sidorna i ON visas utan spel igång. Med "minska rörelse" i systemet ritas en stilla bild. Här finns även ljudknappen på titelskärmen.
'use strict';
{
  const ON = ['title', 'hem', 'new', 'sure', 'heroes', 'code', 'tnew', 'patch', 'report'], o = {render:UI.render, w_title:UI.w_title, act:UI.act}, still = matchMedia('(prefers-reduced-motion:reduce)');
  const mk = (w, h) => Object.assign(document.createElement('canvas'), {width:Math.max(1, w), height:Math.max(1, h)}), cv = mk(1, 1), c = cv.getContext('2d'), R = Math.round; cv.className = 'scene'; cv.setAttribute('aria-hidden', 'true');
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], rand = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647, hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const PACKS = [['mon/animals/wolf', 3], ['mon/goblin', 4], ['mon/orc', 2], ['mon/orc_warrior', 2], ['mon/deep_troll', 1], ['mon/cyclops', 1], ['mon/undead/ancient_lich', 1], ['mon/hobgoblin', 3], ['mon/animals/black_bear', 1]]; // samma som alltid har synts här: inget område avslöjas
  let W = 0, H = 0, S = 3, gy = 0, sky, hills, soil, glow, puff, strip, wins = [], last = 0, run = 0, t = 0, crew = [], pet = null, packs = [], nextPack = 1, drake = null, nextDrake = 6, sparks = [], fire = [], smoke = [];

  // En lodrät toning i några få färger med rastrade övergångar, som i gamla spel
  const bands = (w, h, cols, pow = 1) => { const v = mk(w, h), x = v.getContext('2d'), im = x.createImageData(v.width, v.height), P = cols.map(hex); for (let y = 0; y < v.height; y++) { const f = Math.pow(y / v.height, pow) * (P.length - 1); for (let X = 0; X < v.width; X++) { const q = P[Math.min(P.length - 1, Math.floor(f + BAY[(y & 3) * 4 + (X & 3)] / 16))], i = (y * v.width + X) * 4; im.data[i] = q[0]; im.data[i + 1] = q[1]; im.data[i + 2] = q[2]; im.data[i + 3] = 255; } } x.putImageData(im, 0, 0); return v; };
  const soft = (r, stops) => { const v = mk(r * 2, r * 2), x = v.getContext('2d'), g = x.createRadialGradient(r, r, 0, r, r, r); stops.forEach(([a, b]) => g.addColorStop(a, b)); x.fillStyle = g; x.fillRect(0, 0, r * 2, r * 2); return v; };

  const build = () => {
    S = document.body.classList.contains('mob') ? 2 : Math.max(2, R(3 * (parseFloat(document.documentElement.style.getPropertyValue('--z')) || 1))); W = Math.ceil(innerWidth / S); H = Math.ceil(innerHeight / S); cv.width = W; cv.height = H; ground(); const G0 = Math.max(60, gy), r = rand(7), mid = W / 2;
    sky = bands(W, G0, ['#0a0710', '#120a14', '#1f0d16', '#351214', '#5a1d12', '#8e3412', '#c4581c'], 1.25); let x = sky.getContext('2d');
    for (let i = 0; i < W * G0 / 420; i++) { x.fillStyle = `rgba(255,226,190,${.2 + r() * .5})`; x.fillRect(r() * W | 0, r() * G0 * .55 | 0, 1, 1); }
    const mr = W < 220 ? 9 : 15, mx = R(W * .13), my = R(Math.max(mr + 6, G0 * .26)); x.drawImage(soft(mr * 3, [[0, 'rgba(255,170,110,.35)'], [1, 'rgba(255,170,110,0)']]), mx - mr * 3, my - mr * 3); // månen, röd av rök
    for (let y = -mr; y <= mr; y++) for (let X = -mr; X <= mr; X++) if (X * X + y * y <= mr * mr) { x.fillStyle = [[-.3, -.2, .3], [.35, .3, .22], [.1, -.55, .16], [-.45, .45, .14]].some(([a, b, q]) => Math.hypot(X / mr - a, y / mr - b) < q) ? '#c98458' : X + y > mr * .75 ? '#d99a66' : '#f3c38c'; x.fillRect(mx + X, my + y, 1, 1); }
    // Berg, den brända staden och åsen. Lägre mot mitten, där namnet står
    hills = mk(W, G0); x = hills.getContext('2d'); wins = []; const n = (X, a, b) => Math.sin(X * a + b) + Math.sin(X * a * 2.3 + b * 2) * .5 + Math.sin(X * a * 5.1 + b) * .22;
    for (let X = 0; X < W; X++) { const h = R(34 + n(X, .021, 1) * 11 + Math.min(12, Math.abs(X - mid) * .06)); x.fillStyle = '#3a1412'; x.fillRect(X, G0 - h, 1, h); if (n(X, .021, 1) > .9 && (X & 1)) { x.fillStyle = '#5a2016'; x.fillRect(X, G0 - h, 1, 2); } }
    for (let X = -4; X < W;) {
      const side = Math.min(1, Math.abs(X - mid) / Math.min(mid, 190)), tall = r() < .24, w = tall ? 6 + (r() * 4 | 0) : 9 + (r() * 12 | 0), h = R((tall ? 34 : 19) + side * (tall ? 24 : 9) + r() * 7), y = G0 - h; x.fillStyle = '#1c0a0c';
      if (tall) { x.fillRect(X, y, w, h); if (r() < .6) for (let i = 0; i < w / 2; i++) x.fillRect(X + i, y - i * 2, w - i * 2, 2); else for (let i = 0; i < w; i += 2) x.fillRect(X + i, y - 1 - (r() * 5 | 0), 1, 6); } // spets, eller avbruten topp
      else { x.fillRect(X, y, w, h); if (r() < .5) for (let i = 0; i < w / 2; i++) x.fillRect(X + i, y - i, w - i * 2, 1); else for (let i = 0; i < w; i++) x.clearRect(X + i, y, 1, r() * 4 | 0); }
      for (let i = 0; i < (tall ? 2 : 3); i++) if (r() < .6) wins.push([X + 2 + (r() * (w - 4) | 0), y - G0 + 5 + (r() * (h - 26) | 0), r() * 9, r()]); if (r() < .3 && X > 0) smoke.length < 3 && smoke.push({x:X + w / 2, y:y - G0}); X += w + (r() < .3 ? 3 + r() * 8 | 0 : 0);
    }
    for (let X = 0; X < W; X++) { const h = R(13 + n(X, .034, 4) * 1.6); x.fillStyle = '#110709'; x.fillRect(X, G0 - h, 1, h); if (r() < .035) x.fillRect(X, G0 - h - 4 - (r() * 7 | 0), 1, 12); }
    soil = bands(W, H, ['#2a1710', '#1d100c', '#150c0a', '#100908', '#0c0707', '#0a0606'], .55); x = soil.getContext('2d'); for (let X = 0; X < W; X++) { x.fillStyle = X * 7 % 5 < 2 ? '#5a3320' : '#4a2919'; x.fillRect(X, 0, 1, 1 + (r() * 2 | 0)); }
    for (let i = 0; i < W * H / 700; i++) { const X = r() * W | 0, y = 5 + r() * (H - 5) | 0, w = 2 + (r() * 4 | 0); x.fillStyle = r() < .5 ? '#2c1a13' : '#070404'; x.fillRect(X, y, w, 1 + (r() * 2 | 0)); }
    glow = soft(70, [[0, 'rgba(255,150,60,.55)'], [.35, 'rgba(255,110,40,.22)'], [1, 'rgba(255,90,30,0)']]); puff = soft(12, [[0, 'rgba(20,10,12,.5)'], [1, 'rgba(20,10,12,0)']]); strip = mk(W, 60);
    sparks = Array.from({length:Math.min(60, R(W / 6))}, () => ({x:Math.random() * W, y:Math.random() * H, v:4 + Math.random() * 9, a:Math.random() * 7, c:Math.random() < .5 ? '#ff9a3a' : '#ffcf7a'}));
  };
  const ground = () => { const e = document.querySelector('#win .cast'); if (e) gy = R(e.getBoundingClientRect().bottom / S); else if (!gy) gy = R(H * .45); };

  // Hjältarna från hyllan, den senaste närmast elden. Den som är ny här ser en av varje klass
  const cast = () => {
    const l = Cloud.heroes().slice(0, W < 220 ? 4 : 8), A = l.length ? l : Object.keys(CLASSES).slice(0, W < 220 ? 4 : 5).map((k, i) => ({cls:k, look:i % LOOKS.length, lvl:1, eq:Object.fromEntries([CLASSES[k].w, 'tunic', ...(CLASSES[k].extra || [])].filter(id => ITEMS[id] && ITEMS[id].slot).map(id => [ITEMS[id].slot, {id, n:1, up:0, r:0, af:[]}]))})); crew = []; pet = null;
    try { const P = l[0] && l[0].pets, q = P && P.act && P[P.act]; if (q) pet = G.petLook(P.act, q); } catch (e) {}
    A.forEach((s, i) => { const v = mk(32, 32), left = i % 2 === 0, k = i >> 1; try { View.dressUp({...s, wr:s.wr && s.wr.s ? s.wr : null}, v); View.figFrame(v, 'd', -1); } catch (e) { return; } crew.push({v, x:(left ? -1 : 1) * (26 + k * 28) - (left && k && pet ? 22 : 0), d:left ? 'r' : 'l', look:0, a:i * 1.7}); });
  };

  const step = dt => {
    t += dt; if ((nextPack -= dt) < 0) { const [s, n] = PACKS[Math.random() * PACKS.length | 0], d = Math.random() < .5 ? 1 : -1; packs.push({s, n, d, x:d > 0 ? -34 : W + 34, v:GAIT[s] && GAIT[s][0] === 'q' ? 17 : 10, a:Math.random() * 8}); nextPack = 9 + Math.random() * 7; }
    for (const p of packs) p.x += p.d * p.v * dt; packs = packs.filter(p => p.d > 0 ? p.x < W + p.n * 24 + 34 : p.x > -p.n * 24 - 34);
    if (drake) { drake.x += drake.d * 34 * dt; if (drake.x < -60 || drake.x > W + 60) { drake = null; nextDrake = 16 + Math.random() * 14; } } else if ((nextDrake -= dt) < 0) { const d = Math.random() < .5 ? 1 : -1; drake = {d, x:d > 0 ? -50 : W + 50, y:.46 + Math.random() * .14}; }
    for (const s of sparks) { s.y -= s.v * dt; s.x += Math.sin(t * .8 + s.a) * 5 * dt + 2 * dt; if (s.y < -2) { s.y = H + 2; s.x = Math.random() * W; } if (s.x > W) s.x = 0; }
    for (let i = dt * 80; i > 0; i--) if (Math.random() < i) { const q = (Math.random() + Math.random() - 1) * 7; fire.push({x:q, y:0, l:0, m:.35 + Math.random() * .55 * (1 - Math.abs(q) / 9), v:20 + Math.random() * 16}); } fire = fire.filter(f => { f.l += dt; f.y -= f.v * dt; f.x *= 1 - dt * 1.6; return f.l < f.m; });
    for (const h of crew) if ((h.look -= dt) < 0) { h.w = Math.random() < .35 ? 'd' : h.d; h.look = 2 + Math.random() * 5; }
  };

  // Draken: en mörk siluett med slående vingar, sedd från sidan
  const dragon = (X, Y, d, q) => { c.save(); c.translate(R(X), R(Y + q * 2)); c.scale(d * 1.25, 1.25); c.fillStyle = '#070305'; const poly = (...p) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(R(x), R(y)) : c.moveTo(R(x), R(y))); c.fill(); }, w = -q * 19;
    poly([-34, 4], [-14, -1], [8, -3], [18, -6], [25, -7], [30, -4], [24, -3], [17, 0], [6, 5], [-10, 4]); poly([-34, 4], [-39, 0], [-37, 6]); poly([20, -6], [17, -10], [23, -7]); // kropp, svans och horn
    poly([9, -2], [5, w * .8 - 3], [-6, w - 4], [-9, w * .55 + 1], [-17, w * .75], [-16, w * .3 + 2], [-22, w * .4 + 3], [-10, 2]); c.restore(); };

  const draw = () => {
    ground(); const G0 = sky.height, top = gy - G0, mid = R(W / 2), flick = .85 + Math.sin(t * 9) * .06 + Math.sin(t * 23) * .05; c.imageSmoothingEnabled = false; c.fillStyle = '#0a0710'; c.fillRect(0, 0, W, H); c.drawImage(sky, 0, top);
    if (drake) dragon(drake.x, top + G0 * drake.y + Math.sin(t) * 3, drake.d, Math.sin(t * 5));
    for (const s of smoke) for (let i = 0; i < 6; i++) { const q = (t * .07 + i / 6) % 1; c.globalAlpha = Math.sin(q * Math.PI) * .8; const z = 10 + q * 22; c.drawImage(puff, s.x - z / 2 + q * 26, gy + s.y - q * 46 - z / 2, z, z); } c.globalAlpha = 1;
    c.drawImage(hills, 0, top); for (const [x, y, a, k] of wins) { const q = Math.sin(t * (1.5 + k * 3) + a); if (q < -.75) continue; c.fillStyle = q > .4 ? '#ffb04a' : '#d8681e'; c.fillRect(x, gy + y, 1, 2); }
    // Monstren på åsen: mörka, så att de hör till natten
    if (packs.length) { const x = strip.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, 60); x.imageSmoothingEnabled = false; for (const p of packs) for (let i = 0; i < p.n; i++) { const X = R(p.x - p.d * i * 24), im = View.gaitCut(p.s, (t * (p.v > 12 ? 11 : 7) + p.a + i * 3 | 0) % 8); if (!im || X < -34 || X > W + 34) continue; x.save(); x.translate(X, 0); if (p.d > 0) x.scale(-1, 1); x.drawImage(im, -16, 60 - 32 - (i & 1)); x.restore(); } x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(18,7,10,.62)'; x.fillRect(0, 0, W, 60); c.drawImage(strip, 0, gy - 10 - 60); }
    c.drawImage(soil, 0, gy); c.globalCompositeOperation = 'lighter'; c.globalAlpha = flick; c.drawImage(glow, mid - 70, gy - 76); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    // Hjältarna andas, vänder sig mot elden eller mot dig, och ser upp när draken flyger över
    const up = drake && Math.abs(drake.x - mid) < W * .3, body = (im, X, a, flip) => { const b = Math.sin(t * 1.9 + a) > .2 ? 1 : 0; c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(X - 9, gy, 18, 1); c.save(); c.translate(X, gy - 31); if (flip) c.scale(-1, 1); c.drawImage(im, 0, 20, 32, 12, -16, 20, 32, 12); c.drawImage(im, 0, 0, 32, 20, -16, b, 32, 20); c.restore(); };
    for (const h of crew) body(View.figFrame(h.v, up ? 'u' : h.w || h.d, -1), mid + h.x, h.a); if (pet) { const i = sprite(pet.s), v = pet.v || (pet.v = mk(32, 32)); if (!pet.ok) { v.getContext('2d').drawImage(atlasImg, i % ATLAS_COLS * 32, (i / ATLAS_COLS | 0) * 32, 32, 32, 0, 0, 32, 32); pet.ok = 1; } body(v, mid - 48, 2, true); }
    c.fillStyle = '#2a1209'; c.fillRect(mid - 9, gy - 1, 18, 2); c.fillStyle = '#4a2412'; c.fillRect(mid - 7, gy - 3, 14, 2); c.fillStyle = '#6b6661'; for (const x of [-11, -8, 7, 10]) c.fillRect(mid + x, gy - 1, 3, 2);
    for (const f of fire) { const q = f.l / f.m, z = q < .5 ? 3 : 2; c.fillStyle = q < .25 ? '#fff0b0' : q < .5 ? '#ffc04a' : q < .75 ? '#ff7a2a' : '#b8341a'; c.fillRect(R(mid + f.x - z / 2), R(gy - 3 + f.y), z, z); }
    for (const s of sparks) { c.globalAlpha = .35 + Math.sin(t * 3 + s.a) * .3; c.fillStyle = s.c; c.fillRect(s.x | 0, s.y | 0, 1, 1); } c.globalAlpha = 1;
  };

  const live = () => cv.isConnected && !G.on && !document.hidden;
  const loop = now => { if (!cv.isConnected || G.on) { run = 0; return; } requestAnimationFrame(loop); if (document.hidden || now - last < 30) return; const dt = Math.min(.1, (now - last) / 1000); last = now; if (still.matches) return; step(dt); draw(); }; // 30 bilder i sekunden räcker och spar batteri
  const show = () => { if (UI.win === 'title') { const w = document.getElementById('win'); w.scrollTop = 0; ground(); } if (UI.win === 'title' && sky && Math.abs(gy - sky.height) > 3 || W !== Math.ceil(innerWidth / S) || H !== Math.ceil(innerHeight / S) || !sky) { smoke = []; build(); for (let i = 0; i < 30; i++) step(.03); } draw(); if (!run) { run = 1; last = performance.now(); requestAnimationFrame(loop); } };
  addEventListener('resize', () => { if (!cv.isConnected) return; smoke = []; build(); cast(); draw(); }); document.getElementById('win').addEventListener('scroll', () => { if (still.matches && live()) draw(); });
  UI.scene = {get packs() { return packs; }, get crew() { return crew; }, get t() { return t; }, get gy() { return gy * S; }, dragon:() => { nextDrake = 0; }, step(s) { for (; s > 0; s -= .05) step(.05); draw(); }};

  const spk = on => `<svg viewBox="0 0 16 16" width="24" height="24" shape-rendering="crispEdges" aria-hidden="true" fill="currentColor"><path d="M1 6h3v4H1zM4 5h1v6H4zM5 4h1v8H5zM6 3h1v10H6zM7 2h1v12H7z"/>${on ? '<path d="M10 6h1v4h-1zM12 4h1v8h-1zM14 2h1v12h-1z"/>' : '<path d="M10 5h1v1h-1zM11 6h1v1h-1zM12 7h1v2h-1zM11 9h1v1h-1zM10 10h1v1h-1zM13 6h1v1h-1zM14 5h1v1h-1zM13 9h1v1h-1zM14 10h1v1h-1z"/>'}</svg>`;
  Object.assign(UI, {
    render() { o.render.call(this); const w = document.getElementById('win'), on = !G.on && ON.includes(this.win); w.classList.toggle('scn', on); if (!on) return; w.prepend(cv); if (!sky) build(); if (this.win === 'title' || !crew.length) cast(); show(); },
    w_title() { const s = SFX.loud(); return o.w_title.call(this).replace(/(<button[^>]*data-a="tnew".*?<\/button>)(<button[^>]*data-a="code".*?<\/button>)/s, '<div class="trow">$1$2</div>') + `<button class="b sndb ${s ? 'on' : ''}" data-a="mute" aria-pressed="${s}">${spk(s)}<span>Sound ${s ? 'on' : 'off'}</span></button>`; },
    act(a, e) { if (a !== 'mute') return o.act.call(this, a, e); SFX.mute(); if (SFX.on) snd('coin'); this.render(); document.querySelector('#win .sndb')?.focus({preventScroll:true}); },
  });
}
