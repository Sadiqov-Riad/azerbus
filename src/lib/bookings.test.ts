import { describe, expect, it } from 'vitest';
import {
  addBooking,
  arrivalOf,
  bookingPhase,
  bookingsStore,
  canCancel,
  cancelBooking,
  createBookingRef,
  seatsLeft,
  takenSeats,
} from './bookings';
import { allSeats, baseTakenSeats, getTrips } from './trips';

const trip = getTrips('baku', 'ganja', '2026-10-05')[0];
const freeSeats = allSeats(trip.busClass).filter((seat) => !baseTakenSeats(trip).has(seat));
const contact = { email: 'leyla@example.com', phone: '+994501234567' };

describe('createBookingRef', () => {
  it('produces short readable references without look-alike characters', () => {
    const refs = Array.from({ length: 300 }, createBookingRef);
    for (const ref of refs) expect(ref).toMatch(/^BB-[A-HJKMNP-Z2-9]{6}$/);
    expect(new Set(refs).size).toBe(refs.length);
  });
});

describe('bookings', () => {
  it('stores a booking and reserves its seats', () => {
    const before = seatsLeft(trip, bookingsStore.get());
    const [a, b] = freeSeats;
    const booking = addBooking({
      userId: 'user-1',
      trip,
      passengers: [
        { name: 'Leyla Aliyeva', seat: a },
        { name: 'Rauf Aliyev', seat: b },
      ],
      contact,
    });

    expect(booking.status).toBe('confirmed');
    expect(booking.total).toBe(trip.price * 2);
    expect(bookingsStore.get()[0]).toEqual(booking);
    expect(takenSeats(trip, bookingsStore.get()).has(a)).toBe(true);
    expect(seatsLeft(trip, bookingsStore.get())).toBe(before - 2);
  });

  it('releases the seats of a cancelled booking', () => {
    const seat = freeSeats[2];
    const before = seatsLeft(trip, bookingsStore.get());
    const booking = addBooking({ userId: 'user-1', trip, passengers: [{ name: 'Leyla Aliyeva', seat }], contact });
    expect(seatsLeft(trip, bookingsStore.get())).toBe(before - 1);

    cancelBooking(booking.id);

    expect(bookingsStore.get().find((item) => item.id === booking.id)?.status).toBe('cancelled');
    expect(seatsLeft(trip, bookingsStore.get())).toBe(before);
  });

  it('does not reserve seats on other trips', () => {
    const other = getTrips('baku', 'ganja', '2026-10-06')[0];
    expect(takenSeats(other, bookingsStore.get())).toEqual(baseTakenSeats(other));
  });
});

describe('booking lifecycle', () => {
  const booking = addBooking({ userId: 'user-2', trip, passengers: [{ name: 'Leyla Aliyeva', seat: freeSeats[3] }], contact });
  const departure = new Date(2026, 9, 5, Number(trip.departure.slice(0, 2)), Number(trip.departure.slice(3)));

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
