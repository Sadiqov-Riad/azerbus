import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useFormat } from '../../hooks/useFormat';
import { POPULAR_ROUTES } from '../../lib/cities';
import { routePath, type RoutePair } from '../../lib/routePages';
import { routeSummary } from '../../lib/trips';

/** Routes as rows of a timetable; each row leads to the page of that route. */
export default function RouteList({ routes = POPULAR_ROUTES }: { routes?: readonly RoutePair[] }) {
  const { t } = useTranslation();
  const { city, price, duration } = useFormat();

  return (
    <ul className="border-t-2 border-ink-900">
      {routes.map(({ from, to }) => {
        const { distanceKm, durationMin, fromPrice, dailyDepartures } = routeSummary(from, to);
        return (
          <li key={`${from}-${to}`} className="reveal border-b border-ink-200">
            <Link
              to={routePath({ from, to })}
              viewTransition
              className="group -mx-3 grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 rounded-sm px-3 py-4 transition-colors hover:bg-mist sm:grid-cols-[1fr_12rem_9rem] sm:py-5"
            >
              <span className="text-xl font-bold text-ink-900 group-hover:underline sm:text-2xl">
                {city(from)} – {city(to)}
              </span>
              <span className="text-ink-600 max-sm:order-last max-sm:col-span-2 sm:text-right">
                {t('routes.distance', { km: distanceKm })}, {duration(durationMin)}
                <span className="sm:block max-sm:before:content-[',_']">{t('routes.daily', { count: dailyDepartures })}</span>
              </span>
              <span className="text-right text-lg font-bold whitespace-nowrap text-ink-900 tabular-nums sm:text-xl">
                {t('routes.fromPrice', { price: price(fromPrice) })}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
