/**
 * Tiny persistence layer on top of localStorage.
 *
 * - Never throws: private mode / disabled storage falls back to an in-memory map.
 * - `createPersistentStore` exposes a `useSyncExternalStore`-friendly API and
 *   keeps several browser tabs in sync through the `storage` event.
 */

const memory = new Map<string, string>();

function readRaw(key: string): string | null {
  try {
    const value = localStorage.getItem(key);
    if (value !== null) return value;
  } catch {
    /* storage unavailable – use memory */
  }
  return memory.get(key) ?? null;
}

function writeRaw(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    memory.delete(key);
    return;
  } catch {
    /* quota exceeded or storage unavailable – keep the value in memory */
  }
  if (value === null) memory.delete(key);
  else memory.set(key, value);
}

export interface PersistentStore<T> {
  get: () => T;
  set: (next: T) => void;
  subscribe: (listener: () => void) => () => void;
}

export function createPersistentStore<T>(
  key: string,
  fallback: T,
  isValid: (value: unknown) => value is T,
): PersistentStore<T> {
  const listeners = new Set<() => void>();
  let loaded = false;
  let value = fallback;

  const notify = () => listeners.forEach((listener) => listener());

  function load() {
    loaded = true;
    value = fallback;
    const raw = readRaw(key);
    if (raw === null) return;
    try {
      const parsed: unknown = JSON.parse(raw);
      if (isValid(parsed)) value = parsed;
    } catch {
      /* corrupted JSON – ignore and start fresh */
    }
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (event) => {
      if (event.key === key || event.key === null) {
        loaded = false;
        notify();
      }
    });
  }

  return {
    // The same reference is returned until the data changes, as required by useSyncExternalStore.
    get() {
      if (!loaded) load();
      return value;
    },
    set(next) {
      value = next;
      loaded = true;
      writeRaw(key, JSON.stringify(next));
      notify();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
