import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LuArrowLeft } from 'react-icons/lu';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import BookingNotice from '../components/booking/BookingNotice';
import PassengersStep, { type ContactDetails } from '../components/booking/PassengersStep';
import PaymentStep from '../components/booking/PaymentStep';
import SeatStep from '../components/booking/SeatStep';
import Container from '../components/layout/Container';
import PageFallback from '../components/layout/PageFallback';
import PageMeta from '../components/layout/PageMeta';
import Stepper from '../components/trips/Stepper';
import TripSummary from '../components/trips/TripSummary';
import { useAuth } from '../hooks/useAuth';
import { useBookings } from '../hooks/useBookings';
import { useFormat } from '../hooks/useFormat';
import { useNow } from '../hooks/useNow';
import { useToast } from '../hooks/useToast';
import { getCurrentUser } from '../lib/auth';
import { BOOKING_STEPS, clearDraft, loadDraft, resolveStep, saveDraft, type BookingDraft, type BookingStep } from '../lib/bookingDraft';
import { addBooking, BookingError, takenSeats } from '../lib/bookings';
import { scrollBehavior } from '../lib/scroll';
import { buildSearchUrl, parsePassengers } from '../lib/search';
import { canTransition } from '../lib/viewTransition';
import { compareSeats, getTripById, isBookable, type Trip } from '../lib/trips';

/** The results page passes its own address along, so "Back to results" keeps the sorting and filters. */
function resultsUrlFrom(state: unknown): string | null {
  if (typeof state !== 'object' || state === null || !('results' in state)) return null;
  return typeof state.results === 'string' ? state.results : null;
}

