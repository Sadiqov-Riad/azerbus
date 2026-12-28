import { useTranslation } from 'react-i18next';
import { LuBus, LuCircleCheck, LuShieldCheck, LuTicket } from 'react-icons/lu';
import heroLarge from '../../assets/hero-1920.webp';
import heroSmall from '../../assets/hero-960.webp';
import Container from '../../components/layout/Container';
import SearchForm from '../../components/search/SearchForm';

const TRUST = [
  { key: 'payment', icon: LuShieldCheck },
  { key: 'eTicket', icon: LuTicket },
  { key: 'cancel', icon: LuCircleCheck },
] as const;

export default function Hero() {
  const { t } = useTranslation();

  return (
    <section className="relative isolate overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(70%_55%_at_50%_-10%,var(--color-brand-100),transparent_70%)]"
      />

      <Container className="relative z-10 pt-8 text-center sm:pt-12 lg:pt-14">
        <p className="mx-auto inline-flex animate-fade-up items-center gap-2 rounded-full border border-brand-100 bg-white/80 px-3.5 py-1.5 text-sm font-medium text-brand-700 shadow-sm backdrop-blur">
          <LuBus className="size-4" aria-hidden />
          {t('hero.subtitle')}
        </p>

        <h1 className="mx-auto mt-5 max-w-4xl animate-fade-up text-4xl font-extrabold tracking-tight text-balance text-neutral-900 [animation-delay:80ms] sm:text-5xl lg:text-6xl">
          {t('hero.titleLead')} <span className="text-brand-600">{t('hero.titleAccent')}</span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl animate-fade-up text-lg text-pretty text-neutral-600 [animation-delay:160ms]">
          {t('hero.lead')}
        </p>

        <div className="mx-auto mt-8 max-w-5xl animate-fade-up [animation-delay:240ms]">
          <SearchForm />
        </div>

        <ul className="mt-6 flex animate-fade-up flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium text-neutral-600 [animation-delay:320ms]">
          {TRUST.map(({ key, icon: Icon }) => (
            <li key={key} className="flex items-center gap-2">
              <Icon className="size-4 text-brand-600" aria-hidden />
              {t(`hero.trust.${key}`)}
            </li>
          ))}
        </ul>
      </Container>

      <img
        src={heroLarge}
        srcSet={`${heroSmall} 960w, ${heroLarge} 1920w`}
        sizes="100vw"
        alt=""
        width={1920}
        height={1080}
        fetchPriority="high"
        decoding="async"
        // Zoomed and centre-cropped on phones so the buses don't shrink to toys; natural size from `sm` up.
        className="pointer-events-none relative z-0 -mt-[11%] -ml-[20%] block w-[140%] max-w-none [mask-image:linear-gradient(to_bottom,#000_80%,transparent)] select-none sm:mx-auto sm:w-full sm:max-w-[1500px]"
      />
    </section>
  );
}
