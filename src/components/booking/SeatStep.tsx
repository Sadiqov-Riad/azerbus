import { useTranslation } from 'react-i18next';
import { LuCircleAlert } from 'react-icons/lu';
import type { Trip } from '../../lib/trips';
import SeatMap from '../trips/SeatMap';
import Button from '../ui/Button';

interface SeatStepProps {
  trip: Trip;
  taken: ReadonlySet<string>;
  selected: readonly string[];
  /** Chosen seats that somebody else has bought in the meantime. */
  lost: readonly string[];
  /** How many seats the search asked for. */
  required: number;
  onToggle: (seat: string) => void;
  onNext: () => void;
}

export default function SeatStep({ trip, taken, selected, lost, required, onToggle, onNext }: SeatStepProps) {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="seat-step-title">
      <h2 id="seat-step-title" className="text-2xl font-extrabold tracking-tight text-ink-900">
        {t('booking.seats.title')}
      </h2>
      <p className="mt-1 text-sm text-ink-600">{t('booking.seats.hint', { count: required })}</p>

      {lost.length > 0 && (
        <p role="alert" className="mt-4 flex items-start gap-2 rounded-md bg-amber-50 px-3.5 py-3 text-sm font-medium text-amber-900 ring-1 ring-amber-200">
          <LuCircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          {t('booking.seats.lost', { seats: lost.join(', ') })}
        </p>
      )}

      <div className="mt-6">
        <SeatMap busClass={trip.busClass} taken={taken} selected={selected} onToggle={onToggle} />
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-ink-100 pt-6">
        <p className="text-sm font-semibold text-ink-700" aria-live="polite">
          {t('booking.seats.selected', { selected: selected.length, count: required })}
        </p>
        <Button size="lg" disabled={selected.length !== required} onClick={onNext}>
          {t('common.continue')}
        </Button>
      </div>
    </section>
  );
}
