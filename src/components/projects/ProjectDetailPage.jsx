import ActionIcon from '../layout/ActionIcon';
import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { createPortal } from 'react-dom';
import { baseProjects, projectText } from '../../data/projectsData';
import ContentText from '../writing/ContentText';
import RevealHeading from '../layout/RevealHeading';

// Lightbox Component
const Lightbox = ({ images, captions, currentIndex, onClose, onNext, onPrev }) => {
  const { t } = useTranslation();
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  // Keep the focus lifecycle stable while arrow navigation changes callback identities.
  const actions = useRef({ onClose, onNext, onPrev });
  useEffect(() => { actions.current = { onClose, onNext, onPrev }; });
  useEffect(() => {
    const previousFocus = document.activeElement;
    const background = document.querySelector('#root > div');
    const previousInert = background?.inert;
    // The viewer is rendered through a portal, outside the inert page content.
    if (background) background.inert = true;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') { event.preventDefault(); actions.current.onClose(); }
      if (event.key === 'ArrowRight') { event.preventDefault(); actions.current.onNext(); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); actions.current.onPrev(); }
      if (event.key === 'Tab') {
        const controls = [...dialogRef.current.querySelectorAll('button')];
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && (document.activeElement === first || !dialogRef.current.contains(document.activeElement))) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current.contains(document.activeElement))) {
          event.preventDefault(); first.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (background) background.inert = previousInert;
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, []);

  return (
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={t('projectDetail.galleryLabel')} className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 backdrop-blur-3xl" onClick={onClose}>
      <button ref={closeRef} type="button" aria-label={t('projectDetail.closeGallery')} className="absolute z-10 top-4 right-4 text-white hover:text-[#00e1ff] transition-colors" onClick={onClose}>
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
      </button>
      <button type="button" aria-label={t('projects.prevImageAria')} className="absolute z-10 left-4 text-white hover:text-[#00e1ff] transition-colors" onClick={(e) => { e.stopPropagation(); onPrev(); }}>
        <ActionIcon name="previous" size={40} />
      </button>
      <div className="relative max-w-7xl max-h-[90vh] w-full px-4" onClick={(e) => e.stopPropagation()}>
        <img src={images[currentIndex]} alt={captions[currentIndex] || t('projectDetail.screenshotAlt', { number: currentIndex + 1 })} className="w-full h-full object-contain max-h-[90vh] rounded-lg shadow-2xl shadow-[#00e1ff]/20" />
      </div>
      <button type="button" aria-label={t('projects.nextImageAria')} className="absolute z-10 right-4 text-white hover:text-[#00e1ff] transition-colors" onClick={(e) => { e.stopPropagation(); onNext(); }}>
        <ActionIcon name="next" size={40} />
      </button>
    </div>
  );
};


const sectionIds = ['overview', 'idea', 'media', 'approach', 'results'];

function ProjectRail({ ids }) {
  const { t } = useTranslation();
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const sections = ids.map(id => document.getElementById(id));
    let target;
    const update = () => {
      const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
      const index = sections.findLastIndex(section => section.getBoundingClientRect().top <= window.innerHeight * .35);
      // Several headings can share the same final scroll position on short pages.
      if (target && Math.abs(window.scrollY - target.y) > 4) target = null;
      setActive(target ? target.index : bottom ? ids.length - 1 : Math.max(0, index));
      setVisible(window.scrollY > 50);
    };
    const followAnchor = () => {
      const index = ids.indexOf(window.location.hash.slice(1));
      target = index < 0 ? null : { index, y: window.scrollY };
      update();
    };
    followAnchor();
    window.addEventListener('hashchange', followAnchor);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('hashchange', followAnchor);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [ids]);

  return <nav className="v2-timeline" aria-label={t('v2.timelineLabel')} data-visible={visible}
    style={{ '--v2-rail-active': active }}>
    <span className="v2-timeline-current" aria-hidden="true" />
    {ids.map((id, i) => <a key={id} href={'#' + id} aria-current={i === active ? 'location' : undefined}>
      <span className="v2-timeline-label">{t('projectStory.sections.' + i)}</span>
      <span className="v2-timeline-short-label">{t('projectStory.short.' + i)}</span>
    </a>)}
  </nav>;
}

function Demo({ video, poster }) {
  const { t } = useTranslation();
  const player = useRef(null);
  const [started, setStarted] = useState(false);
  const start = () => {
    player.current.focus();
    player.current.play().catch(() => setStarted(true));
  };
  return <figure className="story-film">
    <h2>{t('projectStory.film')}</h2>
    <p>{t('projectStory.demo')}</p>
    <div className="story-player">
      <video ref={player} controls={started} playsInline preload="none" poster={poster} src={video}
        onPlay={() => setStarted(true)} onEnded={() => setStarted(false)}
        tabIndex={started ? 0 : -1} aria-label={t('projectStory.film')} aria-describedby="video-summary" />
      {!started && <button className="story-play" type="button" onClick={start}>
        <span><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"><path fill="currentColor" d="M5 3v18l15-9z"/></svg>
          {t('projectStory.play')}</span>
      </button>}
    </div>
    <figcaption id="video-summary">{t('projectStory.description')} <a href={video} className="v2-text-link">{t('projectStory.open')} <ActionIcon name="external" /></a></figcaption>
  </figure>;
}

