import { useTranslation } from 'react-i18next';
import { LuCircleCheck } from 'react-icons/lu';
import { useFormat } from '../../hooks/useFormat';
import type { Trip } from '../../lib/trips';
import ClassBadge from './ClassBadge';

interface TripSummaryProps {
  trip: Trip;
  seats: readonly string[];
}

export default function TripSummary({ trip, seats }: TripSummaryProps) {
  const { t } = useTranslation();
  const { city, date, duration, price } = useFormat();

  return (
    <aside className="vt-trip rounded-lg bg-mist p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-ink-900">{t('booking.summary.title')}</h2>
        <ClassBadge busClass={trip.busClass} />
      </div>

      <p className="mt-1 text-sm text-ink-600">{date(trip.date, 'long')}</p>

      <ol className="mt-5 space-y-5 pl-7">
        <li className="relative">
          <span className="absolute top-4 -bottom-8 -left-[1.4375rem] w-1 bg-route" aria-hidden />
          <span className="absolute top-1.5 -left-7 size-3.5 rounded-full border-[3px] border-route bg-surface" aria-hidden />
          <p className="text-sm text-ink-600">{t('booking.summary.departure')}</p>
          <p className="text-lg font-bold text-ink-900">
            <span className="tabular-nums">{trip.departure}</span> {city(trip.from)}
          </p>
        </li>
        <li className="relative">
          <span className="absolute top-1.5 -left-7 size-3.5 rounded-full border-[3px] border-route bg-surface" aria-hidden />
          <p className="text-sm text-ink-600">
            {t('booking.summary.arrival')}, {duration(trip.durationMin)}
          </p>
          <p className="text-lg font-bold text-ink-900">
            <span className="tabular-nums">{trip.arrival}</span> {city(trip.to)}
          </p>
        </li>
      </ol>

      <div className="mt-5 border-t border-ink-300 pt-5">
        <p className="text-sm text-ink-600">{t('booking.summary.seats')}</p>
        {seats.length > 0 ? (
          <ul className="mt-2 flex flex-wrap gap-2">
            {seats.map((seat) => (
              <li key={seat} className="rounded-md bg-ink-900 px-2.5 pt-1.5 pb-1 text-sm leading-none font-bold text-on-ink tabular-nums">
                {seat}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-sm text-ink-500">{t('booking.summary.noSeats')}</p>
        )}
      </div>

      <div className="mt-5 space-y-2 border-t border-ink-300 pt-5 text-sm">
        {seats.length > 0 && (
          <div className="flex justify-between text-ink-600">
            <span>{t('booking.summary.fare', { count: seats.length, price: price(trip.price) })}</span>
            <span className="tabular-nums">{price(trip.price * seats.length)}</span>
          </div>
        )}
        <div className="flex items-baseline justify-between">
          <span className="font-semibold text-ink-900">{t('booking.summary.total')}</span>
          <span className="text-2xl font-extrabold tracking-tight text-ink-900 tabular-nums">
            {price(trip.price * seats.length)}
          </span>
        </div>
      </div>

      <p className="mt-5 flex items-start gap-2 text-sm text-ink-700">
        <LuCircleCheck className="mt-px size-4 shrink-0" aria-hidden />
        {t('booking.summary.freeCancellation')}
      </p>
    </aside>
  );
}
