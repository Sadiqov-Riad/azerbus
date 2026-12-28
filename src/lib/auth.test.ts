import { describe, expect, it } from 'vitest';
import { AuthError, DEMO_EMAIL, getCurrentUser, signIn, signInAsDemo, signOut, signUp } from './auth';

// Throwaway fixture credentials for the in-memory test store.
const PASSWORD = 'correct horse battery';

describe('auth', () => {
  it('creates an account, normalises the input and signs the user in', async () => {
    const user = await signUp({ name: '  Leyla Aliyeva ', email: ' Leyla@Example.com ', password: PASSWORD });

    expect(user.name).toBe('Leyla Aliyeva');
    expect(user.email).toBe('leyla@example.com');
    expect(getCurrentUser()).toEqual(user);
  });

  it('keeps the same user object between reads (needed by useSyncExternalStore)', () => {
    expect(getCurrentUser()).toBe(getCurrentUser());
  });

  it('refuses a second account with the same email, whatever its case', async () => {
    await expect(signUp({ name: 'Someone Else', email: 'LEYLA@example.com', password: PASSWORD })).rejects.toMatchObject({
      code: 'emailTaken',
    });
  });

  it('signs out and back in with the right password', async () => {
    signOut();
    expect(getCurrentUser()).toBeNull();

    const user = await signIn('leyla@example.com', PASSWORD);
    expect(getCurrentUser()).toEqual(user);
  });

  it('gives the same error for a wrong password and an unknown email', async () => {
    signOut();
    const wrongPassword = await signIn('leyla@example.com', 'nope').catch((error: unknown) => error);
    const unknownEmail = await signIn('nobody@example.com', PASSWORD).catch((error: unknown) => error);

    expect(wrongPassword).toBeInstanceOf(AuthError);
    expect(unknownEmail).toBeInstanceOf(AuthError);
    expect((wrongPassword as AuthError).code).toBe('invalidCredentials');
    expect((unknownEmail as AuthError).code).toBe('invalidCredentials');
    expect(getCurrentUser()).toBeNull();
  });

  it('never lets anyone sign in to the passwordless demo account with a password', async () => {
    const demo = signInAsDemo();
    expect(demo.email).toBe(DEMO_EMAIL);
    expect(getCurrentUser()).toEqual(demo);

    signOut();
    await expect(signIn(DEMO_EMAIL, '')).rejects.toMatchObject({ code: 'invalidCredentials' });
    await expect(signIn(DEMO_EMAIL, PASSWORD)).rejects.toMatchObject({ code: 'invalidCredentials' });
  });
});
