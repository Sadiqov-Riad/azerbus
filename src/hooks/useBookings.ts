import { useSyncExternalStore } from 'react';
import { bookingsStore, type Booking } from '../lib/bookings';

// The prerendered page knows nothing about this device, so hydration has to start from "no bookings" too.
const NONE: Booking[] = [];

/** All bookings stored on this device. Re-renders when they change (also across tabs). */
export function useBookings(): Booking[] {
  return useSyncExternalStore(bookingsStore.subscribe, bookingsStore.get, () => NONE);
}
