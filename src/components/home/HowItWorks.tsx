import { useTranslation } from 'react-i18next';
import Container from '../layout/Container';
import SectionHeading from '../ui/SectionHeading';

const STEPS = ['step1', 'step2', 'step3'] as const;

/** The three steps drawn as stops on one route, the way the map draws them. */
export default function HowItWorks() {
  const { t } = useTranslation();

  return (
    <section className="bg-mist py-16 sm:py-24">
      <Container>
        <SectionHeading title={t('how.title')} />
        <ol className="mt-10 grid md:mt-14 md:grid-cols-3">
          {STEPS.map((key, index) => {
            const last = index === STEPS.length - 1;
            return (
              <li key={key} className="relative pb-10 pl-14 last:pb-0 md:pt-16 md:pr-10 md:pb-0 md:pl-0">
                {!last && (
                  <span
                    aria-hidden
                    style={{ animationRange: `cover ${15 + index * 12}% cover ${27 + index * 12}%` }}
                    className="road-in-view absolute top-4 bottom-0 left-[1.0625rem] w-1.5 bg-route md:top-[1.0625rem] md:right-0 md:bottom-auto md:left-4 md:h-1.5 md:w-full"
                  />
                )}
                <span
                  aria-hidden
                  className="absolute top-0 left-0 grid size-10 place-items-center rounded-full border-[5px] border-route bg-surface pt-0.5 text-lg leading-none font-extrabold text-ink-900"
                >
                  {index + 1}
                </span>
                <h3 className="text-xl font-bold text-ink-900 max-md:pt-1.5 sm:text-2xl">{t(`how.${key}.title`)}</h3>
                <p className="mt-2 text-pretty text-ink-600">{t(`how.${key}.text`)}</p>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
