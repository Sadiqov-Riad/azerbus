import { preferredLanguage, type Language } from './languages';

const KEY = 'azerbus:language';

/** Keeps an explicit choice, so the next visit to the bare domain opens in the same language. */
export function rememberLanguage(language: Language): void {
  try {
    localStorage.setItem(KEY, language);
  } catch {
    /* storage unavailable – the browser's own language is used next time */
  }
}

/** An earlier choice first, then the languages of the browser. */
export function detectLanguage(): Language {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {
    /* storage unavailable */
  }
  return preferredLanguage([saved, ...navigator.languages]);
}
