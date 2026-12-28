import { extendTailwindMerge } from 'tailwind-merge';

type ClassValue = string | false | null | undefined;

// Teach tailwind-merge about the custom shadow from index.css, so it replaces
// the built-in ones instead of being mistaken for a shadow colour.
const merge = extendTailwindMerge({
  extend: {
    classGroups: {
      shadow: [{ shadow: ['lift'] }],
    },
  },
});

/**
 * Joins class names, skipping falsy values, and resolves Tailwind conflicts so that the *last*
 * class wins: `cn('bg-ink-200', 'bg-amber-500')` → `'bg-amber-500'`. Without the merge step
 * the winner would be whichever utility happens to come later in the generated stylesheet.
 */
export function cn(...values: ClassValue[]): string {
  return merge(values.filter(Boolean).join(' '));
}
