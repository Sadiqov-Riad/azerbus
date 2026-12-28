import type { ComponentType } from 'react';
import type { RouteObject } from 'react-router-dom';
import PageFallback from './components/layout/PageFallback';
import RootLayout from './components/layout/RootLayout';
import Home from './pages/Home/Home';
import RouteError from './pages/RouteError';

/** Everything except the home page is split into its own chunk. */
const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({ Component: (await load()).default });

/** Paths are relative to the language: the router is created with `/en`, `/ru` or `/az` as its base. */
export const routes: RouteObject[] = [
  {
    Component: RootLayout,
    ErrorBoundary: RouteError,
    HydrateFallback: PageFallback,
    children: [
      {
        // A second boundary inside the layout: when one page fails, the navigation stays usable.
        ErrorBoundary: RouteError,
        children: [
          { index: true, Component: Home },
          { path: 'routes/:route', lazy: page(() => import('./pages/RoutePage')) },
          { path: 'about', lazy: page(() => import('./pages/About')) },
          { path: 'services', lazy: page(() => import('./pages/Services')) },
          { path: 'tickets', lazy: page(() => import('./pages/Tickets')) },
          { path: 'booking/:tripId', lazy: page(() => import('./pages/Booking')) },
          { path: 'booking/confirmed/:bookingId', lazy: page(() => import('./pages/BookingConfirmed')) },
          { path: 'account', lazy: page(() => import('./pages/Account')) },
          { path: 'faq', lazy: page(() => import('./pages/Faq')) },
          { path: 'privacy', lazy: page(() => import('./pages/Privacy')) },
          { path: 'terms', lazy: page(() => import('./pages/Terms')) },
          { path: '*', lazy: page(() => import('./pages/NotFound')) },
        ],
      },
    ],
  },
];
