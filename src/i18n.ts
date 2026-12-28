import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import type { Language } from './lib/languages';
import { SITE_NAME } from './lib/site';

// Each catalogue is a separate chunk: visitors download only the language of the address they opened.
const CATALOGUES = {
  en: () => import('./locales/en.json'),
  ru: () => import('./locales/ru.json'),
  az: () => import('./locales/az.json'),
} satisfies Record<Language, unknown>;

/** Loads a language and makes it the active one. */
export async function setUpLanguage(language: Language): Promise<void> {
  const { default: translation } = await CATALOGUES[language]();

  if (i18n.isInitialized) {
    i18n.addResourceBundle(language, 'translation', translation);
    await i18n.changeLanguage(language);
    return;
  }

  await i18n.use(initReactI18next).init({
    lng: language,
    resources: { [language]: { translation } },
    // No fallback is needed: a test makes sure that every catalogue has every key.
    fallbackLng: false,
    interpolation: {
      escapeValue: false, // React already escapes
      defaultVariables: { brand: SITE_NAME },
    },
  });
}
