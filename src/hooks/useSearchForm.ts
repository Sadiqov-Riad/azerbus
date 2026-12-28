import { useRef, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { parseISODate, todayISO } from '../lib/dates';
import { buildSearchUrl, defaultDate, type SearchQuery } from '../lib/search';
import { useNow } from './useNow';
import { useFocusFirstInvalid } from './useFocusFirstInvalid';

export type SearchField = 'from' | 'to' | 'date';

/**
 * State and rules of the route search, separate from its markup so that other controls – the map on
 * the home page – can read and change the same search. A valid search navigates to `/tickets?…`,
 * which is the single source of truth for the results.
 */
export function useSearchForm(initial?: Partial<SearchQuery>) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);
  const today = todayISO(useNow());
  const [edited, setEdited] = useState<Partial<SearchQuery>>(initial ?? {});
  // Until a date is chosen it follows the clock: always tomorrow, even in a tab left open overnight.
  const query: SearchQuery = { from: '', to: '', date: defaultDate(today), passengers: 1, ...edited };
  const [error, setError] = useState('');
  const [invalid, setInvalid] = useState<readonly SearchField[]>([]);
  const [attempt, setAttempt] = useState(0);

  useFocusFirstInvalid(formRef, attempt);

  /** Changing a field clears its error. */
  const change = (changes: Partial<SearchQuery>) => {
    setEdited((current) => ({ ...current, ...changes }));
    setInvalid((fields) => fields.filter((field) => !(field in changes)));
    setError('');
  };

  const fail = (message: string, fields: SearchField[]) => {
    setError(message);
    setInvalid(fields);
    setAttempt((count) => count + 1);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const { from, to, date, passengers } = query;

    if (!from || !to) {
      fail(
        t('search.errors.cities'),
        (['from', 'to'] as const).filter((field) => !query[field]),
      );
    } else if (from === to) {
      fail(t('search.errors.sameCity'), ['to']);
    } else if (!parseISODate(date)) {
      fail(t('search.errors.date'), ['date']);
    } else if (date < today) {
      fail(t('search.errors.pastDate'), ['date']);
    } else {
      navigate(buildSearchUrl({ from, to, date, passengers }), { viewTransition: true });
    }
  };

  return {
    query,
    today,
    change,
    swap: () => change({ from: query.to, to: query.from }),
    submit,
    formRef,
    error,
    invalid,
  };
}

export type SearchFormState = ReturnType<typeof useSearchForm>;
