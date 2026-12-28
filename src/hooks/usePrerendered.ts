import { useSyncExternalStore } from 'react';

const never = () => () => {};

/** True in the finished HTML and until React has taken it over; false for everything rendered in the browser. */
export const usePrerendered = (): boolean =>
  useSyncExternalStore(
    never,
    () => false,
    () => true,
  );