function Gallery({ project, captions }) {
  const { t } = useTranslation();
  const [index, setIndex] = useState(null);
  const { images, video } = project;
  const step = delta => setIndex(current => (current + delta + images.length) % images.length);
  if (!images.length && !video) return null;
  return <section id="media" className="story-media v2-surface" aria-label={t('projectDetail.galleryLabel')}>
    {video && <Demo video={video} poster={images[0]} />}
    <div className="story-images" data-shape={project.galleryShape}>
      {images.map((image, i) => <figure key={image}>
        <button type="button" onClick={() => setIndex(i)} aria-label={t('projectDetail.openScreenshot', { number: i + 1 })}>
          <img loading="lazy" decoding="async" src={image} alt={captions[i]} />
        </button>
        <figcaption>{captions[i]}</figcaption>
      </figure>)}
    </div>
    {index !== null && createPortal(
      <Lightbox images={images} captions={captions} currentIndex={index}
        onClose={() => setIndex(null)} onNext={() => step(1)} onPrev={() => step(-1)} />, document.body
    )}
  </section>;
}

function ProjectNav({ previous, next, language }) {
  const { t } = useTranslation();
  const neighbor = (project, direction) => project && (
    <Link className={'v2-button story-' + direction} to={'/projects/' + project.slug}
      aria-label={t('projectStory.' + direction) + ' · ' + projectText(project, language).title}>
      {direction === 'previous' && <ActionIcon name="left" />}
      <span className="story-project-name">{projectText(project, language).title}</span>
      <span className="story-direction">{t('projectStory.' + direction)}</span>
      {direction === 'next' && <ActionIcon name="right" />}
    </Link>
  );
  return <nav className="story-nav" aria-label={t('v2.projects')}>
    {neighbor(previous, 'previous')}
    <Link className="v2-button story-index" to="/projects">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
        {[1,9].flatMap(x => [1,9].map(y => <rect key={x+'-'+y} x={x} y={y} width="6" height="6" rx="1"/>))}
      </svg>
      {t('v2.allProjects')}
    </Link>
    {neighbor(next, 'next')}
  </nav>;
}

function Benchmark({ rows, language }) {
  const { t } = useTranslation();
  const max = Math.max(...rows.flatMap(row => row.times));
  return <figure className="story-chart">
    <h3>{t('projectStory.timing')}</h3>
    {rows.map(row => <div key={row.en}>
      <strong>{row[language]}</strong>
      {row.times.map((time, i) => {
        const faster = time < row.times[1 - i];
        return <div className="story-measure" data-faster={faster} key={i}>
          <span>{i === 0 ? 'iSearch' : t('projectStory.windows')}</span>
          <span className="story-scale" aria-hidden="true"><span style={{width: time / max * 100 + '%'}} /></span>
          {faster && <span className="story-faster">
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path d="m3 8 3.2 3.2L13 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {t('projectStory.faster')}
          </span>}
          <span className="story-time">{time.toLocaleString(language, { minimumFractionDigits: 2 })} ms</span>
        </div>;
      })}
    </div>)}
    <figcaption>{t('projectStory.scope')}</figcaption>
  </figure>;
}

function Results({ source, project, language }) {
  // The comparison belongs just after the finding, before the next subheading.
  const split = project.benchmark ? source.indexOf('\n### ') : -1;
  return <>
    <ContentText source={split < 0 ? source : source.slice(0, split)} />
    {project.benchmark && <Benchmark rows={project.benchmark} language={language} />}
    {split >= 0 && <ContentText source={source.slice(split)} />}
  </>;
}

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage === 'de' ? 'de' : 'en';
  const index = baseProjects.findIndex(project => project.slug === slug);
  const project = baseProjects[index];
  if (!project) return <div className="v2-page">
    <Link to="/projects" className="v2-button">{t('v2.allProjects')}</Link>
    <h1>{t('projectDetail.notFound')}</h1>
  </div>;

  const { title, summary, captions, body } = projectText(project, language);
  const [opening, ...parts] = body.replaceAll('\r\n', '\n').split(/\n(?=## )/).map(part => part.trim());
  return <article className="v2-page story">
    {parts.length === 2 && project.images.length > 0 && <ProjectRail ids={sectionIds} />}
    <header id="overview">
      <div className="story-heading">
        <div className="story-title">
          {project.icon && <img className="project-icon" data-project={project.slug} src={project.icon} alt="" width="40" height="40" />}
          <RevealHeading as="h1" text={title} data-fabric-text />
        </div>
        <span className="project-badge">{t('projectStory.' + project.category)}</span>
      </div>
      <div className="story-body v2-surface">
        <p className="story-lead">{summary}</p>
        <ul className="v2-tags">{project.technologies.map(tech => <li key={tech}>{tech}</li>)}</ul>
        <section id="idea"><ContentText source={opening} /></section>
      </div>
    </header>
    <Gallery project={project} captions={captions || []} />
    <div className="story-body v2-surface">
      {parts.map((part, i) => <section key={i} id={sectionIds[i + 3]}>
        {i === 1 ? <Results source={part} project={project} language={language} /> : <ContentText source={part} />}
      </section>)}
      <footer className="story-more">
        <h2>{t('projectStory.more')}</h2>
        <div className="story-actions">
          {project.links?.map(link => link.href.startsWith('/')
            ? <Link className="v2-button" key={link.href} to={link.href}>{link[language]} <ActionIcon name="right" /></Link>
            : <a className="v2-button" key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">
              {link.href.startsWith('https://play.google.com/')
                ? <><ActionIcon name="playStore" />{link[language]}</>
                : <>{link[language]} <ActionIcon name="external" /></>}
            </a>)}
          {project.githubUrl && <a className="v2-button" href={project.githubUrl} target="_blank" rel="noopener noreferrer"><ActionIcon name="github" />{t('v2.viewCode')}</a>}
        </div>
      </footer>
    </div>
    <ProjectNav previous={baseProjects[index - 1]} next={baseProjects[index + 1]} language={language} />
  </article>;
}
