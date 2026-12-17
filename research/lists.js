// Markup for the research and proof-of-work lists. The deploy build writes it into the pages as static HTML;
// in the browser the pages only render it themselves when the list is still empty (local preview).
(() => {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = (d) => d.length === 7
    ? new Date(d + '-01T00:00:00Z').toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })
    : new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

  const published = (posts) => (posts || []).filter((p) => !p.draft).sort((a, b) => b.date.localeCompare(a.date));

  const posts = (list) => list.map((p) => `<li class="post"><a href="${p.slug}/">
        <time datetime="${p.date}">${fmt(p.date)}</time>
        <div><h2>${esc(p.title)}</h2>${p.summary ? `<p class="sum">${esc(p.summary)}</p>` : ''}</div>
      </a></li>`).join('');

  const anchor = (a) => (a.cve || a.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const advisories = (list) => [...(list || [])].sort((a, b) => b.date.localeCompare(a.date)).map((a) => `<li class="post" id="${anchor(a)}"><a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">
      <time datetime="${a.date}">${fmt(a.date)}</time>
      <div>
        <h2>${esc(a.title)}${a.cve ? ` <span class="cve">${esc(a.cve)}</span>` : ''}</h2>
        <p class="sum">${esc(a.summary)}</p>
        <p class="meta">${a.severity ? `<span class="sev sev-${esc(a.severity)}">${esc(a.severity)}</span>` : ''}<span>${esc(a.project)}</span><span class="go">advisory ↗</span></p>
      </div>
    </a></li>`).join('');

  const api = { esc, published, posts, advisories, anchor };
  if (typeof document === 'undefined') module.exports = api; else window.LISTS = api;
})();
