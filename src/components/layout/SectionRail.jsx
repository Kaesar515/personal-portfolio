import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function SectionRail({ ids, labels, alwaysVisible = false }) {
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

  return <nav className="v2-timeline" aria-label={t('v2.timelineLabel')} data-visible={alwaysVisible || visible}
    style={{ '--v2-rail-active': active, '--v2-rail-count': ids.length }}>
    <span className="v2-timeline-current" aria-hidden="true" />
    {ids.map((id, i) => <a key={id} href={'#' + id} aria-current={i === active ? 'location' : undefined}>
      <span className="v2-timeline-label">{labels.sections?.[i] ?? t(labels + '.sections.' + i)}</span>
      <span className="v2-timeline-short-label">{labels.short?.[i] ?? t(labels + '.short.' + i)}</span>
    </a>)}
  </nav>;
}
