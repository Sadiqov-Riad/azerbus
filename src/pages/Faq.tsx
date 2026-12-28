import { useTranslation } from 'react-i18next';
import Container from '../components/layout/Container';
import PageHeader from '../components/layout/PageHeader';
import PageMeta from '../components/layout/PageMeta';
import Accordion from '../components/ui/Accordion';

// Placeholder contact details for the demo – `.example` is reserved and never resolves.
const SUPPORT_EMAIL = 'support@azerbus.example';
const SUPPORT_PHONE = '+994 12 000 00 00';

export default function Faq() {
  const { t } = useTranslation();

  const items = [
    { id: 'q1', question: t('faq.q1.q'), answer: t('faq.q1.a') },
    { id: 'q2', question: t('faq.q2.q'), answer: t('faq.q2.a') },
    { id: 'q3', question: t('faq.q3.q'), answer: t('faq.q3.a') },
    { id: 'q4', question: t('faq.q4.q'), answer: t('faq.q4.a') },
    { id: 'q5', question: t('faq.q5.q'), answer: t('faq.q5.a') },
    { id: 'q6', question: t('faq.q6.q'), answer: t('faq.q6.a') },
    { id: 'q7', question: t('faq.q7.q'), answer: t('faq.q7.a') },
    { id: 'q8', question: t('faq.q8.q'), answer: t('faq.q8.a') },
  ];

  return (
    <>
      <PageMeta title={t('faq.title')} description={t('seo.faq')} />
      <PageHeader title={t('faq.title')} subtitle={t('faq.subtitle')} />

      <Container className="py-12 sm:py-16">
        <div className="mx-auto max-w-3xl space-y-12">
          <Accordion items={items} />

          <section id="contact" aria-labelledby="contact-title" className="rounded-lg bg-sea p-6 sm:p-10">
            <h2 id="contact-title" className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
              {t('faq.contact.title')}
            </h2>
            <p className="mt-2 text-lg text-ink-700">{t('faq.contact.text')}</p>

            <dl className="mt-6 grid gap-x-10 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-ink-700">{t('faq.contact.email')}</dt>
                <dd className="text-lg font-bold">
                  <a href={`mailto:${SUPPORT_EMAIL}`} className="text-ink-900 underline decoration-ink-400 underline-offset-4 hover:decoration-ink-900">
                    {SUPPORT_EMAIL}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-ink-700">{t('faq.contact.phone')}</dt>
                <dd className="text-lg font-bold">
                  <a
                    href={`tel:${SUPPORT_PHONE.replace(/\s/g, '')}`}
                    className="text-ink-900 underline decoration-ink-400 underline-offset-4 hover:decoration-ink-900"
                  >
                    {SUPPORT_PHONE}
                  </a>
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </Container>
    </>
  );
}
