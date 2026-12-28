import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../../hooks/useLanguage';
import { pageUrl } from '../../lib/site';
import StructuredData from './StructuredData';

/** The way back to the home page, visible and as structured data (Google shows it above the result). */
export default function Breadcrumbs({ current }: { current: string }) {
  const { t } = useTranslation();
  const language = useLanguage();
  const { pathname } = useLocation();

  return (
    <nav aria-label={t('common.breadcrumbs')} className="mb-3">
      <ol className="flex flex-wrap items-center gap-x-2 text-ink-700">
        <li>
          <Link to="/" viewTransition className="font-semibold underline underline-offset-4 hover:text-ink-900">
            {t('common.home')}
          </Link>
        </li>
        <li aria-hidden>/</li>
        <li aria-current="page">{current}</li>
      </ol>
      <StructuredData
        data={{
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: t('common.home'), item: pageUrl(language, '/') },
            { '@type': 'ListItem', position: 2, name: current, item: pageUrl(language, pathname) },
          ],
        }}
      />
    </nav>
  );
}
