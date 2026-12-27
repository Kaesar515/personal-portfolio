import ActionIcon from './components/layout/ActionIcon';
import { Route, Routes, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { flushSync } from 'react-dom';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation, I18nextProvider } from 'react-i18next';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HomePage from './components/home/HomePage';
import ProjectsPage from './components/projects/ProjectsPage';
import ProjectDetailPage from './components/projects/ProjectDetailPage';
import AboutPage from './components/about/AboutPage';
import ContactPage from './components/contact/ContactPage';
import WritingPage from './components/writing/WritingPage';
import PortfolioFabric from './components/layout/background/PortfolioFabric';
import ImpressumPage from './components/legal/ImpressumPage';
import PrivacyPage from './components/legal/PrivacyPage';
import QuickContactPage from './components/contact/QuickContactPage';
import { Link } from './components/layout/SiteLink';
import { languages, savedLanguage } from './i18n';
import { languageFor, pagePath, legalPaths } from './lib/paths';
import { updateHead } from './lib/metadata';
import { useCopyReveal } from './components/layout/copyReveal';
import { usePhoneSwipe } from './components/layout/navigation';
import RevealHeading from './components/layout/RevealHeading';
import './App.css';
import './PortfolioV2.css';

const scrollPositions = new Map();
const motionPreference = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function usePageTransition() {
  const navigate = useNavigate();
  const { key } = useLocation();
  const { i18n } = useTranslation();
  const active = useRef(null);
  const sequence = useRef(0);

  return event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
      || typeof document.startViewTransition !== 'function') return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const current = new URL(window.location.href);
    const destination = new URL(link.href, current);
    if (destination.origin !== current.origin || destination.pathname === current.pathname) return;

    event.preventDefault();
    scrollPositions.set(key, window.scrollY);
    const request = ++sequence.current;
    active.current?.skipTransition();
    const root = document.documentElement;
    root.classList.add('v2-route-dissolve');
    const change = document.startViewTransition(() => {
      if (sequence.current !== request || window.location.href !== current.href) return;
      flushSync(() => navigate(`${destination.pathname}${destination.search}${destination.hash}`,
        { state: legalPaths.includes(destination.pathname) ? { language: i18n.resolvedLanguage } : null }));
    });
    active.current = change;
    // Superseded navigations can reject ready before a snapshot is captured.
    change.ready.catch(() => {});
    const reset = () => {
      if (active.current !== change) return;
      active.current = null;
      root.classList.remove('v2-route-dissolve');
    };
    change.finished.then(reset, reset);
  };
}

function RouteScroll({ main }) {
  const location = useLocation();
  const { key, hash } = location;
  const pathname = pagePath(location.pathname);
  const action = useNavigationType();
  const lastPath = useRef(pathname);

  useLayoutEffect(() => {
    if ('scrollRestoration' in history) {
      const previous = history.scrollRestoration;
      history.scrollRestoration = 'manual';
      return () => { history.scrollRestoration = previous; };
    }
  }, []);

  useLayoutEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    const changedPage = lastPath.current !== pathname;
    if (!changedPage && location.state?.language && !hash && action !== 'POP') {
      scrollPositions.set(key, window.scrollY);
    } else if (action === 'POP' && scrollPositions.has(key)) {
      window.scrollTo({ top: scrollPositions.get(key), behavior: 'instant' });
    } else if (target) {
      target.scrollIntoView({ behavior: changedPage || motionPreference() ? 'instant' : 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    const content = main.current;
    if (changedPage && action !== 'POP') content?.focus({ preventScroll: true });
    lastPath.current = pathname;
    const arrival = changedPage && !document.documentElement.classList.contains('v2-route-dissolve')
      ? content?.animate?.([{ opacity: .76 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' })
      : null;
    // Track scroll while this page is mounted. The next page can clamp scroll
    // before React runs cleanup, so reading it there loses the old position.
    const rememberScroll = () => scrollPositions.set(key, window.scrollY);
    rememberScroll();
    window.addEventListener('scroll', rememberScroll, { passive: true });
    return () => {
      arrival?.cancel();
      window.removeEventListener('scroll', rememberScroll);
    };
  }, [action, hash, key, main, pathname, location.state]);
  return null;
}

function MissingPage() {
  const { t } = useTranslation();
  return <section className="v2-page v2-reading" data-fabric-text>
    <RevealHeading as="h1" text={t('v2.notFound')} />
    <p>{t('v2.notFoundIntro')}</p>
    <Link className="v2-text-link" to="/">{t('v2.backHome')} <ActionIcon name="right" /></Link>
  </section>;
}

function AppContent({ language }) {
  const { t } = useTranslation();
  const location = useLocation();
  const pathname = pagePath(location.pathname);
  const main = useRef(null);
  const transitionPage = usePageTransition();
  const projectSlug = pathname.startsWith('/projects/') ? pathname.split('/')[2] : null;
  useLayoutEffect(() => { main.current.parentElement.dataset.interactive = ''; }, []);
  useCopyReveal(main, pathname);
  usePhoneSwipe(main);

  useEffect(() => updateHead(location, language), [location, language]);

  return (
    <div className="v2-app" onClickCapture={transitionPage}>
      <PortfolioFabric homeOpening={pathname === '/'} />
      <a href="#main-content" className="v2-skip">{t('v2.skip', { defaultValue: 'Skip to content' })}</a>
      <Navbar />
      <main ref={main} id="main-content" tabIndex={-1}>
        <Routes>
          <Route path="/impressum" element={<div className="v2-legacy-page"><ImpressumPage /></div>} />
          <Route path="/privacy" element={<div className="v2-legacy-page"><PrivacyPage /></div>} />
          <Route path="de?">
            <Route index element={<HomePage />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="writing" element={<WritingPage />} />
            <Route path="writing/:slug" element={<WritingPage />} />
            <Route path="contact" element={<div className="v2-legacy-page v2-contact-page"><ContactPage /></div>} />
            <Route path="quick-contact" element={<div className="v2-legacy-page"><QuickContactPage /></div>} />
            <Route path="projects/:slug" element={<div className="v2-legacy-page"><ProjectDetailPage key={projectSlug} /></div>} />
          </Route>
          <Route path="*" element={<MissingPage />} />
        </Routes>
      </main>
      <RouteScroll main={main} />
      <Footer />
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const [sharedLanguage, setSharedLanguage] = useState('en');
  const shared = legalPaths.includes(location.pathname) ||
    (location.pathname === '/quick-contact' && location.key === 'default');

  // Shared links hydrate in their build language before restoring a visitor's choice.
  useLayoutEffect(() => {
    if (shared) setSharedLanguage(location.state?.language || savedLanguage());
  }, [shared, location.state]);

  const language = shared ? sharedLanguage : languageFor(location);
  return <I18nextProvider i18n={languages[language]}><AppContent language={language} /></I18nextProvider>;
}
