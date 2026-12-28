import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

interface FilterChipProps {
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
}

export default function FilterChip({ pressed, onClick, children }: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        'h-10 rounded-md border px-3.5 text-sm font-medium transition-colors',
        pressed
          ? 'border-ink-900 bg-ink-900 text-on-ink'
          : 'border-ink-300 bg-surface text-ink-700 hover:border-ink-900',
      )}
    >
      {children}
    </button>
  );
}
