import { describe, expect, it } from 'vitest';
import { skeletonKind } from './skeletonKind';

describe('skeletonKind', () => {
  it.each([
    ['/', 'route'],
    ['/ru', 'route'],
    ['/en/routes/baku-ganja', 'route'],
    ['/az/tickets', 'tickets'],
    ['/booking/baku-ganja', 'booking'],
    ['/en/booking/confirmed/AB-1', 'ticket'],
    ['/en/account', 'account'],
    ['/en/faq', 'text'],
    ['/en/nothing-here', 'text'],
  ])('%s → %s', (pathname, kind) => expect(skeletonKind(pathname)).toBe(kind));
});
