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
      const builtInCopy = { 'personal-portfolio': 'portfolio', 'traffic-simulation': 'traffic' };
      const legacy = project && Object.hasOwn(builtInCopy, folder.name) && builtInCopy[folder.name] === entry.copyPrefix;
      check(legacy || !entry.copyPrefix, 'Use localized copy fields for new entries.');
      if (!legacy) {
        check(entry.copy?.en, 'Supply English copy.');
        for (const language of ['en', 'de']) {
          const copy = entry.copy[language];
          if (!copy && language === 'de') continue;
          check(hasText(copy?.title) && hasText(copy?.summary), `Supply a ${language} title and summary.`);
          if (project) check(hasText(copy?.contribution), `Supply a ${language} contribution.`);
        }
        const body = join(path, 'En.md');
        check(existsSync(body) && hasText(readFileSync(body, 'utf8')), 'Supply a body in En.md.');
      }

      if (project) {
        check(hasText(entry.category) && hasText(entry.type), 'Supply a category and project type.');
        for (const key of ['technologies', 'tools', 'images']) {
          check(Array.isArray(entry[key]) && entry[key].every(hasText), `Use an array of names for ${key}.`);
        }
        if (entry.image != null) check(hasText(entry.image), 'Supply a cover filename or omit image.');
        for (const name of [entry.image, ...entry.images].filter(Boolean)) {
          check(imageName.test(name) && (existsSync(join(path, name))
            || (legacy && existsSync(join(root, 'assets', 'images', 'projects', name)))), `Missing or invalid image: ${name}.`);
        }
        if (entry.githubUrl != null) check(typeof entry.githubUrl === 'string' && URL.canParse(entry.githubUrl)
          && new URL(entry.githubUrl).origin === 'https://github.com', 'Use an HTTPS GitHub URL.');
        if (entry.featuredOrder != null) {
          check(Number.isInteger(entry.featuredOrder) && entry.featuredOrder > 0 && !featuredOrders.has(entry.featuredOrder), 'Use a unique positive featuredOrder.');
          featuredOrders.add(entry.featuredOrder);
        }
      } else {
        const date = entry.date;
        check(typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
          && !Number.isNaN(Date.parse(date)) && new Date(date).toISOString().startsWith(date), 'Use a valid YYYY-MM-DD date.');
      }
    }
  }
}
