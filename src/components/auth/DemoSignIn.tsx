import { useTranslation } from 'react-i18next';
import { LuUserRound } from 'react-icons/lu';
import { signInAsDemo, type SessionUser } from '../../lib/auth';
import Button from '../ui/Button';

/** One click into a ready-made account, for people who just want to look around. */
export default function DemoSignIn({ onSuccess }: { onSuccess: (user: SessionUser) => void }) {
  const { t } = useTranslation();

  return (
    <Button variant="secondary" size="lg" fullWidth onClick={() => onSuccess(signInAsDemo())}>
      <LuUserRound className="size-5 text-route" aria-hidden />
      {t('auth.demo')}
    </Button>
  );
}
