import { useTranslation } from 'react-i18next';
import { LuArrowDownUp, LuChevronDown, LuCircleAlert } from 'react-icons/lu';
import type { SearchFormState } from '../../hooks/useSearchForm';
import { cn } from '../../lib/cn';
import { MAX_PASSENGERS } from '../../lib/search';
import Button from '../ui/Button';
import CityField from './CityField';
import { SEARCH_LAYOUTS, type SearchLayout } from './search-layouts';

interface SearchFormProps {
  /** Comes from `useSearchForm`, so the page can share the search with other controls. */
  search: SearchFormState;
  layout?: SearchLayout;
  submitLabel?: string;
}

const INVALID = 'ring-2 ring-red-500';

export default function SearchForm({ search, layout = 'bar', submitLabel }: SearchFormProps) {
  const { t } = useTranslation();
  const { query, today, change, swap, submit, formRef, error, invalid } = search;
  const styles = SEARCH_LAYOUTS[layout];

  return (
    <form
      ref={formRef}
      onSubmit={submit}
      noValidate
      aria-label={t('search.label')}
      className={cn('vt-search rounded-lg bg-surface text-left shadow-lift', styles.form)}
    >
      <div className={styles.fields}>
        <div className={styles.cities}>
          <CityField
            label={t('search.from')}
            placeholder={t('search.fromPlaceholder')}
            value={query.from}
            exclude={query.to}
            invalid={invalid.includes('from')}
            onChange={(from) => change({ from })}
            layout={layout}
          />
          <button
            type="button"
            onClick={swap}
            aria-label={t('search.swap')}
            className={cn(
              'z-10 grid size-10 place-items-center rounded-full border border-ink-300 bg-surface text-ink-900 transition-colors hover:border-ink-900 hover:bg-mist',
              styles.swap,
            )}
          >
            <LuArrowDownUp className={cn('size-4', layout === 'bar' && 'sm:rotate-90')} aria-hidden />
          </button>
          <CityField
            label={t('search.to')}
            placeholder={t('search.toPlaceholder')}
            value={query.to}
            exclude={query.from}
            invalid={invalid.includes('to')}
            onChange={(to) => change({ to })}
            layout={layout}
          />
        </div>

        <label className={cn(styles.field, invalid.includes('date') && INVALID)}>
          <span className={styles.label}>{t('search.date')}</span>
          <input
            type="date"
            value={query.date}
            min={today}
            required
            aria-invalid={invalid.includes('date') ? true : undefined}
            onChange={(event) => change({ date: event.target.value })}
            onClick={(event) => {
              // Open the picker from anywhere in the field, not only from the tiny calendar icon.
              try {
                event.currentTarget.showPicker();
              } catch {
                /* not supported – the native control still works */
              }
            }}
            className={styles.control}
          />
        </label>

        <label className={styles.field}>
          <span className={styles.label}>{t('search.passengers')}</span>
          <span className="relative flex min-w-0 items-center">
            <select
              value={query.passengers}
              onChange={(event) => change({ passengers: Number(event.target.value) })}
              className={cn(styles.control, 'appearance-none pr-6', layout === 'panel' && '[text-align-last:right]')}
            >
              {Array.from({ length: MAX_PASSENGERS }, (_, index) => index + 1).map((count) => (
                <option key={count} value={count}>
                  {t('search.passengerCount', { count })}
                </option>
              ))}
            </select>
            <LuChevronDown className="pointer-events-none absolute right-0 size-4 text-ink-500" aria-hidden />
          </span>
        </label>

        <Button type="submit" size="lg" className={styles.submit}>
          {submitLabel ?? t('search.submit')}
        </Button>
      </div>

      {error && (
        <p role="alert" className="flex items-center gap-2 px-1 pt-3 text-sm font-medium text-red-700">
          <LuCircleAlert className="size-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </form>
  );
}
