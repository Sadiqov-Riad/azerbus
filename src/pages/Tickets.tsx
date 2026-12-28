import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LuPencil } from 'react-icons/lu';
import { useSearchParams } from 'react-router-dom';
import RouteGrid from '../components/home/RouteGrid';
import Container from '../components/layout/Container';
import PageHeader from '../components/layout/PageHeader';
import SearchForm from '../components/search/SearchForm';
import TripResults from '../components/trips/TripResults';
import SectionHeading from '../components/ui/SectionHeading';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useFormat } from '../hooks/useFormat';
import { cn } from '../lib/cn';
import { parseSearchParams } from '../lib/search';

export default function Tickets() {
  const { t } = useTranslation();
  const { city, date } = useFormat();
  useDocumentTitle(t('tickets.title'));

  const [params] = useSearchParams();
  const query = parseSearchParams(params);
  const { from, to } = query;
  const hasSearch = from !== '' && to !== '' && from !== to;

  // Remount the form when the URL changes (date strip, reverse route, …) so it shows the new search.
  const formKey = `${from}|${to}|${query.date}|${query.passengers}`;
  // On phones the form is tall, so once there are results it folds into a one-line summary.
  // Remembering *which* search is being edited means a new search folds the form back up.
  const [editedKey, setEditedKey] = useState<string | null>(null);
  const editing = editedKey === formKey;

  return (
    <>
      <PageHeader title={t('tickets.title')} subtitle={t('tickets.subtitle')} overlap />

      <Container className="relative z-10 -mt-20 sm:-mt-24">
        {hasSearch && !editing && (
          <button
            type="button"
            onClick={() => setEditedKey(formKey)}
            className="flex w-full items-center justify-between gap-4 rounded-3xl bg-white p-4 text-left shadow-lift ring-1 ring-neutral-900/5 md:hidden"
          >
            <span className="min-w-0">
              <span className="block truncate text-lg font-bold text-neutral-900">
                {city(from)} → {city(to)}
              </span>
              <span className="block truncate text-sm text-neutral-600">
                {date(query.date)} · {t('search.passengerCount', { count: query.passengers })}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-700">
              <LuPencil className="size-4" aria-hidden />
              {t('tickets.changeSearch')}
            </span>
          </button>
        )}
        <div className={cn(hasSearch && !editing && 'max-md:hidden')}>
          <SearchForm key={formKey} initial={query} />
        </div>
      </Container>

      <Container className="py-10 sm:py-14">
        {hasSearch ? (
          <TripResults from={from} to={to} date={query.date} passengers={query.passengers} />
        ) : (
          <div className="space-y-10">
            <SectionHeading title={t('tickets.start.title')} description={t('tickets.start.text')} className="pt-2" />
            <RouteGrid />
          </div>
        )}
      </Container>
    </>
  );
}
