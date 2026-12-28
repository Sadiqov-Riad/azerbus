import { useTranslation } from 'react-i18next';
import LegalDocument from '../components/legal/LegalDocument';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function Terms() {
  const { t } = useTranslation();
  useDocumentTitle(t('legal.terms.title'));

  return (
    <LegalDocument
      title={t('legal.terms.title')}
      subtitle={t('legal.terms.subtitle')}
      sections={[
        { title: t('legal.terms.s1.title'), text: t('legal.terms.s1.text') },
        { title: t('legal.terms.s2.title'), text: t('legal.terms.s2.text') },
        { title: t('legal.terms.s3.title'), text: t('legal.terms.s3.text') },
        { title: t('legal.terms.s4.title'), text: t('legal.terms.s4.text') },
        { title: t('legal.terms.s5.title'), text: t('legal.terms.s5.text') },
        { title: t('legal.terms.s6.title'), text: t('legal.terms.s6.text') },
      ]}
    />
  );
}
