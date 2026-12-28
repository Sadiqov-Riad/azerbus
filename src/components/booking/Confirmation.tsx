import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { LuPrinter, LuTicket } from 'react-icons/lu';
import type { Booking } from '../../lib/bookings';
import TicketCard from '../trips/TicketCard';
import Button from '../ui/Button';
import LinkButton from '../ui/LinkButton';

export default function Confirmation({ booking }: { booking: Booking }) {
  const { t } = useTranslation();

  return (
    <div className="mx-auto max-w-3xl">
      <div className="text-center print:hidden">
        <motion.span
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 16 }}
          className="mx-auto grid size-20 place-items-center rounded-full bg-emerald-100 text-emerald-600"
        >
          <svg viewBox="0 0 24 24" className="size-10" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <motion.path
              d="M5 12.5l4.5 4.5L19 7.5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ delay: 0.25, duration: 0.45, ease: 'easeOut' }}
            />
          </svg>
        </motion.span>
        <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl">{t('booking.done.title')}</h1>
        <p className="mx-auto mt-3 max-w-xl text-pretty text-neutral-600">{t('booking.done.text')}</p>
      </div>

      <div className="mt-10 animate-fade-up [animation-delay:200ms]">
        <TicketCard booking={booking} />
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3 print:hidden">
        <LinkButton to="/account" size="lg">
          <LuTicket className="size-5" aria-hidden />
          {t('booking.done.viewTickets')}
        </LinkButton>
        <Button variant="secondary" size="lg" onClick={() => window.print()}>
          <LuPrinter className="size-5" aria-hidden />
          {t('ticket.print')}
        </Button>
        <LinkButton to="/tickets" variant="ghost" size="lg">
          {t('booking.done.bookAnother')}
        </LinkButton>
      </div>
    </div>
  );
}
