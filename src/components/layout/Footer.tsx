import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { FaFacebookF, FaInstagram, FaXTwitter, FaYoutube } from 'react-icons/fa6';
import { Link } from 'react-router-dom';
import logo from '../../assets/logo.webp';
import payCard from '../../assets/pay-card.webp';
import payMastercard from '../../assets/pay-mastercard.webp';
import payPaypal from '../../assets/pay-paypal.webp';
import { useAuth } from '../../hooks/useAuth';
import { useFormat } from '../../hooks/useFormat';
import { POPULAR_ROUTES } from '../../lib/cities';
import Container from './Container';

const SOCIAL = [
  { name: 'Instagram', href: 'https://www.instagram.com/', icon: FaInstagram },
  { name: 'Facebook', href: 'https://www.facebook.com/', icon: FaFacebookF },
  { name: 'YouTube', href: 'https://www.youtube.com/', icon: FaYoutube },
  { name: 'X', href: 'https://x.com/', icon: FaXTwitter },
] as const;

const PAYMENTS = [
  { name: 'Mastercard', src: payMastercard },
  { name: 'Card', src: payCard },
  { name: 'PayPal', src: payPaypal },
] as const;

const linkClass = 'text-sm text-neutral-400 transition-colors hover:text-white';

function FooterColumn({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <h2 className="text-sm font-semibold tracking-wide text-white">{title}</h2>
      <ul className="mt-4 space-y-3">{children}</ul>
    </div>
  );
}

export default function Footer() {
  const { t } = useTranslation();
  const { user, openAuth } = useAuth();
  const { city } = useFormat();

  return (
    <footer className="bg-neutral-950 text-neutral-400 print:hidden">
      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-5">
            <Link to="/" className="inline-block rounded-lg">
              <img src={logo} alt="BakuBus" width={480} height={194} className="h-12 w-auto" />
            </Link>
            <p className="mt-5 max-w-md text-sm leading-relaxed">{t('footer.description')}</p>
            <ul className="mt-6 flex gap-3">
              {SOCIAL.map(({ name, href, icon: Icon }) => (
                <li key={name}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t('footer.followOn', { network: name })}
                    className="grid size-10 place-items-center rounded-xl bg-white/5 text-neutral-300 transition-colors hover:bg-brand-600 hover:text-white"
                  >
                    <Icon className="size-4" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <FooterColumn title={t('footer.quickLinks')} className="lg:col-span-2">
            <li>
              <Link to="/about" className={linkClass}>
                {t('footer.aboutUs')}
              </Link>
            </li>
            <li>
              <Link to="/account" className={linkClass}>
                {t('footer.myAccount')}
              </Link>
            </li>
            <li>
              <Link to="/tickets" className={linkClass}>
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
                <Link to={`/tickets?from=${from}&to=${to}`} className={linkClass}>
                  {city(from)} – {city(to)}
                </Link>
              </li>
            ))}
          </FooterColumn>

          <FooterColumn title={t('footer.supportLinks')} className="lg:col-span-2">
            <li>
              <Link to="/privacy" className={linkClass}>
                {t('footer.privacyPolicy')}
              </Link>
            </li>
            <li>
              <Link to="/terms" className={linkClass}>
                {t('footer.termsConditions')}
              </Link>
            </li>
            <li>
              <Link to="/faq#contact" className={linkClass}>
                {t('footer.helpSupport')}
              </Link>
            </li>
            <li>
              <Link to="/faq" className={linkClass}>
                {t('footer.faqs')}
              </Link>
            </li>
          </FooterColumn>
        </div>

        <div className="mt-12 flex flex-col gap-5 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-neutral-400">{t('footer.copyright', { year: new Date().getFullYear() })}</p>
          <ul className="flex items-center gap-2" aria-label={t('footer.payments')}>
            {PAYMENTS.map(({ name, src }) => (
              <li key={name} className="rounded-md bg-white px-1.5 py-1">
                <img src={src} alt={name} height={72} className="h-6 w-auto" />
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  );
}
