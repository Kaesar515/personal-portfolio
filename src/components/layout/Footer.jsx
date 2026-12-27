import { useEffect, useState } from 'react';
import ActionIcon from './ActionIcon';
import { Link } from './SiteLink';
import { Trans, useTranslation } from 'react-i18next';

export default function Footer() {
  const { t } = useTranslation();
  // Hydrate the build year first, even if a cached page crosses New Year.
  const [year, setYear] = useState(() => {
    const saved = typeof document !== 'undefined' && document.querySelector('.v2-footer')?.dataset.year;
    return Number(saved) || new Date().getFullYear();
  });
  useEffect(() => setYear(new Date().getFullYear()), []);
  return (
    <footer className="v2-footer" data-year={year}>
      <div className="v2-footer-inner">
        <p><Trans i18nKey="footer.copyright" values={{ year }} components={{ 1: <span /> }} /></p>
        <nav aria-label={t('v2.footerLinks', { defaultValue: 'Footer links' })}>
          <Link to="/quick-contact">{t('quickContact.title')}</Link>
          <Link to="/privacy">{t('legal.privacyLink')}</Link>
          <Link to="/impressum">{t('legal.impressumLink')}</Link>
          <a href="https://github.com/Kaesar515" target="_blank" rel="noopener noreferrer"><ActionIcon name="github" size={15} /> GitHub</a>
          <a href="https://www.linkedin.com/in/ali-ajib-5a5b5c/" target="_blank" rel="noopener noreferrer"><ActionIcon name="linkedin" size={14} /> LinkedIn</a>
        </nav>
      </div>
    </footer>
  );
}
