import { useEffect, type RefObject } from 'react';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface FocusTrapOptions {
  /**
   * Selector of the page content behind the dialog. It is made `inert`, so it cannot be reached by
   * keyboard, pointer or screen reader (`aria-modal` alone is not honoured everywhere).
   */
  isolate?: string;
}

/**
 * Contains focus inside `ref` while it is mounted: focus moves in on open (preferring
 * `[data-autofocus]`), Tab cycles within, and on close focus goes back to whatever opened it.
 *
 * Isolating the background and restoring focus live in one effect on purpose – the order matters:
 * the opener must be remembered *before* the page goes inert, and the page must become interactive
 * again *before* focus is handed back.
 */
export function useFocusTrap(ref: RefObject<HTMLElement | null>, { isolate }: FocusTrapOptions = {}) {
  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const background = isolate ? document.querySelector(isolate) : null;
    background?.setAttribute('inert', '');

    const focusable = () => Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE));
    const initial = container.querySelector<HTMLElement>('[data-autofocus]') ?? focusable()[0] ?? container;
    initial.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const items = focusable();
      if (items.length === 0) {
        event.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    container.addEventListener('keydown', onKeyDown);
    return () => {
      container.removeEventListener('keydown', onKeyDown);
      background?.removeAttribute('inert');
      opener?.focus({ preventScroll: true });
    };
  }, [ref, isolate]);
}
