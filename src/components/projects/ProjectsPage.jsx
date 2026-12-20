import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { baseProjects, projectText } from '../../data/projectsData';
import RevealHeading from '../layout/RevealHeading';
import { usePointerScroll } from '../layout/pointerScroll';

function ProjectCard({ project }) {
  const [imageIndex, setImageIndex] = useState(0);
  const { t, i18n } = useTranslation();
  const { title, summary, contribution } = projectText(project, i18n.resolvedLanguage, t);
  const images = project.images.length ? project.images : project.image ? [project.image] : [];
  const path = `/projects/${project.slug}`;
  const changeImage = step => setImageIndex(index => (index + step + images.length) % images.length);

  return <article className="v2-surface v2-project-card">
    {images.length > 0 && <div className="v2-project-media">
      <img src={images[imageIndex]} loading="lazy" alt={t('projects.screenshotAlt', { title, number: imageIndex + 1 })} />
      {images.length > 1 && <>
        <button type="button" className="v2-media-prev" aria-label={t('projects.prevImageAria')} onClick={() => changeImage(-1)}>‹</button>
        <button type="button" className="v2-media-next" aria-label={t('projects.nextImageAria')} onClick={() => changeImage(1)}>›</button>
      </>}
    </div>}
    <div className="v2-card-copy">
      <p className="v2-eyebrow">{t(`v2.${project.category}`, { defaultValue: project.category })}</p>
      <h3><Link className="v2-card-project-link" to={path}>{title}</Link></h3>
      <p>{summary}</p>
      {contribution && <p><strong>{t('v2.contributionLabel')}</strong> {contribution}</p>}
      <ul className="v2-tags">{project.technologies.slice(0, 4).map(tool => <li key={tool}>{tool}</li>)}</ul>
      <div className="v2-card-actions">
        {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">{t('v2.viewCode')} ↗</a>}
        <Link to={path}>{t('v2.readProject')} →</Link>
      </div>
    </div>
  </article>;
}

export function FeaturedWork() {
  const { t } = useTranslation();
  const track = useRef(null);
  const pointer = usePointerScroll(track, 'x', '.v2-project-card');
  const [edges, setEdges] = useState({ previous: false, next: false });
  const featured = baseProjects.filter(project => Number.isFinite(project.featuredOrder)).sort((left, right) => left.featuredOrder - right.featuredOrder);
  const review = import.meta.env.MODE === 'review';
  const exampleProjects = review ? featured.slice(0, 2) : [];

  function updateEdges() {
    const row = track.current;
    if (!row) return;
    const previous = row.scrollLeft > 2;
    const next = row.scrollLeft + row.clientWidth < row.scrollWidth - 2;
    setEdges(current => current.previous === previous && current.next === next ? current : { previous, next });
  }

  useEffect(() => {
    const row = track.current;
    if (!row) return;
    const resize = new ResizeObserver(updateEdges);
    resize.observe(row);
    updateEdges();
    return () => resize.disconnect();
  }, []);

  function browse(direction) {
    pointer.stop();
    const row = track.current;
    const [first, second] = row.children;
    if (!second) return;
    const width = second.offsetLeft - first.offsetLeft;
    row.scrollBy({
      left: direction * width,
      behavior: !review && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  function arrow(direction, enabled) {
    const previous = direction < 0;
    return <div className={`v2-featured-edge v2-featured-edge--${previous ? 'previous' : 'next'}`}>
      <button type="button" className="v2-featured-arrow"
        data-featured-previous={previous ? '' : undefined} data-featured-next={previous ? undefined : ''}
        aria-label={t(previous ? 'v2.previousItem' : 'v2.nextItem')} disabled={!enabled}
        onClick={() => browse(direction)}>{previous ? '‹' : '›'}</button>
    </div>;
  }

  return <section id="projects" className="v2-home-section">
    <div id="work" className="v2-section-heading" data-fabric-text>
      <div><RevealHeading text={t('v2.selected')} /><p>{t('v2.selectedIntro')}</p></div>
      <Link className="v2-text-link" to="/projects">{t('v2.allProjects')} →</Link>
    </div>
    {featured.length > 0 && <div className="v2-carousel" role="region" aria-label={t('v2.browseProjects')} tabIndex={0}
      onPointerMove={pointer.move} onPointerLeave={pointer.leave} onWheel={pointer.stop} onKeyDown={event => {
      if (event.target !== event.currentTarget || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      browse(event.key === 'ArrowRight' ? 1 : -1);
    }}>
      {arrow(-1, edges.previous)}
      <div className="v2-featured-track" data-neighbors={featured.length + exampleProjects.length > 2 ? '' : undefined} ref={track} onScroll={updateEdges}>
        {featured.map(project => <ProjectCard key={project.slug} project={project} />)}
        {exampleProjects.map((project, index) => <article key={`preview-${project.slug}`} className="v2-surface v2-project-card" data-review-card>
          {project.image && <div className="v2-project-media"><img src={project.image} alt="" loading="lazy" /></div>}
          <div className="v2-card-copy"><p className="v2-eyebrow">{t('v2.reviewCard')}</p><h3>{t('v2.reviewCard')} {index + 1}</h3></div>
        </article>)}
      </div>
      {arrow(1, edges.next)}
    </div>}
  </section>;
}

export default function ProjectsPage() {
  const { t } = useTranslation();
  return <section className="v2-page">
    <div className="v2-page-heading" data-fabric-text><RevealHeading as="h1" text={t('v2.projectsTitle')} /><p>{t('v2.projectsIntro')}</p></div>
    <div className="v2-projects-grid">{baseProjects.map(project => <ProjectCard key={project.slug} project={project} />)}</div>
  </section>;
}
