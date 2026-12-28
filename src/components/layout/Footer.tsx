import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { FaGithub } from 'react-icons/fa6';
import { Link } from 'react-router-dom';
import payMastercard from '../../assets/pay-mastercard.svg';
import payVisa from '../../assets/pay-visa.svg';
import { useAuth } from '../../hooks/useAuth';
import { useFormat } from '../../hooks/useFormat';
import { POPULAR_ROUTES } from '../../lib/cities';
import { routePath } from '../../lib/routePages';
import { LANGUAGE_NAMES, SUPPORTED_LANGUAGES } from '../../lib/languages';
import { SOURCE_URL } from '../../lib/site';
import Container from './Container';
import LanguageLink from './LanguageLink';
import Logo from './Logo';

const PAYMENTS = [
  { name: 'Visa', src: payVisa, width: 43, height: 14 },
  { name: 'Mastercard', src: payMastercard, width: 36, height: 22 },
] as const;

const linkClass = 'text-ink-700 transition-colors hover:text-white hover:underline';

function FooterColumn({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <h2 className="text-lg font-bold text-white">{title}</h2>
      <ul className="mt-4 space-y-3">{children}</ul>
    </div>
  );
}

export default function Footer() {
  const { t } = useTranslation();
  const { user, openAuth } = useAuth();
  const { city } = useFormat();

  return (
    <footer className="theme-dark bg-night text-ink-700 print:hidden">
      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-5">
            <Link viewTransition to="/" className="inline-block rounded-md">
              <Logo className="text-white" />
            </Link>
            <p className="mt-5 max-w-md text-pretty">{t('footer.description')}</p>
            <p className="mt-3 max-w-md text-pretty text-white">{t('footer.demo')}</p>
            <a
              href={SOURCE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-md px-4 font-bold text-white ring-1 ring-white/40 transition-colors ring-inset hover:bg-white/10 hover:ring-white"
            >
              <FaGithub className="size-4" aria-hidden />
              {t('footer.sourceCode')}
            </a>
          </div>

          <FooterColumn title={t('footer.quickLinks')} className="lg:col-span-2">
            <li>
              <Link viewTransition to="/about" className={linkClass}>
                {t('footer.aboutUs')}
              </Link>
            </li>
            <li>
              <Link viewTransition to="/account" className={linkClass}>
                {t('footer.myAccount')}
              </Link>
            </li>
            <li>
              <Link viewTransition to="/tickets" className={linkClass}>
                {t('footer.reserveTicket')}
              </Link>
            </li>
            {!user && (
              <li>
                <button type="button" onClick={() => openAuth('signup')} className={linkClass}>
                  {t('footer.createAccount')}
                </button>
              </li>
            )}
          </FooterColumn>

          <FooterColumn title={t('footer.topRoutes')} className="lg:col-span-3">
            {POPULAR_ROUTES.slice(0, 4).map(({ from, to }) => (
              <li key={`${from}-${to}`}>
                <Link viewTransition to={routePath({ from, to })} className={linkClass}>
                  {city(from)} – {city(to)}
                </Link>
              </li>
            ))}
          </FooterColumn>

          <FooterColumn title={t('footer.supportLinks')} className="lg:col-span-2">
            <li>
              <Link viewTransition to="/privacy" className={linkClass}>
                {t('footer.privacyPolicy')}
              </Link>
            </li>
            <li>
              <Link viewTransition to="/terms" className={linkClass}>
                {t('footer.termsConditions')}
              </Link>
            </li>
            <li>
              <Link viewTransition to="/faq#contact" className={linkClass}>
                {t('footer.helpSupport')}
              </Link>
            </li>
            <li>
              <Link viewTransition to="/faq" className={linkClass}>
                {t('footer.faqs')}
              </Link>
            </li>
          </FooterColumn>
        </div>

        <div className="mt-12 flex flex-col gap-5 border-t border-white/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm">{t('footer.copyright')}</p>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2" aria-label={t('common.language')}>
            {SUPPORTED_LANGUAGES.map((language) => (
              <li key={language}>
                <LanguageLink language={language} className={linkClass}>
                  {LANGUAGE_NAMES[language]}
                </LanguageLink>
              </li>
            ))}
          </ul>
          <ul className="flex items-center gap-2" aria-label={t('footer.payments')}>
            {PAYMENTS.map(({ name, ...image }) => (
              <li key={name} className="grid h-9 w-14 place-items-center rounded-sm bg-white">
                <img {...image} alt={name} loading="lazy" />
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  );
}
