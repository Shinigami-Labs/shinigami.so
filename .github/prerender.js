// Turns the assembled site into plain HTML that crawlers, search engines and archivers can read without running JavaScript:
// header, footer and the research / proof-of-work lists are written into the pages, and each post gets its date, read time,
// canonical URL and preview tags. Also writes sitemap.xml, feed.xml (RSS) and robots.txt.
// Usage: node .github/prerender.js _site
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SITE = 'https://shinigami.so';
const root = path.resolve(process.argv[2] || '_site');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const write = (p, s) => fs.writeFileSync(path.join(root, p), s);
const data = (file, key) => { const window = {}; vm.runInNewContext(read(file), { window }); return window[key] || []; };

const chrome = require(path.join(root, 'research/site.js'));
const lists = require(path.join(root, 'research/lists.js'));
const { esc } = lists;
const posts = lists.published(data('research/posts.js', 'POSTS'))
  .filter((p) => fs.existsSync(path.join(root, 'research', p.slug, 'index.html')));   // drafts were removed before this runs
const advisories = data('proof-of-work/advisories.js', 'ADVISORIES');
const year = new Date().getUTCFullYear();
const today = new Date().toISOString().slice(0, 10);

const pages = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p); else if (e.name === 'index.html') pages.push(path.relative(root, p));
  }
})(root);
if (fs.existsSync(path.join(root, '404.html'))) pages.push('404.html');

const decode = (t) => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
const fill = (s, re, html, what, file) => {
  if (!re.test(s)) throw new Error(`${file}: could not find ${what}`);
  return s.replace(re, html);
};
const head = (s, tag, test) => (test.test(s) ? s : s.replace('</head>', `${tag}\n</head>`));
const CF_BEACON = `<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "1de20ff192ac40aa808c7b13b7ab6a9b"}'></script><!-- End Cloudflare Web Analytics -->`;
const feedLink = '<link rel="alternate" type="application/rss+xml" title="Shinigami research" href="https://shinigami.so/feed.xml">';

for (const file of pages) {
  let s = read(file);
  const url = SITE + '/' + path.dirname(file).replace(/^\.$/, '').replace(/\\/g, '/') + (path.dirname(file) === '.' ? '' : '/');
  const body = (s.match(/<body([^>]*)>/) || [, ''])[1];
  const attr = (k) => (body.match(new RegExp(`data-${k}="([^"]*)"`)) || [])[1];
  const d = { base: attr('base'), home: attr('home'), section: attr('section'), sectionHref: attr('section-href') };
  Object.keys(d).forEach((k) => d[k] === undefined && delete d[k]);

  // site chrome, for pages that use site.js
  if ((d.base || d.home) && !/<header class="header">/.test(s)) {
    const c = chrome(d, year);
    s = s.replace(/<body[^>]*>/, (m) => `${m}\n${c.header}`).replace('</main>', `</main>\n${c.footer}`);
  }

  // icons from the brand kit: SVG favicon, iOS / Android home-screen icon
  s = head(s, '<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">', /apple-touch-icon/);

  if (/<meta name="robots" content="noindex">/.test(s)) { write(file, s); continue; }   // redirect stubs, 404

  // link previews: brand card next to the page (card.png) or the site card (/og.png)
  const dir = path.dirname(file);
  const card = fs.existsSync(path.join(root, dir, 'card.png')) ? `${url}card.png` : `${SITE}/og.png`;
  const title = ((s.match(/<title>([^<]*)<\/title>/) || [, 'Shinigami'])[1]).replace(/ \| Shinigami$/, '');
  const desc = (s.match(/<meta name="description" content="([^"]*)">/) || [, ''])[1];
  const isPost = /class="article grid"/.test(s);
  s = head(s, [
    `<meta property="og:type" content="${isPost ? 'article' : 'website'}">`,
    `<meta property="og:site_name" content="Shinigami">`,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${desc}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${card}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${title}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:site" content="@shinigami_hq">`,
  ].join('\n'), /property="og:title"/);
  // Cloudflare Web Analytics: cookieless, live site only (the build adds it, so local previews are not counted)
  if (!/cloudflareinsights\.com/.test(s)) s = s.replace('</body>', `${CF_BEACON}\n</body>`);
  s = head(s, `<link rel="canonical" href="${url}">`, /rel="canonical"/);
  s = head(s, feedLink, /application\/rss\+xml/);
  write(file, s);
}

