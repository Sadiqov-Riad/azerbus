import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { MAP_HEIGHT, MAP_WIDTH } from '../../lib/map';
import { COUNTRY_PATH } from '../../lib/mapOutline';
import { skeletonKind, type SkeletonKind } from '../../lib/skeletonKind';
import Container from './Container';

/**
 * The outline of a page while its code is on the way. Every shape has the size and the place of what replaces
 * it, so nothing jumps when the page arrives. There is no text in here: the HTML of `shell.html` is made
 * from the same components and serves all three languages.
 */

function Bone({ className }: { className?: string }) {
  return <span className={cn('skeleton block h-4 rounded-sm', className)} />;
}

const times = (count: number, render: (index: number) => ReactNode) => Array.from({ length: count }, (_, index) => render(index));

function Band({ overlap, subtitle = true }: { overlap?: boolean; subtitle?: boolean }) {
  return (
    <div className="vt-band -mt-(--nav-h) bg-sea pt-(--nav-h)">
      <Container className={cn('pt-8 sm:pt-12', overlap ? 'pb-24 sm:pb-28' : 'pb-10 sm:pb-14')}>
        <Bone className="h-10 w-3/5 max-w-md sm:h-12" />
        {subtitle && <Bone className="mt-4 h-5 w-4/5 max-w-lg" />}
      </Container>
    </div>
  );
}

function Rows({ count }: { count: number }) {
  return (
    <div className="border-t-2 border-ink-300">
      {times(count, (index) => (
        <div key={index} className="flex items-center justify-between gap-6 border-b border-ink-200 py-6">
          <Bone className={cn('h-6', ['w-2/5', 'w-1/2', 'w-1/3'][index % 3])} />
          <Bone className="h-5 w-20" />
        </div>
      ))}
    </div>
  );
}

export function TripCardSkeleton() {
  return (
    <div className="grid gap-5 rounded-lg border border-ink-200 bg-surface p-5 sm:p-6 lg:grid-cols-[1fr_9rem] lg:items-center lg:gap-8">
      <div>
        <div className="mb-5 flex justify-between">
          <Bone className="h-6 w-20" />
          <Bone className="h-5 w-24" />
        </div>
        <div className="flex items-center gap-3 sm:gap-5">
          <Bone className="h-9 w-20 sm:w-24" />
          <span className="h-1 flex-1 bg-ink-200" />
          <Bone className="h-9 w-20 sm:w-24" />
        </div>
        <Bone className="mt-10 h-5 w-3/5" />
      </div>
      <div className="flex items-center justify-between gap-4 border-t border-ink-200 pt-4 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
        <Bone className="h-7 w-20" />
        <Bone className="h-11 w-32 rounded-md" />
      </div>
    </div>
  );
}

export function ResultsSkeleton() {
  return (
    <div className="space-y-6" aria-hidden>
      <div className="grid grid-cols-3 gap-2 overflow-hidden sm:grid-cols-7">
        {times(7, (index) => (
          <Bone key={index} className={cn('h-[4.1rem] rounded-md', index > 2 && 'max-sm:hidden')} />
        ))}
      </div>
      <div>
        <Bone className="h-10 w-64" />
        <Bone className="mt-3 h-5 w-4/5 max-w-sm" />
      </div>
      <div className="flex flex-wrap gap-2">{times(6, (index) => <Bone key={index} className="h-10 w-24 rounded-md" />)}</div>
      {times(3, (index) => (
        <TripCardSkeleton key={index} />
      ))}
    </div>
  );
}

function RouteSkeleton() {
  return (
    <>
      <div className="vt-band -mt-(--nav-h) bg-sea pt-(--nav-h)">
        <Container className="grid gap-x-10 pt-6 pb-10 sm:pt-10 lg:grid-cols-[24.5rem_minmax(0,1fr)] lg:pb-14">
          <div>
            <Bone className="h-5 w-40" />
            <Bone className="mt-4 h-12 w-full sm:h-14" />
            <Bone className="mt-2 h-12 w-3/5 sm:h-14" />
            <div className="vt-search mt-7 rounded-lg bg-surface p-4 shadow-lift sm:p-5">
              {times(4, (index) => (
                <div key={index} className="flex min-h-15 items-center justify-between border-b border-ink-200 px-1">
                  <Bone className="w-20" />
                  <Bone className="h-6 w-28" />
                </div>
              ))}
              <Bone className="mt-5 h-14 rounded-md" />
            </div>
          </div>
          <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} className="h-auto w-full animate-pulse self-center overflow-visible max-lg:mt-2">
            <path d={COUNTRY_PATH} className="fill-country" />
          </svg>
        </Container>
      </div>
      <Container className="grid gap-8 py-16 sm:py-24 lg:grid-cols-[24.5rem_minmax(0,1fr)] lg:gap-10">
        <Bone className="h-10 w-3/5" />
        <Rows count={4} />
      </Container>
    </>
  );
}

