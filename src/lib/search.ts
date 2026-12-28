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

/** Reads the search from the URL, discarding anything invalid instead of trusting it. */
export function parseSearchParams(params: URLSearchParams, today: string = todayISO()): SearchQuery {
  const from = params.get('from');
  const to = params.get('to');
  const date = params.get('date');
  const passengers = Number(params.get('passengers'));

  return {
    from: isCityId(from) ? from : '',
    to: isCityId(to) ? to : '',
    date: date && parseISODate(date) && date >= today ? date : defaultDate(today),
    passengers: Number.isInteger(passengers) && passengers >= 1 && passengers <= MAX_PASSENGERS ? passengers : 1,
  };
}

export function buildSearchUrl(query: { from: CityId; to: CityId; date?: string; passengers?: number }): string {
  const params = new URLSearchParams({ from: query.from, to: query.to });
  if (query.date) params.set('date', query.date);
  if (query.passengers && query.passengers > 1) params.set('passengers', String(query.passengers));
  return `/tickets?${params}`;
}
