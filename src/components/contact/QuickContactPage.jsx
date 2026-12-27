import ActionIcon from '../layout/ActionIcon';
import { Link } from '../layout/SiteLink';
import { useTranslation } from 'react-i18next';
import RevealHeading from '../layout/RevealHeading';

export default function QuickContactPage() {
  const { t } = useTranslation();
  return (
    <section className="quick-contact v2-surface" aria-label={t('quickContact.title')}>
      <header>
        <img src="/portfolio-mark.webp" alt="" width="78" height="52" />
        <RevealHeading as="h1" text="Ali Ajib" />
      </header>
      <img className="v2-quick-qr" src="/quick-contact-qr.svg" alt={t('v2.qrLabel')} width="287" height="287" />
      <div className="quick-actions">
        <a className="v2-button" href="https://www.linkedin.com/in/ali-ajib-5a5b5c/" target="_blank" rel="noopener noreferrer"><ActionIcon name="linkedin" />LinkedIn</a>
        <a className="v2-button" href="https://github.com/Kaesar515" target="_blank" rel="noopener noreferrer"><ActionIcon name="github" />GitHub</a>
        <a className="v2-button" href="mailto:contact@aliajib.com"><ActionIcon name="email" />{t('quickContact.email')}</a>
        <Link className="v2-button" to="/"><ActionIcon name="globe" />{t('quickContact.website')}</Link>
      </div>
    </section>
  );
}
