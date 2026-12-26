import { contentAssets, contentEntries, contentText } from './content';

const videos = import.meta.glob('../content/projects/*/*.mp4', { eager: true, import: 'default' });

export const baseProjects = contentEntries('projects').map(({ entry, directory, slug }) => {
  const imageUrl = name => contentAssets[directory + '/' + name];
  return {
    ...entry, directory, slug,
    icon: entry.icon?.startsWith('/') ? entry.icon : imageUrl(entry.icon),
    image: imageUrl(entry.image),
    video: videos[directory + '/' + entry.video],
    images: entry.images.map(imageUrl).filter(Boolean),
  };
}).sort((a, b) => (a.featuredOrder ?? Infinity) - (b.featuredOrder ?? Infinity));

export function projectText(project, language) {
  const copy = project.copy[language] || project.copy.en;
  return { ...copy, body: contentText(project.directory, language) };
}
