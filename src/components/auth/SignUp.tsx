import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { LuCircleAlert } from 'react-icons/lu';
import { useFocusFirstInvalid } from '../../hooks/useFocusFirstInvalid';
import { useLanguage } from '../../hooks/useLanguage';
import { AuthError, signUp, type SessionUser } from '../../lib/auth';
import { localizedPath } from '../../lib/languages';
import { isValidEmail, isValidName, MIN_PASSWORD_LENGTH } from '../../lib/validation';
import Button from '../ui/Button';
import PasswordField from '../ui/PasswordField';
import TextField from '../ui/TextField';
import PasswordStrength from './PasswordStrength';

type Field = 'firstName' | 'lastName' | 'email' | 'password' | 'confirmPassword' | 'terms';

const INITIAL = { firstName: '', lastName: '', email: '', password: '', confirmPassword: '' };

export default function SignUp({ onSuccess }: { onSuccess: (user: SessionUser) => void }) {
  const { t } = useTranslation();
  const language = useLanguage();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState(INITIAL);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useFocusFirstInvalid(formRef, attempt);

  const update = (field: keyof typeof INITIAL) => (event: ChangeEvent<HTMLInputElement>) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFormError('');
  };

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const nextErrors: Partial<Record<Field, string>> = {};
    if (!isValidName(values.firstName)) nextErrors.firstName = t('auth.errors.firstName');
    if (!isValidName(values.lastName)) nextErrors.lastName = t('auth.errors.lastName');
    if (!isValidEmail(values.email)) nextErrors.email = t('auth.errors.email');
    if (values.password.length < MIN_PASSWORD_LENGTH) nextErrors.password = t('auth.errors.passwordShort');
    if (values.confirmPassword !== values.password) nextErrors.confirmPassword = t('auth.errors.passwordMismatch');
    if (!acceptedTerms) nextErrors.terms = t('auth.errors.terms');
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setAttempt((count) => count + 1);
      return;
    }

    setSubmitting(true);
    try {
      onSuccess(
        await signUp({
          name: `${values.firstName.trim()} ${values.lastName.trim()}`,
          email: values.email,
          password: values.password,
        }),
      );
    } catch (error) {
      if (!(error instanceof AuthError)) throw error;
      setFormError(t(`auth.errors.${error.code}`));
      setSubmitting(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          data-autofocus
          label={t('auth.firstName')}
          name="firstName"
          autoComplete="given-name"
          placeholder={t('auth.firstNamePlaceholder')}
          value={values.firstName}
          onChange={update('firstName')}
          error={errors.firstName}
        />
        <TextField
          label={t('auth.lastName')}
          name="lastName"
          autoComplete="family-name"
          placeholder={t('auth.lastNamePlaceholder')}
          value={values.lastName}
          onChange={update('lastName')}
          error={errors.lastName}
        />
      </div>

      <TextField
        label={t('auth.email')}
        type="email"
        name="email"
        autoComplete="email"
        placeholder={t('auth.emailPlaceholder')}
        value={values.email}
        onChange={update('email')}
        error={errors.email}
      />

      <div>
        <PasswordField
          label={t('auth.password')}
          name="password"
          autoComplete="new-password"
          placeholder={t('auth.createPasswordPlaceholder')}
          value={values.password}
          onChange={update('password')}
          error={errors.password}
        />
        <PasswordStrength password={values.password} />
      </div>

      <PasswordField
        label={t('auth.confirmPassword')}
        name="confirmPassword"
        autoComplete="new-password"
        placeholder={t('auth.confirmPasswordPlaceholder')}
        value={values.confirmPassword}
        onChange={update('confirmPassword')}
        error={errors.confirmPassword}
      />

      <div>
        <label className="flex items-start gap-2.5 text-sm text-ink-600">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(event) => {
              setAcceptedTerms(event.target.checked);
              setErrors((current) => ({ ...current, terms: undefined }));
            }}
            aria-invalid={errors.terms ? true : undefined}
            aria-describedby={errors.terms ? 'terms-error' : undefined}
            className="mt-0.5 size-4 shrink-0 rounded border-ink-400 accent-ink-900"
          />
          <span>
            <Trans
              i18nKey="auth.agree"
              components={{
                terms: <a href={localizedPath(language, '/terms')} target="_blank" rel="noopener" className="font-medium text-ink-900 underline underline-offset-2" />,
                privacy: <a href={localizedPath(language, '/privacy')} target="_blank" rel="noopener" className="font-medium text-ink-900 underline underline-offset-2" />,
              }}
            />
          </span>
        </label>
        {errors.terms && <p id="terms-error" className="mt-1.5 text-sm font-medium text-red-700">{errors.terms}</p>}
      </div>

      {formError && (
        <p role="alert" className="flex items-center gap-2 rounded-md bg-red-50 px-3 py-2.5 text-sm font-medium text-red-700">
          <LuCircleAlert className="size-4 shrink-0" aria-hidden />
          {formError}
        </p>
      )}

      <Button type="submit" size="lg" fullWidth loading={submitting}>
        {t('auth.createAccount')}
      </Button>
    </form>
  );
}
