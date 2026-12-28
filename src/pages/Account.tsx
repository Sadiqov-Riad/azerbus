import { useMemo, useState, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { LuBan, LuCalendarX, LuTicket } from 'react-icons/lu';
import Container from '../components/layout/Container';
import PageHeader from '../components/layout/PageHeader';
import TicketCard from '../components/trips/TicketCard';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import LinkButton from '../components/ui/LinkButton';
import Modal from '../components/ui/Modal';
import { useAuth } from '../hooks/useAuth';
import { useBookings } from '../hooks/useBookings';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useFormat } from '../hooks/useFormat';
import { useToast } from '../hooks/useToast';
import { bookingPhase, cancelBooking, canCancel, departureOf, type Booking, type BookingPhase } from '../lib/bookings';
import { cn } from '../lib/cn';

const TABS: readonly BookingPhase[] = ['upcoming', 'past', 'cancelled'];

function groupBookings(bookings: readonly Booking[], now: Date): Record<BookingPhase, Booking[]> {
  const groups: Record<BookingPhase, Booking[]> = { upcoming: [], past: [], cancelled: [] };
  for (const booking of bookings) groups[bookingPhase(booking, now)].push(booking);

  const byDeparture = (a: Booking, b: Booking) => departureOf(a).getTime() - departureOf(b).getTime();
  groups.upcoming.sort(byDeparture);
  groups.past.sort((a, b) => byDeparture(b, a));
  groups.cancelled.sort((a, b) => byDeparture(b, a));
  return groups;
}

export default function Account() {
  const { t } = useTranslation();
  useDocumentTitle(t('account.title'));

  const { user, openAuth } = useAuth();
  const bookings = useBookings();
  const toast = useToast();
  const { city, date, price } = useFormat();
  const [tab, setTab] = useState<BookingPhase>('upcoming');
  // The target outlives the dialog so its text does not vanish while the dialog fades out.
  const [target, setTarget] = useState<Booking | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [now] = useState(() => new Date());

  const groups = useMemo(
    () => groupBookings(user ? bookings.filter((booking) => booking.userId === user.id) : [], now),
    [bookings, user, now],
  );

  if (!user) {
    return (
      <>
        <PageHeader title={t('account.title')} />
        <Container className="py-12 sm:py-16">
          <EmptyState icon={LuTicket} title={t('account.gate.title')} text={t('account.gate.text')}>
            <Button size="lg" onClick={() => openAuth('signin')}>
              {t('nav.signIn')}
            </Button>
            <Button size="lg" variant="secondary" onClick={() => openAuth('signup')}>
              {t('nav.signUp')}
            </Button>
          </EmptyState>
        </Container>
      </>
    );
  }

  const handleTabKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = TABS.indexOf(tab);
    if (event.key === 'ArrowRight') setTab(TABS[(index + 1) % TABS.length]);
    else if (event.key === 'ArrowLeft') setTab(TABS[(index + TABS.length - 1) % TABS.length]);
    else return;
    event.preventDefault();
  };

  const askToCancel = (booking: Booking) => {
    setTarget(booking);
    setConfirmOpen(true);
  };

  const confirmCancel = () => {
    if (!target) return;
    cancelBooking(target.id);
    toast.show(t('account.cancelledToast', { id: target.id }), 'info');
    setConfirmOpen(false);
  };

  const visible = groups[tab];

  return (
    <>
      <PageHeader title={t('account.title')} subtitle={t('account.greeting', { name: user.name.split(' ')[0] })} />

      <Container className="py-10 sm:py-14">
        <div className="mx-auto max-w-4xl">
          <div
            role="tablist"
            aria-label={t('account.title')}
            onKeyDown={handleTabKeys}
            className="mb-8 grid grid-cols-3 gap-1 rounded-2xl bg-neutral-200/60 p-1"
          >
            {TABS.map((name) => (
              <button
                key={name}
                id={`tab-${name}`}
                type="button"
                role="tab"
                aria-selected={tab === name}
                aria-controls="bookings-panel"
                tabIndex={tab === name ? 0 : -1}
                onClick={() => setTab(name)}
                className={cn(
                  'flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all',
                  tab === name ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-600 hover:text-neutral-900',
                )}
              >
                {t(`account.tabs.${name}`)}
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-xs tabular-nums',
                    tab === name ? 'bg-brand-50 text-brand-700' : 'bg-neutral-200 text-neutral-600',
                  )}
                >
                  {groups[name].length}
                </span>
              </button>
            ))}
          </div>

          <div id="bookings-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} tabIndex={0} className="outline-offset-8">
            {visible.length === 0 ? (
              <EmptyState
                icon={tab === 'cancelled' ? LuBan : tab === 'past' ? LuCalendarX : LuTicket}
                title={t(`account.empty.${tab}.title`)}
                text={t(`account.empty.${tab}.text`)}
              >
                {tab === 'upcoming' && (
                  <LinkButton to="/tickets" size="lg">
                    {t('account.empty.cta')}
                  </LinkButton>
                )}
              </EmptyState>
            ) : (
              <ul className="space-y-8">
                {visible.map((booking) => (
                  <li key={booking.id}>
                    <TicketCard booking={booking} />
                    {booking.status === 'confirmed' && tab === 'upcoming' && (
                      <div className="mt-3 flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
                        {!canCancel(booking, now) && (
                          <p className="text-xs text-neutral-500">{t('account.cancelClosed')}</p>
                        )}
                        <Button variant="secondary" size="sm" disabled={!canCancel(booking, now)} onClick={() => askToCancel(booking)}>
                          {t('account.cancel')}
                        </Button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </Container>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        size="sm"
        title={t('account.confirm.title')}
        description={
          target
            ? t('account.confirm.text', {
                id: target.id,
                route: `${city(target.from)} → ${city(target.to)}`,
                date: date(target.date, 'short'),
                amount: price(target.total),
              })
            : undefined
        }
      >
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
            {t('account.confirm.no')}
          </Button>
          <Button onClick={confirmCancel} data-autofocus>
            {t('account.confirm.yes')}
          </Button>
        </div>
      </Modal>
    </>
  );
}
