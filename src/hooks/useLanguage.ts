import { useTranslation } from 'react-i18next';
import { isLanguage, type Language } from '../lib/languages';

/** The active UI language, always one of the supported codes (never "en-US"). */
export function useLanguage() {
  const { i18n } = useTranslation();
  const language: Language = isLanguage(i18n.resolvedLanguage) ? i18n.resolvedLanguage : 'en';

  return {
    language,
    setLanguage: (next: Language) => {
      void i18n.changeLanguage(next);
    },
  };
}
