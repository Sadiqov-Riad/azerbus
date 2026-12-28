import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/cn';
import type { BusClass } from '../../lib/trips';

const STYLES: Record<BusClass, string> = {
  standard: 'bg-ink-100 text-ink-800',
  comfort: 'bg-sea text-ink-900',
  premium: 'bg-ink-900 text-on-ink',
};

export default function ClassBadge({ busClass, className }: { busClass: BusClass; className?: string }) {
  const { t } = useTranslation();

  return (
    <span className={cn('inline-flex items-center rounded-sm px-2 pt-1 pb-0.5 text-sm leading-tight font-semibold', STYLES[busClass], className)}>
      {t(`bus.class.${busClass}`)}
    </span>
  );
}
