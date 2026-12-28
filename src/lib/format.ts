import type { TFunction } from 'i18next';
import { parseISODate } from './dates';
import type { Language } from './languages';

const NBSP = ' ';

/**
 * "13 ₼" or "8.50 ₼" (a comma in Russian and Azerbaijani): the qapik are left out only when there are
 * none. Written by hand for the same reason as the dates below: Chrome writes Azerbaijani numbers with
 * a point and Node with a comma, so the page would not match the HTML made at build time.
 */
export function formatPrice(amount: number, language: Language): string {
  const number = Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
  return `${language === 'en' ? number : number.replace('.', ',')}${NBSP}₼`;
}

// ── Dates ────────────────────────────────────────────────────────────────────
// Names are kept here instead of relying on Intl.DateTimeFormat: browsers ship different subsets of
// locale data (Azerbaijani dates fall back to "2026 M10 2, Fri" in some builds), and a hand-written
// formatter is identical everywhere and easy to test.

interface DateNames {
  weekdays: readonly string[];
  weekdaysShort: readonly string[];
  months: readonly string[];
  monthsShort: readonly string[];
}

// Index 0 is Sunday, like Date#getDay().
const NAMES: Record<Language, DateNames> = {
  en: {
    weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    weekdaysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    monthsShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  },
  ru: {
    weekdays: ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'],
    weekdaysShort: ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'],
    // Genitive case, as used in a full date ("2 октября").
    months: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
    monthsShort: ['янв.', 'февр.', 'мар.', 'апр.', 'мая', 'июн.', 'июл.', 'авг.', 'сент.', 'окт.', 'нояб.', 'дек.'],
  },
  az: {
    weekdays: ['bazar', 'bazar ertəsi', 'çərşənbə axşamı', 'çərşənbə', 'cümə axşamı', 'cümə', 'şənbə'],
    weekdaysShort: ['B.', 'B.e.', 'Ç.a.', 'Ç.', 'C.a.', 'C.', 'Ş.'],
    months: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'],
    monthsShort: ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avq', 'sen', 'okt', 'noy', 'dek'],
  },
};

/**
 * - `short` – "Fri, 2 Oct"
 * - `day`   – "Fri 2" (compact, for the fare calendar)
 * - `long`  – "Friday, 2 October 2026"
 */
export type DateStyle = 'short' | 'long' | 'day';

export function formatDate(iso: string, language: Language, style: DateStyle = 'short'): string {
  const date = parseISODate(iso);
  if (!date) return iso;

  const names = NAMES[language];
  const day = date.getDate();
  const weekday = date.getDay();
  const month = date.getMonth();
  const year = date.getFullYear();

  switch (style) {
    case 'day':
      return `${names.weekdaysShort[weekday]} ${day}`;
    case 'short':
      return language === 'az'
        ? `${day} ${names.monthsShort[month]}, ${names.weekdaysShort[weekday]}`
        : `${names.weekdaysShort[weekday]}, ${day} ${names.monthsShort[month]}`;
    case 'long':
      if (language === 'az') return `${day} ${names.months[month]} ${year}, ${names.weekdays[weekday]}`;
      return `${names.weekdays[weekday]}, ${day} ${names.months[month]} ${year}${language === 'ru' ? ' г.' : ''}`;
  }
}

export function formatDuration(totalMinutes: number, t: TFunction): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h && m) return t('duration.hm', { h, m });
  if (h) return t('duration.h', { h });
  return t('duration.m', { m });
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return `${first}${last}`.toUpperCase();
}
