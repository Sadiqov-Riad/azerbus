import { useTranslation } from 'react-i18next';
import { Outlet, ScrollRestoration, useNavigation } from 'react-router-dom';
import Footer from './Footer';
import Navbar from './Navbar';
import RouteFocus from './RouteFocus';

/** Thin bar shown while the next page's code is loading; the current page stays usable meanwhile. */
function NavigationProgress() {
  const { state } = useNavigation();
  if (state === 'idle') return null;
  return <div aria-hidden className="fixed inset-x-0 top-0 z-[110] h-0.5 animate-pulse bg-route print:hidden" />;
}

export default function RootLayout() {
  const { t } = useTranslation();

  return (
    <div id="app-shell" className="flex min-h-svh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:shadow-lift"
      >
        {t('common.skipToContent')}
      </a>
      <NavigationProgress />
      <Navbar />
      <main id="main" tabIndex={-1} className="flex-1 pt-(--nav-h) outline-none print:pt-0">
        <Outlet />
      </main>
      <Footer />
      <RouteFocus />
      <ScrollRestoration />
    </div>
  );
}
