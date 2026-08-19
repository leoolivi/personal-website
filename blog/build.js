#!/usr/bin/env node
/**
 * build.js
 * Script unico per entrambe le lingue del blog (en/ e it/).
 *
 * Uso:
 *   node build.js              rigenera en/index.html e it/index.html
 *   node build.js templates    rigenera en/posts/_template.html e it/posts/_template.html
 *
 * Per aggiungere un post: copia posts/_template.html della lingua giusta,
 * rinominalo (es. 2026-09-01-titolo-slug.html), compila i meta tag e il
 * contenuto, poi rilancia `node build.js`.
 */
const fs = require('fs');
const path = require('path');

const LANGS = {
  en: {
    dir: 'en',
    lang: 'en',
    switchHref: '/blog/it',
    switchLabel: 'switch to italian',
    siteTitle: 'My Logs',
    tagline: 'my devlog — code, idea, stuff that almost works',
    nav: { home: 'home', portfolio: 'portfolio', github: 'github' },
    portfolioHref: '/',
    postTemplate: {
      metaComment: 'these meta tags are read by build.js: just fill them in',
      title: 'Post title',
      tags: 'tag-one, tag-two',
      excerpt: 'A one-line summary for the index.',
      draft: '(optional) set to "true" to hide from index',
      titleSuffix: '— devlog',
      backLabel: '← back to index'
    }
  },
  it: {
    dir: 'it',
    lang: 'it',
    switchHref: '/blog/en',
    switchLabel: 'switch to english',
    siteTitle: 'I miei Log',
    tagline: 'devlog di Leonardo Olivieri — codice, hardware, cose che quasi funzionano',
    nav: { home: 'home', portfolio: 'portfolio', github: 'github' },
    portfolioHref: '/',
    postTemplate: {
      metaComment: 'questi meta tag sono letti da build.js: compilali e basta',
      title: 'Titolo del post',
      tags: 'tag-uno, tag-due',
      excerpt: "Una riga di riassunto per l'index.",
      draft: '(facoltativo) metti "true" per nascondere dall\'indice',
      titleSuffix: '— devlog',
      backLabel: "← torna all'indice"
    }
  }
};

// Imposta data-theme PRIMA del paint (localStorage, poi prefers-color-scheme).
// Stessa chiave 'theme' del portfolio: passando da /blog a / (o viceversa)
// il tema scelto resta coerente, perché è lo stesso dominio/localStorage.
const THEME_INIT_SCRIPT = `<script>
(function(){
  try{
    var t = localStorage.getItem('theme');
    if (t !== 'light' && t !== 'dark') {
      t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
    document.documentElement.dataset.theme = t;
  } catch(e){}
})();
</script>`;

// Aggancia il link [dark]/[light] nella nav: mostra la modalità su cui si passerebbe cliccando.
const THEME_TOGGLE_SCRIPT = `<script>
(function(){
  function apply(t){
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('theme', t); } catch(e){}
    var el = document.getElementById('theme-toggle');
    if (el) el.textContent = t === 'dark' ? 'light' : 'dark';
  }
  document.addEventListener('DOMContentLoaded', function(){
    apply(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
    var btn = document.getElementById('theme-toggle');
    if (btn) btn.addEventListener('click', function(e){
      e.preventDefault();
      apply(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
    });
  });
})();
</script>`;

function getMeta(html, name) {
  // richiede virgolette doppie (come nel template): un apostrofo dentro
  // al contenuto (es. "d'accordo") non deve troncare il match.
  const re = new RegExp(`<meta\\s+name="post-${name}"\\s+content="([^"]*)"`, 'i');
  const m = html.match(re);
  return m ? m[1] : '';
}

