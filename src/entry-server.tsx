import { StrictMode } from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from 'react-router-dom';
import App from './App';
import ShellSkeleton from './components/layout/ShellSkeleton';
import { setUpLanguage } from './i18n';
import { localizedPath, SUPPORTED_LANGUAGES, type Language } from './lib/languages';
import { alternatesOf, PUBLIC_PATHS, SITE_URL } from './lib/site';
import LanguageChoice from './pages/LanguageChoice';
import { routes } from './routes';

/**
 * Turns pages into HTML at build time (see `scripts/prerender.mjs`), so search engines, link previews
 * and slow phones get the content without waiting for JavaScript.
 */

export { SITE_NAME } from './lib/site';

export interface RenderedPage {
  /** `<title>`, `<meta>` and `<link>` elements. */
  head: string;
  body: string;
}

/** React writes the tags that belong to `<head>` before everything else. */
function splitHead(markup: string): RenderedPage {
  const head = /^(?:<title>[^<]*<\/title>|<(?:meta|link)\b[^>]*>)*/.exec(markup)?.[0] ?? '';
  return { head, body: markup.slice(head.length) };
}

export async function renderPage(language: Language, path: string): Promise<RenderedPage> {
  await setUpLanguage(language);

  const handler = createStaticHandler(routes, { basename: `/${language}` });
  const context = await handler.query(new Request(`http://localhost${localizedPath(language, path)}`));
  if (context instanceof Response) throw new Error(`${language} ${path} redirects instead of rendering`);

  return splitHead(
    renderToString(
      <StrictMode>
        <App>
          <StaticRouterProvider router={createStaticRouter(handler.dataRoutes, context)} context={context} hydrate={false} />
        </App>
      </StrictMode>,
    ),
  );
}

/** The bare domain: links to the languages for crawlers; people are sent on to their own. */
export function renderStartPage(): RenderedPage {
  return splitHead(renderToStaticMarkup(<LanguageChoice />));
}

/** For addresses without HTML of their own: the outline of a booking, or of any other page. */
export const renderShell = (kind: 'booking' | 'other'): string => renderToStaticMarkup(<ShellSkeleton pathname={`/${kind}`} />);

/** The account page is prerendered as well, but it is not for search engines. */
export const PAGES = SUPPORTED_LANGUAGES.flatMap((language) => [...PUBLIC_PATHS, '/account'].map((path) => ({ language, path })));

export function renderSitemap(): string {
  const urls = PUBLIC_PATHS.flatMap((path) => {
    const alternates = alternatesOf(path);
    const links = alternates.map(({ hrefLang, href }) => `<xhtml:link rel="alternate" hreflang="${hrefLang}" href="${href}"/>`).join('');
    return alternates.filter(({ hrefLang }) => hrefLang !== 'x-default').map(({ href }) => `<url><loc>${href}</loc>${links}</url>`);
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
}

export function renderRobots(): string {
  // Every date and filter makes another search address. The route pages hold what is worth finding.
  return `User-agent: *
Disallow: /*/tickets?

Sitemap: ${SITE_URL}/sitemap.xml
`;
}
