import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { createBrowserRouter, matchRoutes, RouterProvider } from 'react-router-dom';
import App from './App';
import { setUpLanguage } from './i18n';
import './index.css';
import { detectLanguage } from './lib/languagePreference';
import { languageFromPath, localizedPath, type Language } from './lib/languages';
import { keepForOffline } from './lib/offline';
import { prefetchOnIntent, prefetchWhenIdle } from './lib/prefetch';
import { watchTheme } from './lib/theme';
import { routes } from './routes';

/** Tags that belong to one page (see PageMeta), as opposed to the icon or the viewport. */
const PAGE_TAGS = 'title, meta[name="description"], meta[name="robots"], meta[name^="twitter:"], meta[property], link[rel="canonical"], link[rel="alternate"]';

/** Hydration needs the code of the current page at hand; without it React would discard the finished HTML. */
async function loadCurrentPage(basename: string) {
  for (const { route } of matchRoutes(routes, window.location, basename) ?? []) {
    if (typeof route.lazy === 'function') Object.assign(route, await route.lazy(), { lazy: undefined });
  }
}

async function start(language: Language) {
  const basename = `/${language}`;
  const [, pageLoaded] = await Promise.all([
    setUpLanguage(language),
    // On failure the router tries again and shows its own error page.
    loadCurrentPage(basename).then(
      () => true,
      () => false,
    ),
  ]);

  const app = (
    <StrictMode>
      <App>
        <RouterProvider router={createBrowserRouter(routes, { basename })} />
      </App>
    </StrictMode>
  );

  // One HTML file answers every query string, so a page opened with one is rendered from scratch. So
  // are pages without HTML of their own: bookings and everything that does not exist.
  const root = document.getElementById('root')!;
  const { pathname, search } = window.location;
  if (pageLoaded && search === '' && root.dataset.page === pathname.replace(/\/$/, '')) {
    hydrateRoot(root, app);
  } else {
    document.head.querySelectorAll(PAGE_TAGS).forEach((tag) => tag.remove());
    document.documentElement.lang = language;
    delete root.dataset.renderedAt;
    delete document.documentElement.dataset.searching;
    createRoot(root).render(app);
  }

  prefetchOnIntent(routes, basename);
  await prefetchWhenIdle(routes, basename);
  // Vite serves the sources during development, and those change all the time.
  if (import.meta.env.PROD) await keepForOffline();
}

watchTheme();

const { pathname, search, hash } = window.location;
const language = languageFromPath(pathname);

if (language) void start(language);
// The bare domain, and links from before the languages had addresses of their own.
else window.location.replace(localizedPath(detectLanguage(), pathname) + search + hash);
