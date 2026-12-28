/**
 * Cities on the map. Names are translated under `cities.*` in the locale files,
 * so only ids and coordinates live here. The roads between them are in `roads.ts`.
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

/** Also used to place the cities on the route map. */
export const COORDINATES: Record<CityId, readonly [lat: number, lon: number]> = {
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

export function isCityId(value: unknown): value is CityId {
  return typeof value === 'string' && (CITY_IDS as readonly string[]).includes(value);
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
