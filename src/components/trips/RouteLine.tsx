import { cn } from '../../lib/cn';

interface RouteLineProps {
  label: string;
  /** Red marks the route the traveller has chosen, exactly as on the map. */
  chosen?: boolean;
}

/** The road between departure and arrival, with the travel time above it. */
export default function RouteLine({ label, chosen }: RouteLineProps) {
  const stop = cn('size-3 shrink-0 rounded-full border-[3px] bg-surface', chosen ? 'border-route' : 'border-ink-400');

  return (
    <div className="flex min-w-14 flex-1 flex-col items-center gap-1.5">
      <span className="text-sm whitespace-nowrap text-ink-600">{label}</span>
      <div className="flex w-full items-center" aria-hidden>
        <span className={stop} />
        <span className={cn('h-1 flex-1', chosen ? 'bg-route' : 'bg-ink-300')} />
        <span className={stop} />
      </div>
    </div>
  );
}
