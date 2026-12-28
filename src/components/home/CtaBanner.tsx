import { useTranslation } from 'react-i18next';
import Container from '../layout/Container';
import LinkButton from '../ui/LinkButton';

export default function CtaBanner() {
  const { t } = useTranslation();

  return (
    <section className="bg-sea py-14 sm:py-20">
      <Container className="flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <h2 className="text-3xl leading-tight font-extrabold tracking-tight text-balance text-ink-900 sm:text-4xl">
            {t('cta.title')}
          </h2>
          <p className="mt-3 text-lg text-pretty text-ink-700">{t('cta.text')}</p>
        </div>
        <LinkButton to="/tickets" size="lg">
          {t('cta.button')}
        </LinkButton>
      </Container>
    </section>
  );
}
