import { useTranslation } from 'react-i18next';
import { LuArmchair, LuQrCode, LuSearch } from 'react-icons/lu';
import Container from '../layout/Container';
import Reveal from '../ui/Reveal';
import SectionHeading from '../ui/SectionHeading';

const STEPS = [
  { key: 'step1', icon: LuSearch },
  { key: 'step2', icon: LuArmchair },
  { key: 'step3', icon: LuQrCode },
] as const;

export default function HowItWorks() {
  const { t } = useTranslation();

  return (
    <section className="border-y border-neutral-200 bg-white py-16 sm:py-24">
      <Container>
        <SectionHeading eyebrow={t('how.eyebrow')} title={t('how.title1')} accent={t('how.title2')} />
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map(({ key, icon: Icon }, index) => (
            <li key={key}>
              <Reveal delay={index * 0.1} className="h-full">
                <div className="relative h-full overflow-hidden rounded-3xl bg-neutral-50 p-7 ring-1 ring-neutral-200/70">
                  <span
                    aria-hidden
                    className="absolute -top-3 right-5 text-8xl font-extrabold text-neutral-200/60 select-none"
                  >
                    {index + 1}
                  </span>
                  <span className="relative grid size-12 place-items-center rounded-2xl bg-brand-600 text-white shadow-brand">
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <h3 className="relative mt-6 text-xl font-bold text-neutral-900">{t(`how.${key}.title`)}</h3>
                  <p className="relative mt-2 text-neutral-600">{t(`how.${key}.text`)}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
