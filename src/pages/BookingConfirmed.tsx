import { useTranslation } from 'react-i18next';
import { Navigate, useParams } from 'react-router-dom';
import SignInGate from '../components/auth/SignInGate';
import BookingNotice from '../components/booking/BookingNotice';
import Confirmation from '../components/booking/Confirmation';
import Container from '../components/layout/Container';
import PageMeta from '../components/layout/PageMeta';
import { useAuth } from '../hooks/useAuth';
import { useBookings } from '../hooks/useBookings';

/** The ticket has its own address, so it survives a reload and can be found again in the history. */
export default function BookingConfirmed() {
  const { t } = useTranslation();

  const { bookingId } = useParams();
  const { user } = useAuth();
  const booking = useBookings().find((item) => item.id === bookingId && item.userId === user?.id);

  if (!user) {
    return (
      <Container className="py-16 sm:py-24">
        <PageMeta title={t('booking.done.title')} noindex />
        <SignInGate />
      </Container>
    );
  }
  if (!booking) return <BookingNotice kind="notFound" />;
  if (booking.status === 'cancelled') return <Navigate to="/account" replace />;

  return (
    <Container className="py-8 sm:py-12">
      <PageMeta title={t('booking.done.title')} noindex />
      <Confirmation booking={booking} />
    </Container>
  );
}
