import { CITY_IDS, isCityId, POPULAR_ROUTES, type CityId } from './cities';

export interface RoutePair {
  from: CityId;
  to: CityId;
}

const pairs: RoutePair[] = [
  ...CITY_IDS.filter((city) => city !== 'baku').flatMap((city): RoutePair[] => [
    { from: 'baku', to: city },
    { from: city, to: 'baku' },
  ]),
  ...POPULAR_ROUTES.flatMap(({ from, to }): RoutePair[] => [
    { from, to },
    { from: to, to: from },
  ]),
];

export function routePath({ from, to }: RoutePair): string {
  return `/routes/${from}-${to}`;
}

/**
 * Routes with a page of their own: everything to and from Baku, and the popular ones both ways. The
 * remaining pairs are found through the search. Pages for all 90 would differ only in their numbers,
 * which search engines treat as filler.
 */
export const ROUTE_PAGES: readonly RoutePair[] = [...new Map(pairs.map((pair) => [routePath(pair), pair])).values()];

/** `baku-ganja` → its cities; null when that route has no page. */
export function parseRouteSlug(slug: string): RoutePair | null {
  const [from, to] = slug.split('-');
  if (!isCityId(from) || !isCityId(to)) return null;
  return ROUTE_PAGES.find((pair) => pair.from === from && pair.to === to && routePath(pair) === `/routes/${slug}`) ?? null;
}

/** What to offer next: the way back, then routes from the same city, to the same city, and any others. */
export function relatedRoutes({ from, to }: RoutePair, count = 5): RoutePair[] {
  const distance = (pair: RoutePair) => {
    if (pair.from === to && pair.to === from) return 0;
    if (pair.from === from) return 1;
    return pair.to === to ? 2 : 3;
  };
  return ROUTE_PAGES.filter((pair) => pair.from !== from || pair.to !== to)
    .sort((a, b) => distance(a) - distance(b))
    .slice(0, count);
}
