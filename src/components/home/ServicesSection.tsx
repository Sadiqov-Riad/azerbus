import { useTranslation } from 'react-i18next';
import Container from '../layout/Container';
import SectionHeading from '../ui/SectionHeading';
import ServicesGrid from './ServicesGrid';

export default function ServicesSection() {
  const { t } = useTranslation();

  return (
    <section className="py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow={t('services.eyebrow')}
          title={t('services.title1')}
          accent={t('services.title2')}
          description={t('services.description')}
        />
        <div className="mt-12">
          <ServicesGrid count={3} />
        </div>
      </Container>
    </section>
  );
}
