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
