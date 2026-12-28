import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import { SUPPORTED_LANGUAGES } from './lib/languages';
import az from './locales/az.json';
import en from './locales/en.json';
import ru from './locales/ru.json';

// Keep <html lang> in sync for screen readers, hyphenation and search engines.
const syncHtmlLang = () => {
  document.documentElement.lang = i18n.resolvedLanguage ?? 'en';
};

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      ru: { translation: ru },
      az: { translation: az },
    },
    supportedLngs: SUPPORTED_LANGUAGES,
    // "en-US", "ru-RU", "az-AZ" … resolve to the base language instead of falling through to English.
    nonExplicitSupportedLngs: true,
    load: 'languageOnly',
    fallbackLng: 'en',
    interpolation: { escapeValue: false }, // React already escapes
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'bakubus:language',
      caches: ['localStorage'],
    },
  })
  .then(syncHtmlLang);

i18n.on('languageChanged', syncHtmlLang);

export default i18n;
