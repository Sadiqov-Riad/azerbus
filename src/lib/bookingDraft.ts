import { allSeats, type Trip } from './trips';
import { isValidEmail, isValidName, isValidPhone } from './validation';

/**
 * What has been filled in so far for one trip. It is kept in sessionStorage so that a reload or the
 * browser's Back button never costs people their work, and it is gone once the tab is closed.
 * Card details are deliberately not part of it.
 */
export interface BookingDraft {
  seats: string[];
  /** Passenger names by seat id. */
  names: Record<string, string>;
  /** `null` until edited: the signed-in user's address is suggested meanwhile. */
  email: string | null;
  phone: string;
}

export const EMPTY_DRAFT: BookingDraft = { seats: [], names: {}, email: null, phone: '' };

const KEY = 'azerbus:draft';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Restores a draft saved for this very trip, dropping anything that does not look right. */
export function parseDraft(raw: string | null, trip: Trip): BookingDraft {
  let data: unknown;
  try {
    data = JSON.parse(raw ?? 'null');
  } catch {
    return EMPTY_DRAFT;
  }
  if (!isRecord(data) || data.tripId !== trip.id) return EMPTY_DRAFT;

  const { seats, names, email, phone } = data;
  const onBoard = allSeats(trip.busClass);
  return {
    seats: Array.isArray(seats) ? onBoard.filter((seat) => seats.includes(seat)) : [],
    names: isRecord(names)
      ? Object.fromEntries(Object.entries(names).filter((entry): entry is [string, string] => typeof entry[1] === 'string'))
      : {},
    email: typeof email === 'string' ? email : null,
    phone: typeof phone === 'string' ? phone : '',
  };
}

export const serializeDraft = (draft: BookingDraft, trip: Trip): string => JSON.stringify({ tripId: trip.id, ...draft });

export function loadDraft(trip: Trip): BookingDraft {
  try {
    return parseDraft(sessionStorage.getItem(KEY), trip);
  } catch {
    return EMPTY_DRAFT; // storage is disabled
  }
}

export function saveDraft(draft: BookingDraft, trip: Trip): void {
  try {
    sessionStorage.setItem(KEY, serializeDraft(draft, trip));
  } catch {
    /* storage is disabled or full – the draft simply does not survive a reload */
  }
}

export function clearDraft(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* nothing was stored */
  }
}

// ── Steps ────────────────────────────────────────────────────────────────────

export const BOOKING_STEPS = ['seats', 'passengers', 'payment'] as const;
export type BookingStep = (typeof BOOKING_STEPS)[number];

interface Progress {
  seats: readonly string[];
  required: number;
  names: readonly string[];
  email: string;
  phone: string;
}

/**
 * The step to show for the one asked for in the URL: nobody gets to a step before the previous
 * ones are complete, no matter how they arrive (typed URL, Back, or a seat sold in the meantime).
 */
export function resolveStep(asked: string | null, { seats, required, names, email, phone }: Progress): BookingStep {
  const wanted = Math.max(0, BOOKING_STEPS.findIndex((step) => step === asked));
  const seatsDone = required > 0 && seats.length === required;
  const detailsDone = names.length === seats.length && names.every(isValidName) && isValidEmail(email) && isValidPhone(phone);
  const furthest = !seatsDone ? 0 : !detailsDone ? 1 : 2;
  return BOOKING_STEPS[Math.min(wanted, furthest)];
}
