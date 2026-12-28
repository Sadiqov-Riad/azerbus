import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * A single-page app does not reload on navigation, so keyboard and screen-reader focus would stay on
 * the link that was pressed. This moves it to the start of the new page's content instead.
 * (Scroll position is handled by React Router's <ScrollRestoration>.)
 */
export default function RouteFocus() {
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [pathname]);

  return null;
}
