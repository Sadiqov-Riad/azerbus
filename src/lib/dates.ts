/**
 * Date helpers. Trips are addressed by a calendar date (`YYYY-MM-DD`) and a wall-clock time
 * (`HH:mm`) *in Azerbaijan*, whatever time zone the visitor's device is in. Only `todayISO` and
 * `combineDateTime` relate those to real instants, so they are the only ones that know the offset.
 */

/** Azerbaijan is UTC+4 all year round (daylight saving time was abolished in 2016). */
const BAKU_UTC_OFFSET_MIN = 4 * 60;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Parses `YYYY-MM-DD` into a local-midnight Date; returns null for anything invalid (e.g. 2026-02-31). */
export function parseISODate(iso: string): Date | null {
  if (!ISO_DATE.test(iso)) return null;
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return toISODate(date) === iso ? date : null;
}

/** Today's calendar date in Azerbaijan. */
export function todayISO(now: Date = new Date()): string {
  return new Date(now.getTime() + BAKU_UTC_OFFSET_MIN * 60_000).toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  const date = parseISODate(iso) ?? new Date();
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function minutesToTime(total: number): string {
  const hours = Math.floor(total / 60) % 24;
  const minutes = total % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/** The instant at which clocks in Azerbaijan show the given date and time. */
export function combineDateTime(iso: string, time: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day, 0, timeToMinutes(time) - BAKU_UTC_OFFSET_MIN));
}
