import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/cn';
import type { BusClass } from '../../lib/trips';

const STYLES: Record<BusClass, string> = {
  standard: 'bg-neutral-100 text-neutral-700',
  comfort: 'bg-sky-50 text-sky-700',
  premium: 'bg-neutral-900 text-amber-300',
};

export default function ClassBadge({ busClass, className }: { busClass: BusClass; className?: string }) {
  const { t } = useTranslation();

  return (
    <span className={cn('inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold', STYLES[busClass], className)}>
      {t(`bus.class.${busClass}`)}
    </span>
  );
}
