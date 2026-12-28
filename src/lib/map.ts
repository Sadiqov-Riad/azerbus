import { CITY_IDS, COORDINATES, type CityId } from './cities';
import { ROADS } from './roadNetwork';
import { roadRoute, type RoadPoint } from './roads';

/**
 * Geometry of the route map. The map box is Azerbaijan with a small margin; everything is measured in
 * its units, so positions can also be turned into percentages for HTML placed on top of the drawing.
 */
export const MAP_WIDTH = 820;
export const MAP_HEIGHT = 630;

const WEST = 44.6;
const NORTH = 42;
const UNITS_PER_DEGREE = 170;
/** A degree of longitude is shorter than one of latitude; this is the ratio in the middle of the country. */
const LONGITUDE_RATIO = Math.cos((40.3 * Math.PI) / 180);

export interface Point {
  x: number;
  y: number;
}

/** Equirectangular projection – at this size the difference from a "real" one is invisible. */
export function project(lat: number, lon: number): Point {
  return { x: (lon - WEST) * LONGITUDE_RATIO * UNITS_PER_DEGREE, y: (NORTH - lat) * UNITS_PER_DEGREE };
}

export function cityPoint(city: CityId): Point {
  return project(...COORDINATES[city]);
}

const toPath = (points: readonly RoadPoint[]) => `M${points.map((point) => point.join(' ')).join('L')}`;

/** Every road the buses use, as one drawing. */
export const ROADS_PATH = ROADS.map(({ line }) => `M${line}`).join('');

const CITY_POINTS = CITY_IDS.map(cityPoint);
/** How far the label has to be from every city, or it would cover one. */
const LABEL_CLEARANCE = 24;
const clearance = ({ x, y }: Point) => Math.min(...CITY_POINTS.map((city) => Math.hypot(city.x - x, city.y - y)));

/**
 * The way by road between two cities, and where to put its label: a point in the middle part of the
 * route, as far as possible from any city. A route too short for a label gets none.
 */
export function routeLine(from: CityId, to: CityId): { path: string; label: Point | null } {
  const { points } = roadRoute(from, to);
  const lengths = points.map(([x, y], index) => (index ? Math.hypot(x - points[index - 1][0], y - points[index - 1][1]) : 0));
  const total = lengths.reduce((sum, length) => sum + length, 0);

  let travelled = 0;
  let label: Point | null = null;
  for (const [index, [x, y]] of points.entries()) {
    travelled += lengths[index];
    const share = travelled / total;
    if (share < 0.3 || share > 0.7) continue;
    if (!label || clearance({ x, y }) > clearance(label)) label = { x, y };
  }

  return { path: toPath(points), label: label && clearance(label) >= LABEL_CLEARANCE ? label : null };
}
