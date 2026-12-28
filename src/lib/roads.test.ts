import { describe, expect, it } from 'vitest';
import { CITY_IDS } from './cities';
import { distanceKm, roadRoute } from './roads';

describe('roads', () => {
  it('connect every pair of cities, equally far both ways', () => {
    for (const from of CITY_IDS) {
      for (const to of CITY_IDS) {
        if (from === to) continue;
        expect(distanceKm(from, to)).toBeGreaterThan(0);
        expect(distanceKm(from, to)).toBe(distanceKm(to, from));
      }
    }
  });

  // What OpenStreetMap's router gives for the fastest way by car.
  it.each([
    ['baku', 'sumqayit', 35],
    ['baku', 'ganja', 349],
    ['baku', 'quba', 170],
    ['baku', 'sheki', 290],
    ['baku', 'lankaran', 247],
    ['ganja', 'mingachevir', 77],
    ['ganja', 'lankaran', 403],
  ] as const)('are about as long as in reality from %s to %s', (from, to, km) => {
    expect(Math.abs(distanceKm(from, to) / km - 1)).toBeLessThan(0.05);
  });

  it('never jump: the next point of a route is always near', () => {
    for (const from of CITY_IDS) {
      for (const to of CITY_IDS) {
        const { points } = roadRoute(from, to);
        points.slice(1).forEach(([x, y], index) => {
          expect(Math.hypot(x - points[index][0], y - points[index][1])).toBeLessThan(60);
        });
      }
    }
  });

  it('avoid a detour: no way through a third city is shorter', () => {
    for (const a of CITY_IDS) for (const b of CITY_IDS) for (const c of CITY_IDS) {
      if (a === b || b === c || a === c) continue;
      expect(distanceKm(a, c)).toBeLessThanOrEqual(distanceKm(a, b) + distanceKm(b, c));
    }
  });
});
