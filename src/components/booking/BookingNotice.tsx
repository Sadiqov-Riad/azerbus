import { useTranslation } from 'react-i18next';
import { LuBan, LuSearchX } from 'react-icons/lu';
import Container from '../layout/Container';
import EmptyState from '../ui/EmptyState';
import LinkButton from '../ui/LinkButton';

/** Explains why a trip cannot be booked and leads back to the search. */
export default function BookingNotice({ kind }: { kind: 'notFound' | 'closed' | 'soldOut' }) {
  const { t } = useTranslation();

  return (
    <Container className="py-16 sm:py-24">
      <EmptyState
        heading="h1"
        icon={kind === 'notFound' ? LuSearchX : LuBan}
        title={t(`booking.errors.${kind}Title`)}
        text={t(`booking.errors.${kind}Text`)}
      >
        <LinkButton to="/tickets" size="lg">
          {t('booking.errors.findAnother')}
        </LinkButton>
      </EmptyState>
    </Container>
  );
}
