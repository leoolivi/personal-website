# personal-site

Sito unificato: portfolio (React + Vite) sulla root, blog statico old-style su `/blog`.

```
portfolio/   SPA React + TypeScript (root del sito, "/")
blog/        blog statico HTML/CSS a mano, en/it ("/blog")
scripts/     script di build che assembla dist/
```

## Sviluppo

```bash
npm install
npm run dev        # portfolio, con hot reload (vite)
npm run dev:blog    # blog statico su http://localhost:5001
```

## Build

```bash
npm run build
```

Produce un'unica cartella `dist/` statica e autosufficiente:

```
dist/            build del portfolio
dist/blog/       blog statico (en/, it/, style.css, ...)
```

## Deploy

`dist/` è html/css/js puro: va bene su qualsiasi hosting statico.

- **Build command:** `npm run build`
- **Output directory:** `dist`

Nessun rewrite/SPA-fallback necessario (il portfolio non usa client-side routing).
Incluse configurazioni pronte per **Vercel** (`vercel.json`) e **Netlify** (`netlify.toml`);
per Cloudflare Pages / GitHub Pages / altri basta impostare i due valori sopra nel
pannello (o in una Action che fa `npm run build` e pubblica `dist/`).

## Aggiungere un post al blog

Vedi `blog/build.js` in testa al file: copia `blog/<lang>/posts/_template.html`,
compila i meta tag e rilancia `npm run build:blog` (o `npm run build`).
