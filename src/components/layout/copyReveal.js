import { useLayoutEffect } from 'react';

const copy = 'p, ul:not(.v2-writing-list), ol, dl, h2:not(.v2-reveal), h3, h4, blockquote, address';
const excluded = 'form, [role="alert"], [role="status"], [role="dialog"], [hidden], [aria-hidden="true"]';

export function useCopyReveal(main, pathname, review) {
  useLayoutEffect(() => {
    if ((!review && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      || !('IntersectionObserver' in window)) return;

    const root = main.current;
    const pending = new Set();
    const observer = new IntersectionObserver(entries => {
      let delay = 0;
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.style.setProperty('--v2-copy-delay', `${delay}ms`);
        target.dataset.copyReveal = 'entered';
        observer.unobserve(target);
        delay = Math.min(delay + 32, 128);
      }
    }, { rootMargin: '0px 0px -14px 0px' });

    const scan = () => {
      for (const element of root.querySelectorAll(copy)) {
        if (pending.has(element) || element.closest(excluded)
          || element.parentElement.closest('ul:not(.v2-writing-list), ol, dl, blockquote, address')) continue;
        pending.add(element);
        element.dataset.copyReveal = 'waiting';
        observer.observe(element);
      }
      for (const element of pending) {
        if (root.contains(element)) continue;
        observer.unobserve(element);
        pending.delete(element);
      }
    };

    const changed = new MutationObserver(scan);
    changed.observe(root, { subtree: true, childList: true });
    scan();
    return () => {
      observer.disconnect();
      changed.disconnect();
      for (const element of pending) {
        delete element.dataset.copyReveal;
        element.style.removeProperty('--v2-copy-delay');
      }
    };
  }, [main, pathname, review]);
}
