import { isCityId, type CityId } from './cities';
import { combineDateTime, minutesToTime, parseISODate } from './dates';
import { distanceKm } from './roads';

/**
 * Deterministic trip "backend".
 *
 * There is no server in this project, so timetables are generated from a seed made of
 * route + date. The same search always returns the same trips, prices and occupied seats,
 * which keeps links shareable and the demo predictable.
 */

export const BUS_CLASSES = ['standard', 'comfort', 'premium'] as const;
export type BusClass = (typeof BUS_CLASSES)[number];

export const AMENITIES = ['wifi', 'charging', 'snacks', 'tv'] as const;
export type Amenity = (typeof AMENITIES)[number];

export const CLASS_AMENITIES: Record<BusClass, readonly Amenity[]> = {
  standard: ['charging'],
  comfort: ['wifi', 'charging', 'snacks'],
  premium: ['wifi', 'charging', 'snacks', 'tv'],
};

/** Fare of a class relative to Standard. */
export const PRICE_FACTOR: Record<BusClass, number> = { standard: 1, comfort: 1.3, premium: 1.7 };

/** Demand pricing by weekday, Sunday first (Date#getDay): weekend trips cost a little more. */
const WEEKDAY_DEMAND = [1.1, 1, 1, 1, 1, 1.1, 1.05] as const;

/** Premium buses run as expresses with fewer stops, so they arrive earlier. */
const DURATION_FACTOR: Record<BusClass, number> = { standard: 1, comfort: 0.96, premium: 0.92 };

/** Seats per row on each side of the aisle (premium buses are 1 + 2). */
const LAYOUT: Record<BusClass, { rows: number; left: number; right: number }> = {
  standard: { rows: 10, left: 2, right: 2 },
  comfort: { rows: 9, left: 2, right: 2 },
  premium: { rows: 8, left: 1, right: 2 },
};

const SEAT_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function seatRows(busClass: BusClass): number {
  return LAYOUT[busClass].rows;
}

export function seatColumns(busClass: BusClass): { left: string[]; right: string[] } {
  const { left, right } = LAYOUT[busClass];
  return {
    left: SEAT_LETTERS.slice(0, left),
    right: SEAT_LETTERS.slice(left, left + right),
  };
}

/** Every seat id on the bus, e.g. "1A", "1B", … */
export function allSeats(busClass: BusClass): string[] {
  const { left, right } = seatColumns(busClass);
  const letters = [...left, ...right];
  return Array.from({ length: seatRows(busClass) }, (_, row) => letters.map((letter) => `${row + 1}${letter}`)).flat();
}

export interface Trip {
  id: string;
  from: CityId;
  to: CityId;
  /** Local calendar date, `YYYY-MM-DD`. */
  date: string;
  /** Local wall-clock times, `HH:mm`. */
  departure: string;
  arrival: string;
  durationMin: number;
  distanceKm: number;
  busClass: BusClass;
  /** Price per passenger in AZN. */
  price: number;
  amenities: readonly Amenity[];
  seatsTotal: number;
}

// ── Seeded randomness ────────────────────────────────────────────────────────

