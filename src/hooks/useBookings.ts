import { useSyncExternalStore } from 'react';
import { bookingsStore, type Booking } from '../lib/bookings';

/** All bookings stored on this device. Re-renders when they change (also across tabs). */
export function useBookings(): Booking[] {
  return useSyncExternalStore(bookingsStore.subscribe, bookingsStore.get, bookingsStore.get);
}
