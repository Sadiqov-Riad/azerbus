import { describe, expect, it } from 'vitest';
import { addDays, combineDateTime, minutesToTime, parseISODate, timeToMinutes, toISODate, todayISO } from './dates';

describe('dates', () => {
  it('round-trips local dates without touching UTC', () => {
    const date = new Date(2026, 0, 1, 0, 30); // just after local midnight
    expect(toISODate(date)).toBe('2026-01-01');
    expect(todayISO(date)).toBe('2026-01-01');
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

  it('combines a date and a time', () => {
    const date = combineDateTime('2026-10-05', '08:30');
    expect([date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes()]).toEqual([
      2026, 9, 5, 8, 30,
    ]);
  });
});
