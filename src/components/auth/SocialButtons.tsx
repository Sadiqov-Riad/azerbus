import { useTranslation } from 'react-i18next';
import { FaApple, FaGoogle } from 'react-icons/fa6';
import { signInAsDemo, type SessionUser } from '../../lib/auth';
import Button from '../ui/Button';

/** There is no OAuth backend in this demo, so both buttons sign in a passwordless demo traveler. */
export default function SocialButtons({ onSuccess }: { onSuccess: (user: SessionUser) => void }) {
  const { t } = useTranslation();

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Button variant="secondary" aria-label={t('auth.continueWithGoogle')} onClick={() => onSuccess(signInAsDemo())}>
        <FaGoogle className="size-4 text-brand-600" aria-hidden />
        Google
      </Button>
      <Button variant="secondary" aria-label={t('auth.continueWithApple')} onClick={() => onSuccess(signInAsDemo())}>
        <FaApple className="size-[1.1rem]" aria-hidden />
        Apple
      </Button>
    </div>
  );
}
