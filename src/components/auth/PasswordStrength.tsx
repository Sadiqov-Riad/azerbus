import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/cn';
import { passwordStrength } from '../../lib/validation';

const BAR_COLORS = { 1: 'bg-red-500', 2: 'bg-amber-500', 3: 'bg-lime-500', 4: 'bg-emerald-500' } as const;

export default function PasswordStrength({ password }: { password: string }) {
  const { t } = useTranslation();
  const score = passwordStrength(password);
  if (score === 0) return null;

  const label = {
    1: t('auth.strength.weak'),
    2: t('auth.strength.fair'),
    3: t('auth.strength.good'),
    4: t('auth.strength.strong'),
  }[score];

  return (
    <div className="mt-2 flex items-center gap-3">
      <div className="flex flex-1 gap-1" role="img" aria-label={`${t('auth.strength.label')}: ${label}`}>
        {([1, 2, 3, 4] as const).map((step) => (
          <span
            key={step}
            className={cn('h-1.5 flex-1 rounded-full bg-neutral-200 transition-colors', step <= score && BAR_COLORS[score])}
          />
        ))}
      </div>
      <span className="w-14 text-right text-xs font-medium text-neutral-600" aria-hidden>
        {label}
      </span>
    </div>
  );
}
