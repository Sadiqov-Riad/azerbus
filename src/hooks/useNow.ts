import { useSyncExternalStore } from 'react';

const TICK_MS = 30_000;

// One clock shared by every component, so the whole page agrees on what time it is.
let now = new Date();
let timer: number | undefined;
let prerenderedNow: Date | undefined;
const listeners = new Set<() => void>();

function tick() {
  now = new Date();
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) {
    now = new Date();
    timer = window.setInterval(tick, TICK_MS);
    // Timers are throttled in background tabs: catch up as soon as the tab is looked at again.
    document.addEventListener('visibilitychange', tick);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    window.clearInterval(timer);
    document.removeEventListener('visibilitychange', tick);
  };
}

const getNow = () => now;

/**
 * While a prerendered page hydrates, the clock has to show the moment the HTML was made, or its dates
 * and prices would not match. React switches to the real time right after.
 */
const getPrerenderedNow = () => {
  const renderedAt = typeof document === 'undefined' ? undefined : document.getElementById('root')?.dataset.renderedAt;
  if (!renderedAt) return now;
  prerenderedNow ??= new Date(renderedAt);
  return prerenderedNow;
};

/** The current time, refreshed every 30 seconds: booking and cancellation windows close while a page is open. */
export function useNow(): Date {
  return useSyncExternalStore(subscribe, getNow, getPrerenderedNow);
}
