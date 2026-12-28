import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LuArrowRight, LuSearchX } from 'react-icons/lu';
import { useBookings } from '../../hooks/useBookings';
import { useFormat } from '../../hooks/useFormat';
import { seatsLeft } from '../../lib/bookings';
import type { CityId } from '../../lib/cities';
import { addDays } from '../../lib/dates';
import { buildSearchUrl } from '../../lib/search';
import {
  DAY_PERIODS,
  filterTrips,
  hasActiveFilters,
  NO_FILTERS,
  SORT_KEYS,
  sortTrips,
  toggle,
  type SortKey,
  type TripFilters,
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
  const [sort, setSort] = useState<SortKey>('earliest');
  const [filters, setFilters] = useState<TripFilters>(NO_FILTERS);

  // Trips that have already left (or are about to) cannot be booked, so they are not listed.
  const departures = useMemo(() => getTrips(from, to, date).filter((trip) => isBookable(trip)), [from, to, date]);
  const visible = useMemo(() => sortTrips(filterTrips(departures, filters), sort), [departures, filters, sort]);

  const nextDay = addDays(date, 1);

  return (
    <div className="space-y-6">
      <DateStrip from={from} to={to} selected={date} passengers={passengers} />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="flex flex-wrap items-center gap-x-3 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
            {city(from)}
            <LuArrowRight className="size-6 text-brand-600" aria-hidden />
            {city(to)}
          </h2>
          <p className="mt-1.5 text-sm text-neutral-600" aria-live="polite">
            {formatDate(date, 'long')} · {t('search.passengerCount', { count: passengers })} ·{' '}
            {t('tickets.count', { count: visible.length })}
          </p>
        </div>

        {departures.length > 0 && (
          <label className="flex items-center gap-2 text-sm font-medium text-neutral-600">
            {t('tickets.sort.label')}
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as SortKey)}
              className="h-10 rounded-xl border border-neutral-300 bg-white px-3 text-sm font-semibold text-neutral-900 outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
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
                pressed={filters.classes.includes(busClass)}
                onClick={() => setFilters((current) => ({ ...current, classes: toggle(current.classes, busClass) }))}
              >
                {t(`bus.class.${busClass}`)}
              </FilterChip>
            ))}
          </div>
          <div role="group" aria-label={t('tickets.filters.departure')} className="flex flex-wrap items-center gap-2">
            {DAY_PERIODS.map((period) => (
              <FilterChip
                key={period}
                pressed={filters.periods.includes(period)}
                onClick={() => setFilters((current) => ({ ...current, periods: toggle(current.periods, period) }))}
              >
                {t(`tickets.filters.${period}`)}
              </FilterChip>
            ))}
          </div>
          {hasActiveFilters(filters) && (
            <button
              type="button"
              onClick={() => setFilters(NO_FILTERS)}
              className="text-sm font-semibold text-brand-700 hover:underline"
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
          <Button onClick={() => setFilters(NO_FILTERS)}>{t('tickets.filters.reset')}</Button>
        </EmptyState>
      ) : (
        <ul className="space-y-4">
          {visible.map((trip) => (
            <li key={trip.id}>
              <TripCard trip={trip} seatsLeft={seatsLeft(trip, bookings)} passengers={passengers} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
