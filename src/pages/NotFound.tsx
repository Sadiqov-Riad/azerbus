import { useTranslation } from 'react-i18next';
import Container from '../components/layout/Container';
import PageMeta from '../components/layout/PageMeta';
import LinkButton from '../components/ui/LinkButton';

export default function NotFound() {
  const { t } = useTranslation();

  return (
    <Container className="grid min-h-[70vh] place-items-center py-16">
      <PageMeta title={t('notFound.title')} noindex />
      <div className="w-full max-w-xl">
        {/* A route that never reaches its stop. */}
        <svg viewBox="0 0 520 60" className="w-full" fill="none" aria-hidden>
          <path d="M22 30H250" className="stroke-route" strokeWidth="7" />
          <path d="M262 30H480" className="stroke-ink-300" strokeWidth="7" strokeDasharray="14 12" />
          <circle cx="16" cy="30" r="11" className="fill-page stroke-route" strokeWidth="6" />
          <circle cx="500" cy="30" r="11" className="fill-white stroke-ink-300" strokeWidth="6" />
        </svg>
        <h1 className="mt-8 text-4xl font-extrabold tracking-tight text-ink-900 sm:text-5xl">{t('notFound.title')}</h1>
        <p className="mt-3 max-w-md text-lg text-pretty text-ink-600">{t('notFound.text')}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <LinkButton to="/" size="lg">
            {t('notFound.home')}
          </LinkButton>
          <LinkButton to="/tickets" variant="secondary" size="lg">
            {t('notFound.tickets')}
          </LinkButton>
        </div>
      </div>
    </Container>
  );
}
