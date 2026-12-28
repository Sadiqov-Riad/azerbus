import { useTranslation } from 'react-i18next';
import { LuBadgeCheck, LuClock, LuShieldCheck, LuSofa } from 'react-icons/lu';
import BusClasses from '../components/home/BusClasses';
import CtaBanner from '../components/home/CtaBanner';
import ServiceCard from '../components/home/ServiceCard';
import Container from '../components/layout/Container';
import PageHeader from '../components/layout/PageHeader';
import PageMeta from '../components/layout/PageMeta';
import RouteMap from '../components/map/RouteMap';
import SectionHeading from '../components/ui/SectionHeading';
import { CITY_IDS } from '../lib/cities';
import { BUS_CLASSES, routeSummary } from '../lib/trips';

// The figures on this page are derived from the same data that powers the search,
// so the "about" numbers always match what visitors actually find in the app.
const ROUTES = CITY_IDS.flatMap((from) => CITY_IDS.filter((to) => to !== from).map((to) => ({ from, to })));
const DAILY_DEPARTURES = ROUTES.reduce((sum, { from, to }) => sum + routeSummary(from, to).dailyDepartures, 0);

const STATS = [
  { key: 'cities', value: String(CITY_IDS.length) },
  { key: 'routes', value: String(ROUTES.length) },
  { key: 'departures', value: `${Math.floor(DAILY_DEPARTURES / 50) * 50}+` },
  { key: 'classes', value: String(BUS_CLASSES.length) },
] as const;

const VALUES = [
  { key: 'safety', icon: LuShieldCheck },
  { key: 'comfort', icon: LuSofa },
  { key: 'transparency', icon: LuBadgeCheck },
  { key: 'punctuality', icon: LuClock },
] as const;

export default function About() {
  const { t } = useTranslation();

  return (
    <>
      <PageMeta title={t('about.title')} description={t('seo.about')} />
      <PageHeader title={t('about.title')} subtitle={t('about.subtitle')} />

      <section className="py-16 sm:py-20">
        <Container>
          <dl className="grid grid-cols-2 gap-x-10 gap-y-8 lg:grid-cols-4">
            {STATS.map(({ key, value }) => (
              <div key={key} className="flex flex-col-reverse justify-end border-t-2 border-ink-900 pt-4">
                <dt className="mt-1 text-ink-600">{t(`about.stats.${key}`)}</dt>
                <dd className="text-4xl leading-none font-extrabold tracking-tight text-ink-900 tabular-nums sm:text-5xl">{value}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section className="overflow-clip bg-sea py-14 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-[24.5rem_minmax(0,1fr)] lg:items-center">
          <div className="relative z-10">
            <SectionHeading title={t('about.story.title')} />
            <p className="mt-5 text-lg text-pretty text-ink-800">{t('about.story.p1')}</p>
            <p className="mt-4 text-lg text-pretty text-ink-800">{t('about.story.p2')}</p>
          </div>
          <RouteMap from="baku" />
        </Container>
      </section>

      <section className="pt-16 sm:pt-24">
        <Container>
          <SectionHeading title={t('about.values.title')} />
          <ul className="mt-10 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(({ key, icon }) => (
              <li key={key} className="reveal">
                <ServiceCard icon={icon} title={t(`about.values.${key}.title`)} description={t(`about.values.${key}.text`)} />
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <BusClasses />
      <CtaBanner />
    </>
  );
}
