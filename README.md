<div align="center">

<img src="src/assets/logo.webp" alt="BakuBus" width="200" />

# BakuBus

**Intercity bus tickets for Azerbaijan** — search a route, pick your exact seat, pay, and get a QR e-ticket.

[![CI](https://github.com/Sadiqov-Riad/bus-ticket/actions/workflows/ci.yml/badge.svg)](https://github.com/Sadiqov-Riad/bus-ticket/actions/workflows/ci.yml)
![React 19](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/license-Apache--2.0-blue)

</div>

A complete front-end booking experience — from the landing page to a printable ticket — built as a portfolio project.
There is no backend: timetables are generated deterministically, accounts and bookings live in `localStorage`, and the
checkout is a demo that never takes real money.

<div align="center">

| | |
| :---: | :---: |
| <img src="docs/screenshots/home.jpg" alt="Home page with the search form" /> | <img src="docs/screenshots/results.jpg" alt="Search results with a fare calendar" /> |
| **Search** — accessible city combobox, date and passengers | **Results** — fare calendar, sorting and filters |
| <img src="docs/screenshots/seats.jpg" alt="Interactive seat map" /> | <img src="docs/screenshots/ticket.jpg" alt="E-ticket with a QR code" /> |
| **Seat map** — pick the exact seats | **E-ticket** — QR code, cancellable under *My tickets* |

<img src="docs/screenshots/mobile.jpg" alt="Mobile layout" width="220" />

*Fully responsive — this is the phone layout.*

</div>

## Highlights

- **Full booking flow** — search → results → interactive seat map → passenger details → sign-in → payment → e-ticket with a real QR code.
- **Smart search** — accessible city combobox (keyboard, ARIA 1.2, accent-insensitive: `Sumqayıt`, `Сумгаит` and `sumqayit` all match), swap button, date and passenger pickers, inline validation.
- **Results that help you decide** — a week-long fare calendar, sorting (earliest / cheapest / fastest), class and time-of-day filters, "seats left" urgency, sold-out handling.
- **My tickets** — upcoming / past / cancelled tabs, cancellation with a 2-hour cut-off and confirmation dialog.
- **Three languages** — English, Russian, Azerbaijani, with proper plural forms, localized dates/prices and type-checked translation keys.
- **Demo auth** — sign up / sign in with validation and a password-strength meter (salted SHA-256 digest, never stored in clear text), plus a one-click demo account.
- **Polished UI** — responsive from 360 px up, bottom-sheet dialogs on phones, toasts, reduced-motion support, print-friendly ticket.
- **Accessible by default** — semantic landmarks, labelled forms, focus management on route changes, focus trap in dialogs, WCAG-minded colour contrast.

## Tech stack

| Area          | Choice                                                                          |
| ------------- | ------------------------------------------------------------------------------- |
| UI            | React 19, TypeScript (strict), React Router 7                                   |
| Styling       | Tailwind CSS 4 with design tokens in `@theme` (brand colour sampled from the logo), Inter variable font (self-hosted) |
| Motion        | Framer Motion (dialogs, menus, accordion, scroll reveals) and CSS keyframes      |
| i18n          | i18next + react-i18next, type-safe keys generated from the English catalogue     |
| Icons / QR    | react-icons (Lucide set), qrcode.react                                           |
| Tooling       | Vite 7, ESLint 9, Vitest, GitHub Actions                                         |

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

| Script              | What it does                                              |
| ------------------- | --------------------------------------------------------- |
| `npm run dev`       | Start the Vite dev server                                 |
| `npm run build`     | Type-check, then create a production build in `dist/`     |
| `npm run preview`   | Serve the production build locally                        |
| `npm run lint`      | ESLint                                                    |
| `npm run typecheck` | `tsc -b` without emitting anything                        |
| `npm test`          | Run the unit tests once (`npm run test:watch` to watch)   |

Requires Node.js 20.19+ (or 22.12+).

## Try it

1. Open the home page, pick **Baku → Ganja**, a date and the number of passengers, press **Search**.
2. Choose a departure and click **Select seats**, then pick the seats on the bus map.
3. Fill in the passenger details. At the payment step, sign in — the **Google / Apple** buttons in the dialog log you in
   as a demo traveler in one click.
4. Press **Fill test card** (or type `4242 4242 4242 4242`, any future date, any CVC) and pay.
5. Your e-ticket appears with a QR code. Find it again under **My tickets**, where it can also be cancelled.

## How it works

- **Timetable** — `src/lib/trips.ts` derives trips from a seed made of *route + date*. The same search always returns the
  same departures, prices and occupied seats, so links are shareable and tests are stable. Distances come from city
  coordinates, which keeps fares and durations consistent in both directions; premium buses are expresses and weekends
  cost a little more.
- **Persistence** — `src/lib/storage.ts` wraps `localStorage` (with an in-memory fallback) in a `useSyncExternalStore`
  compatible store, so bookings and the session stay in sync across components and browser tabs.
- **Seats** — availability is the timetable's sold seats plus the bookings made on this device, so a seat you just bought
  (or cancelled) is reflected everywhere immediately.
- **Translations** — `src/locales/en.json` is the source of truth; `t('…')` is type-checked against it. A test suite makes
  sure Russian and Azerbaijani have exactly the same keys, all required plural forms, and the same `{{placeholders}}`.

> This is demo software. Authentication is intentionally simple (see `src/lib/auth.ts`) and is **not** a substitute for a
> real backend. Card details typed into the checkout are validated in the browser and then discarded.

## Project structure

```
src/
├─ components/
│  ├─ auth/       sign-in / sign-up dialog and its forms
│  ├─ booking/    seat, passenger and payment steps, confirmation
│  ├─ home/       route cards, "how it works", services, call to action
│  ├─ layout/     navbar, footer, page header, scroll & focus handling
│  ├─ search/     search form and the city combobox
│  ├─ trips/      trip card, seat map, e-ticket, filters, fare calendar
│  └─ ui/         buttons, dialog, fields, accordion, toasts …
├─ context/       auth and toast providers
├─ hooks/         small reusable hooks (focus trap, scroll lock, formatting …)
├─ lib/           pure logic: trips, bookings, auth, validation, dates — all unit-tested
├─ locales/       en / ru / az catalogues (+ parity tests)
└─ pages/         route components (code-split with React.lazy)
```

## Deployment

It is a static single-page app, so any static host works as long as unknown paths fall back to `index.html`:

- **Vercel** — `vercel.json` is included; import the repository and deploy.
- **Netlify** — `public/_redirects` is included.
- **GitHub Pages** — needs a `404.html` copy of `index.html` (or switch to `HashRouter`).

## License

[Apache-2.0](LICENSE)
