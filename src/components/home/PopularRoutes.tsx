import { useTranslation } from 'react-i18next';
import Container from '../layout/Container';
import SectionHeading from '../ui/SectionHeading';
import RouteGrid from './RouteGrid';

export default function PopularRoutes() {
  const { t } = useTranslation();

  return (
    <section className="py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow={t('routes.eyebrow')}
          title={t('routes.title1')}
          accent={t('routes.title2')}
          description={t('routes.description')}
        />
        <div className="mt-12">
          <RouteGrid />
        </div>
      </Container>
    </section>
  );
}
