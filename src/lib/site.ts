import { localizedPath, SUPPORTED_LANGUAGES, type Language } from './languages';
import { ROUTE_PAGES, routePath } from './routePages';

/** Where the site is published, without a trailing slash. Set in `vite.config.ts`. */
export const SITE_URL: string = import.meta.env.VITE_SITE_URL;
/** The only place with the name: texts use it as {{brand}}, the logo and the metadata import it. */
export const SITE_NAME = 'AzerBus';
export const SOURCE_URL = 'https://github.com/Sadiqov-Riad/bus-ticket';

export const AUTHOR = { name: 'Riad Sadiqov', url: 'https://github.com/Sadiqov-Riad' };

/** Pages meant for search engines. They exist in every language and are listed in the sitemap. */
export const PUBLIC_PATHS: readonly string[] = [
  '/',
  '/tickets',
  '/services',
  '/about',
  '/faq',
  '/privacy',
  '/terms',
  ...ROUTE_PAGES.map(routePath),
];

export function pageUrl(language: Language, path: string): string {
  return SITE_URL + localizedPath(language, path);
}

export interface Alternate {
  hrefLang: Language | 'x-default';
  href: string;
}

/**
 * Every language version of a page, for `hreflang`. Visitors with another language get the start page
 * that picks one for them, or the English version of an inner page.
 */
export function alternatesOf(path: string): Alternate[] {
  return [
    ...SUPPORTED_LANGUAGES.map((language) => ({ hrefLang: language, href: pageUrl(language, path) })),
    { hrefLang: 'x-default', href: path === '/' ? `${SITE_URL}/` : pageUrl('en', path) },
  ];
}
