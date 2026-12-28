import { useEffect, type RefObject } from 'react';

/**
 * After a failed submit (`attempt` increments), moves focus to the first field marked
 * `aria-invalid`, so keyboard and screen-reader users land on the problem.
 */
export function useFocusFirstInvalid(formRef: RefObject<HTMLElement | null>, attempt: number) {
  useEffect(() => {
    if (attempt === 0) return;
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [formRef, attempt]);
}
