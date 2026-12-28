import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LuPencil } from 'react-icons/lu';
import { useSearchParams } from 'react-router-dom';
import RouteList from '../components/home/RouteList';
import Container from '../components/layout/Container';
import PageHeader from '../components/layout/PageHeader';
import PageMeta from '../components/layout/PageMeta';
import SearchForm from '../components/search/SearchForm';
import TripResults from '../components/trips/TripResults';
import SectionHeading from '../components/ui/SectionHeading';
import { ResultsSkeleton } from '../components/layout/PageSkeleton';
import { useFormat } from '../hooks/useFormat';
import { usePrerendered } from '../hooks/usePrerendered';
import { useSearchForm } from '../hooks/useSearchForm';
import { cn } from '../lib/cn';
import { parseSearchParams, type SearchQuery } from '../lib/search';

function TicketSearch({ initial }: { initial: SearchQuery }) {
  return <SearchForm search={useSearchForm(initial)} />;
}

export default function Tickets() {
  const { t } = useTranslation();
  const { city, date } = useFormat();

  const [params] = useSearchParams();
  const query = parseSearchParams(params);
  const { from, to } = query;
  const prerendered = usePrerendered();
  const hasSearch = from !== '' && to !== '' && from !== to;

  // Remount the form when the URL changes (date strip, reverse route, …) so it shows the new search.
  const formKey = `${from}|${to}|${query.date}|${query.passengers}`;
  // On phones the form is tall, so once there are results it folds into a one-line summary.
  // Remembering *which* search is being edited means a new search folds the form back up.
  const [editedKey, setEditedKey] = useState<string | null>(null);
  const editing = editedKey === formKey;

  return (
    <>
      <PageMeta title={t('seo.tickets.title')} description={t('seo.tickets.description')} />
      <PageHeader title={t('tickets.title')} subtitle={t('tickets.subtitle')} overlap />

      <Container className="relative z-10 -mt-20 sm:-mt-24">
        {hasSearch && !editing && (
          <button
            type="button"
            onClick={() => setEditedKey(formKey)}
            className="vt-search flex w-full items-center justify-between gap-4 rounded-lg bg-surface p-4 text-left shadow-lift md:hidden"
          >
            <span className="min-w-0">
              <span className="block truncate text-lg font-bold text-ink-900">
                {city(from)} – {city(to)}
              </span>
              <span className="block truncate text-sm text-ink-600">
                {date(query.date)}, {t('search.passengerCount', { count: query.passengers })}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-1.5 rounded-md bg-mist px-3 py-2 text-sm font-semibold text-ink-900">
              <LuPencil className="size-4" aria-hidden />
              {t('tickets.changeSearch')}
            </span>
          </button>
        )}
        <div className={cn(hasSearch && !editing && 'max-md:hidden')}>
          <TicketSearch key={formKey} initial={query} />
        </div>
      </Container>

      <Container className="py-10 sm:py-14">
        {hasSearch ? (
          <TripResults from={from} to={to} date={query.date} passengers={query.passengers} />
        ) : (
          <div className="grid gap-8 lg:grid-cols-[24.5rem_minmax(0,1fr)] lg:gap-10 searching:hidden">
            <SectionHeading title={t('tickets.start.title')} description={t('tickets.start.text')} />
            <RouteList />
          </div>
        )}
        {/* The same HTML answers every search, so for one it shows an outline until JavaScript has the results. */}
        {prerendered && (
          <div className="hidden searching:block">
            <ResultsSkeleton />
          </div>
        )}
      </Container>
    </>
  );
}