// inline the stylesheet (about 5 KB compressed): one less render-blocking request on every page
{
  const css = read('research/research.css').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n+/g, '\n').trim();
  for (const file of pages) {
    const s = read(file);
    const re = /<link rel="stylesheet" href="(?:\.\.\/)*(?:\/)?(?:research\/)?research\.css">/;
    if (re.test(s)) write(file, s.replace(re, () => `<style>\n${css}\n</style>`));
  }
}

// research list
{
  const f = 'research/index.html';
  let s = read(f);
  s = fill(s, /<ol class="posts" id="posts" reversed><\/ol>/,
    posts.length ? `<ol class="posts" id="posts" reversed>${lists.posts(posts)}</ol>` : '<p class="lede">Coming soon.</p>', 'the posts list', f);
  write(f, s);
}

// proof-of-work list
{
  const f = 'proof-of-work/index.html';
  write(f, fill(read(f), /<ol class="posts advisories" id="advisories"><\/ol>/,
    `<ol class="posts advisories" id="advisories">${lists.advisories(advisories)}</ol>`, 'the advisories list', f));
}

// posts: date, read time, preview tags
const text = (html) => html.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ');
for (const p of posts) {
  const f = `research/${p.slug}/index.html`;
  let s = read(f);
  const url = `${SITE}/research/${p.slug}/`;
  s = s.replace(/(<time datetime="(\d{4})-(\d{2})-(\d{2})">)[^<]*(<\/time>)/, (_, open, y, m, d, close) => `${open}${m}.${d}.${y}${close}`);
  const bodyHtml = (s.match(/<div class="article-body">([\s\S]*?)<\/article>/) || [, ''])[1];
  const words = text(bodyHtml).split(/\s+/).filter(Boolean).length;
  s = s.replace('<p class="read-time"></p>', `<p class="read-time">${Math.max(1, Math.round(words / 230))} min read</p>`);
  s = head(s, `<meta property="article:published_time" content="${p.date}">`, /article:published_time/);
  write(f, s);
}

// code highlighting at build time (same highlight.js version and classes post.js would load in the browser)
let hljs = null;
try { hljs = require('highlight.js'); } catch { console.log('highlight.js not installed: code is highlighted in the browser instead.'); }
if (hljs) for (const p of posts) {
  const f = `research/${p.slug}/index.html`;
  write(f, read(f).replace(/<code class="language-([\w-]+)">([\s\S]*?)<\/code>/g, (m, lang, code) => {
    if (lang === 'text' || !hljs.getLanguage(lang)) return m;
    const out = hljs.highlight(decode(code).replace(/^\n/, '').replace(/\s+$/, ''), { language: lang, ignoreIllegals: true }).value;
    return `<code class="language-${lang} hljs">${out}</code>`;
  }));
}

// structured data (schema.org JSON-LD)
const ORG = {
  '@type': 'Organization', '@id': `${SITE}/#org`, name: 'Shinigami', url: `${SITE}/`,
  email: 'cyber@shinigami.so', description: 'Mysteriously powerful state-of-the-art offensive security.',
  sameAs: ['https://x.com/shinigami_hq', 'https://github.com/Shinigami-Labs'],
};
const ld = (obj) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...obj }).replace(/</g, '\\u003c')}</script>`;
{
  const f = 'index.html';
  write(f, head(read(f), ld({ '@graph': [ORG, { '@type': 'WebSite', '@id': `${SITE}/#site`, name: 'Shinigami', url: `${SITE}/`, publisher: { '@id': `${SITE}/#org` } }] }), /application\/ld\+json/));
}
for (const p of posts) {
  const f = `research/${p.slug}/index.html`;
  const url = `${SITE}/research/${p.slug}/`;
  const article = {
    '@type': 'TechArticle', headline: p.title, description: p.summary || '', url, mainEntityOfPage: url,
    datePublished: p.date, dateModified: p.updated || p.date, inLanguage: 'en',
    author: { '@id': `${SITE}/#org` }, publisher: ORG,
    ...(p.cve ? { about: { '@type': 'Thing', name: p.cve, sameAs: `https://www.cve.org/CVERecord?id=${p.cve}` }, keywords: [p.cve] } : {}),
  };
  write(f, head(read(f), ld(article), /application\/ld\+json/));
}

