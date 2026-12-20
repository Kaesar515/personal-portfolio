import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

let dismissedThisLoad = false;

export default function ScrollCue() {
  const { t } = useTranslation();
  const [dismissed, setDismissed] = useState(() => dismissedThisLoad);

  useEffect(() => {
    if (dismissed) return;
    const dismissOnScroll = () => {
      if (window.scrollY <= 0) return;
      dismissedThisLoad = true;
      setDismissed(true);
    };
    window.addEventListener('scroll', dismissOnScroll, { passive: true });
    dismissOnScroll();
    return () => window.removeEventListener('scroll', dismissOnScroll);
  }, [dismissed]);

  return <div className="v2-scroll-cue" data-visible={!dismissed} aria-hidden={dismissed}>
    <span className="v2-scroll-cue-light" aria-hidden="true" />
    <span>{t('v2.scrollHint')}</span>
  </div>;
}
