/**
 * Date helpers. Trips are addressed by a local calendar date (`YYYY-MM-DD`) and a
 * local wall-clock time (`HH:mm`), so nothing here goes through UTC.
 */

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

export function todayISO(now: Date = new Date()): string {
  return toISODate(now);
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

/** Combines a calendar date and a wall-clock time into a local Date. */
export function combineDateTime(iso: string, time: string): Date {
  const date = parseISODate(iso) ?? new Date();
  date.setHours(0, timeToMinutes(time), 0, 0);
  return date;
}
