import { contentAssets, contentEntries, contentText } from './content';

const images = import.meta.glob('../assets/images/projects/*.{png,jpg,jpeg,webp,avif}', {
  eager: true, query: '?url', import: 'default',
});

export const baseProjects = contentEntries('projects').map(({ entry, directory, slug }) => {
  const imageUrl = name => contentAssets[`${directory}/${name}`] || images[`../assets/images/projects/${name}`];
  return {
    ...entry, directory, slug,
    image: imageUrl(entry.image),
    images: entry.images.map(imageUrl).filter(Boolean),
  };
});

export function projectText(project, language, t) {
  const prefix = project.copyPrefix && `v2.${project.copyPrefix}`;
  const copy = project.copy?.[language] || project.copy?.en || {};
  return {
    title: prefix ? t(`${prefix}Title`) : copy.title || project.slug,
    summary: prefix ? t(`${prefix}Summary`) : copy.summary,
    contribution: prefix ? t(`${prefix}Focus`) : copy.contribution,
    problem: prefix ? t(`${prefix}Problem`) : undefined,
    role: prefix ? t(`${prefix}Contribution`) : undefined,
    decisions: prefix ? t(`${prefix}Decision`) : undefined,
    body: contentText(project.directory, language),
  };
}
