import { QRCodeSVG } from 'qrcode.react';
import { useTranslation } from 'react-i18next';
import { LuBus } from 'react-icons/lu';
import { useFormat } from '../../hooks/useFormat';
import type { Booking } from '../../lib/bookings';
import { cn } from '../../lib/cn';
import ClassBadge from './ClassBadge';

/** What the QR code encodes – enough for a scanner to look the booking up. */
function qrPayload(booking: Booking): string {
  return [
    'BAKUBUS',
    booking.id,
    `${booking.from}-${booking.to}`,
    `${booking.date}T${booking.departure}`,
    booking.passengers.map((passenger) => passenger.seat).join(','),
  ].join('|');
}

const notch = 'absolute size-6 rounded-full border border-neutral-200 bg-neutral-50 print:hidden';

export default function TicketCard({ booking }: { booking: Booking }) {
  const { t } = useTranslation();
  const { city, date, duration, price } = useFormat();
  const cancelled = booking.status === 'cancelled';

  return (
    <article
      className={cn(
        'relative overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-soft print:break-inside-avoid print:shadow-none',
        cancelled && 'grayscale',
      )}
    >
      <div className="flex flex-col sm:flex-row">
        <div className="min-w-0 flex-1 p-5 sm:p-7">
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-bold tracking-widest text-brand-700 uppercase">{t('ticket.eTicket')}</span>
              <ClassBadge busClass={booking.busClass} />
            </div>
            <span
              className={cn(
                'rounded-full px-2.5 py-1 text-xs font-semibold',
                cancelled ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700',
              )}
            >
              {t(`ticket.status.${booking.status}`)}
            </span>
          </header>

          <div className="mt-6 flex items-center gap-3 sm:gap-5">
            <div>
              <p className="text-3xl font-extrabold tracking-tight text-neutral-900 tabular-nums">{booking.departure}</p>
              <p className="mt-0.5 text-sm font-medium text-neutral-600">{city(booking.from)}</p>
            </div>
            <div className="flex min-w-12 flex-1 flex-col items-center gap-1.5">
              <span className="text-xs font-medium whitespace-nowrap text-neutral-500">{duration(booking.durationMin)}</span>
              <div className="flex w-full items-center" aria-hidden>
                <span className="size-2 shrink-0 rounded-full border-2 border-brand-600 bg-white" />
                <span className="road-dash h-0.5 flex-1 text-neutral-300" />
                <LuBus className="mx-1 size-4 shrink-0 text-brand-600" />
                <span className="road-dash h-0.5 flex-1 text-neutral-300" />
                <span className="size-2 shrink-0 rounded-full bg-brand-600" />
              </div>
            </div>
            <div className="text-right">
              <p className="text-3xl font-extrabold tracking-tight text-neutral-900 tabular-nums">{booking.arrival}</p>
              <p className="mt-0.5 text-sm font-medium text-neutral-600">{city(booking.to)}</p>
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-dashed border-neutral-200 pt-5">
            <div>
              <dt className="text-xs font-medium text-neutral-500">{t('ticket.date')}</dt>
              <dd className="mt-0.5 font-semibold text-neutral-900">{date(booking.date, 'long')}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-neutral-500">{t('ticket.total')}</dt>
              <dd className="mt-0.5 font-semibold text-neutral-900">{price(booking.total)}</dd>
            </div>
          </dl>

          <div className="mt-5">
            <h3 className="text-xs font-medium text-neutral-500">{t('ticket.passenger')}</h3>
            <ul className="mt-1 divide-y divide-neutral-100">
              {booking.passengers.map((passenger) => (
                <li key={passenger.seat} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="truncate font-semibold text-neutral-900">{passenger.name}</span>
                  <span className="shrink-0 rounded-lg bg-neutral-100 px-2.5 py-1 text-sm font-bold text-neutral-800 tabular-nums">
                    {t('ticket.seat')} {passenger.seat}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative flex flex-col items-center justify-center gap-3 border-t-2 border-dashed border-neutral-200 bg-neutral-50/70 p-6 sm:w-60 sm:border-t-0 sm:border-l-2 print:bg-white">
          <span className={cn(notch, '-top-3 -left-3')} aria-hidden />
          <span className={cn(notch, '-top-3 -right-3 sm:top-auto sm:right-auto sm:-bottom-3 sm:-left-3')} aria-hidden />

          <div className={cn('rounded-2xl bg-white p-3 shadow-sm ring-1 ring-neutral-200', cancelled && 'opacity-30')}>
            <QRCodeSVG value={qrPayload(booking)} size={132} level="M" marginSize={0} fgColor="#171717" bgColor="#ffffff" />
          </div>
          <div className="text-center">
            <p className="font-mono text-lg font-bold tracking-widest text-neutral-900">
              <span className={cn(cancelled && 'line-through')}>{booking.id}</span>
            </p>
            <p className="mt-1 text-xs text-neutral-500">{t('ticket.reference')}</p>
          </div>
          {!cancelled && <p className="max-w-40 text-center text-xs text-neutral-500">{t('ticket.scan')}</p>}
        </div>
      </div>
    </article>
  );
}
