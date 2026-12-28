import { AnimatePresence, m } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LuMenu, LuTicket, LuX } from 'react-icons/lu';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useScrollLock } from '../../hooks/useScrollLock';
import { cn } from '../../lib/cn';
import { initials } from '../../lib/format';
import Button from '../ui/Button';
import LinkButton from '../ui/LinkButton';
import Container from './Container';
import LanguageSwitcher from './LanguageSwitcher';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import UserMenu from './UserMenu';

const LINKS = [
  { to: '/tickets', label: 'nav.tickets' },
  { to: '/services', label: 'nav.services' },
  { to: '/about', label: 'nav.about' },
  { to: '/faq', label: 'nav.help' },
] as const;

const DESKTOP_QUERY = '(min-width: 1024px)';

export default function Navbar() {
  const { t } = useTranslation();
  const { user, openAuth, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useScrollLock(menuOpen);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // The mobile menu must not stay open (and keep the page locked) after growing to desktop width.
  useEffect(() => {
    const query = window.matchMedia(DESKTOP_QUERY);
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);
  const authFromMenu = (mode: 'signin' | 'signup') => {
    closeMenu();
    openAuth(mode);
  };

  return (
    <>
      <header
        data-site-header
        className={cn(
          'fixed inset-x-0 top-0 z-50 h-(--nav-h) border-b transition-colors duration-200 print:hidden',
          scrolled || menuOpen
            ? 'border-ink-200 bg-page'
            : 'border-transparent',
        )}
      >
        <Container className="flex h-full items-center justify-between gap-6">
          <Link to="/" viewTransition onClick={closeMenu} className="shrink-0 rounded-md text-ink-900">
            <Logo />
          </Link>

          <nav aria-label={t('common.mainNavigation')} className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {LINKS.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    viewTransition
                    className={({ isActive }) =>
                      cn(
                        'relative block rounded-sm px-3.5 py-2 text-lg font-semibold text-ink-900',
                        !isActive && 'hover:underline hover:decoration-2 hover:underline-offset-8',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {t(link.label)}
                        {isActive && (
                          <span className="vt-nav-line absolute inset-x-3.5 bottom-0.5 h-[3px] bg-route" aria-hidden />
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <ThemeToggle />
            <LanguageSwitcher />
            {user ? (
              <UserMenu />
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={() => openAuth('signin')}>
                  {t('nav.signIn')}
                </Button>
                <Button variant="secondary" size="sm" onClick={() => openAuth('signup')}>
                  {t('nav.signUp')}
                </Button>
              </>
            )}
          </div>

          <div className="flex items-center gap-1 lg:hidden">
            <ThemeToggle />
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? t('common.closeMenu') : t('common.openMenu')}
              onClick={() => setMenuOpen((value) => !value)}
              className="grid size-11 place-items-center rounded-md text-ink-800 transition-colors hover:bg-ink-100"
            >
              {menuOpen ? <LuX className="size-6" aria-hidden /> : <LuMenu className="size-6" aria-hidden />}
            </button>
          </div>
        </Container>
      </header>

      {/* Rendered beside (not inside) the header: backdrop-filter would otherwise trap `position: fixed`. */}
      <AnimatePresence>
        {menuOpen && (
          <m.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-(--nav-h) bottom-0 z-40 overflow-y-auto bg-page lg:hidden print:hidden"
          >
            <Container className="flex min-h-full flex-col gap-6 py-6">
              <nav aria-label={t('common.mainNavigation')}>
                <ul className="space-y-1">
                  {LINKS.map((link, index) => (
                    <li key={link.to} className="animate-rise" style={{ animationDelay: `${index * 45}ms` }}>
                      <NavLink
                        to={link.to}
                        viewTransition
                        onClick={closeMenu}
                        className={({ isActive }) =>
                          cn(
                            'block rounded-lg px-4 py-3.5 text-2xl font-bold transition-colors',
                            isActive ? 'bg-mist text-ink-900' : 'text-ink-800 hover:bg-mist',
                          )
                        }
                      >
                        {t(link.label)}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </nav>

              <LanguageSwitcher variant="segmented" />

              <div className="mt-auto grid gap-3 pb-[env(safe-area-inset-bottom)]">
                {user ? (
                  <>
                    <div className="flex items-center gap-3 rounded-lg bg-ink-50 p-3">
                      <span className="grid size-11 place-items-center rounded-full bg-brand-600 font-bold text-white">
                        {initials(user.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-ink-900">{user.name}</p>
                        <p className="truncate text-sm text-ink-500">{user.email}</p>
                      </div>
                    </div>
                    <LinkButton to="/account" size="lg" onClick={closeMenu}>
                      <LuTicket className="size-5" aria-hidden />
                      {t('nav.myTickets')}
                    </LinkButton>
                    <Button
                      variant="secondary"
                      size="lg"
                      onClick={() => {
                        closeMenu();
                        signOut();
                      }}
                    >
                      {t('nav.signOut')}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button size="lg" onClick={() => authFromMenu('signup')}>
                      {t('nav.signUp')}
                    </Button>
                    <Button variant="secondary" size="lg" onClick={() => authFromMenu('signin')}>
                      {t('nav.signIn')}
                    </Button>
                  </>
                )}
              </div>
            </Container>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
