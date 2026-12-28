import { extendTailwindMerge } from 'tailwind-merge';

type ClassValue = string | false | null | undefined;

// Teach tailwind-merge about the custom shadows from index.css, so they replace each other
// (and the built-in ones) instead of being mistaken for shadow colours.
const merge = extendTailwindMerge({
  extend: {
    classGroups: {
      shadow: [{ shadow: ['soft', 'lift', 'brand'] }],
    },
  },
});

/**
 * Joins class names, skipping falsy values, and resolves Tailwind conflicts so that the *last*
 * class wins: `cn('bg-neutral-200', 'bg-amber-500')` → `'bg-amber-500'`. Without the merge step
 * the winner would be whichever utility happens to come later in the generated stylesheet.
 */
export function cn(...values: ClassValue[]): string {
  return merge(values.filter(Boolean).join(' '));
}
