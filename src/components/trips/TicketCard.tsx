import { QRCodeSVG } from 'qrcode.react';
import { useTranslation } from 'react-i18next';
import { useFormat } from '../../hooks/useFormat';
import type { Booking } from '../../lib/bookings';
import { cn } from '../../lib/cn';
import { SITE_NAME } from '../../lib/site';
import ClassBadge from './ClassBadge';
import RouteLine from './RouteLine';

/** What the QR code encodes – enough for a scanner to look the booking up. */
function qrPayload(booking: Booking): string {
  return [
    SITE_NAME.toUpperCase(),
    booking.id,
    `${booking.from}-${booking.to}`,
    `${booking.date}T${booking.departure}`,
    booking.passengers.map((passenger) => passenger.seat).join(','),
  ].join('|');
}

const notch = 'absolute size-6 rounded-full border border-ink-200 bg-page print:hidden';

export default function TicketCard({ booking }: { booking: Booking }) {
  const { t } = useTranslation();
  const { city, date, duration, price } = useFormat();
  const cancelled = booking.status === 'cancelled';

  return (
    <article
      className={cn(
        'relative overflow-hidden rounded-xl border border-ink-200 bg-surface print:break-inside-avoid',
        cancelled && 'grayscale',
      )}
    >
      <div className="flex flex-col sm:flex-row">
        <div className="min-w-0 flex-1 p-5 sm:p-7">
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="text-lg font-bold whitespace-nowrap text-ink-900">{t('ticket.eTicket')}</span>
              <ClassBadge busClass={booking.busClass} />
            </div>
            <span
              className={cn(
                'rounded-sm px-2 pt-1 pb-0.5 text-sm leading-tight font-semibold',
                cancelled ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700',
              )}
            >
              {t(`ticket.status.${booking.status}`)}
            </span>
          </header>

          <div className="mt-6 flex items-center gap-3 sm:gap-5">
            <div>
              <p className="text-3xl font-extrabold tracking-tight text-ink-900 tabular-nums">{booking.departure}</p>
              <p className="mt-0.5 text-sm font-medium text-ink-600">{city(booking.from)}</p>
            </div>
            <RouteLine label={duration(booking.durationMin)} chosen={!cancelled} />
            <div className="text-right">
              <p className="text-3xl font-extrabold tracking-tight text-ink-900 tabular-nums">{booking.arrival}</p>
              <p className="mt-0.5 text-sm font-medium text-ink-600">{city(booking.to)}</p>
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-ink-200 pt-5">
            <div>
              <dt className="text-sm text-ink-600">{t('ticket.date')}</dt>
              <dd className="mt-0.5 font-semibold text-ink-900">{date(booking.date, 'long')}</dd>
            </div>
            <div>
              <dt className="text-sm text-ink-600">{t('ticket.total')}</dt>
              <dd className="mt-0.5 font-semibold text-ink-900">{price(booking.total)}</dd>
            </div>
          </dl>

          <div className="mt-5">
            <h3 className="text-sm text-ink-600">{t('ticket.passenger')}</h3>
            <ul className="mt-1 divide-y divide-ink-100">
              {booking.passengers.map((passenger) => (
                <li key={passenger.seat} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="truncate font-semibold text-ink-900">{passenger.name}</span>
                  <span className="shrink-0 rounded-md bg-ink-100 px-2.5 py-1 text-sm font-bold text-ink-800 tabular-nums">
                    {t('ticket.seat')} {passenger.seat}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative flex flex-col items-center justify-center gap-3 border-t-2 border-dashed border-ink-300 bg-mist p-6 sm:w-60 sm:border-t-0 sm:border-l-2 print:bg-white">
          <span className={cn(notch, '-top-3 -left-3')} aria-hidden />
          <span className={cn(notch, '-top-3 -right-3 sm:top-auto sm:right-auto sm:-bottom-3 sm:-left-3')} aria-hidden />

          <div className={cn('rounded-md bg-white p-3', cancelled && 'opacity-30')}>
            <QRCodeSVG title={`${t('ticket.reference')} ${booking.id}`} value={qrPayload(booking)} size={132} level="M" marginSize={0} fgColor="#12303d" bgColor="#ffffff" />
          </div>
          <div className="text-center">
            <p className="text-xl font-bold tracking-wider tabular-nums text-ink-900">
              <span className={cn(cancelled && 'line-through')}>{booking.id}</span>
            </p>
            <p className="mt-1 text-sm text-ink-600">{t('ticket.reference')}</p>
          </div>
          {!cancelled && <p className="max-w-40 text-center text-sm text-ink-600">{t('ticket.scan')}</p>}
        </div>
      </div>
    </article>
  );
}
