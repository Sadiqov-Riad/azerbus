import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PAGES, renderPage, renderRobots, renderSitemap, renderStartPage, type RenderedPage } from './entry-server';
import { localizedPath, SUPPORTED_LANGUAGES } from './lib/languages';
import { pageUrl, PUBLIC_PATHS, SITE_URL } from './lib/site';

const count = (text: string, pattern: RegExp) => text.match(pattern)?.length ?? 0;

/** The picture of a link preview, as a path in `public/`. */
const shareImage = (head: string) => /property="og:image" content="([^"]+)"/.exec(head)?.[1].replace(SITE_URL, 'public');

describe('prerendered pages', async () => {
  const pages: (RenderedPage & (typeof PAGES)[number])[] = [];
  // One after another, like in the build: the active language is shared.
  for (const { language, path } of PAGES) pages.push({ language, path, ...(await renderPage(language, path)) });

  const isPublic = ({ path }: { path: string }) => PUBLIC_PATHS.includes(path);

  it.each(pages)('$language $path has one main heading and no untranslated text', ({ body }) => {
    expect(count(body, /<h1[ >]/g)).toBe(1);
    // A missing translation shows up as its key, e.g. "routePage.fares.title".
    expect(body.match(/>[a-z]\w*(\.\w+)+</gi) ?? []).toEqual([]);
    expect(body).not.toContain('{{');
  });

  it.each(pages.filter(isPublic))('$language $path names itself as canonical and links its translations', ({ language, path, head }) => {
    expect(head).toContain(`<link rel="canonical" href="${pageUrl(language, path)}"/>`);
    expect(count(head, /rel="alternate"/g)).toBe(4);
    expect(head).not.toContain('noindex');
    expect(shareImage(head)).toBe(`public/og-${language}.jpg`);
  });

  it('have titles and descriptions of their own, short enough for search results', () => {
    for (const pattern of [/<title>([^<]+)</, /name="description" content="([^"]+)"/]) {
      const texts = pages.filter(isPublic).map(({ head }) => pattern.exec(head)?.[1] ?? '');
      expect(texts).not.toContain('');
      expect(new Set(texts).size).toBe(texts.length);
      expect(texts.filter((text) => text.length > (pattern.source.startsWith('<title>') ? 80 : 180))).toEqual([]);
    }
  });

  it('keep the personal account out of search engines', () => {
    const accounts = pages.filter((page) => !isPublic(page));
    expect(accounts).toHaveLength(3);
    for (const { head } of accounts) expect(head).toContain('content="noindex"');
  });

  it('only link to pages that exist', () => {
    const known = new Set(PAGES.map(({ language, path }) => localizedPath(language, path)));
    const links = pages.flatMap(({ body }) => [...body.matchAll(/href="(\/(?:en|ru|az)[^"?#]*)/g)].map(([, href]) => href));
    expect([...new Set(links)].filter((href) => !known.has(href))).toEqual([]);
  });

  it('contain the answers of the FAQ even while they are closed', async () => {
    const { body } = await renderPage('en', '/faq');
    expect(count(body, /role="region"/g)).toBeGreaterThan(3);
  });
});

it('the start page links to every language', () => {
  const { head, body } = renderStartPage();
  expect(head).toContain(`hrefLang="x-default" href="${SITE_URL}/"`);
  for (const href of ['/en', '/ru', '/az']) expect(body).toContain(`href="${href}"`);
});

it('every link preview has its picture', () => {
  // The bare domain is the address people share most.
  expect(shareImage(renderStartPage().head)).toBe('public/og-en.jpg');
  for (const language of SUPPORTED_LANGUAGES) expect(existsSync(`public/og-${language}.jpg`)).toBe(true);
});

it('the sitemap lists every public page in every language once', () => {
  const addresses = [...renderSitemap().matchAll(/<loc>([^<]+)</g)].map(([, address]) => address);
  expect(new Set(addresses).size).toBe(addresses.length);
  expect(addresses).toHaveLength(PUBLIC_PATHS.length * 3);
  expect(addresses).toContain(pageUrl('ru', '/routes/baku-ganja'));
});

it('robots.txt points to the sitemap', () => {
  expect(renderRobots()).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
});
