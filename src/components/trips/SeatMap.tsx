import { useTranslation } from 'react-i18next';
import { LuX } from 'react-icons/lu';
import { cn } from '../../lib/cn';
import { seatColumns, seatRows, type BusClass } from '../../lib/trips';

interface SeatMapProps {
  busClass: BusClass;
  taken: ReadonlySet<string>;
  selected: readonly string[];
  onToggle: (seat: string) => void;
}

/** Every bus has at most two seats next to the aisle on one side. */
const SLOTS = 2;

function SteeringWheel() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="2" />
      <path d="M3.5 10.5 10 12M20.5 10.5 14 12M12 14v7" />
    </svg>
  );
}

const SEAT_SIZE = 'size-10 sm:size-11';

export default function SeatMap({ busClass, taken, selected, onToggle }: SeatMapProps) {
  const { t } = useTranslation();
  const { left, right } = seatColumns(busClass);
  const rows = Array.from({ length: seatRows(busClass) }, (_, index) => index + 1);

  // Pad the shorter side so the aisle stays in the same place on 1 + 2 buses.
  const leftSlots: Array<string | null> = [...Array<null>(SLOTS - left.length).fill(null), ...left];

  const renderSeat = (row: number, letter: string | null, index: number) => {
    if (letter === null) return <span key={`gap-${index}`} className={SEAT_SIZE} aria-hidden />;

    const id = `${row}${letter}`;
    const isTaken = taken.has(id);
    const isSelected = selected.includes(id);
    const label = isTaken
      ? t('booking.seats.seatTaken', { seat: id })
      : isSelected
        ? t('booking.seats.seatSelected', { seat: id })
        : t('booking.seats.seatAvailable', { seat: id });

    return (
      <button
        key={id}
        type="button"
        disabled={isTaken}
        aria-pressed={isSelected}
        aria-label={label}
        onClick={() => onToggle(id)}
        className={cn(
          'grid place-items-center rounded-xl border-2 text-xs font-bold transition-all duration-150',
          SEAT_SIZE,
          isTaken && 'cursor-not-allowed border-neutral-200 bg-neutral-200 text-neutral-400',
          isSelected && 'scale-105 border-brand-600 bg-brand-600 text-white shadow-brand',
          !isTaken && !isSelected && 'border-neutral-300 bg-white text-neutral-600 hover:border-brand-400 hover:bg-brand-50 active:scale-95',
        )}
      >
        {isTaken ? <LuX className="size-4" aria-hidden /> : letter}
      </button>
    );
  };

  return (
    <div>
      <div className="mx-auto w-fit rounded-[2.75rem] border-2 border-neutral-300 bg-neutral-50 px-5 pt-4 pb-6">
        <div className="mb-4 flex items-center justify-between gap-6 border-b border-dashed border-neutral-300 pb-4">
          <span className="text-xs font-semibold tracking-wide text-neutral-500 uppercase">{t('booking.seats.front')}</span>
          <span className="flex items-center gap-2 text-xs font-medium text-neutral-500">
            <SteeringWheel />
            {t('booking.seats.driver')}
          </span>
        </div>

        <div className="space-y-2">
          {rows.map((row) => (
            <div key={row} className="flex items-center justify-center gap-2">
              <div className="flex gap-2">{leftSlots.map((letter, index) => renderSeat(row, letter, index))}</div>
              <span aria-hidden className="w-5 text-center text-[11px] font-semibold text-neutral-500 tabular-nums">
                {row}
              </span>
              <div className="flex gap-2">{right.map((letter, index) => renderSeat(row, letter, index))}</div>
            </div>
          ))}
        </div>
      </div>

      <ul className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs font-medium text-neutral-600">
        <li className="flex items-center gap-2">
          <span className="size-4 rounded-md border-2 border-neutral-300 bg-white" aria-hidden />
          {t('booking.seats.available')}
        </li>
        <li className="flex items-center gap-2">
          <span className="size-4 rounded-md border-2 border-brand-600 bg-brand-600" aria-hidden />
          {t('booking.seats.chosen')}
        </li>
        <li className="flex items-center gap-2">
          <span className="size-4 rounded-md border-2 border-neutral-200 bg-neutral-200" aria-hidden />
          {t('booking.seats.taken')}
        </li>
      </ul>
    </div>
  );
}
