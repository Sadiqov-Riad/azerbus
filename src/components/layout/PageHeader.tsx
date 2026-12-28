import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import Container from './Container';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  /** Extra room at the bottom, for pages that overlap a card (e.g. the search form) onto the banner. */
  overlap?: boolean;
  children?: ReactNode;
}

/** Dark banner used at the top of inner pages. */
export default function PageHeader({ title, subtitle, overlap, children }: PageHeaderProps) {
  return (
    <header className="relative isolate overflow-hidden bg-neutral-950 text-white print:hidden">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(60%_90%_at_88%_0%,rgb(221_39_23/0.42),transparent_70%),radial-gradient(40%_70%_at_0%_100%,rgb(221_39_23/0.16),transparent_70%)]"
      />
      {/* An endless road running across the bottom edge. */}
      <div
        aria-hidden
        className="road-dash animate-drive absolute inset-x-0 bottom-5 -z-10 h-0.5 text-white/20 [mask-image:linear-gradient(90deg,transparent,#000_20%,#000_80%,transparent)]"
      />
      <Container className={cn('pt-12 sm:pt-16', overlap ? 'pb-28 sm:pb-32' : 'pb-16 sm:pb-20')}>
        <h1 className="animate-fade-up text-3xl font-bold tracking-tight text-balance sm:text-5xl">{title}</h1>
        {subtitle && (
          <p className="mt-3 max-w-2xl animate-fade-up text-base text-pretty text-neutral-300 [animation-delay:80ms] sm:text-lg">
            {subtitle}
          </p>
        )}
        {children}
      </Container>
    </header>
  );
}
