import { lazy, Suspense, useCallback, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../hooks/useToast';
import { getCurrentUser, signOut as endSession, subscribeToAuth } from '../lib/auth';
import { AuthContext, type AuthMode } from './auth-context';

// Most visits never open this dialog, so its forms and validation are downloaded on demand.
const loadAuthModal = () => import('../components/auth/AuthModal');
const AuthModal = lazy(loadAuthModal);

export default function AuthProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const toast = useToast();
  const user = useSyncExternalStore(subscribeToAuth, getCurrentUser, () => null);
  // `open` and `mode` are separate so the dialog keeps its content while it animates out.
  const [dialog, setDialog] = useState<{ open: boolean; mode: AuthMode } | null>(null);

  const openAuth = useCallback(
    (mode: AuthMode = 'signin') => {
      loadAuthModal().then(
        () => setDialog({ open: true, mode }),
        () => toast.show(t('crash.title'), 'error'),
      );
    },
    [toast, t],
  );
  const closeAuth = useCallback(() => setDialog((current) => current && { ...current, open: false }), []);
  const signOut = useCallback(() => {
    endSession();
    toast.show(t('auth.signedOut'), 'info');
  }, [toast, t]);

  const value = useMemo(() => ({ user, openAuth, signOut }), [user, openAuth, signOut]);

  return (
    <AuthContext.Provider value={value}>
      {children}
      {dialog && (
        <Suspense>
          <AuthModal
            open={dialog.open}
            mode={dialog.mode}
            onModeChange={(mode) => setDialog({ open: true, mode })}
            onClose={closeAuth}
          />
        </Suspense>
      )}
    </AuthContext.Provider>
  );
}
