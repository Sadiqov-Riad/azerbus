import { describe, expect, it } from 'vitest';
import { formatDate, formatPrice, initials } from './format';
import { SUPPORTED_LANGUAGES } from './languages';

// 2026-10-02 is a Friday.
describe('formatDate', () => {
  it('formats English dates day-first', () => {
    expect(formatDate('2026-10-02', 'en', 'short')).toBe('Fri, 2 Oct');
    expect(formatDate('2026-10-02', 'en', 'day')).toBe('Fri 2');
    expect(formatDate('2026-10-02', 'en', 'long')).toBe('Friday, 2 October 2026');
  });

  it('formats Russian dates with the genitive month', () => {
    expect(formatDate('2026-10-02', 'ru', 'short')).toBe('пт, 2 окт.');
    expect(formatDate('2026-10-02', 'ru', 'day')).toBe('пт 2');
    expect(formatDate('2026-10-02', 'ru', 'long')).toBe('пятница, 2 октября 2026 г.');
  });

  it('formats Azerbaijani dates without relying on the browser locale data', () => {
    expect(formatDate('2026-10-02', 'az', 'short')).toBe('2 okt, C.');
    expect(formatDate('2026-10-02', 'az', 'day')).toBe('C. 2');
    expect(formatDate('2026-10-02', 'az', 'long')).toBe('2 oktyabr 2026, cümə');
  });

  it('has a distinct name for every weekday and month in every language', () => {
    for (const language of SUPPORTED_LANGUAGES) {
      const weekdays = new Set(Array.from({ length: 7 }, (_, i) => formatDate(`2026-10-${String(4 + i).padStart(2, '0')}`, language, 'day')));
      const months = new Set(Array.from({ length: 12 }, (_, i) => formatDate(`2026-${String(i + 1).padStart(2, '0')}-15`, language, 'long')));
      expect(weekdays.size, `${language} weekdays`).toBe(7);
      expect(months.size, `${language} months`).toBe(12);
    }
  });

  it('hands back anything that is not a real date', () => {
    expect(formatDate('2026-02-31', 'en')).toBe('2026-02-31');
    expect(formatDate('soon', 'ru')).toBe('soon');
  });
});

describe('formatPrice', () => {
  it('shows qapik only when there are some', () => {
    expect(formatPrice(9.5, 'en').replace(/\s/g, ' ')).toBe('9.50 ₼');
    expect(formatPrice(13, 'en').replace(/\s/g, ' ')).toBe('13 ₼');
  });

  it('writes a decimal comma in Russian and Azerbaijani, whatever the browser knows about them', () => {
    expect(formatPrice(9.5, 'ru').replace(/\s/g, ' ')).toBe('9,50 ₼');
    expect(formatPrice(9.5, 'az').replace(/\s/g, ' ')).toBe('9,50 ₼');
  });
});

describe('initials', () => {
  it('takes the first and last name initials', () => {
    expect(initials('Leyla Aliyeva')).toBe('LA');
    expect(initials('  leyla  ')).toBe('L');
    expect(initials('Mir Jalal Pashayev')).toBe('MP');
    expect(initials('')).toBe('?');
  });
});
