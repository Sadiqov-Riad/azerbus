import { useTranslation } from 'react-i18next';
import { LuCheck } from 'react-icons/lu';
import CtaBanner from '../components/home/CtaBanner';
import ServicesGrid from '../components/home/ServicesGrid';
import Container from '../components/layout/Container';
import PageHeader from '../components/layout/PageHeader';
import PageMeta from '../components/layout/PageMeta';
import SectionHeading from '../components/ui/SectionHeading';
import { AMENITIES, BUS_CLASSES, CLASS_AMENITIES } from '../lib/trips';

export default function Services() {
  const { t } = useTranslation();

  return (
    <>
      <PageMeta title={t('seo.services.title')} description={t('seo.services.description')} />
      <PageHeader title={t('services.title')} subtitle={t('services.pageSubtitle')} />

      <section className="py-16 sm:py-20">
        <Container>
          <ServicesGrid />
        </Container>
      </section>

      <section className="pb-16 sm:pb-24">
        <Container className="grid gap-8 lg:grid-cols-[24.5rem_minmax(0,1fr)] lg:gap-10">
          <SectionHeading title={t('services.onboard.title')} description={t('services.onboard.description')} />
          <table className="w-full table-fixed text-left">
            <thead>
              <tr className="border-b-2 border-ink-900">
                <th scope="col" className="w-2/5 py-3">
                  <span className="sr-only">{t('services.onboard.amenity')}</span>
                </th>
                {BUS_CLASSES.map((busClass) => (
                  <th key={busClass} scope="col" className="px-1 py-3 text-center text-sm font-bold text-ink-900 sm:text-lg">
                    {t(`bus.class.${busClass}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {AMENITIES.map((amenity) => (
                <tr key={amenity} className="border-b border-ink-200">
                  <th scope="row" className="py-4 pr-2 font-medium text-ink-800 sm:text-lg">
                    {t(`bus.amenity.${amenity}`)}
                  </th>
                  {BUS_CLASSES.map((busClass) => {
                    const included = CLASS_AMENITIES[busClass].includes(amenity);
                    return (
                      <td key={busClass} className="px-1 py-4 text-center">
                        {included ? (
                          <LuCheck className="mx-auto size-6 text-ink-900" aria-hidden />
                        ) : (
                          <span className="text-ink-500" aria-hidden>
                            –
                          </span>
                        )}
                        <span className="sr-only">
                          {included ? t('services.onboard.included') : t('services.onboard.notIncluded')}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </Container>
      </section>

      <CtaBanner />
    </>
  );
}
