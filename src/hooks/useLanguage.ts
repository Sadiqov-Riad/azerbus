import { useTranslation } from 'react-i18next';
import { isLanguage, type Language } from '../lib/languages';

/** The language of the current address. */
export function useLanguage(): Language {
  const { i18n } = useTranslation();
  return isLanguage(i18n.language) ? i18n.language : 'en';
}
