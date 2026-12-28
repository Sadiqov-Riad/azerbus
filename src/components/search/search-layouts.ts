/**
 * The search has two shapes: `bar`, one line above the results, and `panel`, the column next to the
 * map, where labels sit on the left and values on the right like rows of a timetable.
 */
export const SEARCH_LAYOUTS = {
  bar: {
    form: 'p-2',
    fields: 'grid gap-1 lg:grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-stretch',
    cities: 'relative grid sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center',
    field: 'relative block rounded-md px-4 py-2.5 transition-colors hover:bg-mist focus-within:bg-mist',
    label: 'block text-sm text-ink-600',
    control: 'mt-0.5 w-full min-w-0 bg-transparent text-lg font-bold text-ink-900 outline-none',
    // Next to its label while the fields are stacked, below it once they share one line.
    counter: 'flex items-center justify-between lg:block',
    stepper: 'flex items-center gap-1 lg:mt-0.5',
    step: 'size-9 lg:size-7',
    swap: 'max-sm:absolute max-sm:top-1/2 max-sm:right-3 max-sm:-translate-y-1/2 sm:mx-1',
    submit: 'mt-1 min-h-14 px-8 text-lg lg:mt-0',
  },
  panel: {
    form: 'p-4 sm:p-5',
    fields: 'grid grid-cols-1',
    cities: 'relative',
    field:
      'relative flex min-h-15 items-center justify-between gap-4 rounded-sm border-b border-ink-200 px-1 transition-colors hover:border-ink-900 focus-within:border-ink-900',
    label: 'shrink-0 text-ink-600',
    control: 'min-w-0 bg-transparent text-right text-xl font-bold text-ink-900 outline-none',
    counter: '',
    stepper: 'flex items-center gap-1',
    step: 'size-9',
    swap: 'absolute top-1/2 left-1/2 -translate-1/2',
    submit: 'mt-5 h-14 w-full text-lg',
  },
} as const;

export type SearchLayout = keyof typeof SEARCH_LAYOUTS;
