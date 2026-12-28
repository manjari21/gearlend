// Motion: everything that moves between two states. Each helper does nothing
// when animations are off (see theme.js) or the browser lacks support.
const Motion = (() => {
  const calm = Still, root = document.documentElement;
  const EASE = 'cubic-bezier(.22,.8,.24,1)', SPRING = 'cubic-bezier(.3,1.35,.45,1)';
  const last = {};

  // Slide the highlight from the old choice to the new one in switches and tabs
  function glide() {
    const here = new Set();
    document.querySelectorAll('.seg,.side,.links,#tabs').forEach(g => {
      const key = g.id || g.className + (g.querySelector('[data-act]')?.dataset.act || ''), on = g.querySelector('[aria-pressed=true],[aria-current]');
      here.add(key); const now = on && [on.offsetLeft, on.offsetTop, on.offsetWidth, on.offsetHeight], was = last[key]; last[key] = now;
      if (!now || !was || calm.matches || now.every((v, i) => Math.abs(v - was[i]) < 1)) return;
      on.animate([{ transformOrigin: '0 0', transform: `translate(${was[0] - now[0]}px,${was[1] - now[1]}px) scale(${was[2] / now[2]},${was[3] / now[3]})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 440, easing: SPRING, pseudoElement: '::before' });
    });
    Object.keys(last).forEach(k => here.has(k) || delete last[k]);
    document.querySelectorAll('input[type=range]').forEach(fill);
  }
  // Colour the used part of a slider
  const fill = r => r.style.setProperty('--v', (r.value - r.min) / (r.max - r.min || 1) * 100 + '%');

  // Swap a list's contents: items that stay glide to their new place, new ones fade in
  function flip(list, update) {
    const spot = () => new Map([...list.children].filter(c => c.dataset.id).map(c => [c.dataset.id, c.getBoundingClientRect()]));
    const was = spot(); update(); if (calm.matches || !was.size) return;
    [...list.children].forEach((c, i) => {
      const a = was.get(c.dataset.id), b = c.getBoundingClientRect();
      if (!a) c.animate([{ opacity: 0, transform: 'translateY(16px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: Math.min(i, 8) * 25, easing: EASE, fill: 'backwards' });
      else if (Math.abs(a.left - b.left) + Math.abs(a.top - b.top) > 1) c.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }], { duration: 460, easing: EASE });
    });
  }

  // Change page. With a picture, it grows into the next page's main picture
  let turn = 0;
  function page(update, pic) {
    if (!document.startViewTransition || calm.matches) return update();
    const mine = ++turn; root.classList.remove('vt-theme'); root.classList.add('vt'); root.classList.toggle('vt-open', !!pic); if (pic) pic.style.viewTransitionName = 'gear';
    const t = document.startViewTransition(() => { if (pic) pic.style.viewTransitionName = ''; update(); const s = document.getElementById('stage'); if (pic && s) s.style.viewTransitionName = 'gear'; });
    t.ready.catch(() => {}); t.finished.catch(() => {}).then(() => { const s = document.getElementById('stage'); if (s) s.style.viewTransitionName = ''; if (mine === turn) root.classList.remove('vt', 'vt-open'); });
  }

  // New theme spreads out from the switch
  function theme(update, from) {
    if (!document.startViewTransition || calm.matches || !from) return update();
    const mine = ++turn, b = from.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.remove('vt', 'vt-open'); root.classList.add('vt-theme'); const t = document.startViewTransition(update);
    t.ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 560, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' }), () => {});
    t.finished.catch(() => {}).then(() => { if (mine === turn) root.classList.remove('vt-theme'); });
  }

  // Light follows the pointer across glass, and cards lean towards it
  if (matchMedia('(hover: hover)').matches) {
    let at = null, queued = 0;
    const clear = el => ['--mx', '--my', '--rx', '--ry'].forEach(p => el.style.removeProperty(p));
    document.addEventListener('pointermove', e => {
      const el = e.target.closest?.('.card,.btn,.surfaces button'); if (at && at !== el) clear(at); at = el;
      if (!el || queued || calm.matches) return;
      queued = requestAnimationFrame(() => {
        queued = 0; if (!at?.isConnected) return; const b = at.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
        at.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); at.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        if (at.matches('.card')) { at.style.setProperty('--ry', ((x - .5) * 7).toFixed(2) + 'deg'); at.style.setProperty('--rx', ((.5 - y) * 5).toFixed(2) + 'deg'); }
      });
    }, { passive: true });
  }
  document.addEventListener('input', e => { if (e.target.type === 'range') fill(e.target); });
  return { glide, flip, page, theme, calm };
})();
