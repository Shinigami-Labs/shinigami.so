// Shared site chrome: header and footer.
// <body data-base="./"> on /research/, "../" on a post: the path back to /research/.
// Pages outside research set data-home (path to the site root) and data-section (the crumb after the wordmark).
(() => {
  // Returns the header and footer markup. The deploy build calls this too and writes the result into each page,
  // so the chrome is plain HTML for crawlers and archivers; in the browser it is only added if missing.
  const chrome = (d, year) => {
  const home = d.home || (d.base || './') + '../';
  const research = d.base || home + 'research/';
  const pow = home + 'proof-of-work/';
  const about = home + 'about/';
  const section = d.section || 'research';
  const sectionHref = d.sectionHref || (d.section ? './' : research);

  /* ---------- pixel swords (same drawing as the landing page) ---------- */
  const BLADE = 'M3 0h1v1h-1zM2 1h3v8h-3zM0 9h7v1h-7zM3 10h1v3h-1zM2 13h3v1h-3zM3 14h1v1h-1z';
  const BLADE_DN = 'M3 0h1v1h-1zM2 1h3v1h-3zM3 2h1v3h-1zM0 5h7v1h-7zM2 6h3v8h-3zM3 14h1v1h-1z';
  const swordUp = (fg) => `<path d="${BLADE}" fill="${fg}"/><path d="M3 2h1v6h-1z" fill="#fff" opacity=".22"/>`
    + '<path d="M3 0h1v1h-1zM2 1h3v2h-3zM2 3h1v3h-1zM4 3h1v1h-1z" fill="#c1121f"/><path d="M2 6h1v1h-1zM4 4h1v1h-1z" fill="#6a040f"/><path d="M2 1h1v1h-1z" fill="#ff4a3d"/>';
  const swordDn = (fg) => `<path d="${BLADE_DN}" fill="${fg}"/><path d="M3 7h1v6h-1z" fill="#fff" opacity=".22"/>`
    + '<path d="M2 9h1v3h-1zM2 12h3v2h-3zM3 14h1v1h-1zM4 11h1v1h-1zM3 16h1v1h-1z" fill="#c1121f"/><path d="M4 13h1v1h-1z" fill="#6a040f"/><path d="M2 12h1v1h-1z" fill="#ff4a3d"/>';
  const sw = (dn) => `<svg class="sw" viewBox="0 0 7 15" overflow="visible" aria-hidden="true">${dn ? swordDn('currentColor') : swordUp('currentColor')}</svg>`;
  const wordmark = `<span class="wm"><span class="vh">shinigami</span><span aria-hidden="true">sh${sw()}n${sw(true)}gam${sw()}</span></span>`;

  /* ---------- header: wordmark / research on the left, site links on the right ---------- */
  const header = `<header class="header"><div class="crumb"><a href="${home}">${wordmark}</a><span class="sep">/</span><a class="wm-word" href="${sectionHref}">${section}</a></div>
    <nav class="site-nav mono" aria-label="Site"><a href="${about}">about</a><a href="${research}">research</a><a href="${pow}">proof of work</a><a href="https://x.com/shinigami_hq" target="_blank" rel="noopener noreferrer">X</a></nav></header>`;

  /* ---------- footer ---------- */
  const footer = `<footer class="footer mono"><span>©${year} shinigami</span><a href="mailto:cyber@shinigami.so" class="mail">cyber@shinigami.so</a><span><a href="${home}">home</a><a href="${about}">about</a><a href="${research}">research</a><a href="${pow}">proof of work</a><a href="https://x.com/shinigami_hq" target="_blank" rel="noopener noreferrer">X</a></span></footer>`;
  return { header, footer };
  };

  if (typeof document === 'undefined') { module.exports = chrome; return; }
  if (!document.querySelector('body > header.header')) {
    const c = chrome(document.body.dataset, new Date().getFullYear());
    document.body.insertAdjacentHTML('afterbegin', c.header);
    document.body.insertAdjacentHTML('beforeend', c.footer);
  }
  addEventListener('keydown', (e) => { if (e.key === 'Escape') document.dispatchEvent(new Event('closeall')); });
})();
