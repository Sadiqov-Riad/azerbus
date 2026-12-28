import { useTranslation } from 'react-i18next';
import { LuArrowRight } from 'react-icons/lu';
import Container from '../layout/Container';
import LinkButton from '../ui/LinkButton';
import Reveal from '../ui/Reveal';

export default function CtaBanner() {
  const { t } = useTranslation();

  return (
    <section className="pb-16 sm:pb-24">
      <Container>
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-[2rem] bg-neutral-950 px-6 py-14 text-center text-white sm:px-12 sm:py-20">
            <div
              aria-hidden
              className="absolute inset-0 -z-10 bg-[radial-gradient(60%_90%_at_50%_130%,rgb(221_39_23/0.6),transparent_70%)]"
            />
            <div
              aria-hidden
              className="road-dash animate-drive absolute inset-x-0 bottom-8 -z-10 h-0.5 text-white/15 [mask-image:linear-gradient(90deg,transparent,#000_25%,#000_75%,transparent)]"
            />
            <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              {t('cta.title')}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-pretty text-neutral-300">{t('cta.text')}</p>
            <LinkButton to="/tickets" size="lg" className="mt-8">
              {t('cta.button')}
              <LuArrowRight className="size-5" aria-hidden />
            </LinkButton>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
