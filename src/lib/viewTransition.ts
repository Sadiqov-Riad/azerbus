import { flushSync } from 'react-dom';

/**
 * What the next view transition is about (see "Page transitions" in index.css): a new `page` comes in as a
 * whole, a change `inside` one moves only what is different.
 */
export function setTransitionScope(scope: 'page' | 'inside'): void {
  document.documentElement.dataset.transition = scope;
}

export const canTransition = (): boolean =>
  typeof document.startViewTransition === 'function' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** For state that is not in the address. Changes of address use the `viewTransition` option of the router. */
export function withTransition(update: () => void): void {
  if (!canTransition()) return update();
  setTransitionScope('inside');
  document.startViewTransition(() => flushSync(update));
}
