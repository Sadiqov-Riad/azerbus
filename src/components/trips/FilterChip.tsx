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
        'h-9 rounded-full border px-3.5 text-sm font-medium transition-colors',
        pressed
          ? 'border-brand-600 bg-brand-50 text-brand-700'
          : 'border-neutral-300 bg-white text-neutral-700 hover:border-neutral-400 hover:bg-neutral-50',
      )}
    >
      {children}
    </button>
  );
}
