import { describe, expect, it } from 'vitest';
import { POPULAR_ROUTES } from './cities';
import { parseRouteSlug, relatedRoutes, ROUTE_PAGES, routePath } from './routePages';

describe('route pages', () => {
  it('exist once each, for every popular route and its way back', () => {
    const paths = ROUTE_PAGES.map(routePath);
    expect(new Set(paths).size).toBe(paths.length);
    for (const { from, to } of POPULAR_ROUTES) {
      expect(paths).toContain(`/routes/${from}-${to}`);
      expect(paths).toContain(`/routes/${to}-${from}`);
    }
  });

  it('are found by their slug', () => {
    expect(parseRouteSlug('baku-ganja')).toEqual({ from: 'baku', to: 'ganja' });
  });

  it('do not exist for unknown, incomplete or uncovered routes', () => {
    for (const slug of ['', 'baku', 'baku-baku', 'baku-paris', 'baku-ganja-quba', 'sheki-quba']) {
      expect(parseRouteSlug(slug), slug).toBeNull();
    }
  });

  it('suggest the way back first and never the route itself', () => {
    const related = relatedRoutes({ from: 'baku', to: 'ganja' });
    expect(related[0]).toEqual({ from: 'ganja', to: 'baku' });
    expect(related).not.toContainEqual({ from: 'baku', to: 'ganja' });
    for (const pair of ROUTE_PAGES) expect(relatedRoutes(pair), routePath(pair)).toHaveLength(5);
  });
});
