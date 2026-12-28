import { useTranslation } from 'react-i18next';
import { LuHeadset, LuMail, LuPhone } from 'react-icons/lu';
import Container from '../components/layout/Container';
import PageHeader from '../components/layout/PageHeader';
import Accordion from '../components/ui/Accordion';
import Reveal from '../components/ui/Reveal';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

// Placeholder contact details for the demo – `.example` is reserved and never resolves.
const SUPPORT_EMAIL = 'support@bakubus.example';
const SUPPORT_PHONE = '+994 12 000 00 00';

export default function Faq() {
  const { t } = useTranslation();
  useDocumentTitle(t('faq.title'));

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
      <PageHeader title={t('faq.title')} subtitle={t('faq.subtitle')} />

      <Container className="py-12 sm:py-16">
        <div className="mx-auto max-w-3xl space-y-12">
          <Accordion items={items} />

          <Reveal>
            <section
              id="contact"
              aria-labelledby="contact-title"
              className="relative isolate overflow-hidden rounded-3xl bg-neutral-950 p-7 text-white sm:p-10"
            >
              <div
                aria-hidden
                className="absolute inset-0 -z-10 bg-[radial-gradient(60%_100%_at_100%_0%,rgb(221_39_23/0.45),transparent_70%)]"
              />
              <span className="grid size-12 place-items-center rounded-2xl bg-white/10">
                <LuHeadset className="size-6" aria-hidden />
              </span>
              <h2 id="contact-title" className="mt-5 text-2xl font-bold tracking-tight">
                {t('faq.contact.title')}
              </h2>
              <p className="mt-2 text-neutral-300">{t('faq.contact.text')}</p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="flex items-center gap-3 rounded-2xl bg-white/10 p-4 transition-colors hover:bg-white/15"
                >
                  <LuMail className="size-5 shrink-0 text-brand-300" aria-hidden />
                  <span className="min-w-0">
                    <span className="block text-xs text-neutral-400">{t('faq.contact.email')}</span>
                    <span className="block truncate font-semibold">{SUPPORT_EMAIL}</span>
                  </span>
                </a>
                <a
                  href={`tel:${SUPPORT_PHONE.replace(/\s/g, '')}`}
                  className="flex items-center gap-3 rounded-2xl bg-white/10 p-4 transition-colors hover:bg-white/15"
                >
                  <LuPhone className="size-5 shrink-0 text-brand-300" aria-hidden />
                  <span className="min-w-0">
                    <span className="block text-xs text-neutral-400">{t('faq.contact.phone')}</span>
                    <span className="block truncate font-semibold">{SUPPORT_PHONE}</span>
                  </span>
                </a>
              </div>
            </section>
          </Reveal>
        </div>
      </Container>
    </>
  );
}
