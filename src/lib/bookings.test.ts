import { describe, expect, it } from 'vitest';
import {
  addBooking,
  arrivalOf,
  BookingError,
  bookingPhase,
  bookingsStore,
  canCancel,
  cancelBooking,
  createBookingRef,
  departureOf,
  lowestFare,
  seatsLeft,
  takenSeats,
} from './bookings';
import { allSeats, baseTakenSeats, getTrips } from './trips';

const trip = getTrips('baku', 'ganja', '2026-10-05')[0];
const freeSeats = allSeats(trip.busClass).filter((seat) => !baseTakenSeats(trip).has(seat));
const now = new Date('2026-10-01T09:00:00+04:00');
const contact = { email: 'leyla@example.com', phone: '+994501234567' };

describe('createBookingRef', () => {
  it('produces short readable references without look-alike characters', () => {
    const refs = Array.from({ length: 300 }, createBookingRef);
    for (const ref of refs) expect(ref).toMatch(/^AB-[A-HJKMNP-Z2-9]{6}$/);
    expect(new Set(refs).size).toBe(refs.length);
  });
});

describe('bookings', () => {
  it('stores a booking and reserves its seats', () => {
    const before = seatsLeft(trip, bookingsStore.get());
    const [a, b] = freeSeats;
    const passengers = [
      { name: 'Leyla Aliyeva', seat: a },
      { name: 'Rauf Aliyev', seat: b },
    ];
    const booking = addBooking({ userId: 'user-1', trip, passengers, contact }, now);

    expect(booking.status).toBe('confirmed');
    expect(booking.total).toBe(trip.price * 2);
    expect(bookingsStore.get()[0]).toEqual(booking);
    expect(takenSeats(trip, bookingsStore.get()).has(a)).toBe(true);
    expect(seatsLeft(trip, bookingsStore.get())).toBe(before - 2);
  });

  it('releases the seats of a cancelled booking', () => {
    const seat = freeSeats[2];
    const before = seatsLeft(trip, bookingsStore.get());
    const booking = addBooking({ userId: 'user-1', trip, passengers: [{ name: 'Leyla Aliyeva', seat }], contact }, now);
    expect(seatsLeft(trip, bookingsStore.get())).toBe(before - 1);

    expect(cancelBooking(booking.id, now)).toBe(true);

    expect(bookingsStore.get().find((item) => item.id === booking.id)?.status).toBe('cancelled');
    expect(seatsLeft(trip, bookingsStore.get())).toBe(before);
  });

  it('does not reserve seats on other trips', () => {
    const other = getTrips('baku', 'ganja', '2026-10-06')[0];
    expect(takenSeats(other, bookingsStore.get())).toEqual(baseTakenSeats(other));
  });
});

describe('booking rules', () => {
  const seat = freeSeats[4];
  const book = (seats: string[], at = now) =>
    addBooking({ userId: 'user-3', trip, passengers: seats.map((id) => ({ name: 'Rauf Aliyev', seat: id })), contact }, at);

  it('never sells the same seat twice', () => {
    book([seat]);
    const before = bookingsStore.get();
    expect(() => book([seat])).toThrow(new BookingError('seatUnavailable'));
    expect(bookingsStore.get()).toBe(before);
  });

  it('refuses bookings without passengers, with duplicate seats or with seats that do not exist', () => {
    expect(() => book([])).toThrow(BookingError);
    expect(() => book([freeSeats[5], freeSeats[5]])).toThrow(BookingError);
    expect(() => book(['99Z'])).toThrow(BookingError);
    expect(() => book([[...baseTakenSeats(trip)][0]])).toThrow(BookingError);
  });

  it('refuses bookings once the trip is closed', () => {
    const tooLate = new Date(departureOf(trip).getTime() - 10 * 60_000);
    expect(() => book([freeSeats[5]], tooLate)).toThrow(new BookingError('closed'));
  });

  it('refuses to cancel too late, or an unknown booking', () => {
    const booking = book([freeSeats[5]]);
    expect(cancelBooking(booking.id, departureOf(booking))).toBe(false);
    expect(bookingsStore.get().find((item) => item.id === booking.id)?.status).toBe('confirmed');
    expect(cancelBooking('AB-NOPE00', now)).toBe(false);
  });
});

describe('booking lifecycle', () => {
  const booking = addBooking({ userId: 'user-2', trip, passengers: [{ name: 'Leyla Aliyeva', seat: freeSeats[3] }], contact }, now);
  const departure = departureOf(booking);

  it('allows free cancellation until two hours before departure', () => {
    expect(canCancel(booking, new Date(departure.getTime() - 3 * 3_600_000))).toBe(true);
    expect(canCancel(booking, new Date(departure.getTime() - 119 * 60_000))).toBe(false);
    expect(canCancel(booking, new Date(departure.getTime() + 60_000))).toBe(false);
  });

  it('classifies bookings as upcoming, past or cancelled', () => {
    expect(bookingPhase(booking, new Date(departure.getTime() - 86_400_000))).toBe('upcoming');
    expect(bookingPhase(booking, arrivalOf(booking))).toBe('upcoming');
    expect(bookingPhase(booking, new Date(arrivalOf(booking).getTime() + 1))).toBe('past');
    expect(bookingPhase({ ...booking, status: 'cancelled' }, departure)).toBe('cancelled');
  });

  it('cannot cancel twice', () => {
    expect(canCancel({ ...booking, status: 'cancelled' }, new Date(departure.getTime() - 86_400_000))).toBe(false);
  });
});

describe('lowestFare', () => {
  const query = { from: 'baku', to: 'ganja', date: '2026-10-05', passengers: 1 } as const;
  const dayBefore = new Date('2026-10-04T09:00:00+04:00');

  it('is the cheapest departure that still has room', () => {
    const open = getTrips('baku', 'ganja', query.date).filter((item) => seatsLeft(item, []) >= 1);
    expect(lowestFare(query, [], dayBefore)).toBe(Math.min(...open.map((item) => item.price)));
  });

  it('is null when no departure can take the whole group', () => {
    expect(lowestFare({ ...query, passengers: 100 }, [], dayBefore)).toBeNull();
  });

  it('is null once every bus of the day has left', () => {
    expect(lowestFare(query, [], new Date('2026-10-06T09:00:00+04:00'))).toBeNull();
  });
});
