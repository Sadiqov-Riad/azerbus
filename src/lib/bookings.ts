import type { CityId } from './cities';
import { combineDateTime } from './dates';
import { createPersistentStore } from './storage';
import { baseTakenSeats, type BusClass, type Trip } from './trips';

export interface BookedPassenger {
  name: string;
  seat: string;
}

export interface Booking {
  /** Human friendly reference, e.g. "BB-7K2M9Q". */
  id: string;
  userId: string;
  tripId: string;
  // A snapshot of the trip, so the ticket never depends on the timetable generator.
  from: CityId;
  to: CityId;
  date: string;
  departure: string;
  arrival: string;
  durationMin: number;
  busClass: BusClass;
  passengers: BookedPassenger[];
  contact: { email: string; phone: string };
  total: number;
  status: 'confirmed' | 'cancelled';
  createdAt: string;
}

function isBooking(value: unknown): value is Booking {
  if (typeof value !== 'object' || value === null) return false;
  const b = value as Partial<Booking>;
  return (
    typeof b.id === 'string' &&
    typeof b.userId === 'string' &&
    typeof b.tripId === 'string' &&
    typeof b.date === 'string' &&
    typeof b.departure === 'string' &&
    typeof b.total === 'number' &&
    Array.isArray(b.passengers) &&
    (b.status === 'confirmed' || b.status === 'cancelled')
  );
}

export const bookingsStore = createPersistentStore<Booking[]>(
  'bakubus:bookings',
  [],
  (value): value is Booking[] => Array.isArray(value) && value.every(isBooking),
);

/** Characters that are easy to read out loud – no 0/O, 1/I/L. */
const REF_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export function createBookingRef(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return `BB-${Array.from(bytes, (byte) => REF_ALPHABET[byte % REF_ALPHABET.length]).join('')}`;
}

interface NewBooking {
  userId: string;
  trip: Trip;
  passengers: BookedPassenger[];
  contact: Booking['contact'];
}

export function addBooking({ userId, trip, passengers, contact }: NewBooking): Booking {
  const booking: Booking = {
    id: createBookingRef(),
    userId,
    tripId: trip.id,
    from: trip.from,
    to: trip.to,
    date: trip.date,
    departure: trip.departure,
    arrival: trip.arrival,
    durationMin: trip.durationMin,
    busClass: trip.busClass,
    passengers,
    contact,
    total: Math.round(trip.price * passengers.length * 100) / 100,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  };
  bookingsStore.set([booking, ...bookingsStore.get()]);
  return booking;
}

export function cancelBooking(id: string): void {
  bookingsStore.set(
    bookingsStore.get().map((booking) => (booking.id === id ? { ...booking, status: 'cancelled' } : booking)),
  );
}

// ── Seat availability ────────────────────────────────────────────────────────

/** Seats sold on this device, on top of the ones the timetable already marks as taken. */
export function takenSeats(trip: Trip, bookings: readonly Booking[]): Set<string> {
  const taken = baseTakenSeats(trip);
  for (const booking of bookings) {
    if (booking.status !== 'confirmed' || booking.tripId !== trip.id) continue;
    for (const passenger of booking.passengers) taken.add(passenger.seat);
  }
  return taken;
}

export function seatsLeft(trip: Trip, bookings: readonly Booking[]): number {
  return trip.seatsTotal - takenSeats(trip, bookings).size;
}

// ── Lifecycle ────────────────────────────────────────────────────────────────

/** Free cancellation closes two hours before departure. */
export const CANCELLATION_CUTOFF_MIN = 120;

export type BookingPhase = 'upcoming' | 'past' | 'cancelled';

export function departureOf(booking: Pick<Booking, 'date' | 'departure'>): Date {
  return combineDateTime(booking.date, booking.departure);
}

export function arrivalOf(booking: Pick<Booking, 'date' | 'departure' | 'durationMin'>): Date {
  return new Date(departureOf(booking).getTime() + booking.durationMin * 60_000);
}

export function bookingPhase(booking: Booking, now: Date = new Date()): BookingPhase {
  if (booking.status === 'cancelled') return 'cancelled';
  return arrivalOf(booking) < now ? 'past' : 'upcoming';
}

export function canCancel(booking: Booking, now: Date = new Date()): boolean {
  if (booking.status !== 'confirmed') return false;
  return departureOf(booking).getTime() - now.getTime() > CANCELLATION_CUTOFF_MIN * 60_000;
}
