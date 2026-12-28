import { useTranslation } from 'react-i18next';
import PageMeta from '../components/layout/PageMeta';
import LegalDocument from '../components/legal/LegalDocument';

export default function Privacy() {
  const { t } = useTranslation();

  return (
    <>
      <PageMeta title={t('legal.privacy.title')} description={t('seo.privacy')} />
      <LegalDocument
        title={t('legal.privacy.title')}
        subtitle={t('legal.privacy.subtitle')}
        sections={[
          { title: t('legal.privacy.s1.title'), text: t('legal.privacy.s1.text') },
          { title: t('legal.privacy.s2.title'), text: t('legal.privacy.s2.text') },
          { title: t('legal.privacy.s3.title'), text: t('legal.privacy.s3.text') },
          { title: t('legal.privacy.s4.title'), text: t('legal.privacy.s4.text') },
          { title: t('legal.privacy.s5.title'), text: t('legal.privacy.s5.text') },
        ]}
      />
    </>
  );
}
