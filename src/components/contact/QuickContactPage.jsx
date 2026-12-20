import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import RevealHeading from '../layout/RevealHeading';

export default function QuickContactPage() {
  const { t } = useTranslation();
  const linkClass = 'flex items-center justify-center w-full px-6 py-4 bg-gray-800 border border-gray-700 rounded-md text-white hover:text-[#00e1ff] hover:bg-gray-700 transition-colors duration-300 focus:outline-hidden focus:ring-2 focus:ring-cyan-500';
  return (
    <div className="min-h-screen py-24 sm:py-32">
      <div className="max-w-lg mx-auto px-4 sm:px-6">
        <div className="v2-surface p-8 text-center">
          <img src="/portfolio-mark.webp" alt="" width="60" height="60" className="rounded-xl mx-auto mb-6" />
          <RevealHeading as="h1" className="text-3xl font-bold text-white mb-2" text="Ali Ajib" />
          <p className="text-[#00e1ff] text-lg mb-8">{t('quickContact.title')}</p>
          <div className="space-y-4">
            <a className={linkClass} href="https://www.linkedin.com/in/ali-ajib-5a5b5c/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a className={linkClass} href="https://github.com/Kaesar515" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a className={linkClass} href="mailto:contact@aliajib.com">{t('quickContact.email')}</a>
          </div>
          <figure className="v2-quick-qr">
            <img src="/quick-contact-qr.svg" alt={t('v2.qrLabel')} width="148" height="148" />
            <figcaption>{t('quickContact.qrCaption')}</figcaption>
          </figure>
          <Link to="/" className="inline-block mt-8 text-gray-300 hover:text-cyan-400 underline">{t('quickContact.back')}</Link>
        </div>
      </div>
    </div>
  );
}
