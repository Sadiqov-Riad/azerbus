import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import { useBookings } from '../../hooks/useBookings';
import { useFormat } from '../../hooks/useFormat';
import { useNow } from '../../hooks/useNow';
import { lowestFare } from '../../lib/bookings';
import type { CityId } from '../../lib/cities';
import { cn } from '../../lib/cn';
import { addDays, todayISO } from '../../lib/dates';

interface DateStripProps {
  from: CityId;
  to: CityId;
  selected: string;
  passengers: number;
}

const DAYS = 7;

/** A week of dates with the lowest fare of each day, so people can pick a cheaper day at a glance. */
export default function DateStrip({ from, to, selected, passengers }: DateStripProps) {
  const { t } = useTranslation();
  const { price, date: formatDate } = useFormat();
  const bookings = useBookings();
  const now = useNow();
  const [params] = useSearchParams();
  const listRef = useRef<HTMLUListElement>(null);

  const today = todayISO(now);
  const first = addDays(selected, -3) < today ? today : addDays(selected, -3);

  const days = Array.from({ length: DAYS }, (_, index) => {
    const date = addDays(first, index);
    return { date, lowest: lowestFare({ from, to, date, passengers }, bookings, now) };
  });

  // Only the date changes: passengers, sorting and filters stay as they are.
  const urlFor = (date: string) => {
    const next = new URLSearchParams(params);
    next.set('date', date);
    return `?${next}`;
  };

  // On phones the strip scrolls sideways – keep the chosen day in view. Only the strip itself may move:
  // `scrollIntoView` would also scroll the page and undo the position restored after going back.
  useEffect(() => {
    const list = listRef.current;
    const active = list?.querySelector('[aria-current]');
    if (!list || !active) return;
    const offset = active.getBoundingClientRect().left - list.getBoundingClientRect().left;
    list.scrollLeft += offset - (list.clientWidth - active.clientWidth) / 2;
  }, [selected]);

  return (
    <nav aria-label={t('tickets.dateStrip')}>
      <ul
        ref={listRef}
        className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-7 sm:overflow-visible sm:px-0"
      >
        {days.map(({ date, lowest }) => {
          const active = date === selected;
          return (
            <li key={date} className="min-w-[5.75rem] shrink-0 sm:min-w-0">
              <Link
                to={urlFor(date)}
                preventScrollReset
                viewTransition
                aria-current={active ? 'date' : undefined}
                className={cn(
                  'block rounded-md border px-3 py-2.5 text-center transition-colors',
                  active
                    ? 'border-ink-900 bg-ink-900 text-on-ink'
                    : 'border-ink-200 bg-surface text-ink-700 hover:border-ink-900',
                )}
              >
                <span className={cn('block text-sm font-medium whitespace-nowrap', active ? 'text-on-ink' : 'text-ink-500')}>
                  {formatDate(date, 'day')}
                </span>
                <span className="mt-0.5 block text-sm font-bold whitespace-nowrap">{lowest === null ? '—' : price(lowest)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
