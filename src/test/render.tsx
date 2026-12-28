import '@testing-library/jest-dom/vitest';
import { cleanup, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeAll, vi } from 'vitest';
import App from '../App';
import { setUpLanguage } from '../i18n';
import { signOut } from '../lib/auth';
import { bookingsStore } from '../lib/bookings';
import { routes } from '../routes';

/**
 * Shared by the component tests (they need `// @vitest-environment jsdom` on top). Components are
 * used the way a person uses them: found by role and label, driven by clicks and keys.
 */

// Parts of the browser that jsdom leaves out.
window.scrollTo = vi.fn();
Element.prototype.scrollIntoView = vi.fn();
window.matchMedia ??= (query: string) =>
  ({ matches: false, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn() }) as unknown as MediaQueryList;

beforeAll(() => setUpLanguage('en'));

afterEach(() => {
  cleanup();
  signOut();
  bookingsStore.set([]);
  sessionStorage.clear();
});

/** One component with everything the app puts around it. */
export function renderComponent(component: ReactNode) {
  const router = createMemoryRouter([{ path: '*', element: component }]);
  return {
    user: userEvent.setup(),
    ...render(
      <App>
        <RouterProvider router={router} />
      </App>,
    ),
  };
}

/** The whole site, opened at an address without its language part. */
export function renderApp(path: string) {
  const router = createMemoryRouter(routes, { basename: '/en', initialEntries: [`/en${path}`] });
  return {
    user: userEvent.setup(),
    router,
    ...render(
      <App>
        <RouterProvider router={router} />
      </App>,
    ),
  };
}
