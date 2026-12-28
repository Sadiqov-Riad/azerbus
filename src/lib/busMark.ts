/**
 * The front of a bus in a 64 × 64 box, to be filled with the even-odd rule. Its headlights and bumper are a
 * route from the map: a solid dot for the departure, a ring for the arrival. The windscreen and the route are
 * cut out, so the mark works on any background. `public/favicon.svg` and `docs/logo.svg` use the same drawing.
 */
export const BUS_MARK =
  'M18 3H46C54 3 59 8 60 16L62 42V51A7 7 0 0 1 56 57.9V59A3 3 0 0 1 53 62H48A3 3 0 0 1 45 59V58H19V59A3 3 0 0 1 16 62H11A3 3 0 0 1 8 59V57.9A7 7 0 0 1 2 51V42L4 16C5 8 10 3 18 3Z' +
  'M19 10H45C50 10 52.7 12.6 53.2 17L54.8 30.5A4 4 0 0 1 50.8 35H13.2A4 4 0 0 1 9.2 30.5L10.8 17C11.3 12.6 14 10 19 10Z' +
  'M19.62 44.5H43.14A6 6 0 1 1 43.14 48.5H19.62A5.5 5.5 0 1 1 19.62 44.5Z' +
  'M48.8 43.9a2.6 2.6 0 1 1 0 5.2a2.6 2.6 0 1 1 0-5.2Z';