// Markdown copy of each post (index.md beside index.html), for AI agents and anything that prefers plain text
const abs = (href, base) => new URL(href, base).href;
function toMarkdown(html, base) {
  const notes = [];
  const inline = (h) => decode(h
    .replace(/<span class="note">([\s\S]*?)<\/span>/g, (_, n) => { notes.push(n); return `[^${notes.length}]`; })
    .replace(/<a [^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (_, href, t) => `[${t}](${abs(href, base)})`)
    .replace(/<code>([\s\S]*?)<\/code>/g, '`$1`')
    .replace(/<(strong|b)>([\s\S]*?)<\/\1>/g, '**$2**')
    .replace(/<(em|i)>([\s\S]*?)<\/\1>/g, '*$2*')
    .replace(/<br\s*\/?>/g, '  \n')
    .replace(/<[^>]+>/g, '')).replace(/[ \t]+\n/g, '\n').replace(/\s+/g, ' ').trim();
  const out = [];
  const re = /<(h2|h3|p|ul|ol|pre|table|figure)\b([^>]*)>([\s\S]*?)<\/\1>/g;
  let m;
  while ((m = re.exec(html))) {
    const [, tag, attrs, inner] = m;
    if (tag === 'h2' || tag === 'h3') out.push(`${tag === 'h2' ? '##' : '###'} ${inline(inner)}`);
    else if (tag === 'p') out.push(inline(inner));
    else if (tag === 'ul' || tag === 'ol') out.push([...inner.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((li, i) => `${tag === 'ul' ? '-' : `${i + 1}.`} ${inline(li[1])}`).join('\n'));
    else if (tag === 'pre') {
      const title = (attrs.match(/data-title="([^"]*)"/) || [])[1];
      const href = (attrs.match(/data-href="([^"]*)"/) || [])[1];
      const lang = (inner.match(/class="language-([\w-]+)"/) || [, ''])[1];
      const code = decode(inner.replace(/<[^>]+>/g, '')).replace(/^\n+|\n+$/g, '');
      if (title) out.push(href ? `[${decode(title)}](${href}):` : `${decode(title)}:`);
      out.push('```' + lang + '\n' + code + '\n```');
    } else if (tag === 'table') {
      const rows = [...inner.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((r) => [...r[1].matchAll(/<t[hd]>([\s\S]*?)<\/t[hd]>/g)].map((c) => inline(c[1]).replace(/\|/g, '\\|')));
      if (rows.length) out.push([`| ${rows[0].join(' | ')} |`, `|${rows[0].map(() => ' --- ').join('|')}|`, ...rows.slice(1).map((r) => `| ${r.join(' | ')} |`)].join('\n'));
    } else if (tag === 'figure') {
      const cap = (inner.match(/<figcaption>([\s\S]*?)<\/figcaption>/) || [])[1];
      if (cap) out.push(`*${inline(cap)}* (diagram on the web page)`);
    }
  }
  if (notes.length) out.push(notes.map((n, i) => `[^${i + 1}]: ${inline(n)}`).join('\n'));
  return out.join('\n\n');
}
for (const p of posts) {
  const f = `research/${p.slug}/index.html`;
  const url = `${SITE}/research/${p.slug}/`;
  let s = read(f);
  const body = (s.match(/<div class="article-body">([\s\S]*?)<\/div>\s*<\/article>/) || [])[1];
  if (!body) throw new Error(`${f}: no article body`);
  const md = `# ${p.title}\n\n${p.date} · Shinigami${p.cve ? ` · ${p.cve}` : ''} · ${url}\n\n${toMarkdown(body, url)}\n`;
  fs.writeFileSync(path.join(root, 'research', p.slug, 'index.md'), md);
  write(f, head(s, `<link rel="alternate" type="text/markdown" href="${url}index.md">`, /type="text\/markdown"/));
}

// proof of work as data: advisories.json for agents and tools, plus JSON-LD on the page
const sortedAdv = [...advisories].sort((a, b) => b.date.localeCompare(a.date));
write('proof-of-work/advisories.json', JSON.stringify({
  source: `${SITE}/proof-of-work/`, publisher: 'Shinigami', description: 'Vulnerabilities discovered by Shinigami.',
  advisories: sortedAdv.map((a) => ({
    title: a.title, cve: a.cve || null, project: a.project, severity: a.severity || null, date: a.date,
    summary: a.summary, advisory: a.url, permalink: `${SITE}/proof-of-work/#${lists.anchor(a)}`,
  })),
}, null, 2) + '\n');
{
  const f = 'proof-of-work/index.html';
  const list = {
    '@type': 'ItemList', name: 'Vulnerabilities discovered by Shinigami', url: `${SITE}/proof-of-work/`, numberOfItems: sortedAdv.length,
    itemListElement: sortedAdv.map((a, i) => ({
      '@type': 'ListItem', position: i + 1, url: `${SITE}/proof-of-work/#${lists.anchor(a)}`,
      item: { '@type': 'Report', name: a.title, ...(a.cve ? { identifier: a.cve } : {}), description: a.summary, datePublished: a.date,
        url: a.url, about: a.project, author: { '@id': `${SITE}/#org` } },
    })),
  };
  write(f, head(read(f), ld({ '@graph': [ORG, list] }) + '\n<link rel="alternate" type="application/json" href="/proof-of-work/advisories.json">', /application\/ld\+json/));
}

// llms.txt: a plain index of the site for AI agents (https://llmstxt.org)
write('llms.txt', `# Shinigami

> Shinigami is mysteriously powerful state-of-the-art offensive security: a purpose-built, high-performance harness for finding vulnerabilities that reaches frontier-level performance using open-weight models.

Contact: cyber@shinigami.so · X: https://x.com/shinigami_hq

## About

- [About Shinigami](${SITE}/about/): security research as a craft. Deterministic findings, high taste, no slop. Audits and engagements are open to a very exclusive set of firms that care deeply about security.

## Research

${posts.map((p) => `- [${p.title}](${SITE}/research/${p.slug}/index.md): ${p.summary || ''}`).join('\n') || '- Coming soon.'}

## Proof of work

Vulnerabilities discovered by Shinigami (${SITE}/proof-of-work/, as JSON: ${SITE}/proof-of-work/advisories.json):

${[...advisories].sort((a, b) => b.date.localeCompare(a.date)).map((a) => `- [${a.title}${a.cve ? ` (${a.cve})` : ''}](${a.url}): ${a.project}, ${a.date}${a.severity ? `, ${a.severity}` : ''}. ${a.summary}`).join('\n')}

## Optional

- [All research in one file](${SITE}/llms-full.txt)
- [Proof of work as JSON](${SITE}/proof-of-work/advisories.json)
- [RSS feed](${SITE}/feed.xml)
- [Sitemap](${SITE}/sitemap.xml)
`);

// sitemap
const urls = [
  [`${SITE}/`, today], [`${SITE}/about/`, today], [`${SITE}/research/`, posts[0] ? posts[0].date : today], [`${SITE}/proof-of-work/`, today],
  ...posts.map((p) => [`${SITE}/research/${p.slug}/`, p.date]),
];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, d]) => `  <url><loc>${u}</loc><lastmod>${d}</lastmod></url>`).join('\n')}
</urlset>
`);

// RSS
const rfc822 = (d) => new Date(d + 'T00:00:00Z').toUTCString();
write('feed.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Shinigami research</title>
  <link>${SITE}/research/</link>
  <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>
  <description>Research from Shinigami.</description>
  <language>en</language>
${posts.map((p) => `  <item>
    <title>${esc(p.title)}</title>
    <link>${SITE}/research/${p.slug}/</link>
    <guid isPermaLink="true">${SITE}/research/${p.slug}/</guid>
    <pubDate>${rfc822(p.date)}</pubDate>
    <description>${esc(p.summary || '')}</description>
  </item>`).join('\n')}
</channel>
</rss>
`);

// llms-full.txt: every post's full text (the Markdown copies) in one file
write('llms-full.txt', `# Shinigami: full research text\n\n> Everything published at ${SITE}/research/, newest first. Index: ${SITE}/llms.txt\n\n` +
  posts.map((p) => fs.readFileSync(path.join(root, 'research', p.slug, 'index.md'), 'utf8')).join('\n---\n\n'));

write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

console.log(`Prerendered ${pages.length} pages, ${posts.length} posts, ${advisories.length} advisories; wrote sitemap.xml, feed.xml, robots.txt, llms.txt and Markdown copies.`);
