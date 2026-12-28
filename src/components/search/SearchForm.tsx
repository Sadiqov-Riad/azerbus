import { useRef, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { LuArrowRightLeft, LuCalendar, LuChevronDown, LuCircleAlert, LuSearch, LuUsers } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';
import { useFocusFirstInvalid } from '../../hooks/useFocusFirstInvalid';
import type { CityId } from '../../lib/cities';
import { cn } from '../../lib/cn';
import { parseISODate, todayISO } from '../../lib/dates';
import { buildSearchUrl, defaultDate, MAX_PASSENGERS, type SearchQuery } from '../../lib/search';
import Button from '../ui/Button';
import CityField from './CityField';

type Field = 'from' | 'to' | 'date';

const cellClass =
  'relative rounded-2xl px-4 py-2.5 transition-colors focus-within:bg-neutral-50 focus-within:ring-2 focus-within:ring-brand-600/40 hover:bg-neutral-50 lg:before:absolute lg:before:top-3 lg:before:bottom-3 lg:before:left-0 lg:before:w-px lg:before:bg-neutral-200';

/**
 * Route search used on the home page and on the tickets page. It validates the input and then
 * navigates to `/tickets?…`, which is the single source of truth for the search.
 */
export default function SearchForm({ initial }: { initial?: Partial<SearchQuery> }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);

  const [from, setFrom] = useState<CityId | ''>(initial?.from ?? '');
  const [to, setTo] = useState<CityId | ''>(initial?.to ?? '');
  const [date, setDate] = useState(initial?.date ?? defaultDate());
  const [passengers, setPassengers] = useState(initial?.passengers ?? 1);
  const [error, setError] = useState('');
  const [invalid, setInvalid] = useState<Field[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [swapped, setSwapped] = useState(false);

  useFocusFirstInvalid(formRef, attempt);

  const fail = (message: string, fields: Field[]) => {
    setError(message);
    setInvalid(fields);
    setAttempt((count) => count + 1);
  };

  const clearError = (field: Field) => {
    setInvalid((fields) => fields.filter((item) => item !== field));
    setError('');
  };

  const swap = () => {
    setFrom(to);
    setTo(from);
    setSwapped((value) => !value);
    setInvalid([]);
    setError('');
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    if (!from || !to) {
      fail(t('search.errors.cities'), [...(from ? [] : (['from'] as const)), ...(to ? [] : (['to'] as const))]);
    } else if (from === to) {
      fail(t('search.errors.sameCity'), ['to']);
    } else if (!parseISODate(date)) {
      fail(t('search.errors.date'), ['date']);
    } else if (date < todayISO()) {
      fail(t('search.errors.pastDate'), ['date']);
    } else {
      navigate(buildSearchUrl({ from, to, date, passengers }));
    }
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      aria-label={t('search.label')}
      className="rounded-3xl bg-white p-2 text-left shadow-lift ring-1 ring-neutral-900/5"
    >
      <div className="grid gap-1 lg:grid-cols-[minmax(0,2.3fr)_minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-stretch">
        <div className="relative grid gap-1 sm:grid-cols-2">
          <CityField
            label={t('search.from')}
            placeholder={t('search.fromPlaceholder')}
            value={from}
            exclude={to}
            invalid={invalid.includes('from')}
            onChange={(city) => {
              setFrom(city);
              clearError('from');
            }}
            className="max-sm:pr-14"
          />
          <CityField
            label={t('search.to')}
            placeholder={t('search.toPlaceholder')}
            value={to}
            exclude={from}
            invalid={invalid.includes('to')}
            onChange={(city) => {
              setTo(city);
              clearError('to');
            }}
            className="max-sm:pr-14"
          />
          <button
            type="button"
            onClick={swap}
            aria-label={t('search.swap')}
            className="absolute top-1/2 right-3 z-10 grid size-9 -translate-y-1/2 place-items-center rounded-full border border-neutral-200 bg-white text-brand-600 shadow-sm transition-all hover:border-brand-200 hover:bg-brand-50 active:scale-95 sm:right-auto sm:left-1/2 sm:-translate-x-1/2"
          >
            <LuArrowRightLeft
              className={cn('size-4 rotate-90 transition-transform duration-300 sm:rotate-0', swapped && 'rotate-[270deg] sm:rotate-180')}
              aria-hidden
            />
          </button>
        </div>

        <label className={cn(cellClass, invalid.includes('date') && 'ring-2 ring-red-400/70')}>
          <span className="block text-xs font-semibold text-neutral-500">{t('search.date')}</span>
          <span className="mt-0.5 flex items-center gap-2">
            <LuCalendar className="size-5 shrink-0 text-brand-600" aria-hidden />
            <input
              type="date"
              value={date}
              min={todayISO()}
              required
              aria-invalid={invalid.includes('date') ? true : undefined}
              onChange={(event) => {
                setDate(event.target.value);
                clearError('date');
              }}
              onClick={(event) => {
                // Open the picker from anywhere in the field, not only from the tiny calendar icon.
                try {
                  event.currentTarget.showPicker();
                } catch {
                  /* not supported – the native control still works */
                }
              }}
              className="w-full min-w-0 bg-transparent text-base font-semibold text-neutral-900 outline-none"
            />
          </span>
        </label>

        <label className={cellClass}>
          <span className="block text-xs font-semibold text-neutral-500">{t('search.passengers')}</span>
          <span className="relative mt-0.5 flex items-center gap-2">
            <LuUsers className="size-5 shrink-0 text-brand-600" aria-hidden />
            <select
              value={passengers}
              onChange={(event) => setPassengers(Number(event.target.value))}
              className="w-full min-w-0 appearance-none bg-transparent pr-6 text-base font-semibold text-neutral-900 outline-none"
            >
              {Array.from({ length: MAX_PASSENGERS }, (_, index) => index + 1).map((count) => (
                <option key={count} value={count}>
                  {t('search.passengerCount', { count })}
                </option>
              ))}
            </select>
            <LuChevronDown className="pointer-events-none absolute right-0 size-4 text-neutral-400" aria-hidden />
          </span>
        </label>

        <Button type="submit" size="lg" className="mt-1 min-h-14 rounded-2xl px-8 lg:mt-0">
          <LuSearch className="size-5" aria-hidden />
          {t('search.submit')}
        </Button>
      </div>

      {error && (
        <p role="alert" className="flex items-center gap-2 px-4 pt-3 pb-2 text-sm font-medium text-red-600">
          <LuCircleAlert className="size-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </form>
  );
}
