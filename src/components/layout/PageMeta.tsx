import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../../hooks/useLanguage';
import { LOCALE_TAGS, SUPPORTED_LANGUAGES } from '../../lib/languages';
import { alternatesOf, pageUrl, SITE_NAME } from '../../lib/site';
import ShareImage from './ShareImage';

type PageMetaProps =
  | { title: string; description: string; noindex?: false }
  /** Personal and temporary pages stay out of search results, so they need no description. */
  | { title: string; description?: undefined; noindex: true };

const ogLocale = (tag: string) => tag.replace('-', '_');

/**
 * Title and metadata of a page. React moves these tags to `<head>`, both in the prerendered HTML and
 * when the page changes in the browser. The query string is left out of the address on purpose: every
 * search on `/tickets` is the same page to a search engine.
 */
export default function PageMeta({ title, description, noindex }: PageMetaProps) {
  const { t } = useTranslation();
  const language = useLanguage();
  const { pathname } = useLocation();
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} · ${SITE_NAME}`;

  if (noindex) {
    return (
      <>
        <title>{fullTitle}</title>
        <meta name="robots" content="noindex" />
      </>
    );
  }

  const url = pageUrl(language, pathname);

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {alternatesOf(pathname).map(({ hrefLang, href }) => (
        <link key={hrefLang} rel="alternate" hrefLang={hrefLang} href={href} />
      ))}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:locale" content={ogLocale(LOCALE_TAGS[language])} />
      {SUPPORTED_LANGUAGES.filter((code) => code !== language).map((code) => (
        <meta key={code} property="og:locale:alternate" content={ogLocale(LOCALE_TAGS[code])} />
      ))}
      <ShareImage language={language} alt={t('seo.shareImage')} />
    </>
  );
}
