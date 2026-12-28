import { createPersistentStore } from './storage';

/**
 * Demo-grade authentication.
 *
 * There is no backend, so accounts live in this browser's localStorage. Passwords are never
 * stored in clear text – only a salted SHA-256 digest – but this is still NOT a substitute for
 * real server-side auth (bcrypt/argon2, rate limiting, sessions, …).
 */

export interface SessionUser {
  id: string;
  name: string;
  email: string;
}

interface StoredUser extends SessionUser {
  salt: string;
  /** Empty for the passwordless demo account. */
  hash: string;
}

export class AuthError extends Error {
  code: 'emailTaken' | 'invalidCredentials';

  constructor(code: AuthError['code']) {
    super(code);
    this.name = 'AuthError';
    this.code = code;
  }
}

function isStoredUser(value: unknown): value is StoredUser {
  if (typeof value !== 'object' || value === null) return false;
  const user = value as Partial<StoredUser>;
  return (
    typeof user.id === 'string' &&
    typeof user.name === 'string' &&
    typeof user.email === 'string' &&
    typeof user.salt === 'string' &&
    typeof user.hash === 'string'
  );
}

const usersStore = createPersistentStore<StoredUser[]>(
  'azerbus:users',
  [],
  (value): value is StoredUser[] => Array.isArray(value) && value.every(isStoredUser),
);

const sessionStore = createPersistentStore<string | null>(
  'azerbus:session',
  null,
  (value): value is string | null => value === null || typeof value === 'string',
);

// ── Hashing ──────────────────────────────────────────────────────────────────

function randomHex(bytes: number): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Non-cryptographic fallback (cyrb53) for insecure contexts, where `crypto.subtle` is missing. */
function fallbackHash(text: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ code, 2654435761);
    h2 = Math.imul(h2 ^ code, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}`;
  if (!globalThis.crypto?.subtle) return fallbackHash(input);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

// ── Session ──────────────────────────────────────────────────────────────────

const toSessionUser = ({ id, name, email }: StoredUser): SessionUser => ({ id, name, email });

let cachedUser: SessionUser | null = null;

/** Returns a referentially stable object while the signed-in user does not change. */
export function getCurrentUser(): SessionUser | null {
  const id = sessionStore.get();
  const stored = id ? usersStore.get().find((user) => user.id === id) : undefined;
  if (!stored) {
    cachedUser = null;
    return null;
  }
  if (cachedUser?.id === stored.id && cachedUser.name === stored.name && cachedUser.email === stored.email) {
    return cachedUser;
  }
  cachedUser = toSessionUser(stored);
  return cachedUser;
}

export function subscribeToAuth(listener: () => void): () => void {
  const stopUsers = usersStore.subscribe(listener);
  const stopSession = sessionStore.subscribe(listener);
  return () => {
    stopUsers();
    stopSession();
  };
}

const normalizeEmail = (email: string) => email.trim().toLowerCase();

export async function signUp(input: { name: string; email: string; password: string }): Promise<SessionUser> {
  const email = normalizeEmail(input.email);
  if (usersStore.get().some((user) => user.email === email)) throw new AuthError('emailTaken');

  const salt = randomHex(16);
  const user: StoredUser = {
    id: randomHex(8),
    name: input.name.trim(),
    email,
    salt,
    hash: await hashPassword(input.password, salt),
  };
  usersStore.set([...usersStore.get(), user]);
  sessionStore.set(user.id);
  return toSessionUser(user);
}

export async function signIn(emailInput: string, password: string): Promise<SessionUser> {
  const email = normalizeEmail(emailInput);
  const user = usersStore.get().find((candidate) => candidate.email === email);
  // One error for "unknown email" and "wrong password" so accounts cannot be enumerated.
  if (!user || !user.hash || user.hash !== (await hashPassword(password, user.salt))) {
    throw new AuthError('invalidCredentials');
  }
  sessionStore.set(user.id);
  return toSessionUser(user);
}

export const DEMO_EMAIL = 'demo@azerbus.example';

/** One-click account for people who just want to try the booking flow. */
export function signInAsDemo(): SessionUser {
  let demo = usersStore.get().find((user) => user.email === DEMO_EMAIL);
  if (!demo) {
    demo = { id: 'demo', name: 'Demo Traveler', email: DEMO_EMAIL, salt: '', hash: '' };
    usersStore.set([...usersStore.get(), demo]);
  }
  sessionStore.set(demo.id);
  return toSessionUser(demo);
}

export function signOut(): void {
  sessionStore.set(null);
}
