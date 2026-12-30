// Startar spelet och håller klockan.
'use strict';
View.init(document.getElementById('cv'));
atlasImg.onload = async () => {
  document.documentElement.style.setProperty('--atlas', `url(atlas.png)`);
  try { await Promise.race([document.fonts.load('700 14px "Fira Sans"'), new Promise(r => setTimeout(r, 1500))]); } catch (e) {}
  G.build(); UI.init(); Cloud.init(); document.getElementById('load').remove();
  let last = performance.now(), ui = 0;
  const loop = now => { requestAnimationFrame(loop); const dt = Math.min(.1, (now - last) / 1000); last = now; const [x, y] = UI.dir(); let gt = dt; if (View.hold > 0 && !G.paused) { View.hold -= dt; gt = dt * .08; } G.tick(gt, x, y); View.draw(now / 1000); if ((ui -= dt) < 0) { ui = .1; UI.frame(); } };
  requestAnimationFrame(loop);
};
atlasImg.onerror = () => { document.getElementById('load').textContent = 'The graphics failed to load. Please reload the page.'; };
atlasImg.src = 'atlas.png';
