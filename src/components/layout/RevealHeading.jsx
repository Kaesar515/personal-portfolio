import { useLayoutEffect, useRef } from 'react';

const Segmenter = globalThis.Intl?.Segmenter;
const segmenter = Segmenter ? new Segmenter(undefined, { granularity: 'grapheme' }) : null;

export default function RevealHeading({ as = 'h2', text, accentSuffix = '', className = '', appearOnLoad = as === 'h1', ...props }) {
  const Heading = as;
  const heading = useRef(null);
  const review = import.meta.env.MODE === 'review';
  const words = text.split(/(\s+)/u);
  const letters = words.map(word => segmenter ? [...segmenter.segment(word)].map(item => item.segment) : [...word]);
  const count = letters.reduce((total, word) => total + (/^\s*$/u.test(word.join('')) ? 0 : word.length), 0);
  const stagger = Math.min(36, 290 / Math.max(1, count - 1));
  const accentStart = accentSuffix ? text.length - accentSuffix.length : text.length;
  let offset = 0;
  let index = 0;

  useLayoutEffect(() => {
    const element = heading.current;
    const reveal = () => { element.dataset.revealState = review ? 'review' : 'visible'; };
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!review && preference.matches) {
      element.dataset.revealState = 'ready';
      return;
    }
    if (appearOnLoad || !('IntersectionObserver' in window)) {
      reveal();
      return;
    }

    delete element.dataset.revealState;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      reveal();
      observer.disconnect();
    }, { rootMargin: '0px 0px -16px 0px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, [appearOnLoad, review]);

  return <Heading ref={heading} {...props} className={`v2-reveal ${className}`} aria-label={text} data-preview-animation={review ? '' : undefined}>
    <span aria-hidden="true">{words.map((word, wordIndex) => {
      if (/^\s*$/u.test(word)) {
        offset += word.length;
        return word;
      }
      return <span className="v2-reveal-word" key={wordIndex}>{letters[wordIndex].map((letter, letterIndex) => {
        const accent = offset >= accentStart;
        offset += letter.length;
        const delay = `${Math.round(index++ * stagger)}ms`;
        return <span key={letterIndex} className={`v2-reveal-letter${accent ? ' v2-reveal-accent' : ''}`} style={{ '--v2-letter-delay': delay }}>{letter}</span>;
      })}</span>;
    })}</span>
  </Heading>;
}
