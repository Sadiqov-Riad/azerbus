import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import RouteList from '../components/home/RouteList';
import Breadcrumbs from '../components/layout/Breadcrumbs';
import Container from '../components/layout/Container';
import PageMeta from '../components/layout/PageMeta';
import RouteSearch from '../components/search/RouteSearch';
import SectionHeading from '../components/ui/SectionHeading';
import { useFormat } from '../hooks/useFormat';
import { parseRouteSlug, relatedRoutes, type RoutePair } from '../lib/routePages';
import { allSeats, BUS_CLASSES, classFare, routeSummary } from '../lib/trips';
import NotFound from './NotFound';

function RouteDetails({ from, to }: RoutePair) {
  const { t } = useTranslation();
  const { city, price, duration } = useFormat();
  const summary = routeSummary(from, to);
  const cities = { from: city(from), to: city(to) };

  return (
    <>
      <PageMeta
        title={t('seo.route.title', cities)}
        description={t('seo.route.description', {
          ...cities,
          facts: [
            t('routes.distance', { km: summary.distanceKm }),
            duration(summary.durationMin),
            t('routes.daily', { count: summary.dailyDepartures }),
            t('routes.fromPrice', { price: price(summary.fromPrice) }),
          ].join(', '),
        })}
      />

      <RouteSearch title={t('routePage.title', cities)} initial={{ from, to }}>
        <Breadcrumbs current={`${cities.from} – ${cities.to}`} />
      </RouteSearch>

      <section className="pt-16 sm:pt-24">
        <Container className="grid gap-8 lg:grid-cols-[24.5rem_minmax(0,1fr)] lg:gap-10">
          <SectionHeading title={t('routePage.fares.title')} description={t('routePage.fares.description')} />
          <table className="w-full text-left tabular-nums">
            <thead>
              <tr className="border-b-2 border-ink-900 text-sm text-ink-600 sm:text-base">
                <th scope="col" className="py-3 pr-2 font-medium">{t('routePage.fares.class')}</th>
                <th scope="col" className="px-2 py-3 font-medium">{t('routePage.fares.duration')}</th>
                <th scope="col" className="px-2 py-3 text-right font-medium max-sm:hidden">{t('routePage.fares.seats')}</th>
                <th scope="col" className="py-3 pl-2 text-right font-medium">{t('routePage.fares.price')}</th>
              </tr>
            </thead>
            <tbody>
              {BUS_CLASSES.map((busClass) => {
                const fare = classFare(from, to, busClass);
                return (
                  <tr key={busClass} className="border-b border-ink-200">
                    <th scope="row" className="py-4 pr-2 text-lg font-bold text-ink-900 sm:text-2xl">{t(`bus.class.${busClass}`)}</th>
                    <td className="px-2 py-4 text-ink-600">{duration(fare.durationMin)}</td>
                    <td className="px-2 py-4 text-right text-ink-600 max-sm:hidden">{allSeats(busClass).length}</td>
                    <td className="py-4 pl-2 text-right text-lg font-bold whitespace-nowrap text-ink-900 sm:text-xl">{price(fare.price)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Container>
      </section>

      <section className="pt-16 sm:pt-20">
        <Container className="grid gap-4 lg:grid-cols-[24.5rem_minmax(0,1fr)] lg:gap-10">
          <SectionHeading title={t('routePage.timetable.title')} />
          <div className="max-w-2xl space-y-3 text-lg text-pretty text-ink-700">
            <p>{t('routePage.timetable.text', { first: summary.firstDeparture, last: summary.lastDeparture })}</p>
            <p className="font-semibold text-ink-900">{t('footer.demo')}</p>
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-24">
        <Container className="grid gap-8 lg:grid-cols-[24.5rem_minmax(0,1fr)] lg:gap-10">
          <SectionHeading title={t('routePage.related')} description={t('routes.description')} />
          <RouteList routes={relatedRoutes({ from, to })} />
        </Container>
      </section>
    </>
  );
}

/** One page per route, such as `/routes/baku-ganja`: what people look up before choosing a date. */
export default function RoutePage() {
  const { route: slug = '' } = useParams();
  const route = parseRouteSlug(slug);

  if (!route) return <NotFound />;
  // `key` starts the search afresh when another route is opened from this page.
  return <RouteDetails key={slug} {...route} />;
}
