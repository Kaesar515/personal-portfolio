import { languageFor, localPath, pagePath } from '../../lib/paths';
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export const links = [
  { path: '/', section: 'home', label: 'home' },
  { path: '/projects', section: 'projects', label: 'projects' },
  { path: '/about', section: 'about', label: 'about' },
  { path: '/writing', section: 'writing', label: 'writing' },
  { path: '/contact', section: 'contact', label: 'contact' },
];

const localControls = 'form, input, select, textarea, label, [contenteditable], .v2-carousel, [role="dialog"]';
const edgeInset = 28;
const swipeDistance = 48;
const swipeHorizontalRatio = 1.3;
const swipeZoomLimit = 1.05;

export function usePhoneSwipe(main) {
  const location = useLocation();
  const pathname = pagePath(location.pathname);
  const language = languageFor(location);
  const navigate = useNavigate();

  useEffect(() => {
    const currentPath = pathname.replace(/\/+$/, '') || '/';
    const current = links.findIndex(({ path }) => path === currentPath);
    if (current < 0) return;

    const element = main.current;
    const phone = window.matchMedia('(max-width: 700px), (max-width: 1024px) and (max-height: 500px) and (orientation: landscape) and (pointer: coarse)');
    const canSwipe = () => phone.matches && (window.visualViewport?.scale ?? 1) <= swipeZoomLimit;
    const listeners = new AbortController();
    const options = { passive: true, signal: listeners.signal };
    let start;

    element.addEventListener('touchstart', event => {
      start = undefined;
      if (!canSwipe() || event.touches.length !== 1 || event.target.closest?.(localControls)) return;
      const { clientX: x, clientY: y } = event.touches[0];
      if (x < edgeInset || x > window.innerWidth - edgeInset) return;
      start = { x, y, scrollY: window.scrollY };
    }, options);

    element.addEventListener('touchcancel', () => { start = undefined; }, options);

    element.addEventListener('touchend', event => {
      const origin = start;
      start = undefined;
      const touch = event.changedTouches[0];
      if (!origin || !touch || event.defaultPrevented || event.touches.length || !canSwipe()
        || Math.abs(window.scrollY - origin.scrollY) > 10 || window.getSelection()?.isCollapsed === false) return;
      const horizontal = touch.clientX - origin.x;
      const vertical = Math.abs(touch.clientY - origin.y);
      if (Math.abs(horizontal) < swipeDistance || Math.abs(horizontal) < vertical * swipeHorizontalRatio) return;
      const step = horizontal < 0 ? 1 : -1;
      const next = links[current + step];
      if (!next) return;
      // A completed swipe from a link or button should not also activate it.
      if (event.cancelable) event.preventDefault();
      navigate(localPath(next.path, language));
    }, { signal: listeners.signal });

    return () => listeners.abort();
  }, [main, navigate, pathname, language]);
}
