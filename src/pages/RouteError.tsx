import { useTranslation } from 'react-i18next';
import { LuRefreshCw, LuTriangleAlert } from 'react-icons/lu';
import Container from '../components/layout/Container';
import PageMeta from '../components/layout/PageMeta';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { useLanguage } from '../hooks/useLanguage';
import { localizedPath } from '../lib/languages';
import { buttonClasses } from '../components/ui/button-styles';

/**
 * Shown instead of a blank page when a page crashes, or when its code cannot be loaded: offline, or
 * a tab left open across a deployment that replaced the files. Both ways out are full page loads on
 * purpose, because that is what fetches the current version of the app.
 */
export default function RouteError() {
  const { t } = useTranslation();
  const language = useLanguage();

  return (
    <Container className="py-16 sm:py-24">
      <PageMeta title={t('crash.title')} noindex />
      <div role="alert">
        <EmptyState heading="h1" icon={LuTriangleAlert} title={t('crash.title')} text={t('crash.text')}>
          <Button size="lg" onClick={() => window.location.reload()}>
            <LuRefreshCw className="size-5" aria-hidden />
            {t('crash.reload')}
          </Button>
          <a href={localizedPath(language, '/')} className={buttonClasses({ variant: 'secondary', size: 'lg' })}>
            {t('notFound.home')}
          </a>
        </EmptyState>
      </div>
    </Container>
  );
}
