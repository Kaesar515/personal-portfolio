import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

import { parseArgs } from 'node:util';
import { build } from 'vite';

const { values: { mode } } = parseArgs({ options: { mode: { type: 'string', default: 'production' } } });
process.env.NODE_ENV = 'production';
await build({ mode });
await build({ mode, build: { ssr: 'src/prerender.jsx', outDir: 'dist-ssr', copyPublicDir: false } });
const { render, origin, urls } = await import('../dist-ssr/prerender.js');
const template = readFileSync('dist/index.html', 'utf8');
const sitemap = [];
for (const path of [...urls, '/404']) {
  const { lang, head, body, indexable } = render(path);
  const file = 'dist' + path + (path.endsWith('/') ? 'index.html' : '.html');
  mkdirSync(dirname(file), { recursive: true });
  const html = template.replace('lang="en"', () => 'lang="' + lang + '"')
    .replace('<!--page-head-->', () => head + (path === '/404' ? '<meta name="error-page" content="404">' : ''))
    .replace('<div id="root"></div>', () => '<div id="root">' + body + '</div>');
  writeFileSync(file, html);
  if (indexable) sitemap.push('  <url><loc>' + origin + path + '</loc></url>');
}
writeFileSync('dist/sitemap.xml', [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...sitemap, '</urlset>', '',
].join('\n'));
writeFileSync('dist/robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: ' + origin + '/sitemap.xml\n');

// The production build must never publish an incomplete translation pair.
await import('./check-search.mjs');
