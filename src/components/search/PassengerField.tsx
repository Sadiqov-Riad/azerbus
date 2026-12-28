import { useId, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { LuMinus, LuPlus } from 'react-icons/lu';
import { cn } from '../../lib/cn';
import { MAX_PASSENGERS } from '../../lib/search';
import { SEARCH_LAYOUTS, type SearchLayout } from './search-layouts';

interface PassengerFieldProps {
  value: number;
  onChange: (count: number) => void;
  layout: SearchLayout;
}

const DIGITS = String(MAX_PASSENGERS).length;

const clamp = (count: number) => Math.min(MAX_PASSENGERS, Math.max(1, count));

/** A number that can be typed, or changed with the buttons and the arrow keys. */
export default function PassengerField({ value, onChange, layout }: PassengerFieldProps) {
  const { t } = useTranslation();
  const id = useId();
  /** The field may stay empty while a new number is being typed; the search keeps the last valid one. */
  const [cleared, setCleared] = useState(false);
  const styles = SEARCH_LAYOUTS[layout];

  const set = (count: number) => {
    setCleared(false);
    if (clamp(count) !== value) onChange(clamp(count));
  };

  const type = (event: ChangeEvent<HTMLInputElement>) => {
    // Only the digits typed last count: "3" typed after "1" means three passengers, not thirteen.
    const digits = event.target.value.replace(/\D/g, '').slice(-DIGITS);
    if (digits) set(Number(digits));
    else setCleared(event.target.value === '');
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const next = { ArrowUp: value + 1, ArrowDown: value - 1, Home: 1, End: MAX_PASSENGERS }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    set(next);
  };

  const step = (change: 1 | -1) => {
    const atLimit = clamp(value + change) === value;
    const Icon = change > 0 ? LuPlus : LuMinus;
    return (
      <button
        type="button"
        // The arrow keys do the same in the field, so the buttons are not extra stops for the Tab key.
        tabIndex={-1}
        // Not `disabled`: that would drop the focus when the limit is reached.
        aria-disabled={atLimit}
        aria-label={t(change > 0 ? 'search.addPassenger' : 'search.removePassenger')}
        onClick={() => set(value + change)}
        className={cn(
          'grid shrink-0 touch-manipulation place-items-center rounded-full border border-ink-300 text-ink-900 transition-colors select-none',
          styles.step,
          atLimit ? 'cursor-not-allowed opacity-40' : 'hover:border-ink-900 hover:bg-mist',
        )}
      >
        <Icon className="size-4" aria-hidden />
      </button>
    );
  };

  return (
    <div className={cn(styles.field, styles.counter)}>
      <label htmlFor={id} className={styles.label}>
        {t('search.passengers')}
      </label>
      <div className={styles.stepper}>
        {step(-1)}
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          role="spinbutton"
          aria-valuenow={value}
          aria-valuemin={1}
          aria-valuemax={MAX_PASSENGERS}
          value={cleared ? '' : value}
          onChange={type}
          onKeyDown={handleKeyDown}
          onBlur={() => setCleared(false)}
          onClick={(event) => event.currentTarget.select()}
          className={cn(styles.control, 'mt-0 w-10 text-center tabular-nums')}
        />
        {step(1)}
      </div>
    </div>
  );
}