function BookingFlow({ trip, requested }: { trip: Trip; requested: number }) {
  const { t } = useTranslation();
  const { city, date } = useFormat();
  const { user, openAuth } = useAuth();
  const toast = useToast();
  const bookings = useBookings();
  const now = useNow();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [params, setParams] = useSearchParams();

  const [draft, setDraft] = useState<BookingDraft>(() => loadDraft(trip));
  const [finishing, setFinishing] = useState(false);
  const update = (changes: Partial<BookingDraft>) => setDraft((current) => ({ ...current, ...changes }));
  useEffect(() => saveDraft(draft, trip), [draft, trip]);

  // Never ask for more seats than are left, and let go of any chosen seat that was sold in the
  // meantime (for example by a booking made in another tab).
  const taken = useMemo(() => takenSeats(trip, bookings), [trip, bookings]);
  const free = trip.seatsTotal - taken.size;
  const required = Math.min(requested, free);
  const seats = useMemo(() => draft.seats.filter((seat) => !taken.has(seat)).sort(compareSeats), [draft.seats, taken]);
  const lostSeats = draft.seats.filter((seat) => taken.has(seat));

  // Passenger #1 defaults to the signed-in user; the e-mail defaults to theirs as well.
  const names = seats.map((seat, index) => draft.names[seat] ?? (index === 0 ? (user?.name ?? '') : ''));
  const contact: ContactDetails = { email: draft.email ?? user?.email ?? '', phone: draft.phone };

  // The step lives in the URL, so the browser's Back button goes one step back instead of leaving.
  const asked = params.get('step');
  const step = resolveStep(asked, { seats, required, names, ...contact });
  const stepIndex = BOOKING_STEPS.indexOf(step);

  const goTo = useCallback(
    (next: BookingStep, replace = false) =>
      setParams(
        (current) => {
          if (next === 'seats') current.delete('step');
          else current.set('step', next);
          return current;
        },
        { replace, preventScrollReset: true, state, viewTransition: !replace },
      ),
    [setParams, state],
  );

  // When the URL asks for a step that is out of reach, correct it. Otherwise completing the step
  // that *is* shown would jump straight to the one in the URL.
  const urlIsAhead = !finishing && (asked ?? 'seats') !== step;
  useEffect(() => {
    if (urlIsAhead) goTo(step, true);
  }, [urlIsAhead, goTo, step]);

  // Bring the stepper into view when the step actually changes (not on mount, not on StrictMode re-runs).
  const stepperRef = useRef<HTMLDivElement>(null);
  const shownStep = useRef(step);
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    // A view transition carries the page from the old place to the new one itself.
    stepperRef.current?.scrollIntoView({ behavior: canTransition() ? 'instant' : scrollBehavior(), block: 'start' });
  }, [step]);

  const toggleSeat = (seat: string) =>
    update({ seats: seats.includes(seat) ? seats.filter((item) => item !== seat) : [...seats, seat].slice(-Math.max(required, 1)) });

  const handlePaid = () => {
    // Read live: the session may have ended in another tab while the payment was processing.
    const account = getCurrentUser();
    if (!account) return;

    setFinishing(true);
    try {
      const booking = addBooking({
        userId: account.id,
        trip,
        passengers: seats.map((seat, index) => ({ seat, name: names[index].trim() })),
        contact: { email: contact.email.trim(), phone: contact.phone.trim() },
      });
      clearDraft();
      toast.show(t('booking.done.title'));
      // Replaces the payment step, so Back can never lead to paying twice.
      navigate(`/booking/confirmed/${booking.id}`, { replace: true, viewTransition: true });
    } catch (error) {
      if (!(error instanceof BookingError)) throw error;
      setFinishing(false);
      toast.show(t(`booking.failed.${error.code}`), 'error');
    }
  };

  if (finishing) return <PageFallback pathname="/booking/confirmed/next" />;
  if (!isBookable(trip, now)) return <BookingNotice kind="closed" />;
  if (free === 0) return <BookingNotice kind="soldOut" />;

  return (
    <Container className="py-8 sm:py-12">
      <Link
        viewTransition
        to={resultsUrlFrom(state) ?? buildSearchUrl({ from: trip.from, to: trip.to, date: trip.date, passengers: requested })}
        className="inline-flex items-center gap-2 rounded-md font-semibold text-ink-700 hover:text-ink-900 hover:underline"
      >
        <LuArrowLeft className="size-4" aria-hidden />
        {t('booking.backToResults')}
      </Link>
      <h1 className="vt-title mt-3 flex w-fit flex-wrap items-baseline gap-x-3 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
        {city(trip.from)} – {city(trip.to)}
        <span className="text-lg font-medium tracking-normal text-ink-600">
          {date(trip.date, 'short')}, {trip.departure}
        </span>
      </h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="min-w-0 space-y-6">
          <div ref={stepperRef}>
            <Stepper
              labels={BOOKING_STEPS.map((name) => t(`booking.steps.${name}`))}
              current={stepIndex}
              onSelect={(index) => goTo(BOOKING_STEPS[index])}
            />
          </div>

          <div className="vt-step rounded-lg border border-ink-200 bg-surface p-5 sm:p-8">
            {step === 'seats' && (
              <SeatStep
                trip={trip}
                taken={taken}
                selected={seats}
                lost={lostSeats}
                required={required}
                onToggle={toggleSeat}
                onNext={() => goTo('passengers')}
              />
            )}
            {step === 'passengers' && (
              <PassengersStep
                seats={seats}
                names={names}
                onNameChange={(seat, name) => update({ names: { ...draft.names, [seat]: name } })}
                contact={contact}
                onContactChange={({ email, phone }) => update({ phone, email: email === contact.email ? draft.email : email })}
                onBack={() => goTo('seats')}
                onNext={() => {
                  // Make the suggested name and e-mail part of the draft, so they outlive the session.
                  update({ names: Object.fromEntries(seats.map((seat, index) => [seat, names[index]])), email: contact.email });
                  goTo('payment');
                }}
              />
            )}
            {step === 'payment' && (
              <PaymentStep
                amount={trip.price * seats.length}
                cardholderName={names[0] ?? ''}
                signedIn={user !== null}
                onSignIn={() => openAuth('signin')}
                onSignUp={() => openAuth('signup')}
                onBack={() => goTo('passengers')}
                onPaid={handlePaid}
              />
            )}
          </div>
        </div>

        <div className="lg:sticky lg:top-[calc(var(--nav-h)+1.5rem)]">
          <TripSummary trip={trip} seats={seats} />
        </div>
      </div>
    </Container>
  );
}

export default function Booking() {
  const { t } = useTranslation();

  const { tripId = '' } = useParams();
  const [params] = useSearchParams();
  const trip = useMemo(() => getTripById(tripId), [tripId]);

  return (
    <>
      <PageMeta title={t('booking.title')} noindex />
      {trip ? (
        // `key` resets the whole flow if the URL switches to another trip.
        <BookingFlow key={trip.id} trip={trip} requested={parsePassengers(params.get('passengers'))} />
      ) : (
        <BookingNotice kind="notFound" />
      )}
    </>
  );
}
