import { useTranslation } from 'react-i18next';
import Container from '../layout/Container';
import SectionHeading from '../ui/SectionHeading';
import RouteList from './RouteList';

export default function PopularRoutes() {
  const { t } = useTranslation();

  return (
    <section className="py-16 sm:py-24">
      <Container className="grid gap-8 lg:grid-cols-[24.5rem_minmax(0,1fr)] lg:gap-10">
        <SectionHeading title={t('routes.title')} description={t('routes.description')} />
        <RouteList />
      </Container>
    </section>
  );
}
