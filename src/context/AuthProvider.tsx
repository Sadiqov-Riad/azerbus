import { useCallback, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import AuthModal from '../components/auth/AuthModal';
import { useToast } from '../hooks/useToast';
import { getCurrentUser, signOut as endSession, subscribeToAuth } from '../lib/auth';
import { AuthContext, type AuthMode } from './auth-context';

export default function AuthProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const toast = useToast();
  const user = useSyncExternalStore(subscribeToAuth, getCurrentUser, () => null);
  // `open` and `mode` are separate so the dialog keeps its content while it animates out.
  const [dialog, setDialog] = useState<{ open: boolean; mode: AuthMode }>({ open: false, mode: 'signin' });

  const openAuth = useCallback((mode: AuthMode = 'signin') => setDialog({ open: true, mode }), []);
  const closeAuth = useCallback(() => setDialog((current) => ({ ...current, open: false })), []);
  const signOut = useCallback(() => {
    endSession();
    toast.show(t('auth.signedOut'), 'info');
  }, [toast, t]);

  const value = useMemo(() => ({ user, openAuth, signOut }), [user, openAuth, signOut]);

  return (
    <AuthContext.Provider value={value}>
      {children}
      <AuthModal
        open={dialog.open}
        mode={dialog.mode}
        onModeChange={(mode) => setDialog({ open: true, mode })}
        onClose={closeAuth}
      />
    </AuthContext.Provider>
  );
}
