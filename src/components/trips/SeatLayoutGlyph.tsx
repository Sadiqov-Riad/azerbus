import { seatColumns, type BusClass } from '../../lib/trips';

/** A tiny pictogram of one row of seats, e.g. [■■ | ■■] or [■ | ■■]. */
export default function SeatLayoutGlyph({ busClass }: { busClass: BusClass }) {
  const { left, right } = seatColumns(busClass);
  const seat = (letter: string) => <span key={letter} className="size-3.5 rounded-[5px] bg-neutral-400" />;

  return (
    <span className="inline-flex items-center gap-2" aria-hidden>
      <span className="flex gap-1">{left.map(seat)}</span>
      <span className="h-5 w-px bg-neutral-300" />
      <span className="flex gap-1">{right.map(seat)}</span>
    </span>
  );
}
