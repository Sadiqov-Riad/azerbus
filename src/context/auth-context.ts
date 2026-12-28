import { createContext } from 'react';
import type { SessionUser } from '../lib/auth';

export type AuthMode = 'signin' | 'signup';

export interface AuthContextValue {
  user: SessionUser | null;
  /** Opens the sign-in / sign-up dialog from anywhere in the app. */
  openAuth: (mode?: AuthMode) => void;
  signOut: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
