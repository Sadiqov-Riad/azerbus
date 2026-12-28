import { useTranslation } from 'react-i18next';
import type { AuthMode } from '../../context/auth-context';
import { useToast } from '../../hooks/useToast';
import type { SessionUser } from '../../lib/auth';
import Modal from '../ui/Modal';
import DemoSignIn from './DemoSignIn';
import SignIn from './SignIn';
import SignUp from './SignUp';

interface AuthModalProps {
  open: boolean;
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onClose: () => void;
}

export default function AuthModal({ open, mode, onModeChange, onClose }: AuthModalProps) {
  const { t } = useTranslation();
  const toast = useToast();
  const isSignIn = mode === 'signin';

  const handleSuccess = (user: SessionUser) => {
    toast.show(t('auth.welcome', { name: user.name.split(' ')[0] }));
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isSignIn ? t('auth.signInTitle') : t('auth.signUpTitle')}
      description={isSignIn ? t('auth.signInSubtitle') : t('auth.signUpSubtitle')}
    >
      <DemoSignIn onSuccess={handleSuccess} />

      <div className="my-5 flex items-center gap-3 text-sm font-medium text-ink-500">
        <span className="h-px flex-1 bg-ink-200" />
        {t('auth.or')}
        <span className="h-px flex-1 bg-ink-200" />
      </div>

      {isSignIn ? <SignIn onSuccess={handleSuccess} /> : <SignUp onSuccess={handleSuccess} />}

      <p className="mt-6 text-center text-sm text-ink-600">
        {isSignIn ? t('auth.noAccount') : t('auth.haveAccount')}{' '}
        <button
          type="button"
          onClick={() => onModeChange(isSignIn ? 'signup' : 'signin')}
          className="font-semibold text-ink-900 underline underline-offset-4"
        >
          {isSignIn ? t('auth.signUp') : t('auth.signIn')}
        </button>
      </p>

      <p className="mt-4 rounded-md bg-ink-50 px-3.5 py-3 text-sm leading-relaxed text-ink-500">
        {t('auth.demoNote')}
      </p>
    </Modal>
  );
}
