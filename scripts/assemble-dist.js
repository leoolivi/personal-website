#!/usr/bin/env node
/**
 * Assembla l'output finale in dist/:
 *   dist/           <- build del portfolio (vite)
 *   dist/blog/      <- blog statico (en/, it/, style.css, favicon, redirect)
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');
const portfolioDist = path.join(root, 'portfolio', 'dist');
const blogDir = path.join(root, 'blog');
const blogOut = path.join(dist, 'blog');

const BLOG_ENTRIES = ['en', 'it', 'style.css', 'favicon.svg', 'index.html'];

if (!fs.existsSync(portfolioDist)) {
  console.error('✗ portfolio/dist non trovato: esegui prima "npm run build:portfolio"');
  process.exit(1);
}

fs.rmSync(dist, { recursive: true, force: true });
fs.cpSync(portfolioDist, dist, { recursive: true });
fs.mkdirSync(blogOut, { recursive: true });

for (const entry of BLOG_ENTRIES) {
  fs.cpSync(path.join(blogDir, entry), path.join(blogOut, entry), { recursive: true });
}

console.log('✓ dist/ assemblato — portfolio su /, blog su /blog');
