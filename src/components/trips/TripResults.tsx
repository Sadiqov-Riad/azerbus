import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { LuSearchX } from 'react-icons/lu';
import { useSearchParams } from 'react-router-dom';
import { useBookings } from '../../hooks/useBookings';
import { useFormat } from '../../hooks/useFormat';
import { useNow } from '../../hooks/useNow';
import { seatsLeft } from '../../lib/bookings';
import type { CityId } from '../../lib/cities';
import { addDays } from '../../lib/dates';
import { buildSearchUrl } from '../../lib/search';
import {
  DAY_PERIODS,
  filterTrips,
  hasActiveFilters,
  NO_FILTERS,
  parseTripView,
  SORT_KEYS,
  sortTrips,
  toggle,
  withTripView,
  type SortKey,
  type TripView,
} from '../../lib/tripFilters';
import { BUS_CLASSES, getTrips, isBookable } from '../../lib/trips';
import Button from '../ui/Button';
import EmptyState from '../ui/EmptyState';
import LinkButton from '../ui/LinkButton';
import DateStrip from './DateStrip';
import FilterChip from './FilterChip';
import TripCard from './TripCard';

interface TripResultsProps {
  from: CityId;
  to: CityId;
  date: string;
  passengers: number;
}

export default function TripResults({ from, to, date, passengers }: TripResultsProps) {
  const { t } = useTranslation();
  const { city, date: formatDate } = useFormat();
  const bookings = useBookings();
  const now = useNow();
  const [params, setParams] = useSearchParams();
  const view = useMemo(() => parseTripView(params), [params]);
  const changeView = (changes: Partial<TripView>) =>
    setParams((current) => withTripView(current, { ...parseTripView(current), ...changes }), {
      replace: true,
      preventScrollReset: true,
      viewTransition: true,
    });

  // Trips that have already left (or are about to) cannot be booked, so they are not listed.
  const departures = useMemo(() => getTrips(from, to, date).filter((trip) => isBookable(trip, now)), [from, to, date, now]);
  const visible = useMemo(() => sortTrips(filterTrips(departures, view), view.sort), [departures, view]);

  const nextDay = addDays(date, 1);

  return (
    <div className="space-y-6">
      <DateStrip from={from} to={to} selected={date} passengers={passengers} />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl leading-tight font-extrabold tracking-tight text-ink-900 sm:text-4xl">
            {city(from)} – {city(to)}
          </h2>
          <p className="mt-1 text-ink-600" aria-live="polite">
            {[
              formatDate(date, 'long'),
              t('search.passengerCount', { count: passengers }),
              t('tickets.count', { count: visible.length }),
            ].join(', ')}
          </p>
        </div>

        {departures.length > 0 && (
          <label className="flex items-center gap-2 text-sm font-medium text-ink-600">
            {t('tickets.sort.label')}
            <select
              value={view.sort}
              onChange={(event) => changeView({ sort: event.target.value as SortKey })}
              className="h-10 rounded-md border border-ink-300 bg-surface px-3 text-sm font-semibold text-ink-900 outline-none focus:border-ink-900 focus:ring-2 focus:ring-ink-900"
            >
              {SORT_KEYS.map((key) => (
                <option key={key} value={key}>
                  {t(`tickets.sort.${key}`)}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {departures.length > 0 && (
        <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-8">
          <div role="group" aria-label={t('tickets.filters.busClass')} className="flex flex-wrap items-center gap-2">
            {BUS_CLASSES.map((busClass) => (
              <FilterChip
                key={busClass}
                pressed={view.classes.includes(busClass)}
                onClick={() => changeView({ classes: toggle(view.classes, busClass) })}
              >
                {t(`bus.class.${busClass}`)}
              </FilterChip>
            ))}
          </div>
          <div role="group" aria-label={t('tickets.filters.departure')} className="flex flex-wrap items-center gap-2">
            {DAY_PERIODS.map((period) => (
              <FilterChip
                key={period}
                pressed={view.periods.includes(period)}
                onClick={() => changeView({ periods: toggle(view.periods, period) })}
              >
                {t(`tickets.filters.${period}`)}
              </FilterChip>
            ))}
          </div>
          {hasActiveFilters(view) && (
            <button
              type="button"
              onClick={() => changeView(NO_FILTERS)}
              className="font-semibold text-ink-900 underline underline-offset-4"
            >
              {t('tickets.filters.reset')}
            </button>
          )}
        </div>
      )}

      {departures.length === 0 ? (
        <EmptyState icon={LuSearchX} title={t('tickets.empty.title')} text={t('tickets.empty.text')}>
          <LinkButton to={buildSearchUrl({ from, to, date: nextDay, passengers })}>
            {t('tickets.empty.nextDay', { date: formatDate(nextDay) })}
          </LinkButton>
          <LinkButton variant="secondary" to={buildSearchUrl({ from: to, to: from, date, passengers })}>
            {t('tickets.empty.reverse', { from: city(to), to: city(from) })}
          </LinkButton>
        </EmptyState>
      ) : visible.length === 0 ? (
        <EmptyState icon={LuSearchX} title={t('tickets.empty.filteredTitle')} text={t('tickets.empty.filteredText')}>
          <Button onClick={() => changeView(NO_FILTERS)}>{t('tickets.filters.reset')}</Button>
        </EmptyState>
      ) : (
        <ul className="space-y-4">
          {visible.map((trip, index) => (
            <li key={trip.id} className="animate-rise" style={{ animationDelay: `${Math.min(index, 6) * 50}ms` }}>
              <TripCard trip={trip} seatsLeft={seatsLeft(trip, bookings)} passengers={passengers} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
