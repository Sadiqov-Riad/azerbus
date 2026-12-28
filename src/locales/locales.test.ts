import { describe, expect, it } from 'vitest';
import { SUPPORTED_LANGUAGES, type Language } from '../lib/languages';
import az from './az.json';
import en from './en.json';
import ru from './ru.json';

interface Catalog {
  [key: string]: string | Catalog;
}

const CATALOGS: Record<Language, Catalog> = { en, ru, az };
const PLURAL_SUFFIX = /_(zero|one|two|few|many|other)$/;

/** Flattens a nested catalog into `a.b.c → text`. */
function flatten(catalog: Catalog, prefix = ''): Map<string, string> {
  const flat = new Map<string, string>();
  for (const [key, value] of Object.entries(catalog)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') flat.set(path, value);
    else for (const [nested, text] of flatten(value, path)) flat.set(nested, text);
  }
  return flat;
}

/** `tickets.count_one` and `tickets.count_few` both collapse to `tickets.count`. */
const baseKey = (key: string) => key.replace(PLURAL_SUFFIX, '');

/** base key → the plural suffixes present in a language (empty for ordinary keys). */
function group(language: Language): Map<string, { suffixes: Set<string>; texts: string[] }> {
  const groups = new Map<string, { suffixes: Set<string>; texts: string[] }>();
  for (const [key, text] of flatten(CATALOGS[language])) {
    const base = baseKey(key);
    const entry = groups.get(base) ?? { suffixes: new Set<string>(), texts: [] };
    const suffix = PLURAL_SUFFIX.exec(key)?.[1];
    if (suffix) entry.suffixes.add(suffix);
    entry.texts.push(text);
    groups.set(base, entry);
  }
  return groups;
}

const placeholders = (texts: string[]) =>
  [...new Set(texts.flatMap((text) => [...text.matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((match) => match[1])))].sort();

const tags = (texts: string[]) =>
  [...new Set(texts.flatMap((text) => [...text.matchAll(/<\/?(\w+)>/g)].map((match) => match[1])))].sort();

const english = group('en');
const others = SUPPORTED_LANGUAGES.filter((language) => language !== 'en');

describe.each(others)('%s translation', (language) => {
  const translated = group(language);

  it('has exactly the same keys as English', () => {
    expect([...translated.keys()].sort()).toEqual([...english.keys()].sort());
  });

  it('has every plural form the language needs', () => {
    const required = new Intl.PluralRules(language).resolvedOptions().pluralCategories.sort();
    for (const [key, { suffixes }] of translated) {
      if (suffixes.size > 0) expect([...suffixes].sort(), `plural forms of "${key}"`).toEqual(required);
    }
  });

  it('keeps the same {{placeholders}} as English', () => {
    for (const [key, { texts }] of translated) {
      expect(placeholders(texts), `placeholders of "${key}"`).toEqual(placeholders(english.get(key)?.texts ?? []));
    }
  });

  it('keeps the same <tags> as English', () => {
    for (const [key, { texts }] of translated) {
      expect(tags(texts), `tags of "${key}"`).toEqual(tags(english.get(key)?.texts ?? []));
    }
  });
});

describe('every catalog', () => {
  it.each(SUPPORTED_LANGUAGES)('%s has no empty strings', (language) => {
    for (const [key, text] of flatten(CATALOGS[language])) expect(text.trim(), key).not.toBe('');
  });
});
