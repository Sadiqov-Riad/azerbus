import { useTranslation } from 'react-i18next';
import { LuArrowRight } from 'react-icons/lu';
import type { Trip } from '../../lib/trips';
import SeatMap from '../trips/SeatMap';
import Button from '../ui/Button';

interface SeatStepProps {
  trip: Trip;
  taken: ReadonlySet<string>;
  selected: readonly string[];
  /** How many seats the search asked for. */
  required: number;
  onToggle: (seat: string) => void;
  onNext: () => void;
}

export default function SeatStep({ trip, taken, selected, required, onToggle, onNext }: SeatStepProps) {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="seat-step-title">
      <h2 id="seat-step-title" className="text-xl font-bold tracking-tight text-neutral-900">
        {t('booking.seats.title')}
      </h2>
      <p className="mt-1 text-sm text-neutral-600">{t('booking.seats.hint', { count: required })}</p>

      <div className="mt-6">
        <SeatMap busClass={trip.busClass} taken={taken} selected={selected} onToggle={onToggle} />
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-100 pt-6">
        <p className="text-sm font-semibold text-neutral-700" aria-live="polite">
          {t('booking.seats.selected', { selected: selected.length, count: required })}
        </p>
        <Button size="lg" disabled={selected.length !== required} onClick={onNext}>
          {t('common.continue')}
          <LuArrowRight className="size-5" aria-hidden />
        </Button>
      </div>
    </section>
  );
}
