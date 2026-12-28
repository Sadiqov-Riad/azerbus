import { seatColumns, seatRows, type BusClass } from '../../lib/trips';

/** The bus from above, front to the left, with every seat it really has. */
export default function CabinPlan({ busClass }: { busClass: BusClass }) {
  const { left, right } = seatColumns(busClass);

  // The cabin is equally wide in every class, so fewer seats per row come out wider, as in reality.
  const seats = (letters: readonly string[]) => (
    <span className="flex flex-col gap-1" style={{ flexGrow: letters.length }}>
      {letters.map((letter) => (
        <span key={letter} className="w-full flex-1 rounded-[3px] border-r-4 border-ink-500 bg-ink-300" />
      ))}
    </span>
  );

  return (
    <div
      aria-hidden
      className="flex h-28 max-w-lg justify-between rounded-l-[2.25rem] rounded-r-lg border-2 border-ink-900 bg-surface py-2.5 pr-3 pl-10 sm:pl-14"
    >
      {Array.from({ length: seatRows(busClass) }, (_, row) => (
        <span key={row} className="flex w-4 flex-col gap-4 sm:w-6">
          {seats(left)}
          {seats(right)}
        </span>
      ))}
    </div>
  );
}
