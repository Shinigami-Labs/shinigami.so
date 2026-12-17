// Everything a research post needs, so a post is plain HTML:
//   <article class="article grid"> … <div class="article-body"> … </div></article>
// - <span class="note">…</span> inside text becomes a numbered side note (endnotes on small screens)
// - <pre><code class="language-python">…</code></pre> gets highlighting, a label and Copy
// - $inline$ and $$display$$ maths (KaTeX), tables, figures with zoom
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const post = $('.article'), body = $('.article-body', post);
  if (!post || !body) return;

  const load = (tag, attrs) => new Promise((ok, no) => {
    const el = Object.assign(document.createElement(tag), attrs);
    el.onload = ok; el.onerror = no; document.head.append(el);
  });
  const css = (href) => load('link', { rel: 'stylesheet', href });
  const js = (src) => load('script', { src });

  /* ---------- meta: date (MM.DD.YYYY) and reading time ---------- */
  const time = $('time', post);
  const [y, m, d] = time.getAttribute('datetime').split('-');
  time.textContent = `${m}.${d}.${y}`;
  const read = $('.read-time', post);
  if (read) read.textContent = Math.max(1, Math.round(body.innerText.split(/\s+/).length / 230)) + ' min read';

  /* ---------- headings: ids for linking ---------- */
  const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  $$(':scope > h2, :scope > h3', body).forEach((h) => { h.id = h.id || slug(h.textContent); });

  /* ---------- notes → numbered side notes + endnotes ---------- */
  const notes = $$('.note', body);
  if (notes.length) {
    const side = Object.assign(document.createElement('aside'), { className: 'article-notes', ariaHidden: 'true' });
    const end = Object.assign(document.createElement('section'), { className: 'endnotes' });
    end.innerHTML = '<ol></ol>';
    notes.forEach((note, i) => {
      const k = i + 1, html = note.innerHTML;
      const ref = Object.assign(document.createElement('a'), { className: 'fnref', href: `#note-${k}`, id: `ref-${k}`, textContent: k });
      ref.dataset.n = k; note.replaceWith(ref);
      side.insertAdjacentHTML('beforeend', `<div class="sidenote" data-n="${k}"><span>${k}.</span> ${html}</div>`);
      $('ol', end).insertAdjacentHTML('beforeend', `<li id="note-${k}" data-n="${k}">${html} <a href="#ref-${k}" aria-label="Back to text">↩</a></li>`);
    });
    const refsHead = $('[data-endnotes]', body);
    refsHead ? refsHead.before(end) : body.append(end);
    post.append(side);
    const place = () => {
      if (getComputedStyle(side).display === 'none') return;
      const top0 = side.getBoundingClientRect().top + scrollY; let floor = 0;
      $$('.sidenote', side).forEach((s) => {
        const ref = document.getElementById('ref-' + s.dataset.n);
        const y = Math.max(ref.getBoundingClientRect().top + scrollY - top0 - 4, floor);
        s.style.top = y + 'px'; floor = y + s.offsetHeight + 14;
      });
    };
    const hl = (k, on) => $$(`[data-n="${k}"]`).forEach((e) => e.classList.toggle('hl', on));
    $$('.fnref, .sidenote', post).forEach((e) => {
      e.addEventListener('pointerenter', () => hl(e.dataset.n, true));
      e.addEventListener('pointerleave', () => hl(e.dataset.n, false));
    });
    addEventListener('resize', place); addEventListener('load', place);
    document.fonts && document.fonts.ready.then(place);
    window.__placeNotes = place; place();
  }

  /* ---------- toast + copy ---------- */
  const toast = Object.assign(document.createElement('div'), { className: 'toast mono', role: 'status' });
  document.body.append(toast);
  const say = (m) => { toast.textContent = m; toast.classList.add('on'); clearTimeout(say.h); say.h = setTimeout(() => toast.classList.remove('on'), 1400); };
  const copy = async (text, m) => { try { await navigator.clipboard.writeText(text); say(m); } catch { say('Copy failed'); } };

  /* ---------- code blocks ---------- */
  const NAMES = { py: 'Python', python: 'Python', bash: 'Bash', sh: 'Shell', shell: 'Shell', js: 'JavaScript', javascript: 'JavaScript',
    ts: 'TypeScript', typescript: 'TypeScript', json: 'JSON', yaml: 'YAML', http: 'HTTP', diff: 'Diff', go: 'Go', rust: 'Rust',
    c: 'C', cpp: 'C++', sql: 'SQL', html: 'HTML', xml: 'XML', solidity: 'Solidity', plaintext: 'Text', text: 'Text' };
  const codes = $$('pre > code', body);
  codes.forEach((code) => {
    const pre = code.parentElement;
    const lang = ([...code.classList].find((c) => c.startsWith('language-')) || 'language-text').slice(9);
    if (!code.classList.contains('hljs')) code.textContent = code.textContent.replace(/^\n/, '').replace(/\s+$/, '');   // pre-highlighted code is already trimmed
    const wrap = document.createElement('figure');
    wrap.className = 'code';
    const title = pre.dataset.title || NAMES[lang] || lang;
    const head = pre.dataset.href ? `<a href="${pre.dataset.href}" target="_blank" rel="noopener noreferrer">${title} ↗</a>` : `<span>${title}</span>`;
    wrap.innerHTML = `<figcaption class="code-head mono">${head}<button type="button" class="code-copy">Copy</button></figcaption>`;
    pre.replaceWith(wrap); wrap.append(pre);
    $('.code-copy', wrap).addEventListener('click', () => copy(code.textContent, 'Copied'));
  });

  /* ---------- tables: scroll on narrow screens ---------- */
  $$('table', body).forEach((t) => { const w = document.createElement('div'); w.className = 'table-wrap'; t.replaceWith(w); w.append(t); });

  /* ---------- figures: animate once scrolled into view ---------- */
  const anim = $$('figure.fig-anim', body);
  const play = (f) => {
    f.classList.add('in');
    $$('[begin="indefinite"]', f).forEach((m) => { try { m.beginElementAt(parseFloat(m.dataset.delay || 0)); } catch {} });
  };
  if (anim.length) {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) anim.forEach(play);
    else {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { play(e.target); io.unobserve(e.target); } }), { threshold: 0.35 });
      anim.forEach((f) => io.observe(f));
    }
  }

  /* ---------- figures: zoom ---------- */
  const lb = Object.assign(document.createElement('div'), { className: 'lightbox' });
  document.body.append(lb);
  lb.addEventListener('click', () => lb.classList.remove('open'));
  $$('figure.figure', body).forEach((f) => {
    $$(':scope > svg, :scope > img', f).forEach((media) => {
      const open = () => { lb.innerHTML = media.outerHTML; lb.classList.add('open'); };
      media.style.cursor = 'zoom-in'; media.addEventListener('click', open);
    });
  });
  document.addEventListener('closeall', () => lb.classList.remove('open'));

  /* ---------- libraries: highlight.js + KaTeX, loaded only when the post uses them ---------- */
  const todo = codes.filter((c) => !c.classList.contains('hljs') && !c.classList.contains('language-text'));   // the live build pre-highlights
  if (todo.length) {
    js('https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js').then(() => {
      todo.forEach((c) => window.hljs.highlightElement(c));
    }).catch(() => {});
  }
  if (/\$|\\\(|\\\[/.test(body.textContent)) {
    const K = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/';
    css(K + 'katex.min.css');
    js(K + 'katex.min.js').then(() => js(K + 'contrib/auto-render.min.js')).then(() => {
      window.renderMathInElement(body, {
        delimiters: [{ left: '$$', right: '$$', display: true }, { left: '\\[', right: '\\]', display: true },
          { left: '$', right: '$', display: false }, { left: '\\(', right: '\\)', display: false }],
        ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code'], throwOnError: false,
      });
      window.__placeNotes && window.__placeNotes();
    }).catch(() => {});
  }

})();
