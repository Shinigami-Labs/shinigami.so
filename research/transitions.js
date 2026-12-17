// Page transitions: browsers with cross-document view transitions fade natively (see CSS);
// elsewhere fade out on click and fade the next page in.
(() => {
  if ('onpageswap' in window || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;
  root.classList.add('vt-fallback');
  addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== '_self' || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash)) return;
    e.preventDefault();
    root.classList.add('vt-leaving');
    setTimeout(() => { location.href = url.href; }, 220);
  });
  addEventListener('pageshow', (e) => { if (e.persisted) root.classList.remove('vt-leaving'); });
})();
