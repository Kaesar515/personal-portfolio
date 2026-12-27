import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../src/', import.meta.url));
const hasText = value => typeof value === 'string' && Boolean(value.trim());
const imageName = /^[a-z0-9][a-z0-9_-]*\.(?:png|jpg|jpeg|webp|avif)$/;

export function verifyContent() {
  const featuredOrders = new Set();
  for (const [collection, filename] of [['projects', 'project.json'], ['writing', 'article.json']]) {
    const directory = join(root, 'content', collection);
    if (!existsSync(directory)) continue;

    for (const folder of readdirSync(directory, { withFileTypes: true })) {
      if (!folder.isDirectory()) continue;
      const path = join(directory, folder.name);
      const check = (passed, message) => {
        if (!passed) throw new Error(`${collection}/${folder.name}: ${message}`);
      };
      check(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(folder.name), 'Use a lowercase, hyphenated URL slug.');
      check(existsSync(join(path, filename)), `Missing ${filename}.`);
      const entry = JSON.parse(readFileSync(join(path, filename), 'utf8'));
      check(entry?.status === 'published', 'Keep draft folders outside src/content.');

      const project = collection === 'projects';
      check(entry.copy?.en, 'Supply English copy.');
      for (const language of ['en', 'de']) {
        const copy = entry.copy[language];

        check(hasText(copy?.title) && hasText(copy?.summary), `Supply a ${language} title and summary.`);
        if (project) check(hasText(copy?.contribution), `Supply a ${language} contribution.`);
      }
      const body = join(path, 'En.md');
      check(existsSync(body) && hasText(readFileSync(body, 'utf8')), 'Supply a body in En.md.');

      if (project) {
        const german = join(path, 'De.md');
        check(existsSync(german) && hasText(readFileSync(german, 'utf8')), 'Supply the German project body.');
        for (const link of entry.links || []) {
          const local = link.href === '/' || /^\/projects\/[a-z0-9-]+$/.test(link.href);
          check(hasText(link.en) && hasText(link.de) && hasText(link.href) && (local ||
            (URL.canParse(link.href) && new URL(link.href).protocol === 'https:')), 'Invalid project link.');
        }
        if (entry.benchmark != null) {
          check(Array.isArray(entry.benchmark) && entry.benchmark.length > 0 && entry.benchmark.every(row =>
            hasText(row?.en) && hasText(row.de) && Array.isArray(row.times) && row.times.length === 2 &&
            row.times.every(time => Number.isFinite(time) && time > 0)), 'Supply bilingual labels and two positive lookup times per benchmark.');
        }
        if (entry.video) check(/^[a-z0-9-]+\.mp4$/.test(entry.video) && existsSync(join(path, entry.video)), 'Invalid video.');
        check(hasText(entry.category) && hasText(entry.type), 'Supply a category and project type.');
        for (const key of ['technologies', 'tools', 'images']) {
          check(Array.isArray(entry[key]) && entry[key].every(hasText), `Use an array of names for ${key}.`);
        }
        for (const language of ['en', 'de']) {
          const captions = entry.copy[language].captions;
          check(Array.isArray(captions) && captions.length === entry.images.length && captions.every(hasText),
            'Supply a matching caption for each image in ' + language + '.');
        }
        if (entry.image != null) check(hasText(entry.image), 'Supply a cover filename or omit image.');
        if (entry.icon != null) check(hasText(entry.icon), 'Supply an icon filename or omit icon.');
        if (entry.icon) {
          const shared = entry.icon.startsWith('/');
          const name = shared ? entry.icon.slice(1) : entry.icon;
          check(imageName.test(name) && existsSync(join(shared ? join(root, '../public') : path, name)), 'Missing or invalid project icon.');
        }
        for (const name of [entry.image, ...entry.images].filter(Boolean)) {
          check(imageName.test(name) && existsSync(join(path, name)), `Missing or invalid image: ${name}.`);
        }
        if (entry.githubUrl != null) check(typeof entry.githubUrl === 'string' && URL.canParse(entry.githubUrl)
          && new URL(entry.githubUrl).origin === 'https://github.com', 'Use an HTTPS GitHub URL.');
        if (entry.featuredOrder != null) {
          check(Number.isInteger(entry.featuredOrder) && entry.featuredOrder > 0 && !featuredOrders.has(entry.featuredOrder), 'Use a unique positive featuredOrder.');
          featuredOrders.add(entry.featuredOrder);
        }
      } else {
        const { images, sections, date } = entry;
        check(Array.isArray(images) && Number.isInteger(entry.cover) && images[entry.cover], 'Select a cover photo.');
        for (const image of images) {
          check(/^\/blog\/[a-z0-9-]+\/[a-z0-9-]+\.webp$/.test(image.src)
            && existsSync(join(root, '../public', image.src)) && image.width > 0 && image.height > 0, 'Check photo path and dimensions.');
        }
        for (const [lang, file] of [['en', 'En.md'], ['de', 'De.md']]) {
          const text = readFileSync(join(path, file), 'utf8').trim();
          const copy = entry.copy[lang];
          check(hasText(text) && sections.length === text.split(/(?=^## )/m).length, 'Check article sections.');
          for (const field of ['sections', 'short', 'captions', 'alt']) {
            const count = ['sections', 'short'].includes(field) ? sections.length : images.length;
            check(copy[field]?.length === count && copy[field].every(hasText), 'Check ' + lang + ' ' + field);
          }
          const photos = [...text.matchAll(/^\[photo (\d+)\]\r?$/gm)];
          check(photos.length === images.length && photos.every((m, i) => Number(m[1]) === i + 1), 'Check photo order.');
        }
        check(typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
          && !Number.isNaN(Date.parse(date)) && new Date(date).toISOString().startsWith(date), 'Use a valid YYYY-MM-DD date.');
      }
    }
  }
}
