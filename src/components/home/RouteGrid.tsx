import { POPULAR_ROUTES } from '../../lib/cities';
import Reveal from '../ui/Reveal';
import RouteCard from './RouteCard';

/** The curated popular routes as a responsive grid of cards. */
export default function RouteGrid() {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {POPULAR_ROUTES.map(({ from, to }, index) => (
        <li key={`${from}-${to}`}>
          <Reveal delay={(index % 3) * 0.08} className="h-full">
            <RouteCard from={from} to={to} />
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
