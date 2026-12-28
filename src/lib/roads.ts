import type { CityId } from './cities';
import { ROADS, type Junction } from './roadNetwork';

type Place = CityId | Junction;
export type RoadPoint = readonly [x: number, y: number];

export interface RoadRoute {
  km: number;
  /** The way along the roads, from the first city to the second. */
  points: readonly RoadPoint[];
}

interface Way {
  to: Place;
  km: number;
  points: readonly RoadPoint[];
}

function parseLine(line: string): RoadPoint[] {
  const numbers = line.split(' ').map(Number);
  return Array.from({ length: numbers.length / 2 }, (_, index) => [numbers[index * 2], numbers[index * 2 + 1]]);
}

/** Every road can be driven both ways, so it is listed under both of its ends. */
const WAYS = new Map<Place, Way[]>();
for (const { ends, km, line } of ROADS) {
  const [a, b] = ends;
  const points = parseLine(line);
  WAYS.set(a, [...(WAYS.get(a) ?? []), { to: b, km, points }]);
  WAYS.set(b, [...(WAYS.get(b) ?? []), { to: a, km, points: [...points].reverse() }]);
}

/** Dijkstra's algorithm. With some thirty places a plain scan is quicker than a priority queue. */
function shortestWay(from: CityId, to: CityId): RoadRoute {
  const reached = new Map<Place, RoadRoute>([[from, { km: 0, points: [] }]]);
  const done = new Set<Place>();

  for (;;) {
    let place: Place | undefined;
    for (const [candidate, { km }] of reached) {
      if (!done.has(candidate) && (place === undefined || km < reached.get(place)!.km)) place = candidate;
    }
    if (place === undefined) throw new Error(`No road from ${from} to ${to}`);

    const soFar = reached.get(place)!;
    if (place === to) return soFar;
    done.add(place);

    for (const way of WAYS.get(place) ?? []) {
      const km = soFar.km + way.km;
      // The first point of a road repeats the last one of the road before it.
      if (km < (reached.get(way.to)?.km ?? Infinity)) {
        reached.set(way.to, { km, points: [...soFar.points, ...way.points.slice(soFar.points.length ? 1 : 0)] });
      }
    }
  }
}

const routes = new Map<string, RoadRoute>();

/** The shortest way by road between two cities. */
export function roadRoute(from: CityId, to: CityId): RoadRoute {
  const key = `${from}-${to}`;
  let route = routes.get(key);
  if (!route) {
    route = shortestWay(from, to);
    routes.set(key, route);
  }
  return route;
}

/** Distance by road between two cities, in whole kilometres. */
export const distanceKm = (from: CityId, to: CityId) => roadRoute(from, to).km;
