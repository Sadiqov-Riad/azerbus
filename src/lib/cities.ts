/**
 * Cities served by BakuBus. Names are translated under `cities.*` in the locale files,
 * so only ids and coordinates live here. Distances are derived from the coordinates,
 * which keeps prices and travel times consistent in both directions.
 */

export const CITY_IDS = [
  'baku',
  'sumqayit',
  'ganja',
  'quba',
  'mingachevir',
  'sheki',
  'lankaran',
  'shamakhi',
  'gabala',
  'shirvan',
] as const;

export type CityId = (typeof CITY_IDS)[number];

const COORDINATES: Record<CityId, readonly [lat: number, lon: number]> = {
  baku: [40.4093, 49.8671],
  sumqayit: [40.5897, 49.6686],
  ganja: [40.6828, 46.3606],
  quba: [41.3611, 48.5134],
  mingachevir: [40.7703, 47.0496],
  sheki: [41.1919, 47.1706],
  lankaran: [38.7543, 48.8511],
  shamakhi: [40.6319, 48.6414],
  gabala: [40.9814, 47.8458],
  shirvan: [39.9314, 48.9206],
};

/** Roads are longer than the straight line between two cities. */
const ROAD_FACTOR = 1.25;
const EARTH_RADIUS_KM = 6371;

export function isCityId(value: unknown): value is CityId {
  return typeof value === 'string' && (CITY_IDS as readonly string[]).includes(value);
}

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** Approximate road distance between two cities, in whole kilometres. */
export function distanceKm(a: CityId, b: CityId): number {
  const [lat1, lon1] = COORDINATES[a];
  const [lat2, lon2] = COORDINATES[b];
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
  const straight = 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
  return Math.max(5, Math.round(straight * ROAD_FACTOR));
}

/** Connections shown on the home page and in the footer. */
export const POPULAR_ROUTES: ReadonlyArray<{ from: CityId; to: CityId }> = [
  { from: 'baku', to: 'sumqayit' },
  { from: 'baku', to: 'ganja' },
  { from: 'baku', to: 'quba' },
  { from: 'baku', to: 'sheki' },
  { from: 'baku', to: 'lankaran' },
  { from: 'ganja', to: 'mingachevir' },
];
