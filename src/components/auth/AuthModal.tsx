import { useTranslation } from 'react-i18next';
import type { AuthMode } from '../../context/auth-context';
import { useToast } from '../../hooks/useToast';
import type { SessionUser } from '../../lib/auth';
import Modal from '../ui/Modal';
import SignIn from './SignIn';
import SignUp from './SignUp';
import SocialButtons from './SocialButtons';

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
      <SocialButtons onSuccess={handleSuccess} />

      <div className="my-5 flex items-center gap-3 text-xs font-medium text-neutral-500">
        <span className="h-px flex-1 bg-neutral-200" />
        {t('auth.or')}
        <span className="h-px flex-1 bg-neutral-200" />
      </div>

      {isSignIn ? <SignIn onSuccess={handleSuccess} /> : <SignUp onSuccess={handleSuccess} />}

      <p className="mt-6 text-center text-sm text-neutral-600">
        {isSignIn ? t('auth.noAccount') : t('auth.haveAccount')}{' '}
        <button
          type="button"
          onClick={() => onModeChange(isSignIn ? 'signup' : 'signin')}
          className="font-semibold text-brand-700 hover:underline"
        >
          {isSignIn ? t('auth.signUp') : t('auth.signIn')}
        </button>
      </p>

      <p className="mt-4 rounded-xl bg-neutral-50 px-3.5 py-3 text-xs leading-relaxed text-neutral-500">
        {t('auth.demoNote')}
      </p>
    </Modal>
  );
}
