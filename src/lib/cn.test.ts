import { describe, expect, it } from 'vitest';
import { cn } from './cn';

describe('cn', () => {
  it('skips falsy values', () => {
    expect(cn('a', false, null, undefined, 'b')).toBe('a b');
  });

  it('lets the last conflicting utility win', () => {
    expect(cn('bg-neutral-200', 'bg-amber-500')).toBe('bg-amber-500');
    expect(cn('rounded-xl px-6', 'rounded-2xl px-8')).toBe('rounded-2xl px-8');
  });

  it('keeps utilities that do not conflict, including variants', () => {
    expect(cn('text-base sm:text-sm', 'text-neutral-900')).toBe('text-base sm:text-sm text-neutral-900');
    expect(cn('hover:bg-red-500', 'hover:bg-blue-500', 'focus:bg-red-500')).toBe('hover:bg-blue-500 focus:bg-red-500');
  });

  it('understands the custom shadows and brand colours of this project', () => {
    expect(cn('shadow-soft', 'shadow-lift')).toBe('shadow-lift');
    expect(cn('shadow-sm', 'shadow-brand')).toBe('shadow-brand');
    expect(cn('text-brand-700', 'text-brand-600')).toBe('text-brand-600');
    expect(cn('bg-brand-600', 'bg-brand-700')).toBe('bg-brand-700');
  });
});
