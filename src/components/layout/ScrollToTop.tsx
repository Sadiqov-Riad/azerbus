import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

const MAX_ANCHOR_FRAMES = 120; // ~2 seconds for a lazy-loaded page to mount

/**
 * Router accessibility: a single-page app does not reload, so on navigation we
 * - jump to the top (or to the `#anchor` when the URL has one), like a normal page load would, and
 * - move keyboard / screen-reader focus to the start of the new page's content.
 * (React Router does neither on its own for a plain <BrowserRouter>.)
 */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const previousPath = useRef(pathname);

  useEffect(() => {
    const navigated = previousPath.current !== pathname;
    previousPath.current = pathname;

    if (!hash) {
      // `instant` bypasses the smooth scrolling configured in CSS.
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      if (navigated) document.getElementById('main')?.focus({ preventScroll: true });
      return;
    }

    const id = decodeURIComponent(hash.slice(1));
    let frame = 0;
    let attempts = 0;
    const scrollToAnchor = () => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (attempts++ < MAX_ANCHOR_FRAMES) {
        frame = requestAnimationFrame(scrollToAnchor);
      }
    };
    scrollToAnchor();
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash]);

  return null;
}
