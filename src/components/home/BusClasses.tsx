import { useTranslation } from 'react-i18next';
import { allSeats, BUS_CLASSES, CLASS_AMENITIES, PRICE_FACTOR } from '../../lib/trips';
import Container from '../layout/Container';
import CabinPlan from '../trips/CabinPlan';
import SectionHeading from '../ui/SectionHeading';

/** Compares the bus classes by what differs between them: the cabin, what is on board and the price. */
export default function BusClasses() {
  const { t } = useTranslation();

  return (
    <section className="py-16 sm:py-24">
      <Container>
        <SectionHeading title={t('about.fleet.title')} />
        <ul className="mt-10 border-t-2 border-ink-900">
          {BUS_CLASSES.map((busClass) => {
            const extra = Math.round((PRICE_FACTOR[busClass] - 1) * 100);
            return (
              <li
                key={busClass}
                className="reveal grid gap-x-10 gap-y-5 border-b border-ink-200 py-8 md:grid-cols-2 lg:grid-cols-[24.5rem_minmax(0,1fr)_13rem] lg:items-center"
              >
                <div>
                  <h3 className="text-2xl font-bold text-ink-900">{t(`bus.class.${busClass}`)}</h3>
                  <p className="mt-1.5 text-pretty text-ink-600">{t(`about.fleet.${busClass}`)}</p>
                </div>
                <div className="pull-in">
                  <CabinPlan busClass={busClass} />
                </div>
                <div className="md:max-lg:col-span-2">
                  <p className="text-lg font-bold text-ink-900">
                    {extra > 0 ? t('about.fleet.priceDiff', { percent: extra }) : t('about.fleet.baseFare')}
                  </p>
                  <p className="mt-1 text-ink-600">
                    {[
                      t('about.fleet.seats', { count: allSeats(busClass).length }),
                      ...CLASS_AMENITIES[busClass].map((amenity) => t(`bus.amenity.${amenity}`)),
                    ].join(', ')}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
