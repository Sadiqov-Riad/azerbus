import { describe, expect, it } from 'vitest';
import { CITY_IDS } from './cities';
import { cityPoint, MAP_HEIGHT, MAP_WIDTH, routeLine, type Point } from './map';
import { COUNTRY_PATH } from './mapOutline';
import { roadRoute } from './roads';

const rings = COUNTRY_PATH.split('Z')
  .filter(Boolean)
  .map((ring) =>
    ring
      .slice(1)
      .split('L')
      .map((pair) => pair.split(' ').map(Number)),
  );

/** Ray casting: a point is inside when a line to infinity crosses the outline an odd number of times. */
function insideCountry({ x, y }: Point): boolean {
  return rings.some((ring) => {
    let inside = false;
    ring.forEach(([x1, y1], index) => {
      const [x2, y2] = ring[(index + 1) % ring.length];
      if (y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1) inside = !inside;
    });
    return inside;
  });
}

describe('route map', () => {
  // Guards the generated outline and the projection against drifting apart.
  it.each(CITY_IDS)('places %s inside the country', (city) => {
    expect(insideCountry(cityPoint(city))).toBe(true);
  });

  it('fits the whole country into the map box', () => {
    for (const [x, y] of rings.flat()) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(MAP_WIDTH);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(MAP_HEIGHT);
    }
  });

  it('labels a long route, but leaves out a label that would cover a city', () => {
    expect(routeLine('baku', 'ganja').label).not.toBeNull();
    expect(routeLine('baku', 'sumqayit').label).toBeNull();
  });

  it('starts and ends every route at its cities, on land all the way', () => {
    for (const from of CITY_IDS) {
      for (const to of CITY_IDS) {
        if (from === to) continue;
        const points = roadRoute(from, to).points.map(([x, y]) => ({ x, y }));
        for (const [point, city] of [[points[0], from], [points.at(-1)!, to]] as const) {
          expect(Math.hypot(point.x - cityPoint(city).x, point.y - cityPoint(city).y)).toBeLessThan(0.2);
        }
        for (const point of points) expect(insideCountry(point), `${from}-${to} at ${point.x} ${point.y}`).toBe(true);
        expect(routeLine(from, to).label).toEqual(routeLine(to, from).label);
      }
    }
  });
});
