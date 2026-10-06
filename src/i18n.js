import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import HttpApi from 'i18next-http-backend'; // Loads translations via http
import LanguageDetector from 'i18next-browser-languagedetector'; // Keep detector

i18n
  .use(HttpApi) // Use backend to load translations
  .use(LanguageDetector) // Keep detector
  .use(initReactI18next) // Passes i18n down to react-i18next
  .init({
    supportedLngs: ['en', 'de'],
    fallbackLng: 'en',
    load: 'languageOnly',
    // debug: true, // Set to false in production
    detection: {
      order: ['localStorage', 'cookie', 'htmlTag'], 
      caches: ['localStorage', 'cookie'],
    },
    backend: {
      loadPath: '/locales/{{lng}}/translation.json', // Path to translation files
    },
    react: {
      useSuspense: true, // Set to true if using Suspense
    },
  });

const updateDocumentLanguage = () => {
  document.documentElement.lang = i18n.resolvedLanguage || i18n.language || 'en';
};
i18n.on('initialized', updateDocumentLanguage);
i18n.on('languageChanged', updateDocumentLanguage);
if (i18n.isInitialized) updateDocumentLanguage();

export default i18n;
