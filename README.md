<div align="center">

<img src="docs/logo.svg" alt="" width="200" />

# AzerBus

**Intercity bus tickets for Azerbaijan**: choose a city on the map, pick your exact seat, pay and get a QR ticket.

### [Open the live site](https://azerbus.vercel.app)

[![CI](https://github.com/Sadiqov-Riad/bus-ticket/actions/workflows/ci.yml/badge.svg)](https://github.com/Sadiqov-Riad/bus-ticket/actions/workflows/ci.yml)
![React 19](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/license-Apache--2.0-blue)

<a href="https://azerbus.vercel.app"><img src="docs/screenshots/home.jpg" alt="Home page: a search form next to a map of Azerbaijan with bus routes" /></a>

</div>

A portfolio project: a complete booking flow in React, from the first search to a printable ticket. There is no backend, so
timetables are generated in the browser, bookings live in `localStorage`, and the checkout never takes real money.

| | |
| :---: | :---: |
| <img src="docs/screenshots/results.jpg" alt="Search results with filters and sorting" /> | <img src="docs/screenshots/seats.jpg" alt="Seat map with a chosen seat and the trip summary" /> |
| Results with a week of fares, sorting and filters | Seat map drawn for each bus class |
| <img src="docs/screenshots/ticket.jpg" alt="E-ticket with a QR code" /> | <img src="docs/screenshots/route.jpg" alt="Page of the Baku – Ganja route in Russian" /> |
| Ticket with a QR code, can be cancelled | A page for every main route, in three languages |

<div align="center">
<img src="docs/screenshots/home-dark.jpg" alt="The same home page in the dark theme" />

<img src="docs/screenshots/mobile-home.jpg" alt="Home page on a phone" width="240" />
<img src="docs/screenshots/mobile-seats.jpg" alt="Seat map on a phone" width="240" />
<img src="docs/screenshots/mobile-ticket.jpg" alt="Ticket on a phone" width="240" />
</div>

## What is worth a look

- **The map is a form control.** The cities on it are native radio buttons laid over an SVG, so arrow keys and screen
  readers work without extra code, and the map and the form share one state.
  See [`RouteMap.tsx`](src/components/map/RouteMap.tsx), [`useSearchForm.ts`](src/hooks/useSearchForm.ts)
- **Buses follow real roads.** The network is a graph of OpenStreetMap roads and junctions. Dijkstra's algorithm finds the way
  between any two cities, and its length sets the distance, travel time and fare.
  See [`roads.ts`](src/lib/roads.ts), [`map.ts`](src/lib/map.ts)
- **A seat cannot be sold twice.** The payment re-checks the live store before confirming. If another tab was faster, the
  buyer is not charged and picks another seat.
  See [`bookings.ts`](src/lib/bookings.ts), [`Booking.tsx`](src/pages/Booking.tsx)
- **The address is the state.** Search, filters and the booking step live in the URL, so Back goes one step back, reload
  loses nothing and links can be shared. Steps cannot be skipped by editing the address.
  See [`bookingDraft.ts`](src/lib/bookingDraft.ts)
- **Finished HTML without a framework.** A small build step renders 84 pages in three languages with React Router's static
  handler; the browser then hydrates them. The clock hydrates with the time of the build and moves on, so pages built days
  ago still match.
  See [`entry-server.tsx`](src/entry-server.tsx), [`prerender.mjs`](scripts/prerender.mjs), [`useNow.ts`](src/hooks/useNow.ts)
- **A dark theme without a flash.** Components name a colour by its job, and the theme only changes the variables behind it. A
  few lines in the page head pick the theme before the first paint, and React hydrates the same HTML in both.
  See [`index.css`](src/index.css), [`theme.ts`](src/lib/theme.ts), [`ThemeToggle.tsx`](src/components/layout/ThemeToggle.tsx)
- **Motion that explains.** A bus drives the chosen road on the map. Between pages, the search panel turns into the search bar and a
  trip card into the trip summary; sorted trips travel to their new places. It is the View Transitions API and CSS, and it is off
  for visitors who ask for less motion.
  See [`index.css`](src/index.css), [`viewTransition.ts`](src/lib/viewTransition.ts)
- **Loading that is hard to notice.** A page starts loading when its link is pointed at, and the way of a purchase loads while the
  browser is idle. If a page still takes longer than 120 ms, an outline of that very page holds its place.
  See [`prefetch.ts`](src/lib/prefetch.ts), [`PageSkeleton.tsx`](src/components/layout/PageSkeleton.tsx)
- **Tickets without a connection.** Files with a hash in their name are cached for good, pages always come from the network, and a small
  service worker written by hand starts the app when there is none.
  See [`sw.js`](public/sw.js), [`offline.ts`](src/lib/offline.ts)
- **Time zones.** Departures are wall-clock times in Baku. Deadlines are the same for a visitor in New York or Tokyo.
  See [`dates.ts`](src/lib/dates.ts)
- **Type-safe translations.** Keys are checked against the English catalogue, and tests compare keys, plural forms and
  placeholders of all three languages.
  See [`locales.test.ts`](src/locales/locales.test.ts)

## Quality

| Lighthouse 13 | Performance | Accessibility | Best practices | SEO |
| --- | :---: | :---: | :---: | :---: |
| Home, phone | 100 | 100 | 100 | 100 |
| Home, desktop | 100 | 100 | 100 | 100 |
| Route page, phone | 100 | 100 | 100 | 100 |
| Route page, desktop | 100 | 100 | 100 | 100 |

Median of at least three runs on the production build served locally, December 2026.

| Tests | What they cover |
| --- | --- |
| Unit, Vitest | Timetable, bookings, dates in several time zones, validation, translations |
| Components, Testing Library | City field, seat map, dialog, and the whole purchase including a seat lost during payment |
| Prerendering, Vitest | Every page has one main heading, its own title, a canonical address and working links |
| Browser, Playwright | The purchase on desktop and phone, languages, 404, pages without JavaScript, slow and missing connections, accessibility checks with axe in both themes |

All of it runs in GitHub Actions on every pull request.

## Tech stack

React 19, TypeScript (strict), React Router 7, Tailwind CSS 4, i18next, Framer Motion (loaded on demand), Vite 7, Vitest,
Testing Library, Playwright, ESLint. No UI kit: every component is written for this project.

## Getting started

Requires Node.js 20.19+ or 22.13+.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run build` | Checks types, builds the site and writes the HTML of every page |
| `npm run preview` | Serves the build with the rules of the real hosting |
| `npm test` | Unit and component tests |
| `npm run test:e2e` | Browser tests against the build. The first time: `npx playwright install chromium` |
| `npm run lint` | ESLint |

To try the purchase, choose any trip, press **Try the demo account** at the payment step and then **Fill test card**.

## Project structure

```
src/
├─ components/      auth, booking, home, layout, map, search, trips, and ui for the shared basics
├─ context/         sign-in and toast providers
├─ hooks/           clock, search form, focus trap, formatting …
├─ lib/             logic without React: timetable, bookings, auth, validation, dates
├─ locales/         en, ru, az
├─ pages/           one component per route, loaded on demand
├─ entry-server.tsx renders pages at build time
└─ routes.tsx       the route table shared by the browser and the build
e2e/                browser tests
scripts/            the prerendering step
```

## Deployment

Any static hosting works. The rules for the booking pages are included for two:

- **Vercel**: `vercel.json`. Import the repository and deploy. The live site runs here, and every push to `main` updates it.
- **Netlify**: `public/_redirects`. Build command `npm run build`, publish directory `dist`.

Both tell the build the address of the site. For a custom address set `VITE_SITE_URL` (see `.env.example`), because canonical
links, `hreflang` and the sitemap need it.

### Getting into Google

1. Add the site in [Google Search Console](https://search.google.com/search-console) as a "URL prefix" property.
2. Choose the "HTML tag" method, put the code into `VITE_GOOGLE_SITE_VERIFICATION` in `.env.production`, deploy again and press "Verify".
3. Open "Sitemaps" and submit `sitemap.xml`.

## Limits

Authentication is a demo: accounts live in the browser, with salted SHA-256 digests instead of passwords. It is not a
substitute for a real backend. Card details are only validated and then dropped.

The outline of the country comes from [Natural Earth](https://www.naturalearthdata.com/), public domain. The roads are
© [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, available under the ODbL.

## License

[Apache-2.0](LICENSE)
