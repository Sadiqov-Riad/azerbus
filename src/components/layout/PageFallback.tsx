import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import PageSkeleton from './PageSkeleton';

/** Stands in for a page that is not ready. Without a path it is the page of the current address. */
export default function PageFallback({ pathname }: { pathname?: string }) {
  const { t } = useTranslation();
  const location = useLocation();

  return (
    <div role="status" className="animate-fade">
      <span className="sr-only">{t('common.loading')}</span>
      <PageSkeleton pathname={pathname ?? location.pathname} />
    </div>
  );
}