function readPosts(postsDir) {
  const files = fs
    .readdirSync(postsDir)
    .filter(f => f.endsWith('.html') && !f.startsWith('_'));

  const posts = files.map(file => {
    const html = fs.readFileSync(path.join(postsDir, file), 'utf8');
    return {
      file,
      title: getMeta(html, 'title') || file,
      date: getMeta(html, 'date') || '0000-00-00',
      tags: getMeta(html, 'tags') || '',
      excerpt: getMeta(html, 'excerpt') || '',
      draft: getMeta(html, 'draft') === 'true'
    };
  }).filter(p => !p.draft);

  posts.sort((a, b) => b.date.localeCompare(a.date));
  return posts;
}

function renderEntry(cfg, p) {
  const tags = p.tags
    .split(',')
    .map(t => t.trim())
    .filter(Boolean)
    .map(t => `<span class="tag">#${t}</span>`)
    .join(' ');

  return `    <article class="entry">
      <div class="entry-date">${p.date}</div>
      <h2><a href="/blog/${cfg.dir}/posts/${p.file}">${p.title}</a></h2>
      <p class="excerpt">${p.excerpt}</p>
      <div class="tags">${tags}</div>
    </article>`;
}

function renderIndex(cfg, items) {
  return `<!DOCTYPE html>
<html lang="${cfg.lang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
${THEME_INIT_SCRIPT}
<title>${cfg.siteTitle}</title>
<link rel="stylesheet" href="/blog/style.css">
<link rel="icon" href="/blog/favicon.svg" />
</head>
<body>
  <header>
    <h1>${cfg.siteTitle}</h1>
    <p class="tagline">${cfg.tagline}</p>
    <nav>
      <a href="/blog/${cfg.dir}/index.html">${cfg.nav.home}</a>
      <a href="${cfg.switchHref}">${cfg.switchLabel}</a>
      <a href="${cfg.portfolioHref}">${cfg.nav.portfolio}</a>
      <a href="https://github.com/leoolivi" target="_blank" rel="noopener">${cfg.nav.github}</a>
      <a href="#" id="theme-toggle">light</a>
    </nav>
  </header>

  <main>
${items}
  </main>
${THEME_TOGGLE_SCRIPT}
</body>
</html>
`;
}

function renderPostTemplate(cfg) {
  const t = cfg.postTemplate;
  return `<!DOCTYPE html>
<html lang="${cfg.lang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
${THEME_INIT_SCRIPT}

<!-- ${t.metaComment} -->
<meta name="post-title" content="${t.title}">
<meta name="post-date" content="YYYY-MM-DD">
<meta name="post-tags" content="${t.tags}">
<meta name="post-excerpt" content="${t.excerpt}">
<meta name="post-draft" content="${t.draft}">

<title>${t.title} ${t.titleSuffix}</title>
<link rel="stylesheet" href="/blog/style.css">
</head>
<body>
  <div class="post-body">
    <h1>${t.title}</h1>
    <p class="post-meta">YYYY-MM-DD</p>

    <p>Contenuto del post...</p>

    <a class="back" href="/blog/${cfg.dir}/index.html">${t.backLabel}</a>
    <a href="#" id="theme-toggle" style="margin-left:12px;">light</a>
  </div>
${THEME_TOGGLE_SCRIPT}
</body>
</html>
`;
}

function buildIndex(cfg) {
  const postsDir = path.join(__dirname, cfg.dir, 'posts');
  const output = path.join(__dirname, cfg.dir, 'index.html');

  const posts = readPosts(postsDir);
  const items = posts.map(p => renderEntry(cfg, p)).join('\n\n');

  fs.writeFileSync(output, renderIndex(cfg, items));
  console.log(`✓ ${cfg.dir}/index.html rigenerato con ${posts.length} post.`);
}

function buildTemplate(cfg) {
  const output = path.join(__dirname, cfg.dir, 'posts', '_template.html');
  fs.writeFileSync(output, renderPostTemplate(cfg));
  console.log(`✓ ${cfg.dir}/posts/_template.html rigenerato.`);
}

function main() {
  const cmd = process.argv[2];
  const langs = Object.values(LANGS);

  if (cmd === 'templates') {
    langs.forEach(buildTemplate);
  } else {
    langs.forEach(buildIndex);
  }
}

main();
