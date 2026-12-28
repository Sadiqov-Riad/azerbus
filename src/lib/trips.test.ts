import { describe, expect, it } from 'vitest';
import { CITY_IDS, distanceKm } from './cities';
import { timeToMinutes } from './dates';
import {
  allSeats,
  baseTakenSeats,
  BUS_CLASSES,
  getTripById,
  getTrips,
  isBookable,
  routeSummary,
  seatColumns,
  seatRows,
} from './trips';

const DATE = '2026-10-05';

describe('distanceKm', () => {
  it('is symmetric for every pair of cities', () => {
    for (const a of CITY_IDS) for (const b of CITY_IDS) expect(distanceKm(a, b)).toBe(distanceKm(b, a));
  });

  it('is plausible for a well-known route', () => {
    const km = distanceKm('baku', 'ganja');
    expect(km).toBeGreaterThan(330);
    expect(km).toBeLessThan(420);
  });
});

describe('getTrips', () => {
  it('is deterministic', () => {
    expect(getTrips('baku', 'ganja', DATE)).toEqual(getTrips('baku', 'ganja', DATE));
  });

  it('returns nothing for identical cities or an impossible date', () => {
    expect(getTrips('baku', 'baku', DATE)).toEqual([]);
    expect(getTrips('baku', 'ganja', '2026-02-31')).toEqual([]);
    expect(getTrips('baku', 'ganja', 'tomorrow')).toEqual([]);
  });

  it('offers every route in both directions on every day', () => {
    for (const from of CITY_IDS) {
      for (const to of CITY_IDS) {
        if (from !== to) expect(getTrips(from, to, DATE).length).toBeGreaterThan(0);
      }
    }
  });

  it('orders departures and never runs past midnight', () => {
    for (const from of CITY_IDS) {
      for (const to of CITY_IDS) {
        if (from === to) continue;
        const trips = getTrips(from, to, DATE);
        const departures = trips.map((trip) => timeToMinutes(trip.departure));
        expect(departures).toEqual([...departures].sort((a, b) => a - b));
        expect(new Set(departures).size).toBe(departures.length);
        for (const trip of trips) {
          expect(timeToMinutes(trip.departure)).toBeGreaterThanOrEqual(5 * 60 + 30);
          expect(timeToMinutes(trip.departure) + trip.durationMin).toBeLessThan(24 * 60);
        }
      }
    }
  });

  it('prices a class the same in both directions', () => {
    const there = getTrips('baku', 'sheki', DATE);
    const back = getTrips('sheki', 'baku', DATE);
    for (const busClass of BUS_CLASSES) {
      const a = there.find((trip) => trip.busClass === busClass);
      const b = back.find((trip) => trip.busClass === busClass);
      if (a && b) {
        expect(a.price).toBe(b.price);
        expect(a.durationMin).toBe(b.durationMin);
      }
    }
  });

  it('makes premium faster and pricier than standard', () => {
    // Collect a few days so every class shows up at least once.
    const trips = ['2026-10-05', '2026-10-06', '2026-10-07', '2026-10-08'].flatMap((day) => getTrips('baku', 'ganja', day));
    const standard = trips.find((trip) => trip.busClass === 'standard');
    const premium = trips.find((trip) => trip.busClass === 'premium');
    expect(standard && premium).toBeTruthy();
    expect(premium!.durationMin).toBeLessThan(standard!.durationMin);
    expect(premium!.price).toBeGreaterThan(standard!.price);
  });
});

describe('getTripById', () => {
  it('resolves every generated id back to the same trip', () => {
    for (const trip of getTrips('baku', 'lankaran', DATE)) expect(getTripById(trip.id)).toEqual(trip);
  });

  it('rejects malformed or unknown ids', () => {
    expect(getTripById('')).toBeNull();
    expect(getTripById('baku_ganja_2026-10-05_0000_standard')).toBeNull();
    expect(getTripById('nowhere_ganja_2026-10-05_0800_standard')).toBeNull();
    expect(getTripById('baku_baku_2026-10-05_0800_standard')).toBeNull();
    expect(getTripById('baku_ganja_2026-10-05_0800')).toBeNull();
  });
});

describe('routeSummary', () => {
  it('reports the number of departures that getTrips produces', () => {
    const { dailyDepartures } = routeSummary('baku', 'sumqayit');
    expect(getTrips('baku', 'sumqayit', DATE)).toHaveLength(dailyDepartures);
  });
});

describe('seats', () => {
  it('matches the seating layout of every bus class', () => {
    expect(allSeats('standard')).toHaveLength(40);
    expect(allSeats('comfort')).toHaveLength(36);
    expect(allSeats('premium')).toHaveLength(24);
    expect(seatColumns('premium')).toEqual({ left: ['A'], right: ['B', 'C'] });
    expect(seatRows('standard')).toBe(10);
  });

  it('generates unique seat ids', () => {
    for (const busClass of BUS_CLASSES) {
      const seats = allSeats(busClass);
      expect(new Set(seats).size).toBe(seats.length);
    }
  });

  it('marks a stable subset of seats as taken', () => {
    const [trip] = getTrips('baku', 'ganja', DATE);
    const taken = baseTakenSeats(trip);
    expect(baseTakenSeats(trip)).toEqual(taken);
    const all = new Set(allSeats(trip.busClass));
    for (const seat of taken) expect(all.has(seat)).toBe(true);
  });
});

describe('isBookable', () => {
  const trip = { date: DATE, departure: '10:00' };

  it('closes 30 minutes before departure', () => {
    expect(isBookable(trip, new Date(2026, 9, 5, 9, 0))).toBe(true);
    expect(isBookable(trip, new Date(2026, 9, 5, 9, 29))).toBe(true);
    expect(isBookable(trip, new Date(2026, 9, 5, 9, 31))).toBe(false);
    expect(isBookable(trip, new Date(2026, 9, 5, 11, 0))).toBe(false);
  });
});
