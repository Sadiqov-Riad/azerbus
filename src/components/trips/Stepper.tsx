import { LuCheck } from 'react-icons/lu';
import { cn } from '../../lib/cn';

interface StepperProps {
  labels: readonly string[];
  /** Zero-based index of the active step. */
  current: number;
  /** Completed steps can be revisited. */
  onSelect: (index: number) => void;
}

export default function Stepper({ labels, current, onSelect }: StepperProps) {
  return (
    <ol className="flex items-center gap-2 sm:gap-3">
      {labels.map((label, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li key={label} className={cn('flex items-center gap-2 sm:gap-3', index < labels.length - 1 && 'flex-1')}>
            <button
              type="button"
              disabled={!done}
              onClick={() => onSelect(index)}
              aria-current={active ? 'step' : undefined}
              className="flex items-center gap-2.5 rounded-sm disabled:cursor-default"
            >
              <span
                className={cn(
                  'grid size-9 shrink-0 place-items-center rounded-full border-4 pt-0.5 text-base leading-none font-bold transition-colors',
                  done && 'border-brand-600 bg-brand-600 text-white',
                  active && 'border-route bg-surface text-ink-900',
                  !done && !active && 'border-ink-300 bg-surface text-ink-600',
                )}
              >
                {done ? <LuCheck className="size-4" aria-hidden /> : index + 1}
              </span>
              <span
                className={cn(
                  'font-semibold',
                  active ? 'text-ink-900' : 'text-ink-500 max-sm:sr-only',
                )}
              >
                {label}
              </span>
            </button>
            {index < labels.length - 1 && (
              <span className="h-1 flex-1 bg-ink-200" aria-hidden>
                <span
                  className={cn('block h-full origin-left bg-route transition-transform duration-500 ease-out', !done && 'scale-x-0')}
                />
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
