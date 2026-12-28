/**
 * Registers the service worker (public/sw.js) and tells it which files this visit has used. The first visit
 * starts before the worker does, so it could not have seen them itself.
 */
export async function keepForOffline(): Promise<void> {
  if (!('serviceWorker' in navigator)) return;
  try {
    await navigator.serviceWorker.register('/sw.js');
    const { active } = await navigator.serviceWorker.ready;
    const files = performance
      .getEntriesByType('resource')
      .map(({ name }) => new URL(name))
      .filter(({ origin, pathname }) => origin === window.location.origin && pathname.startsWith('/assets/'))
      .map(({ pathname }) => pathname);
    active?.postMessage([...new Set(files)]);
  } catch {
    /* Blocked by the browser or its settings. The site works the same, only not offline. */
  }
}
