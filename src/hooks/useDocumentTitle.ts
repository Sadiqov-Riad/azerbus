import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

/** Sets `<title>` for the current page; without an argument it restores the default (home) title. */
export function useDocumentTitle(title?: string) {
  const { t } = useTranslation();
  const siteName = t('meta.siteName');
  const defaultTitle = t('meta.title');

  useEffect(() => {
    document.title = title ? `${title} · ${siteName}` : defaultTitle;
  }, [title, siteName, defaultTitle]);
}
