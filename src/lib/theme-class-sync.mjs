// Inline head script (no React, no imports). It sets the `dark` class on <html> from the current
// theme so that @hagicode/ui's theme.css dark tokens (under `.dark`) apply. It runs before the
// stylesheets load, so the first paint already has the right class, and it follows later changes
// of `data-theme` (Starlight's theme picker and the system colour scheme) and of the page swap.
export const THEME_CLASS_SYNC_SCRIPT = `(function () {
  var root = document.documentElement;
  var system = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function mode() {
    var current = root.getAttribute('data-theme');
    if (current === 'light' || current === 'dark') return current;
    var stored = null;
    try { stored = localStorage.getItem('starlight-theme'); } catch (error) {}
    if (stored === 'light' || stored === 'dark') return stored;
    return system && system.matches ? 'dark' : 'light';
  }
  function sync() {
    var dark = mode() === 'dark';
    if (root.classList.contains('dark') !== dark) root.classList.toggle('dark', dark);
  }
  sync();
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  if (system && system.addEventListener) system.addEventListener('change', sync);
  document.addEventListener('astro:after-swap', sync);
})();`;
