import { useTranslation } from 'react-i18next';
import { LuArrowRight, LuBus } from 'react-icons/lu';
import { useFormat } from '../../hooks/useFormat';
import { cn } from '../../lib/cn';
import type { Trip } from '../../lib/trips';
import Button from '../ui/Button';
import LinkButton from '../ui/LinkButton';
import { AMENITY_ICONS } from './amenity-icons';
import ClassBadge from './ClassBadge';

interface TripCardProps {
  trip: Trip;
  seatsLeft: number;
  passengers: number;
}

const LOW_SEATS = 5;

export default function TripCard({ trip, seatsLeft, passengers }: TripCardProps) {
  const { t } = useTranslation();
  const { city, price, duration } = useFormat();

  const soldOut = seatsLeft === 0;
  const notEnough = !soldOut && seatsLeft < passengers;
  const unavailable = soldOut || notEnough;

  return (
    <article
      className={cn(
        'rounded-3xl border border-neutral-200 bg-white shadow-soft transition-shadow duration-300 hover:shadow-lift',
        soldOut && 'bg-neutral-50',
      )}
    >
      <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-8">
        <div className={cn('min-w-0', soldOut && 'opacity-60')}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <ClassBadge busClass={trip.busClass} />
            <p
              className={cn(
                'flex items-center gap-1.5 text-sm font-medium',
                soldOut ? 'text-neutral-500' : seatsLeft <= LOW_SEATS ? 'text-amber-700' : 'text-emerald-700',
              )}
            >
              <span
                aria-hidden
                className={cn(
                  'size-2 rounded-full',
                  soldOut ? 'bg-neutral-400' : seatsLeft <= LOW_SEATS ? 'bg-amber-500' : 'bg-emerald-500',
                )}
              />
              {soldOut ? t('tickets.soldOut') : t('tickets.seatsLeft', { count: seatsLeft })}
            </p>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div>
              <p className="text-2xl font-extrabold tracking-tight text-neutral-900 tabular-nums sm:text-3xl">
                {trip.departure}
              </p>
              <p className="mt-0.5 text-sm text-neutral-500">{city(trip.from)}</p>
            </div>

            <div className="flex min-w-14 flex-1 flex-col items-center gap-1.5">
              <span className="text-xs font-medium whitespace-nowrap text-neutral-500">{duration(trip.durationMin)}</span>
              <div className="relative flex w-full items-center" aria-hidden>
                <span className="size-2 shrink-0 rounded-full border-2 border-brand-600 bg-white" />
                <span className="road-dash h-0.5 flex-1 text-neutral-300" />
                <LuBus className="mx-1 size-4 shrink-0 text-brand-600" />
                <span className="road-dash h-0.5 flex-1 text-neutral-300" />
                <span className="size-2 shrink-0 rounded-full bg-brand-600" />
              </div>
            </div>

            <div className="text-right">
              <p className="text-2xl font-extrabold tracking-tight text-neutral-900 tabular-nums sm:text-3xl">
                {trip.arrival}
              </p>
              <p className="mt-0.5 text-sm text-neutral-500">{city(trip.to)}</p>
            </div>
          </div>

          <ul className="mt-5 flex flex-wrap gap-2">
            {trip.amenities.map((amenity) => {
              const Icon = AMENITY_ICONS[amenity];
              return (
                <li
                  key={amenity}
                  className="flex items-center gap-1.5 rounded-lg bg-neutral-50 px-2.5 py-1.5 text-xs font-medium text-neutral-600 ring-1 ring-neutral-200/70"
                >
                  <Icon className="size-3.5 text-neutral-500" aria-hidden />
                  {t(`bus.amenity.${amenity}`)}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-dashed border-neutral-200 pt-4 lg:flex-col lg:items-end lg:justify-center lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
          <div className="lg:text-right">
            <p className={cn('text-2xl font-extrabold tracking-tight text-neutral-900', soldOut && 'text-neutral-500')}>
              {price(trip.price)}
            </p>
            <p className="text-xs text-neutral-500">{t('common.perPassenger')}</p>
          </div>

          {unavailable ? (
            <Button disabled variant="secondary">
              {soldOut ? t('tickets.soldOut') : t('tickets.notEnoughSeats')}
            </Button>
          ) : (
            <LinkButton
              to={`/booking/${trip.id}?passengers=${passengers}`}
              // Many cards share the same label, so give each link a distinguishing name.
              aria-label={`${t('tickets.select')}: ${trip.departure} – ${trip.arrival}`}
            >
              {t('tickets.select')}
              <LuArrowRight className="size-4" aria-hidden />
            </LinkButton>
          )}
        </div>
      </div>
    </article>
  );
}
