import { useTranslation } from 'react-i18next';
import { LuBadgeCheck, LuClock, LuShieldCheck, LuSofa } from 'react-icons/lu';
import CtaBanner from '../components/home/CtaBanner';
import ServiceCard from '../components/home/ServiceCard';
import Container from '../components/layout/Container';
import PageHeader from '../components/layout/PageHeader';
import ClassBadge from '../components/trips/ClassBadge';
import SeatLayoutGlyph from '../components/trips/SeatLayoutGlyph';
import { AMENITY_ICONS } from '../components/trips/amenity-icons';
import Reveal from '../components/ui/Reveal';
import SectionHeading from '../components/ui/SectionHeading';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { CITY_IDS } from '../lib/cities';
import { allSeats, BUS_CLASSES, CLASS_AMENITIES, routeSummary, seatColumns } from '../lib/trips';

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
  useDocumentTitle(t('nav.about'));

  return (
    <>
      <PageHeader title={t('about.title')} subtitle={t('about.subtitle')} />

      <section className="py-16 sm:py-24">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
            <Reveal>
              <p className="mb-3 inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold tracking-wide text-brand-700 uppercase">
                {t('about.story.eyebrow')}
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-balance text-neutral-900 sm:text-4xl">
                {t('about.story.title')}
              </h2>
              <p className="mt-5 leading-relaxed text-pretty text-neutral-600 sm:text-lg">{t('about.story.p1')}</p>
              <p className="mt-4 leading-relaxed text-pretty text-neutral-600 sm:text-lg">{t('about.story.p2')}</p>
            </Reveal>

            <Reveal delay={0.1}>
              <dl className="grid grid-cols-2 gap-4">
                {STATS.map(({ key, value }) => (
                  <div
                    key={key}
                    className="flex flex-col-reverse rounded-3xl border border-neutral-200 bg-white p-6 shadow-soft sm:p-8"
                  >
                    <dt className="mt-1 text-sm font-medium text-neutral-600">{t(`about.stats.${key}`)}</dt>
                    <dd className="text-4xl font-extrabold tracking-tight text-brand-600 tabular-nums sm:text-5xl">{value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="border-y border-neutral-200 bg-white py-16 sm:py-24">
        <Container>
          <SectionHeading eyebrow={t('about.values.eyebrow')} title={t('about.values.title1')} accent={t('about.values.title2')} />
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(({ key, icon }, index) => (
              <li key={key}>
                <Reveal delay={index * 0.08} className="h-full">
                  <ServiceCard icon={icon} title={t(`about.values.${key}.title`)} description={t(`about.values.${key}.text`)} />
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="py-16 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow={t('about.fleet.eyebrow')}
            title={t('about.fleet.title1')}
            accent={t('about.fleet.title2')}
            description={t('about.fleet.description')}
          />
          <ul className="mt-12 grid gap-5 lg:grid-cols-3">
            {BUS_CLASSES.map((busClass, index) => {
              const { left, right } = seatColumns(busClass);
              return (
                <li key={busClass}>
                  <Reveal delay={index * 0.08} className="h-full">
                    <article className="flex h-full flex-col rounded-3xl border border-neutral-200 bg-white p-6 shadow-soft sm:p-7">
                      <div className="flex items-center justify-between gap-3">
                        <ClassBadge busClass={busClass} />
                        <span className="text-sm font-medium text-neutral-500">
                          {t('about.fleet.seats', { count: allSeats(busClass).length })}
                        </span>
                      </div>
                      <p className="mt-5 text-pretty text-neutral-700">{t(`about.fleet.${busClass}`)}</p>
                      <ul className="mt-5 flex flex-wrap gap-2">
                        {CLASS_AMENITIES[busClass].map((amenity) => {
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
                      <div className="mt-auto flex items-center gap-3 border-t border-dashed border-neutral-200 pt-5 text-sm font-semibold text-neutral-700">
                        <SeatLayoutGlyph busClass={busClass} />
                        {t('about.fleet.layout', { left: left.length, right: right.length })}
                      </div>
                    </article>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      <div className="pt-0">
        <CtaBanner />
      </div>
    </>
  );
}
