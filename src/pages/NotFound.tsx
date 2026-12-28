import { useTranslation } from 'react-i18next';
import { LuArrowRight } from 'react-icons/lu';
import Container from '../components/layout/Container';
import LinkButton from '../components/ui/LinkButton';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function NotFound() {
  const { t } = useTranslation();
  useDocumentTitle(t('notFound.title'));

  return (
    <Container className="grid min-h-[70vh] place-items-center py-16 text-center">
      <div className="animate-fade-up">
        <p className="text-8xl font-extrabold tracking-tighter text-brand-600 sm:text-9xl">404</p>
        <div aria-hidden className="road-dash animate-drive mx-auto mt-2 h-0.5 w-56 text-neutral-300" />
        <h1 className="mt-8 text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">{t('notFound.title')}</h1>
        <p className="mx-auto mt-3 max-w-md text-pretty text-neutral-600">{t('notFound.text')}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <LinkButton to="/" size="lg">
            {t('notFound.home')}
          </LinkButton>
          <LinkButton to="/tickets" variant="secondary" size="lg">
            {t('notFound.tickets')}
            <LuArrowRight className="size-5" aria-hidden />
          </LinkButton>
        </div>
      </div>
    </Container>
  );
}
