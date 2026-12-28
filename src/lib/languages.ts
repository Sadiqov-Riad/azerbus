export const SUPPORTED_LANGUAGES = ['en', 'ru', 'az'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

/** Language and region, for link previews. */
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

/** The language is the first part of every address: `/ru/tickets` → `ru`. */
export function languageFromPath(pathname: string): Language | null {
  const first = pathname.split('/')[1];
  return isLanguage(first) ? first : null;
}

/** `localizedPath('ru', '/tickets')` → `/ru/tickets`, `localizedPath('ru', '/')` → `/ru`. */
export function localizedPath(language: Language, path: string): string {
  return `/${language}${path === '/' ? '' : path}`;
}

/** The first supported language among a visitor's preferences, most wanted first ("ru-RU" counts as `ru`). */
export function preferredLanguage(preferences: readonly (string | null | undefined)[]): Language {
  return preferences.map((tag) => tag?.split('-')[0].toLowerCase()).find(isLanguage) ?? 'en';
}
