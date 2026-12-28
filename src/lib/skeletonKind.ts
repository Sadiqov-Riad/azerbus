import { languageFromPath } from './languages';

export type SkeletonKind = 'route' | 'tickets' | 'booking' | 'ticket' | 'account' | 'text';

/** Which outline fits the page at an address, with or without its language: `/ru/booking/…` → `booking`. */
export function skeletonKind(pathname: string): SkeletonKind {
  const parts = pathname.split('/').slice(languageFromPath(pathname) ? 2 : 1);
  switch (parts[0] ?? '') {
    case '':
    case 'routes':
      return 'route';
    case 'booking':
      return parts[1] === 'confirmed' ? 'ticket' : 'booking';
    case 'tickets':
      return 'tickets';
    case 'account':
      return 'account';
    default:
      return 'text';
  }
}
