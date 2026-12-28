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
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#11131f' : '#ffffff');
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
