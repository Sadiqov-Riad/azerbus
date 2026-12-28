export type Theme = 'light' | 'dark';

/** The script in index.html reads the same key before the first paint. */
const KEY = 'azerbus:theme';
const SYSTEM_DARK = '(prefers-color-scheme: dark)';

/** Colour of the browser's own bar above the page: the sea, as at the top of every page. */
const BAR_COLOR: Record<Theme, string> = { light: '#d3e4ec', dark: '#091921' };

/** What the visitor chose, or null to follow the system. */
function savedTheme(): Theme | null {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === 'light' || saved === 'dark' ? saved : null;
  } catch {
    return null;
  }
}

const preferredTheme = (): Theme => savedTheme() ?? (window.matchMedia(SYSTEM_DARK).matches ? 'dark' : 'light');

export const currentTheme = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR_COLOR[theme]);
}

/** Keeps up with the system setting, as long as nothing was chosen here, and with other tabs. */
export function watchTheme(): void {
  window.matchMedia(SYSTEM_DARK).addEventListener('change', () => applyTheme(preferredTheme()));
  window.addEventListener('storage', (event) => {
    if (event.key === KEY || event.key === null) applyTheme(preferredTheme());
  });
}

/** Switches the theme and remembers it. The new colours spread from the given point, usually the button. */
export function toggleTheme(origin: { x: number; y: number }): void {
  const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
  try {
    localStorage.setItem(KEY, next);
  } catch {
    /* storage unavailable – the choice lasts until the page is closed */
  }

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still || typeof document.startViewTransition !== 'function') {
    applyTheme(next);
    return;
  }

  const root = document.documentElement;
  const radius = Math.hypot(Math.max(origin.x, innerWidth - origin.x), Math.max(origin.y, innerHeight - origin.y));
  root.style.setProperty('--switch-x', `${origin.x}px`);
  root.style.setProperty('--switch-y', `${origin.y}px`);
  root.style.setProperty('--switch-r', `${radius}px`);
  root.classList.add('theme-switching');
  void document.startViewTransition(() => applyTheme(next)).finished.finally(() => root.classList.remove('theme-switching'));
}
