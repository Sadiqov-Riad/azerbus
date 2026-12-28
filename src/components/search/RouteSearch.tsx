import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useBookings } from '../../hooks/useBookings';
import { useFormat } from '../../hooks/useFormat';
import { useNow } from '../../hooks/useNow';
import { useSearchForm } from '../../hooks/useSearchForm';
import { lowestFare } from '../../lib/bookings';
import { cn } from '../../lib/cn';
import type { RoutePair } from '../../lib/routePages';
import { routeSummary } from '../../lib/trips';
import Container from '../layout/Container';
import RouteMap from '../map/RouteMap';
import SearchForm from './SearchForm';

interface RouteSearchProps {
  title: string;
  initial: RoutePair;
  /** Shown above the title, e.g. breadcrumbs. */
  children?: ReactNode;
}

/** The search and the map edit the same query: choosing a city in one updates the other. */
export default function RouteSearch({ title, initial, children }: RouteSearchProps) {
  const { t } = useTranslation();
  const { price, duration } = useFormat();
  const bookings = useBookings();
  const now = useNow();
  const search = useSearchForm(initial);
  const { from, to, date, passengers } = search.query;

  const route = from && to && from !== to ? { from, to } : null;
  const fare = route && lowestFare({ ...route, date, passengers }, bookings, now);
  const summary = route && routeSummary(route.from, route.to);

  // A new answer slides in; the one the page opens with is simply there.
  const routeKey = `${from}-${to}`;
  const [firstRoute] = useState(routeKey);

  return (
    <section className="vt-band -mt-(--nav-h) overflow-clip bg-sea pt-(--nav-h)">
      <Container className="grid grid-cols-1 gap-x-10 pt-6 pb-10 sm:pt-10 lg:grid-cols-[24.5rem_minmax(0,1fr)] lg:pb-14">
        <div className="relative z-10">
          {children}
          <h1 className="vt-title text-[2.6rem] leading-[1.02] font-extrabold tracking-tight text-balance text-ink-900 sm:text-6xl lg:text-[3.4rem]">
            {title}
          </h1>
          <div className="mt-6 sm:mt-7">
            <SearchForm
              search={search}
              layout="panel"
              submitLabel={fare ? t('search.submitFrom', { price: price(fare) }) : undefined}
            />
          </div>
          {/* Two lines are reserved, so choosing another city never moves the page. */}
          <p className="mt-4 min-h-12 text-ink-700" aria-live="polite">
            {summary && (
              <span key={routeKey} className={cn('block', routeKey !== firstRoute && 'animate-rise')}>
                {[
                  t('routes.distance', { km: summary.distanceKm }),
                  duration(summary.durationMin),
                  t('routes.daily', { count: summary.dailyDepartures }),
                ].join(', ')}
              </span>
            )}
          </p>
        </div>

        <RouteMap from={from} to={to} onSelect={(city) => search.change({ to: city })} className="self-center max-lg:mt-2" />
      </Container>
    </section>
  );
}
