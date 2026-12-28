import { describe, expect, it } from 'vitest';
import { filterTrips, hasActiveFilters, NO_FILTERS, parseTripView, periodOf, sortTrips, toggle, withTripView } from './tripFilters';
import { getTrips } from './trips';

const trips = ['2026-10-05', '2026-10-06', '2026-10-07'].flatMap((date) => getTrips('baku', 'ganja', date));

describe('periodOf', () => {
  it('splits the day into four periods', () => {
    expect(periodOf('05:00')).toBe('morning');
    expect(periodOf('11:59')).toBe('morning');
    expect(periodOf('12:00')).toBe('afternoon');
    expect(periodOf('16:59')).toBe('afternoon');
    expect(periodOf('17:00')).toBe('evening');
    expect(periodOf('21:59')).toBe('evening');
    expect(periodOf('22:00')).toBe('night');
    expect(periodOf('03:30')).toBe('night');
  });
});

describe('filterTrips', () => {
  it('keeps everything when no filter is active', () => {
    expect(hasActiveFilters(NO_FILTERS)).toBe(false);
    expect(filterTrips(trips, NO_FILTERS)).toHaveLength(trips.length);
  });

  it('combines bus classes (OR) with periods (AND)', () => {
    const filters = { classes: ['comfort', 'premium'], periods: ['morning'] } as const;
    const result = filterTrips(trips, filters);
    expect(hasActiveFilters(filters)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    for (const trip of result) {
      expect(['comfort', 'premium']).toContain(trip.busClass);
      expect(periodOf(trip.departure)).toBe('morning');
    }
  });
});

describe('sortTrips', () => {
  it('does not mutate its input', () => {
    const copy = [...trips];
    sortTrips(trips, 'cheapest');
    expect(trips).toEqual(copy);
  });

  it('sorts by price, then by departure time', () => {
    const sorted = sortTrips(trips, 'cheapest');
    for (let i = 1; i < sorted.length; i++) expect(sorted[i].price).toBeGreaterThanOrEqual(sorted[i - 1].price);
  });

  it('sorts by duration', () => {
    const sorted = sortTrips(trips, 'fastest');
    for (let i = 1; i < sorted.length; i++) expect(sorted[i].durationMin).toBeGreaterThanOrEqual(sorted[i - 1].durationMin);
  });
});

describe('toggle', () => {
  it('adds and removes values without mutating', () => {
    const list = ['a'] as const;
    expect(toggle(list, 'b')).toEqual(['a', 'b']);
    expect(toggle(['a', 'b'], 'a')).toEqual(['b']);
    expect(list).toEqual(['a']);
  });
});

describe('trip view in the URL', () => {
  const search = 'from=baku&to=ganja';

  it('round-trips sorting and filters without touching the search itself', () => {
    const view = { sort: 'cheapest', classes: ['comfort', 'premium'], periods: ['night'] } as const;
    const params = withTripView(new URLSearchParams(search), view);
    expect(params.get('from')).toBe('baku');
    expect(parseTripView(params)).toEqual(view);
  });

  it('keeps the URL clean for the default view', () => {
    const params = new URLSearchParams(`${search}&sort=cheapest&class=comfort`);
    expect(withTripView(params, { sort: 'earliest', ...NO_FILTERS }).toString()).toBe(search);
  });

  it('ignores unknown values', () => {
    const params = new URLSearchParams('sort=random&class=vip,comfort&time=');
    expect(parseTripView(params)).toEqual({ sort: 'earliest', classes: ['comfort'], periods: [] });
  });
});