function BookingSkeleton() {
  return (
    <Container className="py-8 sm:py-12">
      <Bone className="h-5 w-36" />
      <Bone className="mt-4 h-9 w-72 max-w-full sm:h-10" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            {times(3, (index) => (
              <div key={index} className={cn('flex items-center gap-3', index < 2 && 'flex-1')}>
                <Bone className="size-9 rounded-full" />
                {index < 2 && <span className="h-1 flex-1 bg-ink-200" />}
              </div>
            ))}
          </div>
          <div className="rounded-lg border border-ink-200 bg-surface p-5 sm:p-8">
            <Bone className="h-7 w-52" />
            <Bone className="mt-3 w-64 max-w-full" />
            <div className="mx-auto mt-6 w-fit space-y-2 rounded-[2.75rem] border-2 border-ink-300 px-5 pt-16 pb-6">
              {times(9, (row) => (
                <div key={row} className="flex gap-2">
                  {times(4, (seat) => (
                    <Bone key={seat} className={cn('size-10 rounded-md sm:size-11', seat === 1 && 'mr-7')} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="space-y-5 rounded-lg bg-mist p-5 sm:p-6">
          <Bone className="h-6 w-32" />
          {times(3, (index) => (
            <div key={index} className="space-y-2">
              <Bone className="w-24" />
              <Bone className="h-6 w-40" />
            </div>
          ))}
          <Bone className="h-8 w-full" />
        </div>
      </div>
    </Container>
  );
}

function TicketSkeleton() {
  return (
    <div className="flex flex-col rounded-xl border border-ink-200 bg-surface sm:flex-row">
      <div className="flex-1 space-y-7 p-5 sm:p-7">
        <Bone className="h-7 w-36" />
        <div className="flex items-center gap-4">
          <Bone className="h-9 w-20" />
          <span className="h-1 flex-1 bg-ink-200" />
          <Bone className="h-9 w-20" />
        </div>
        <Bone className="h-5 w-3/5" />
        <Bone className="h-5 w-2/5" />
      </div>
      <div className="grid place-items-center border-t-2 border-dashed border-ink-300 bg-mist p-6 sm:w-60 sm:border-t-0 sm:border-l-2">
        <Bone className="size-39 rounded-md" />
      </div>
    </div>
  );
}

const PAGES: Record<SkeletonKind, () => ReactNode> = {
  route: RouteSkeleton,
  booking: BookingSkeleton,
  tickets: () => (
    <>
      <Band overlap />
      <Container className="relative z-10 -mt-20 sm:-mt-24">
        <div className="vt-search rounded-lg bg-surface p-4 shadow-lift">
          <Bone className="h-14 rounded-md" />
        </div>
      </Container>
      <Container className="py-10 sm:py-14">
        <ResultsSkeleton />
      </Container>
    </>
  ),
  ticket: () => (
    <Container className="py-8 sm:py-12">
      <div className="mx-auto max-w-3xl">
        <Bone className="mx-auto size-20 rounded-full" />
        <Bone className="mx-auto mt-6 h-10 w-72 max-w-full" />
        <Bone className="mx-auto mt-4 h-5 w-4/5 max-w-md" />
        <div className="mt-10">
          <TicketSkeleton />
        </div>
      </div>
    </Container>
  ),
  account: () => (
    <>
      <Band />
      <Container className="py-10 sm:py-14">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 grid grid-cols-3 gap-6 border-b border-ink-300 pb-3">{times(3, (index) => <Bone key={index} className="h-7" />)}</div>
          <TicketSkeleton />
        </div>
      </Container>
    </>
  ),
  text: () => (
    <>
      <Band />
      <Container className="py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <Rows count={6} />
        </div>
      </Container>
    </>
  ),
};

export default function PageSkeleton({ pathname }: { pathname: string }) {
  return (
    <div aria-hidden className="min-h-[70vh]">
      {PAGES[skeletonKind(pathname)]()}
    </div>
  );
}
