import { useTranslation } from 'react-i18next';
import BusClasses from '../../components/home/BusClasses';
import HowItWorks from '../../components/home/HowItWorks';
import PopularRoutes from '../../components/home/PopularRoutes';
import PageMeta from '../../components/layout/PageMeta';
import StructuredData from '../../components/layout/StructuredData';
import RouteSearch from '../../components/search/RouteSearch';
import { useLanguage } from '../../hooks/useLanguage';
import { AUTHOR, pageUrl, SITE_NAME } from '../../lib/site';

export default function Home() {
  const { t } = useTranslation();
  const language = useLanguage();
  const description = t('seo.home');

  return (
    <>
      <PageMeta title={t('meta.title')} description={description} />
      <StructuredData
        data={{
          '@type': 'WebSite',
          name: SITE_NAME,
          description,
          url: pageUrl(language, '/'),
          inLanguage: language,
          author: { '@type': 'Person', ...AUTHOR },
        }}
      />
      <RouteSearch title={t('hero.title')} initial={{ from: 'baku', to: 'ganja' }} />
      <PopularRoutes />
      <HowItWorks />
      <BusClasses />
    </>
  );
}