function seedFrom(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** mulberry32 – small, fast and good enough for demo data. */
function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── Pricing & timetable ──────────────────────────────────────────────────────

const roundToHalf = (value: number) => Math.round(value * 2) / 2;
const roundToFive = (value: number) => Math.round(value / 5) * 5;

/** Standard-class fare for a distance. */
export function basePrice(km: number): number {
  return roundToHalf(0.9 + km * 0.024);
}

/** Door-to-door duration: city exit overhead plus highway driving at ~85 km/h. */
export function tripDuration(km: number): number {
  return roundToFive(15 + (km / 85) * 60);
}

const FIRST_DEPARTURE = 6 * 60;
const LAST_DEPARTURE = 22 * 60 + 30;
const LAST_ARRIVAL = 23 * 60 + 55; // buses never run past midnight in this demo

function departuresPerDay(km: number): number {
  if (km < 60) return 12;
  if (km < 150) return 9;
  if (km < 260) return 7;
  return 6;
}

function timetable(from: CityId, to: CityId) {
  const km = distanceKm(from, to);
  const durationMin = tripDuration(km);
  const latest = Math.min(LAST_DEPARTURE, LAST_ARRIVAL - durationMin);
  const count = Math.max(0, Math.min(departuresPerDay(km), Math.floor((latest - FIRST_DEPARTURE) / 40) + 1));
  return { km, durationMin, latest, count };
}

/** Facts about a route that do not depend on the date. */
export function routeSummary(from: CityId, to: CityId) {
  const { km, durationMin, latest, count } = timetable(from, to);
  return {
    distanceKm: km,
    durationMin,
    fromPrice: basePrice(km),
    dailyDepartures: count,
    // Real departures differ by up to 15 minutes from day to day.
    firstDeparture: minutesToTime(FIRST_DEPARTURE),
    lastDeparture: minutesToTime(latest),
  };
}

/** Weekday fare and travel time of one class. */
export function classFare(from: CityId, to: CityId, busClass: BusClass) {
  const { km, durationMin } = timetable(from, to);
  return {
    price: roundToHalf(basePrice(km) * PRICE_FACTOR[busClass]),
    durationMin: roundToFive(durationMin * DURATION_FACTOR[busClass]),
  };
}

export function makeTripId(trip: Pick<Trip, 'from' | 'to' | 'date' | 'departure' | 'busClass'>): string {
  return [trip.from, trip.to, trip.date, trip.departure.replace(':', ''), trip.busClass].join('_');
}

/** All departures for a route on a given day, ordered by departure time. */
export function getTrips(from: CityId, to: CityId, date: string): Trip[] {
  const day = parseISODate(date);
  if (from === to || !day) return [];

  const { km, durationMin: standardDuration, latest, count } = timetable(from, to);
  const random = createRandom(seedFrom(`${from}>${to}@${date}`));
  const step = count > 1 ? (latest - FIRST_DEPARTURE) / (count - 1) : 0;
  const fare = basePrice(km) * WEEKDAY_DEMAND[day.getDay()];

  return Array.from({ length: count }, (_, index) => {
    const jitter = (Math.round(random() * 6) - 3) * 5; // −15 … +15 minutes
    const departureMin = Math.min(latest, Math.max(FIRST_DEPARTURE, roundToFive(FIRST_DEPARTURE + step * index) + jitter));
    const roll = random();
    const busClass: BusClass = roll < 0.45 ? 'standard' : roll < 0.8 ? 'comfort' : 'premium';
    const departure = minutesToTime(departureMin);
    const durationMin = roundToFive(standardDuration * DURATION_FACTOR[busClass]);

    const trip: Trip = {
      id: '',
      from,
      to,
      date,
      departure,
      arrival: minutesToTime(departureMin + durationMin),
      durationMin,
      distanceKm: km,
      busClass,
      price: roundToHalf(fare * PRICE_FACTOR[busClass]),
      amenities: CLASS_AMENITIES[busClass],
      seatsTotal: allSeats(busClass).length,
    };
    trip.id = makeTripId(trip);
    return trip;
  });
}

/** Resolves an id from the URL back into a trip; null when it is malformed or does not exist. */
export function getTripById(id: string): Trip | null {
  const parts = id.split('_');
  if (parts.length !== 5) return null;
  const [from, to, date] = parts;
  if (!isCityId(from) || !isCityId(to)) return null;
  return getTrips(from, to, date).find((trip) => trip.id === id) ?? null;
}

// ── Availability ─────────────────────────────────────────────────────────────

/** Seats that are already sold before any booking is made on this device. */
export function baseTakenSeats(trip: Trip): Set<string> {
  const random = createRandom(seedFrom(`seats:${trip.id}`));
  const occupancy = 0.12 + random() * 0.83;
  return new Set(allSeats(trip.busClass).filter(() => random() < occupancy));
}

/** Bookings close shortly before departure. */
export const BOOKING_CUTOFF_MIN = 30;

export function isBookable(trip: Pick<Trip, 'date' | 'departure'>, now: Date = new Date()): boolean {
  const departure = combineDateTime(trip.date, trip.departure).getTime();
  return departure - now.getTime() > BOOKING_CUTOFF_MIN * 60_000;
}

/** Orders seats by row, then by position in the row: "2B" comes before "10A". */
export function compareSeats(a: string, b: string): number {
  return parseInt(a, 10) - parseInt(b, 10) || a.localeCompare(b);
}
