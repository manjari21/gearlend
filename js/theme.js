// Light and dark mode. Loaded in the head so the page never flashes the wrong
// theme. Follows the device until the visitor picks one, then remembers it.
const Theme = (() => {
  const KEY = 'gearlend-theme', root = document.documentElement, system = matchMedia('(prefers-color-scheme: dark)');
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch {}
  if (saved === 'dark' || saved === 'light') root.dataset.theme = saved;

  const current = () => root.dataset.theme || (system.matches ? 'dark' : 'light');
  function sync() {
    const dark = current() === 'dark', b = document.getElementById('theme');
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#0a0c18' : '#f5f4f9');
    if (b) { b.setAttribute('aria-checked', dark); b.title = dark ? 'Switch to light mode' : 'Switch to dark mode'; }
  }
  function toggle() {
    root.dataset.theme = current() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, root.dataset.theme); } catch {}
  }
  system.addEventListener('change', sync);
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  return { toggle, sync, current };
})();

// Animations follow the device's motion setting until the visitor chooses
const Still = (() => {
  const KEY = 'gearlend-motion', root = document.documentElement, device = matchMedia('(prefers-reduced-motion: reduce)');
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch {}
  const set = () => root.dataset.motion = saved === 'on' || saved === 'off' ? saved : device.matches ? 'off' : 'on';
  set(); device.addEventListener('change', set);
  return { get matches() { return root.dataset.motion === 'off'; }, toggle() { saved = root.dataset.motion === 'off' ? 'on' : 'off'; try { localStorage.setItem(KEY, saved); } catch {} set(); } };
})();
