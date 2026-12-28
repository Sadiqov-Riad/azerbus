import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useViewTransitionState } from 'react-router-dom';
import { useFormat } from '../../hooks/useFormat';
import { cn } from '../../lib/cn';
import type { Trip } from '../../lib/trips';
import Button from '../ui/Button';
import LinkButton from '../ui/LinkButton';
import { AMENITY_ICONS } from './amenity-icons';
import ClassBadge from './ClassBadge';
import RouteLine from './RouteLine';

interface TripCardProps {
  trip: Trip;
  seatsLeft: number;
  passengers: number;
}

const LOW_SEATS = 5;

export default function TripCard({ trip, seatsLeft, passengers }: TripCardProps) {
  const { t } = useTranslation();
  const { city, price, duration } = useFormat();
  const { pathname, search } = useLocation();

  const booking = `/booking/${trip.id}?passengers=${passengers}`;
  // While its booking opens, the card turns into the trip summary there. Otherwise it only keeps its place in the list.
  const opening = useViewTransitionState(booking);

  const soldOut = seatsLeft === 0;
  const notEnough = !soldOut && seatsLeft < passengers;
  const unavailable = soldOut || notEnough;

  return (
    <article
      style={opening ? undefined : { '--vt-name': `trip-${trip.id}` } as CSSProperties}
      className={cn(
        opening ? 'vt-trip' : 'vt-item',
        'rounded-lg border border-ink-200 bg-surface transition-colors',
        soldOut ? 'bg-ink-50' : 'hover:border-ink-500',
      )}
    >
      <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-8">
        <div className={cn('min-w-0', soldOut && 'opacity-60')}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <ClassBadge busClass={trip.busClass} />
            <p
              className={cn(
                'flex items-center gap-1.5 text-sm font-medium',
                soldOut ? 'text-ink-500' : seatsLeft <= LOW_SEATS ? 'text-amber-700' : 'text-emerald-700',
              )}
            >
              <span
                aria-hidden
                className={cn(
                  'size-2 rounded-full',
                  soldOut ? 'bg-ink-400' : seatsLeft <= LOW_SEATS ? 'bg-amber-500' : 'bg-emerald-500',
                )}
              />
              {soldOut ? t('tickets.soldOut') : t('tickets.seatsLeft', { count: seatsLeft })}
            </p>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div>
              <p className="text-3xl leading-none font-extrabold tracking-tight text-ink-900 tabular-nums sm:text-4xl">
                {trip.departure}
              </p>
              <p className="mt-0.5 text-ink-600">{city(trip.from)}</p>
            </div>

            <RouteLine label={duration(trip.durationMin)} />

            <div className="text-right">
              <p className="text-3xl leading-none font-extrabold tracking-tight text-ink-900 tabular-nums sm:text-4xl">
                {trip.arrival}
              </p>
              <p className="mt-0.5 text-ink-600">{city(trip.to)}</p>
            </div>
          </div>

          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5">
            {trip.amenities.map((amenity) => {
              const Icon = AMENITY_ICONS[amenity];
              return (
                <li key={amenity} className="flex items-center gap-1.5 text-sm text-ink-600">
                  <Icon className="size-4" aria-hidden />
                  {t(`bus.amenity.${amenity}`)}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-ink-200 pt-4 lg:flex-col lg:items-end lg:justify-center lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
          <div className="lg:text-right">
            <p className={cn('text-2xl font-extrabold tracking-tight text-ink-900', soldOut && 'text-ink-500')}>
              {price(trip.price)}
            </p>
            <p className="text-sm text-ink-600">{t('common.perPassenger')}</p>
          </div>

          {unavailable ? (
            <Button disabled variant="secondary">
              {soldOut ? t('tickets.soldOut') : t('tickets.notEnoughSeats')}
            </Button>
          ) : (
            <LinkButton
              to={booking}
              state={{ results: `${pathname}${search}` }}
              // Many cards share the same label, so give each link a distinguishing name.
              aria-label={`${t('tickets.select')}: ${trip.departure} – ${trip.arrival}`}
            >
              {t('tickets.select')}
            </LinkButton>
          )}
        </div>
      </div>
    </article>
  );
}
