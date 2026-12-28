import { BUS_MARK } from '../../lib/busMark';
import { cn } from '../../lib/cn';
import { SITE_NAME } from '../../lib/site';

/** The mark and the name. The name takes the colour around it. */
export default function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <svg viewBox="0 0 64 64" className="size-8 shrink-0 fill-route" aria-hidden>
        <path fillRule="evenodd" d={BUS_MARK} />
      </svg>
      <span className="mt-1 text-[1.75rem] leading-none font-extrabold tracking-tight">{SITE_NAME}</span>
    </span>
  );
}
