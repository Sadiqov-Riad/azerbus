import { matchRoutes, type RouteObject } from 'react-router-dom';

/** The way of a purchase, and what a traveller needs without a connection: the ticket. */
const LIKELY_NEXT = ['/tickets', '/booking/next', '/booking/confirmed/next', '/account'];

/** Loads the code of a page. The browser keeps modules, so asking twice costs nothing. */
export async function prefetchPage(routes: RouteObject[], pathname: string, basename: string): Promise<void> {
  const matches = matchRoutes(routes, pathname, basename) ?? [];
  // A failure is not worth reporting: the real navigation tries again and shows the error page.
  await Promise.allSettled(matches.map(({ route }) => (typeof route.lazy === 'function' ? route.lazy() : undefined)));
}

/** Loads a page as soon as somebody points at its link, which is usually 100–300 ms before the click. */
export function prefetchOnIntent(routes: RouteObject[], basename: string): void {
  const onIntent = ({ target }: Event) => {
    const link = target instanceof Element ? target.closest<HTMLAnchorElement>('a[href]') : null;
    if (link && link.origin === window.location.origin) void prefetchPage(routes, link.pathname, basename);
  };
  for (const type of ['pointerover', 'touchstart', 'focusin']) {
    document.addEventListener(type, onIntent, { passive: true });
  }
}

/** Loads the likely next pages while nothing else is going on, unless the visitor saves data. */
export function prefetchWhenIdle(routes: RouteObject[], basename: string): Promise<void> {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData) return Promise.resolve();

  return new Promise((resolve) => {
    const start = () =>
      void Promise.all(LIKELY_NEXT.map((path) => prefetchPage(routes, basename + path, basename))).then(() => resolve());
    // Safari has no requestIdleCallback.
    if ('requestIdleCallback' in window) window.requestIdleCallback(start, { timeout: 5000 });
    else setTimeout(start, 2000);
  });
}
