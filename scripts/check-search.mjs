import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const read = file => readFileSync(file, 'utf8');
const host = 'https://aliajib.com';
const map = [...read('dist/sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
const slugs = readdirSync('src/content/projects', { withFileTypes: true })
  .filter(entry => entry.isDirectory()).map(entry => entry.name);
const blog = 'src/content/writing';
const posts = existsSync(blog) ? readdirSync(blog, { withFileTypes: true })
  .filter(entry => entry.isDirectory()).map(entry => '/writing/' + entry.name) : [];
const pages = ['/', '/about', '/projects', '/contact', ...(posts.length ? ['/writing', ...posts] : []), ...slugs.map(slug => '/projects/' + slug)];
const pageFile = path => 'dist' + path + (path.endsWith('/') ? 'index.html' : '.html');
const expected = pages.flatMap(path => [host + path, host + '/de' + path]);
assert.deepEqual(map.sort(), expected.sort(), 'Check sitemap coverage, duplicates and language pairs');
assert.ok(read('dist/robots.txt').includes('Sitemap: ' + host + '/sitemap.xml'));
const titles = new Set();

for (const url of map) {
  const { pathname } = new URL(url);
  const lang = pathname.startsWith('/de/') ? 'de' : 'en';
  const path = lang === 'de' ? pathname.slice(3) : pathname;
  const html = read(pageFile(pathname));
  const title = html.match(/<title>(.+?)<\/title>/)?.[1];
  assert.ok(title && !titles.has(title), 'Missing or duplicate title at ' + url);
  titles.add(title);
  assert.ok(html.includes('<html lang="' + lang + '">'));
  assert.ok(html.includes('rel="canonical" href="' + url + '"'));
  assert.ok(!html.includes('noindex'));
  for (const [locale, prefix] of [['en', ''], ['de', '/de']]) {
    assert.ok(html.includes('hreflang="' + locale + '" href="' + host + prefix + path + '"'), url);
  }
  assert.ok(html.includes('property="og:url" content="' + url + '"'));
  assert.match(html, /name="description" content="[^"]+"/);
  assert.match(html, /<main\b[^>]*>[\s\S]+?<h1\b/);
  const graph = JSON.parse(html.match(/type="application\/ld\+json">(.+?)<\/script>/)[1]);
  assert.equal(graph.url, url);
  assert.equal(graph.inLanguage, lang);
  assert.equal(graph.isPartOf.author['@id'], host + '/#person');
  if (posts.includes(path)) {
    const post = JSON.parse(read('src/content' + path + '/article.json'));
    assert.equal(graph.mainEntity['@type'], 'BlogPosting');
    assert.equal(graph.mainEntity.headline, post.copy[lang].title);
    assert.equal(graph.mainEntity.author['@id'], host + '/#person');
    assert.equal(graph.mainEntity.datePublished, post.date);
    assert.ok(html.includes('property="og:image" content="' + graph.mainEntity.image + '"'));
    assert.equal((html.match(/<img [^>]*src="\/blog\/[^>]*alt="[^"]+"/g) || []).length, post.images.length);
  }
  if (path === '/contact') {
    assert.match(html, /href="mailto:contact@aliajib\.com"/);
    assert.ok(html.includes('href="/privacy#hcaptcha"'));
    assert.doesNotMatch(html, /<(?:iframe|script|link)\b[^>]*(?:captcha-frame|hcaptcha\.com)/i);
    assert.match(html, /<button type="submit" disabled/);
  }
  if (path === '/about') {
    assert.equal(graph.mainEntity['@type'], 'Person');
    for (const link of graph.mainEntity.sameAs) assert.ok(html.includes('href="' + link + '"'));
  }
  if (path.startsWith('/projects/')) {
    const project = JSON.parse(read('src/content' + path + '/project.json'));
    assert.equal(graph.description, project.copy[lang].summary);
    assert.equal(graph.about.codeRepository, project.githubUrl);
    assert.equal(graph.about.contributor['@id'], host + '/#person');
    for (const language of graph.about.programmingLanguage || []) assert.ok(project.technologies.includes(language));
  }
  for (const [, asset] of html.matchAll(/(?:src|poster)="(\/[^"]+)"/g)) {
    assert.ok(existsSync('dist' + asset), 'Missing asset ' + asset);
  }
  const cover = html.match(/property="og:image" content="([^"]+)"/)?.[1];
  if (cover) assert.ok(cover.startsWith(host + '/') && existsSync('dist' + new URL(cover).pathname), cover);
  for (const [, link] of html.matchAll(/<a [^>]*href="(\/[^"?#]*)/g)) {
    assert.ok(existsSync(pageFile(link)) || existsSync('dist' + link), 'Broken link ' + link);
    if (!link.startsWith('/assets/') && !['/privacy', '/impressum'].includes(link)) {
      assert.equal(link.startsWith('/de/'), lang === 'de', url + ' links to ' + link);
    }
  }
}

for (const path of ['/quick-contact', '/de/quick-contact', ...(posts.length ? [] : ['/writing', '/de/writing']), '/404']) {
  assert.match(read(pageFile(path)), /name="robots" content="noindex"/);
}
assert.match(read('dist/captcha-frame.html'), /name="robots" content="noindex"/);
assert.match(read('dist/privacy.html'), /id="hcaptcha"/);
for (const path of ['/privacy', '/impressum']) assert.doesNotMatch(read(pageFile(path)), /hreflang=/);
console.log('Verified ' + map.length + ' searchable pages, both languages, assets, links and exclusions.');
