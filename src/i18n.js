import LanguageDetector from 'i18next-browser-languagedetector';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';
import { en, de } from 'virtual:portfolio-locales';

// A stable, synchronous translator per locale keeps the server and first paint identical.
function translator(lng, translation) {
  const instance = createInstance();
  instance.use(initReactI18next).init({
    lng, fallbackLng: 'en', initAsync: false,
    resources: { en: { translation: en }, [lng]: { translation } },
    interpolation: { escapeValue: false },
  });
  return instance;
}

export const languages = { en: translator('en', en), de: translator('de', de) };

// Only explicit selections are saved. A public, language-specific URL always wins.
const preference = new LanguageDetector(undefined, {
  order: ['localStorage', 'cookie'], caches: ['localStorage', 'cookie'],
});

export function rememberLanguage(language) {
  try { preference.cacheUserLanguage(language); } catch { /* Storage may be disabled. */ }
}

export function savedLanguage() {
  try { return preference.detect() === 'de' ? 'de' : 'en'; } catch { return 'en'; }
}
