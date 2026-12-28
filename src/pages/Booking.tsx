import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LuArrowLeft, LuBan, LuSearchX } from 'react-icons/lu';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import Confirmation from '../components/booking/Confirmation';
import PassengersStep, { type ContactDetails } from '../components/booking/PassengersStep';
import PaymentStep from '../components/booking/PaymentStep';
import SeatStep from '../components/booking/SeatStep';
import Container from '../components/layout/Container';
import Stepper from '../components/trips/Stepper';
import TripSummary from '../components/trips/TripSummary';
import EmptyState from '../components/ui/EmptyState';
import LinkButton from '../components/ui/LinkButton';
import { useAuth } from '../hooks/useAuth';
import { useBookings } from '../hooks/useBookings';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useFormat } from '../hooks/useFormat';
import { useToast } from '../hooks/useToast';
import { addBooking, takenSeats, type Booking as BookingRecord } from '../lib/bookings';
import { buildSearchUrl, MAX_PASSENGERS } from '../lib/search';
import { compareSeats, getTripById, isBookable, type Trip } from '../lib/trips';

const STEPS = ['seats', 'passengers', 'payment'] as const;

function BookingError({ kind }: { kind: 'notFound' | 'closed' | 'soldOut' }) {
  const { t } = useTranslation();
  const copy = {
    notFound: { icon: LuSearchX, title: t('booking.errors.notFoundTitle'), text: t('booking.errors.notFoundText') },
    closed: { icon: LuBan, title: t('booking.errors.closedTitle'), text: t('booking.errors.closedText') },
    soldOut: { icon: LuBan, title: t('booking.errors.soldOutTitle'), text: t('booking.errors.soldOutText') },
  }[kind];

  return (
    <Container className="py-16 sm:py-24">
      <EmptyState icon={copy.icon} title={copy.title} text={copy.text}>
        <LinkButton to="/tickets" size="lg">
          {t('booking.errors.findAnother')}
        </LinkButton>
      </EmptyState>
    </Container>
  );
}

function BookingFlow({ trip, requested }: { trip: Trip; requested: number }) {
  const { t } = useTranslation();
  const { city, date } = useFormat();
  const { user, openAuth } = useAuth();
  const toast = useToast();
  const bookings = useBookings();

  const [stepIndex, setStepIndex] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [emailDraft, setEmailDraft] = useState<string | null>(null);
  const [phone, setPhone] = useState('');
  const [confirmed, setConfirmed] = useState<BookingRecord | null>(null);
  const stepperRef = useRef<HTMLDivElement>(null);
  const shownStep = useRef(stepIndex);

  // Bring the stepper into view when the step actually changes (not on mount, not on StrictMode re-runs).
  useEffect(() => {
    if (shownStep.current === stepIndex) return;
    shownStep.current = stepIndex;
    stepperRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [stepIndex]);

  const taken = useMemo(() => takenSeats(trip, bookings), [trip, bookings]);
  // Never ask for more seats than are left, and drop any selected seat that got taken in the meantime
  // (for example by a booking made in another tab).
  const free = trip.seatsTotal - taken.size;
  const required = Math.min(requested, free);
  const seats = useMemo(() => selected.filter((seat) => !taken.has(seat)).sort(compareSeats), [selected, taken]);
  // Passenger #1 defaults to the signed-in user; the e-mail defaults to theirs as well.
  const passengerNames = seats.map((seat, index) => names[seat] ?? (index === 0 ? (user?.name ?? '') : ''));
  const contact: ContactDetails = { email: emailDraft ?? user?.email ?? '', phone };

  const toggleSeat = (seat: string) =>
    setSelected((current) =>
      current.includes(seat) ? current.filter((item) => item !== seat) : [...current, seat].slice(-Math.max(required, 1)),
    );

  const handlePaid = () => {
    if (!user) return;
    const booking = addBooking({
      userId: user.id,
      trip,
      passengers: seats.map((seat, index) => ({ seat, name: passengerNames[index].trim() })),
      contact: { email: contact.email.trim(), phone: contact.phone.trim() },
    });
    setConfirmed(booking);
    toast.show(t('booking.done.title'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!confirmed && !isBookable(trip)) return <BookingError kind="closed" />;
  if (!confirmed && free === 0) return <BookingError kind="soldOut" />;

  const backToResults = buildSearchUrl({ from: trip.from, to: trip.to, date: trip.date, passengers: requested });

  return (
    <Container className="py-8 sm:py-12">
      {!confirmed && (
        <div className="print:hidden">
          <Link
            to={backToResults}
            className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-neutral-600 transition-colors hover:text-brand-700"
          >
            <LuArrowLeft className="size-4" aria-hidden />
            {t('booking.backToResults')}
          </Link>
          <h1 className="mt-3 flex flex-wrap items-baseline gap-x-3 text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl">
            {city(trip.from)} → {city(trip.to)}
            <span className="text-base font-medium text-neutral-500 sm:text-lg">
              {date(trip.date, 'short')}, {trip.departure}
            </span>
          </h1>
        </div>
      )}

      {confirmed ? (
        <Confirmation booking={confirmed} />
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
          <div className="min-w-0 space-y-6">
            <div ref={stepperRef}>
              <Stepper labels={STEPS.map((step) => t(`booking.steps.${step}`))} current={stepIndex} onSelect={setStepIndex} />
            </div>

            <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-soft sm:p-8">
              {stepIndex === 0 && (
                <SeatStep
                  trip={trip}
                  taken={taken}
                  selected={seats}
                  required={required}
                  onToggle={toggleSeat}
                  onNext={() => setStepIndex(1)}
                />
              )}
              {stepIndex === 1 && (
                <PassengersStep
                  seats={seats}
                  names={passengerNames}
                  onNameChange={(seat, name) => setNames((current) => ({ ...current, [seat]: name }))}
                  contact={contact}
                  onContactChange={(next) => {
                    setEmailDraft(next.email);
                    setPhone(next.phone);
                  }}
                  onBack={() => setStepIndex(0)}
                  onNext={() => setStepIndex(2)}
                />
              )}
              {stepIndex === 2 && (
                <PaymentStep
                  amount={trip.price * seats.length}
                  cardholderName={passengerNames[0] ?? ''}
                  signedIn={user !== null}
                  onSignIn={() => openAuth('signin')}
                  onSignUp={() => openAuth('signup')}
                  onBack={() => setStepIndex(1)}
                  onPaid={handlePaid}
                />
              )}
            </div>
          </div>

          <div className="lg:sticky lg:top-[calc(var(--nav-h)+1.5rem)]">
            <TripSummary trip={trip} seats={seats} />
          </div>
        </div>
      )}
    </Container>
  );
}

export default function Booking() {
  const { t } = useTranslation();
  useDocumentTitle(t('booking.title'));

  const { tripId = '' } = useParams();
  const [params] = useSearchParams();
  const trip = useMemo(() => getTripById(tripId), [tripId]);

  const asked = Number(params.get('passengers'));
  const requested = Number.isInteger(asked) && asked >= 1 && asked <= MAX_PASSENGERS ? asked : 1;

  if (!trip) return <BookingError kind="notFound" />;
  // `key` resets the whole flow if the URL switches to another trip.
  return <BookingFlow key={trip.id} trip={trip} requested={requested} />;
}
