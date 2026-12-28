import type { CityId } from './cities';
import { combineDateTime } from './dates';
import { createPersistentStore } from './storage';
import { allSeats, baseTakenSeats, getTrips, isBookable, type BusClass, type Trip } from './trips';

export interface BookedPassenger {
  name: string;
  seat: string;
}

export interface Booking {
  /** Human friendly reference, e.g. "AB-7K2M9Q". */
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
  'azerbus:bookings',
  [],
  (value): value is Booking[] => Array.isArray(value) && value.every(isBooking),
);

/** Characters that are easy to read out loud – no 0/O, 1/I/L. */
const REF_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export function createBookingRef(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return `AB-${Array.from(bytes, (byte) => REF_ALPHABET[byte % REF_ALPHABET.length]).join('')}`;
}

export class BookingError extends Error {
  code: 'closed' | 'seatUnavailable';

  constructor(code: BookingError['code']) {
    super(code);
    this.name = 'BookingError';
    this.code = code;
  }
}

interface NewBooking {
  userId: string;
  trip: Trip;
  passengers: BookedPassenger[];
  contact: Booking['contact'];
}

/**
 * Creates a booking, or throws a `BookingError`. The rules are enforced here, against the live store,
 * because the UI may be minutes old: another tab can take the seat while the payment form is open.
 */
export function addBooking({ userId, trip, passengers, contact }: NewBooking, now: Date = new Date()): Booking {
  if (!isBookable(trip, now)) throw new BookingError('closed');

  const seats = new Set(passengers.map((passenger) => passenger.seat));
  const onBoard = allSeats(trip.busClass);
  const taken = takenSeats(trip, bookingsStore.get());
  const available = [...seats].every((seat) => onBoard.includes(seat) && !taken.has(seat));
  if (seats.size === 0 || seats.size !== passengers.length || !available) throw new BookingError('seatUnavailable');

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

/** Cancels a booking; returns false when it does not exist or the cancellation window has closed. */
export function cancelBooking(id: string, now: Date = new Date()): boolean {
  const bookings = bookingsStore.get();
  const target = bookings.find((booking) => booking.id === id);
  if (!target || !canCancel(target, now)) return false;

  bookingsStore.set(bookings.map((booking) => (booking === target ? { ...booking, status: 'cancelled' } : booking)));
  return true;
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

/** The cheapest fare that can still be booked that day for the whole group; null when there is none. */
export function lowestFare(
  { from, to, date, passengers }: { from: CityId; to: CityId; date: string; passengers: number },
  bookings: readonly Booking[],
  now: Date = new Date(),
): number | null {
  const fares = getTrips(from, to, date)
    .filter((trip) => isBookable(trip, now) && seatsLeft(trip, bookings) >= passengers)
    .map((trip) => trip.price);
  return fares.length > 0 ? Math.min(...fares) : null;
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
