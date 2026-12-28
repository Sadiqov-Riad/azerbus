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
              className="flex items-center gap-2.5 rounded-full disabled:cursor-default"
            >
              <span
                className={cn(
                  'grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold transition-colors',
                  done && 'bg-brand-600 text-white',
                  active && 'bg-brand-600 text-white ring-4 ring-brand-100',
                  !done && !active && 'bg-neutral-200 text-neutral-500',
                )}
              >
                {done ? <LuCheck className="size-4" aria-hidden /> : index + 1}
              </span>
              <span
                className={cn(
                  'text-sm font-semibold',
                  active ? 'text-neutral-900' : 'hidden text-neutral-500 sm:block',
                )}
              >
                {label}
              </span>
            </button>
            {index < labels.length - 1 && (
              <span className={cn('h-0.5 flex-1 rounded-full transition-colors', done ? 'bg-brand-600' : 'bg-neutral-200')} aria-hidden />
            )}
          </li>
        );
      })}
    </ol>
  );
}
