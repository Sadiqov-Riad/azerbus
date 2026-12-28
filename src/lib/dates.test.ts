import { describe, expect, it } from 'vitest';
import { addDays, combineDateTime, minutesToTime, parseISODate, timeToMinutes, toISODate, todayISO } from './dates';

describe('dates', () => {
  it('formats a date by its calendar day', () => {
    expect(toISODate(new Date(2026, 0, 1, 0, 30))).toBe('2026-01-01');
  });

  it('takes "today" from Azerbaijan, not from the device', () => {
    expect(todayISO(new Date('2026-12-31T19:59:00Z'))).toBe('2026-12-31'); // 23:59 in Baku
    expect(todayISO(new Date('2026-12-31T20:00:00Z'))).toBe('2027-01-01'); // midnight in Baku
  });

  it('parses only real calendar dates', () => {
    expect(parseISODate('2026-10-05')).toBeInstanceOf(Date);
    expect(parseISODate('2024-02-29')).toBeInstanceOf(Date);
    expect(parseISODate('2026-02-29')).toBeNull();
    expect(parseISODate('2026-13-01')).toBeNull();
    expect(parseISODate('05.10.2026')).toBeNull();
    expect(parseISODate('')).toBeNull();
  });

  it('adds days across month and year boundaries', () => {
    expect(addDays('2026-10-31', 1)).toBe('2026-11-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('converts between times and minutes', () => {
    expect(timeToMinutes('08:30')).toBe(510);
    expect(minutesToTime(510)).toBe('08:30');
    expect(minutesToTime(0)).toBe('00:00');
  });

  it('reads a date and a time as Azerbaijani wall-clock time', () => {
    expect(combineDateTime('2026-10-05', '08:30').toISOString()).toBe('2026-10-05T04:30:00.000Z');
    expect(combineDateTime('2026-10-05', '02:00').toISOString()).toBe('2026-10-04T22:00:00.000Z');
  });
});
