'use strict';
{ // Clips: play only while they are on screen, and never on their own for people who prefer less motion
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, seen = new IntersectionObserver(l => l.forEach(({target:v, isIntersecting:on}) => { v.seen = on; sync(v); }), {threshold:.25});
  const sync = v => { if (v.seen && !v.stop) v.play().catch(() => {}); else v.pause(); };
  document.querySelectorAll('.clip video').forEach(v => {
    const b = document.createElement('button'); v.stop = still; v.muted = true;
    const show = () => { b.textContent = v.paused ? 'Play' : 'Pause'; b.setAttribute('aria-label', v.paused ? 'Play the clip' : 'Pause the clip'); };
    b.addEventListener('click', () => { v.stop = !v.paused; v.seen = true; sync(v); }); v.addEventListener('play', show); v.addEventListener('pause', show); show(); v.after(b); seen.observe(v);
  });
}
{ // The five classes: one at a time. Without script they are all shown below each other
  const line = document.getElementById('line'), all = [...document.querySelectorAll('.class')];
  if (line) {
    const tabs = [...line.children], pick = (id, move) => { const i = all.findIndex(a => a.id === id); if (i < 0) return false; all.forEach((a, j) => { a.hidden = j !== i; tabs[j].setAttribute('aria-selected', j === i); tabs[j].tabIndex = j === i ? 0 : -1; }); if (move) tabs[i].focus({preventScroll:true}); return true; };
    line.setAttribute('role', 'tablist'); line.setAttribute('aria-label', 'Classes');
    tabs.forEach((t, i) => { t.setAttribute('role', 'tab'); t.setAttribute('aria-controls', all[i].id); all[i].setAttribute('role', 'tabpanel'); all[i].setAttribute('aria-labelledby', t.id);
      t.addEventListener('click', e => { e.preventDefault(); pick(all[i].id); });
      t.addEventListener('keydown', e => { const d = {ArrowLeft:-1, ArrowRight:1}[e.key]; if (d) { e.preventDefault(); pick(all[(i + d + all.length) % all.length].id, true); } }); });
    const hash = () => { if (pick(location.hash.slice(1))) document.getElementById('classes').scrollIntoView(); };
    pick(all[0].id); hash(); addEventListener('hashchange', hash);
  }
}
{ // The gallery
  const g = document.getElementById('gallery'), still = matchMedia('(prefers-reduced-motion:reduce)');
  if (g) {
    const go = d => { const f = [...g.children], x = g.scrollLeft, step = f[1].offsetLeft - f[0].offsetLeft, end = x >= g.scrollWidth - g.clientWidth - 4; g.scrollTo({left:d > 0 && end ? 0 : d < 0 && x < 4 ? g.scrollWidth : (Math.round(x / step) + d) * step, behavior:still.matches ? 'auto' : 'smooth'}); };
    document.getElementById('prev').addEventListener('click', () => go(-1)); document.getElementById('next').addEventListener('click', () => go(1));
    g.addEventListener('keydown', e => { const d = {ArrowLeft:-1, ArrowRight:1}[e.key]; if (d) { e.preventDefault(); go(d); } });
  }
}
