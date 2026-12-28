import { describe, expect, it } from 'vitest';
import { languageFromPath, localizedPath, preferredLanguage } from './languages';

describe('languageFromPath', () => {
  it('reads the language from the first part of the address', () => {
    expect(languageFromPath('/ru')).toBe('ru');
    expect(languageFromPath('/az/routes/baku-ganja')).toBe('az');
  });

  it('is null for addresses without a supported language', () => {
    for (const path of ['/', '/tickets', '/de/tickets', '/rus']) expect(languageFromPath(path)).toBeNull();
  });
});

it('localizedPath leaves no trailing slash on the home page', () => {
  expect(localizedPath('ru', '/')).toBe('/ru');
  expect(localizedPath('ru', '/faq')).toBe('/ru/faq');
});

describe('preferredLanguage', () => {
  it('takes the first supported one, ignoring the region', () => {
    expect(preferredLanguage([null, 'de-DE', 'ru-RU', 'en'])).toBe('ru');
  });

  it('falls back to English', () => {
    expect(preferredLanguage([undefined, 'fr'])).toBe('en');
  });
});
