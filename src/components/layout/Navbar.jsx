import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from './SiteLink';
import { localPath, pagePath } from '../../lib/paths';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { rememberLanguage } from '../../i18n';
import { links } from './navigation';

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const pathname = pagePath(location.pathname);
  const navigate = useNavigate();
  function switchLanguage(language) {
    rememberLanguage(language);
    navigate({ pathname: localPath(pathname, language), search: location.search, hash: location.hash },
      { state: { language }, preventScrollReset: true });
  }
  const header = useRef(null);
  const selectedAnchor = useRef(null);
  const lastAnchorY = useRef(null);
  const [active, setActive] = useState('home');
  const [railVisible, setRailVisible] = useState(false);

  useEffect(() => {
    const element = header.current;
    const sync = () => document.documentElement.style.setProperty('--v2-header-height', `${element.offsetHeight}px`);
    const resize = new ResizeObserver(sync);
    resize.observe(element);
    sync();
    return () => resize.disconnect();
  }, []);

  useEffect(() => {
    if (pathname !== '/') return;
    let pending = 0;
    let lastY = window.scrollY;
    let movingUp = false;
    let railShown = false;
    const compactRail = matchMedia('(max-width: 899px)');
    const sections = links.map(({ section }) => ({
      section,
      heading: document.getElementById(section)?.querySelector('h1, h2'),
    })).filter(item => item.heading);
    const work = document.getElementById('work');
    const readAnchor = () => links.find(item => `#${item.section}` === window.location.hash)?.section || null;
    selectedAnchor.current = readAnchor();
    lastAnchorY.current = null;
    const update = () => {
      pending = 0;
      const { scrollY, innerHeight } = window;
      if (scrollY !== lastY) movingUp = scrollY < lastY;
      lastY = scrollY;
      if (lastAnchorY.current !== null && Math.abs(scrollY - lastAnchorY.current) > 5) selectedAnchor.current = null;
      const marker = Math.min(window.innerHeight * .55, 500);
      // Separate upward and downward boundaries so a small reversal cannot flicker the marker.
      const readingLine = compactRail.matches
        ? Math.max(header.current.offsetHeight + 66, innerHeight * .4)
        : innerHeight / 2;
      const activeMarker = readingLine + (movingUp ? 9 : -9);
      const current = sections.findLast(({ heading }) => heading.getBoundingClientRect().top <= activeMarker);
      const reachedEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      if (scrollY <= 64 || !work) railShown = false;
      else if (movingUp && work.getBoundingClientRect().top > marker - 90) railShown = false;
      else if (!movingUp && work.getBoundingClientRect().top <= marker) railShown = true;
      const activeSection = current?.section || 'home';
      const observed = reachedEnd && scrollY > 0 ? 'contact' : railShown && activeSection === 'home' ? 'projects' : activeSection;
      setActive(railShown && selectedAnchor.current ? selectedAnchor.current : observed);
      setRailVisible(railShown);
    };
    const requestUpdate = () => { if (!pending) pending = requestAnimationFrame(update); };
    const resumeScrollTracking = () => { selectedAnchor.current = null; lastAnchorY.current = null; requestUpdate(); };
    const handleHash = () => { selectedAnchor.current = readAnchor(); lastAnchorY.current = null; requestUpdate(); };
    const settleAnchor = () => { if (selectedAnchor.current) lastAnchorY.current = window.scrollY; };
    const handleKey = event => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)
        && !event.target.closest?.('button, a, input, select, textarea')) resumeScrollTracking();
    };
    addEventListener('scroll', requestUpdate, { passive: true });
    addEventListener('resize', requestUpdate);
    addEventListener('hashchange', handleHash);
    addEventListener('wheel', resumeScrollTracking, { passive: true });
    addEventListener('touchmove', resumeScrollTracking, { passive: true });
    addEventListener('keydown', handleKey);
    document.addEventListener('scrollend', settleAnchor);
    update();
    return () => {
      removeEventListener('scroll', requestUpdate);
      removeEventListener('resize', requestUpdate);
      removeEventListener('hashchange', handleHash);
      removeEventListener('wheel', resumeScrollTracking);
      removeEventListener('touchmove', resumeScrollTracking);
      removeEventListener('keydown', handleKey);
      document.removeEventListener('scrollend', settleAnchor);
      cancelAnimationFrame(pending);
    };
  }, [pathname]);

  return (
    <>
      <header className="v2-header" ref={header}>
        <div className="v2-header-inner">
          <Link className="v2-brand" to="/" aria-label={t('nav.home')}>
            <img src="/portfolio-mark.webp" className="v2-brand-monogram" alt="" width="34" height="30" />
            <span>Ali Ajib</span>
          </Link>
          <nav className="v2-primary-nav" aria-label={t('v2.navigation', { defaultValue: 'Main navigation' })}>
            {links.map(({ path, label }) => <NavLink key={path} to={path} end={path === '/'}>{t(`nav.${label}`)}</NavLink>)}
          </nav>
          <div className="v2-language">
            <label className="sr-only" htmlFor="site-language">{t('v2.language', { defaultValue: 'Language' })}</label>
            <select id="site-language" value={i18n.resolvedLanguage || 'en'} onChange={event => switchLanguage(event.target.value)}>
              <option value="en" lang="en">EN</option><option value="de" lang="de">DE</option>
            </select>
          </div>
        </div>
      </header>
      {pathname === '/' && (
          <nav className="v2-timeline" data-visible={railVisible} inert={railVisible ? undefined : ''} aria-label={t('v2.timelineLabel')}
            style={{ '--v2-rail-active': links.findIndex(item => item.section === active) }}>
            <span className="v2-timeline-current" aria-hidden="true" />
            {links.map(({ section, label }) => <a key={section} href={`#${section}`} aria-current={active === section ? 'location' : undefined} onClick={() => {
              selectedAnchor.current = section;
              lastAnchorY.current = null;
              setActive(section);
            }}>
              <span className="v2-timeline-label">{t(`v2.timeline${label[0].toUpperCase()}${label.slice(1)}`)}</span>
              <span className="v2-timeline-short-label">{t(`nav.${label}`)}</span>
            </a>)}
          </nav>
      )}
    </>
  );
}
