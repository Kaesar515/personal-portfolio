import { baseProjects } from '../data/projectsData';
import { contentEntries } from '../data/content';
import search from '../data/search.json';
import { languages } from '../i18n';
import { languageFor, localPath, pagePath, legalPaths } from './paths';

export const origin = 'https://aliajib.com';
const person = { '@type': 'Person', '@id': origin + '/#person', name: 'Ali Ajib', url: origin + '/' };
const site = { '@type': 'WebSite', '@id': origin + '/#website', name: person.name, url: person.url, author: person };
const projects = new Map(baseProjects.map(project => ['/projects/' + project.slug, project]));
const articles = new Map(contentEntries('writing').map(({ slug, entry }) => ['/writing/' + slug, entry]));
const publicPages = ['/', '/about', '/projects', '/contact', ...projects.keys(), ...articles.keys()];
if (articles.size) publicPages.push('/writing');
const locales = ['en', 'de'];
const absolute = (path, lang) => origin + localPath(path, lang);

// Keep new project media out of share previews until the actual crop is reviewed.
const covers = new Set(['isearch', 'personal-portfolio', 'traffic-simulation', 'rts-schedule', 'qtoapp-web']);
const sourceLanguages = new Set(['C++', 'Dart', 'Java', 'JavaScript', 'TypeScript']);

export const urls = [
  ...[...publicPages, '/quick-contact', ...(articles.size ? [] : ['/writing'])]
    .flatMap(path => locales.map(lang => localPath(path, lang))),
  ...legalPaths,
];

function structuredData(path, lang, url, title, description, project) {
  const page = {
    '@context': 'https://schema.org', '@type': 'WebPage', '@id': url + '#page',
    url, name: title, description, inLanguage: lang, isPartOf: site,
  };
  if (path === '/about') {
    page['@type'] = 'ProfilePage';
    page.mainEntity = {
      ...person,
      sameAs: ['https://github.com/Kaesar515', 'https://www.linkedin.com/in/ali-ajib-5a5b5c/'],
      knowsAbout: lang === 'de'
        ? ['Softwareentwicklung', 'SQL', 'R', 'Python', 'Programmierung in C', 'Datenvisualisierung', 'Automatisierung']
        : ['Software development', 'SQL', 'R', 'Python', 'C programming', 'Data visualization', 'Automation'],
    };
  }
  if (project) {
    page.author = person; // The account is Ali's. Source code may be a team effort.
    page.about = {
      '@type': project.githubUrl ? 'SoftwareSourceCode' : 'CreativeWork',
      '@id': origin + path + '#project', name: project.copy[lang].title, description,
      contributor: person,
      ...(project.githubUrl && {
        codeRepository: project.githubUrl,
        programmingLanguage: project.technologies.filter(name => sourceLanguages.has(name)),
      }),
    };
  }
  if (path === '/writing') page['@type'] = 'Blog';
  const article = articles.get(path);
  if (article) {
    page.mainEntity = {
      '@type': 'BlogPosting', '@id': url + '#post', mainEntityOfPage: { '@id': page['@id'] },
      headline: article.copy[lang].title, description, author: person, inLanguage: lang,
      datePublished: article.date, dateModified: article.modified || article.date,
      image: origin + article.images[article.cover].src,
    };
  }
  return page;
}

// Generate the same head on direct visits and client-side navigation.
export function metadata(location, lang = languageFor(location)) {
  const path = pagePath(location.pathname);
  const t = languages[lang].t.bind(languages[lang]);
  const legal = legalPaths.includes(path);
  const project = projects.get(path);
  const article = articles.get(path);
  const indexable = publicPages.includes(path);
  const utilityTitles = {
    '/quick-contact': t('quickContact.title'), '/writing': t('nav.writing'),
    '/privacy': 'Datenschutzerklärung', '/impressum': 'Impressum',
  };
  const label = article?.copy[lang]?.title || utilityTitles[path] || t('v2.notFound');
  const title = search.titles[path]?.[lang] || label + ' | Ali Ajib';
  const description = project?.copy[lang].summary || search.descriptions[path]?.[lang];
  const url = absolute(path, lang);
  const entries = [];
  const meta = (name, content) => entries.push(['meta', { name, content }]);
  const og = (key, content) => entries.push(['meta', { property: 'og:' + key, content }]);

  if (!indexable && !legal) meta('robots', 'noindex');
  if (indexable || legal) entries.push(['link', { rel: 'canonical', href: url }]);
  if (indexable) {
    if (!description || !search.titles[path]?.[lang]) throw Error('Missing search copy for ' + url);
    for (const code of locales) {
      entries.push(['link', { rel: 'alternate', hreflang: code, href: absolute(path, code) }]);
    }
    meta('description', description);
    og('type', article ? 'article' : 'website');
    og('site_name', person.name);
    og('title', title);
    og('description', description);
    og('url', url);
    og('locale', lang === 'de' ? 'de_DE' : 'en_US');
    const portfolio = projects.get('/projects/personal-portfolio');
    const cover = project ?? portfolio;
    const square = project?.slug === 'qto';
    const post = article || (path === '/writing' && articles.values().next().value);
    const image = post ? post.images[post.cover].src : square ? project.icon : covers.has(cover?.slug) && cover.image;
    if (image && image.startsWith('/')) {
      og('image', origin + image);
      og('image:alt', post ? post.copy[lang].alt[post.cover] : square ? 'QtO' : cover.copy[lang].captions[cover.images.indexOf(image)] || cover.copy[lang].title);
      meta('twitter:card', square ? 'summary' : 'summary_large_image');
    }
    const graph = structuredData(path, lang, url, title, description, project);
    entries.push(['script', { type: 'application/ld+json' }, JSON.stringify(graph).replaceAll('<', '\\u003c')]);
  }
  return { title, entries, lang, indexable };
}

export function updateHead(location, lang) {
  const { title, entries } = metadata(location, lang);
  document.documentElement.lang = lang;
  document.title = title;
  document.head.querySelectorAll('[data-page]').forEach(node => node.remove());
  for (const [tag, attrs, content] of entries) {
    const node = document.createElement(tag);
    node.dataset.page = '';
    for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
    if (content) node.textContent = content;
    document.head.append(node);
  }
}
