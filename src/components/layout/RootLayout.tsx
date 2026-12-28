import { useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet, ScrollRestoration, useLocation, useNavigation } from 'react-router-dom';
import { useSlowNavigation } from '../../hooks/useSlowNavigation';
import { setTransitionScope } from '../../lib/viewTransition';
import Footer from './Footer';
import Navbar from './Navbar';
import PageFallback from './PageFallback';
import RouteFocus from './RouteFocus';

/** Thin bar shown while the next page's code is loading. */
function NavigationProgress() {
  const { state } = useNavigation();
  if (state === 'idle') return null;
  return <div aria-hidden className="fixed inset-x-0 top-0 z-[110] h-0.5 origin-left animate-progress bg-route print:hidden" />;
}

/**
 * The current page, or the outline of the next one when that takes a while. The current page is only hidden, so
 * nothing typed into it is lost if the visitor changes their mind.
 */
function PageContent() {
  const { pathname } = useLocation();
  const slow = useSlowNavigation();
  const shownPath = useRef(pathname);

  useLayoutEffect(() => {
    setTransitionScope(shownPath.current === pathname ? 'inside' : 'page');
    shownPath.current = pathname;
  });

  useLayoutEffect(() => {
    if (slow) window.scrollTo(0, 0);
  }, [slow]);

  return (
    <>
      {slow && <PageFallback pathname={slow} />}
      <div hidden={slow !== null}>
        <Outlet />
      </div>
    </>
  );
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
        <PageContent />
      </main>
      <Footer />
      <RouteFocus />
      <ScrollRestoration />
    </div>
  );
}
