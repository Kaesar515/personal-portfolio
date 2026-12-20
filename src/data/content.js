const metadata = import.meta.glob(['../content/projects/*/project.json', '../content/writing/*/article.json'], {
  eager: true, import: 'default',
});
const text = import.meta.glob('../content/{projects,writing}/*/{En,De}.md', {
  eager: true, query: '?raw', import: 'default',
});
export const contentAssets = import.meta.glob('../content/projects/*/*.{png,jpg,jpeg,webp,avif}', {
  eager: true, query: '?url', import: 'default',
});

export function contentEntries(collection) {
  return Object.entries(metadata).flatMap(([path, entry]) => {
    if (!path.startsWith(`../content/${collection}/`)) return [];
    const directory = path.slice(0, path.lastIndexOf('/'));
    return [{ entry, directory, slug: directory.split('/').at(-1) }];
  });
}

export function contentText(directory, language) {
  return text[`${directory}/${language === 'de' ? 'De' : 'En'}.md`]?.trim() || text[`${directory}/En.md`]?.trim() || '';
}
