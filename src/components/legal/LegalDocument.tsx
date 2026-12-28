import { useTranslation } from 'react-i18next';
import { LuInfo } from 'react-icons/lu';
import { useFormat } from '../../hooks/useFormat';
import Container from '../layout/Container';
import PageHeader from '../layout/PageHeader';

interface LegalDocumentProps {
  title: string;
  subtitle: string;
  sections: ReadonlyArray<{ title: string; text: string }>;
}

const LAST_UPDATED = '2026-10-01';

export default function LegalDocument({ title, subtitle, sections }: LegalDocumentProps) {
  const { t } = useTranslation();
  const { date } = useFormat();

  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />
      <Container className="py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm font-medium text-ink-500">{t('legal.updated', { date: date(LAST_UPDATED, 'long') })}</p>
          <p className="mt-4 flex items-start gap-2.5 rounded-lg bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
            <LuInfo className="mt-0.5 size-4 shrink-0" aria-hidden />
            {t('legal.sample')}
          </p>

          <ol className="mt-10 space-y-9">
            {sections.map((section, index) => (
              <li key={section.title} className="flex gap-4 sm:gap-6">
                <span className="w-6 shrink-0 pt-px text-xl font-bold text-ink-500 tabular-nums">
                  {index + 1}
                </span>
                <div>
                  <h2 className="text-xl font-bold tracking-tight text-ink-900">{section.title}</h2>
                  <p className="mt-2 leading-relaxed text-pretty text-ink-600">{section.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </>
  );
}
