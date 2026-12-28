import { useTranslation } from 'react-i18next';
import { LuArrowRight, LuBus, LuRoute } from 'react-icons/lu';
import { useFormat } from '../../hooks/useFormat';
import type { CityId } from '../../lib/cities';
import { buildSearchUrl } from '../../lib/search';
import { routeSummary } from '../../lib/trips';
import LinkButton from '../ui/LinkButton';

export default function RouteCard({ from, to }: { from: CityId; to: CityId }) {
  const { t } = useTranslation();
  const { city, price, duration } = useFormat();
  const { distanceKm, durationMin, fromPrice, dailyDepartures } = routeSummary(from, to);

  return (
    <article className="group relative flex h-full flex-col rounded-3xl border border-neutral-200 bg-white p-5 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium text-neutral-500">{t('routes.from')}</p>
          <h3 className="truncate text-xl font-bold text-neutral-900">{city(from)}</h3>
        </div>
        <div className="min-w-0 text-right">
          <p className="text-xs font-medium text-neutral-500">{t('routes.to')}</p>
          <h3 className="truncate text-xl font-bold text-neutral-900">{city(to)}</h3>
        </div>
      </div>

      {/* The road between the two cities, with the travel time in the middle. */}
      <div className="relative my-5 flex items-center" aria-hidden>
        <span className="size-2.5 shrink-0 rounded-full border-2 border-brand-600 bg-white" />
        <span className="road-dash h-0.5 flex-1 text-neutral-300" />
        <span className="absolute left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-semibold text-neutral-700 shadow-sm">
          <LuBus className="size-3.5 text-brand-600" />
          {duration(durationMin)}
        </span>
        <span className="size-2.5 shrink-0 rounded-full bg-brand-600" />
      </div>

      <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-neutral-600">
        <li className="flex items-center gap-1.5">
          <LuRoute className="size-4 text-neutral-400" aria-hidden />
          {t('routes.distance', { km: distanceKm })}
        </li>
        <li>{t('routes.daily', { count: dailyDepartures })}</li>
      </ul>

      <div className="mt-6 flex items-end justify-between gap-4 border-t border-dashed border-neutral-200 pt-5">
        <div>
          <p className="text-xs font-medium text-neutral-500">{t('routes.startingFrom')}</p>
          <p className="text-2xl font-extrabold tracking-tight text-neutral-900">{price(fromPrice)}</p>
        </div>
        {/* The link stretches over the whole card, so the card is one big click target. */}
        <LinkButton
          to={buildSearchUrl({ from, to })}
          size="sm"
          aria-label={`${t('routes.reserve')}: ${city(from)} – ${city(to)}`}
          className="after:absolute after:inset-0 after:rounded-3xl"
        >
          {t('routes.reserve')}
          <LuArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </LinkButton>
      </div>
    </article>
  );
}
