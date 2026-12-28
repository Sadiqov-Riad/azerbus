import { timeToMinutes } from './dates';
import type { BusClass, Trip } from './trips';

export const SORT_KEYS = ['earliest', 'cheapest', 'fastest'] as const;
export type SortKey = (typeof SORT_KEYS)[number];

export const DAY_PERIODS = ['morning', 'afternoon', 'evening', 'night'] as const;
export type DayPeriod = (typeof DAY_PERIODS)[number];

/** morning 05–12, afternoon 12–17, evening 17–22, night 22–05 */
export function periodOf(time: string): DayPeriod {
  const hour = timeToMinutes(time) / 60;
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 22) return 'evening';
  return 'night';
}

export interface TripFilters {
  /** Empty means "any". */
  classes: readonly BusClass[];
  periods: readonly DayPeriod[];
}

export const NO_FILTERS: TripFilters = { classes: [], periods: [] };

export function hasActiveFilters(filters: TripFilters): boolean {
  return filters.classes.length > 0 || filters.periods.length > 0;
}

export function filterTrips(trips: readonly Trip[], filters: TripFilters): Trip[] {
  return trips.filter(
    (trip) =>
      (filters.classes.length === 0 || filters.classes.includes(trip.busClass)) &&
      (filters.periods.length === 0 || filters.periods.includes(periodOf(trip.departure))),
  );
}

const byDeparture = (a: Trip, b: Trip) => timeToMinutes(a.departure) - timeToMinutes(b.departure);

/** Returns a sorted copy; ties always fall back to the departure time. */
export function sortTrips(trips: readonly Trip[], key: SortKey): Trip[] {
  const compare: Record<SortKey, (a: Trip, b: Trip) => number> = {
    earliest: byDeparture,
    cheapest: (a, b) => a.price - b.price || byDeparture(a, b),
    fastest: (a, b) => a.durationMin - b.durationMin || byDeparture(a, b),
  };
  return [...trips].sort(compare[key]);
}

/** Adds or removes `value` from a list – used by the filter chips. */
export function toggle<T>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}
