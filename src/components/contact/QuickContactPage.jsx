import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import logo from '../../assets/images/profile/logo.jpg';

export default function QuickContactPage() {
  const { t } = useTranslation();
  const linkClass = 'flex items-center justify-center w-full px-6 py-4 bg-gray-800 border border-gray-700 rounded-md text-white hover:text-[#00e1ff] hover:bg-gray-700 transition-colors duration-300 focus:outline-hidden focus:ring-2 focus:ring-cyan-500';
  return (
    <div className="min-h-screen py-24 sm:py-32">
      <div className="max-w-lg mx-auto px-4 sm:px-6">
        <div className="bg-gray-900/50 backdrop-blur-3xl rounded-lg p-8 border border-gray-800 text-center">
          <img src={logo} alt="Ali Ajib" className="w-24 h-24 rounded-full border-2 border-cyan-500/30 object-cover mx-auto mb-6" />
          <h1 className="text-3xl font-bold text-white mb-2">Ali Ajib</h1>
          <p className="text-[#00e1ff] text-lg mb-8">{t('quickContact.title')}</p>
          <div className="space-y-4">
            <a className={linkClass} href="https://www.linkedin.com/in/ali-ajib-5a5b5c/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a className={linkClass} href="https://github.com/Kaesar515" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a className={linkClass} href="mailto:contact@aliajib.com">{t('quickContact.email')}</a>
          </div>
          <Link to="/" className="inline-block mt-8 text-gray-300 hover:text-cyan-400 underline">{t('quickContact.back')}</Link>
        </div>
      </div>
    </div>
  );
}
