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
    <aside className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-soft sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-neutral-900">{t('booking.summary.title')}</h2>
        <ClassBadge busClass={trip.busClass} />
      </div>

      <p className="mt-1 text-sm text-neutral-600">{date(trip.date, 'long')}</p>

      <ol className="relative mt-5 space-y-5 pl-7">
        <span className="absolute top-2 bottom-2 left-[0.4rem] w-0.5 bg-[repeating-linear-gradient(to_bottom,var(--color-neutral-300)_0_4px,transparent_4px_8px)]" aria-hidden />
        <li className="relative">
          <span className="absolute top-1.5 -left-7 size-3.5 rounded-full border-2 border-brand-600 bg-white" aria-hidden />
          <p className="text-xs font-medium text-neutral-500">{t('booking.summary.departure')}</p>
          <p className="font-bold text-neutral-900">
            <span className="tabular-nums">{trip.departure}</span> · {city(trip.from)}
          </p>
        </li>
        <li className="relative">
          <span className="absolute top-1.5 -left-7 size-3.5 rounded-full bg-brand-600" aria-hidden />
          <p className="text-xs font-medium text-neutral-500">
            {t('booking.summary.arrival')} · {duration(trip.durationMin)}
          </p>
          <p className="font-bold text-neutral-900">
            <span className="tabular-nums">{trip.arrival}</span> · {city(trip.to)}
          </p>
        </li>
      </ol>

      <div className="mt-5 border-t border-dashed border-neutral-200 pt-5">
        <p className="text-xs font-medium text-neutral-500">{t('booking.summary.seats')}</p>
        {seats.length > 0 ? (
          <ul className="mt-2 flex flex-wrap gap-2">
            {seats.map((seat) => (
              <li key={seat} className="rounded-lg bg-brand-50 px-2.5 py-1 text-sm font-bold text-brand-700 tabular-nums">
                {seat}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-sm text-neutral-500">{t('booking.summary.noSeats')}</p>
        )}
      </div>

      <div className="mt-5 space-y-2 border-t border-dashed border-neutral-200 pt-5 text-sm">
        {seats.length > 0 && (
          <div className="flex justify-between text-neutral-600">
            <span>{t('booking.summary.fare', { count: seats.length, price: price(trip.price) })}</span>
            <span className="tabular-nums">{price(trip.price * seats.length)}</span>
          </div>
        )}
        <div className="flex items-baseline justify-between">
          <span className="font-semibold text-neutral-900">{t('booking.summary.total')}</span>
          <span className="text-2xl font-extrabold tracking-tight text-neutral-900 tabular-nums">
            {price(trip.price * seats.length)}
          </span>
        </div>
      </div>

      <p className="mt-5 flex items-start gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-800">
        <LuCircleCheck className="mt-px size-4 shrink-0" aria-hidden />
        {t('booking.summary.freeCancellation')}
      </p>
    </aside>
  );
}
