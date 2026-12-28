import { isCityId, type CityId } from './cities';
import { addDays, parseISODate, todayISO } from './dates';

export const MAX_PASSENGERS = 6;

export interface SearchQuery {
  from: CityId | '';
  to: CityId | '';
  /** `YYYY-MM-DD`, never in the past. */
  date: string;
  passengers: number;
}

export function defaultDate(today: string = todayISO()): string {
  return addDays(today, 1);
}

export function parsePassengers(value: string | null): number {
  const count = Number(value);
  return Number.isInteger(count) && count >= 1 && count <= MAX_PASSENGERS ? count : 1;
}

/** Reads the search from the URL, discarding anything invalid instead of trusting it. */
export function parseSearchParams(params: URLSearchParams, today: string = todayISO()): SearchQuery {
  const from = params.get('from');
  const to = params.get('to');
  const date = params.get('date');

  return {
    from: isCityId(from) ? from : '',
    to: isCityId(to) ? to : '',
    date: date && parseISODate(date) && date >= today ? date : defaultDate(today),
    passengers: parsePassengers(params.get('passengers')),
  };
}

export function buildSearchUrl(query: { from: CityId; to: CityId; date?: string; passengers?: number }): string {
  const params = new URLSearchParams({ from: query.from, to: query.to });
  if (query.date) params.set('date', query.date);
  if (query.passengers && query.passengers > 1) params.set('passengers', String(query.passengers));
  return `/tickets?${params}`;
}
