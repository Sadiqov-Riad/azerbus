import { useEffect, useState } from 'react';
import { useNavigation } from 'react-router-dom';

/** Most pages are already loaded when they are asked for. An outline that only flashes would be worse than none. */
const PATIENCE_MS = 120;

/** The address of the next page once it has kept the visitor waiting, otherwise null. */
export function useSlowNavigation(): string | null {
  const next = useNavigation().location?.pathname ?? null;
  const [slow, setSlow] = useState<string | null>(null);

  useEffect(() => {
    if (next === null) return;
    const timer = window.setTimeout(() => setSlow(next), PATIENCE_MS);
    return () => {
      window.clearTimeout(timer);
      setSlow(null);
    };
  }, [next]);

  return next !== null && slow === next ? next : null;
}
