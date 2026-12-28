import { useTranslation } from 'react-i18next';
import CtaBanner from '../components/home/CtaBanner';
import ServicesGrid from '../components/home/ServicesGrid';
import Container from '../components/layout/Container';
import PageHeader from '../components/layout/PageHeader';
import ClassBadge from '../components/trips/ClassBadge';
import { AMENITY_ICONS } from '../components/trips/amenity-icons';
import Reveal from '../components/ui/Reveal';
import SectionHeading from '../components/ui/SectionHeading';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { AMENITIES, BUS_CLASSES, CLASS_AMENITIES } from '../lib/trips';

export default function Services() {
  const { t } = useTranslation();
  const title = `${t('services.title1')} ${t('services.title2')}`;
  useDocumentTitle(title);

  return (
    <>
      <PageHeader title={title} subtitle={t('services.pageSubtitle')} />

      <section className="py-16 sm:py-24">
        <Container>
          <ServicesGrid />
        </Container>
      </section>

      <section className="border-y border-neutral-200 bg-white py-16 sm:py-24">
        <Container>
          <SectionHeading
            title={t('services.onboard.title1')}
            accent={t('services.onboard.title2')}
            description={t('services.onboard.description')}
          />
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {AMENITIES.map((amenity, index) => {
              const Icon = AMENITY_ICONS[amenity];
              return (
                <li key={amenity}>
                  <Reveal delay={index * 0.08} className="h-full">
                    <div className="h-full rounded-3xl bg-neutral-50 p-6 ring-1 ring-neutral-200/70">
                      <span className="grid size-12 place-items-center rounded-2xl bg-white text-brand-600 shadow-sm ring-1 ring-neutral-200">
                        <Icon className="size-6" aria-hidden />
                      </span>
                      <h3 className="mt-5 text-lg font-bold text-neutral-900">{t(`bus.amenity.${amenity}`)}</h3>
                      <ul className="mt-4 flex flex-wrap gap-1.5">
                        {BUS_CLASSES.filter((busClass) => CLASS_AMENITIES[busClass].includes(amenity)).map((busClass) => (
                          <li key={busClass}>
                            <ClassBadge busClass={busClass} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      <div className="pt-16 sm:pt-24">
        <CtaBanner />
      </div>
    </>
  );
}
