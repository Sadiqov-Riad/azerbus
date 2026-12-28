import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useBookings } from '../../hooks/useBookings';
import { useFormat } from '../../hooks/useFormat';
import { seatsLeft } from '../../lib/bookings';
import type { CityId } from '../../lib/cities';
import { cn } from '../../lib/cn';
import { addDays, todayISO } from '../../lib/dates';
import { buildSearchUrl } from '../../lib/search';
import { getTrips, isBookable } from '../../lib/trips';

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
  const activeRef = useRef<HTMLAnchorElement>(null);

  const today = todayISO();
  const first = addDays(selected, -3) < today ? today : addDays(selected, -3);
  const now = new Date();

  const days = Array.from({ length: DAYS }, (_, index) => {
    const date = addDays(first, index);
    const fares = getTrips(from, to, date)
      .filter((trip) => isBookable(trip, now) && seatsLeft(trip, bookings) >= passengers)
      .map((trip) => trip.price);
    return { date, lowest: fares.length > 0 ? Math.min(...fares) : null };
  });

  // On phones the strip scrolls sideways – keep the chosen day in view.
  useEffect(() => {
    activeRef.current?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' });
  }, [selected]);

  return (
    <nav aria-label={t('tickets.dateStrip')}>
      <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-7 sm:overflow-visible sm:px-0">
        {days.map(({ date, lowest }) => {
          const active = date === selected;
          return (
            <li key={date} className="min-w-[5.75rem] shrink-0 sm:min-w-0">
              <Link
                ref={active ? activeRef : undefined}
                to={buildSearchUrl({ from, to, date, passengers })}
                aria-current={active ? 'date' : undefined}
                className={cn(
                  'block rounded-2xl border px-3 py-2.5 text-center transition-colors',
                  active
                    ? 'border-brand-600 bg-brand-600 text-white shadow-brand'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:border-brand-200 hover:bg-brand-50/50',
                )}
              >
                <span className={cn('block text-xs font-medium whitespace-nowrap', active ? 'text-white' : 'text-neutral-500')}>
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
