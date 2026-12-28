export const SUPPORTED_LANGUAGES = ['en', 'ru', 'az'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

/** BCP 47 tags used for Intl formatting (day-month order, decimal comma, …). */
export const LOCALE_TAGS: Record<Language, string> = {
  en: 'en-GB',
  ru: 'ru-RU',
  az: 'az-AZ',
};

/** Each language is named in itself, so people can find theirs whatever the current UI language is. */
export const LANGUAGE_NAMES: Record<Language, string> = {
  en: 'English',
  ru: 'Русский',
  az: 'Azərbaycanca',
};

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}
