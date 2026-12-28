import { useRef, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { LuCircleAlert } from 'react-icons/lu';
import { useFocusFirstInvalid } from '../../hooks/useFocusFirstInvalid';
import { AuthError, signIn, type SessionUser } from '../../lib/auth';
import { isValidEmail } from '../../lib/validation';
import Button from '../ui/Button';
import PasswordField from '../ui/PasswordField';
import TextField from '../ui/TextField';

type Field = 'email' | 'password';

export default function SignIn({ onSuccess }: { onSuccess: (user: SessionUser) => void }) {
  const { t } = useTranslation();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useFocusFirstInvalid(formRef, attempt);

  const update = (field: Field) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFormError('');
  };

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const nextErrors: Partial<Record<Field, string>> = {};
    if (!isValidEmail(values.email)) nextErrors.email = t('auth.errors.email');
    if (!values.password) nextErrors.password = t('auth.errors.password');
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setAttempt((count) => count + 1);
      return;
    }

    setSubmitting(true);
    try {
      onSuccess(await signIn(values.email, values.password));
    } catch (error) {
      if (!(error instanceof AuthError)) throw error;
      setFormError(t(`auth.errors.${error.code}`));
      setSubmitting(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
      <TextField
        data-autofocus
        label={t('auth.email')}
        type="email"
        name="email"
        autoComplete="email"
        placeholder={t('auth.emailPlaceholder')}
        value={values.email}
        onChange={update('email')}
        error={errors.email}
      />
      <PasswordField
        label={t('auth.password')}
        name="password"
        autoComplete="current-password"
        placeholder={t('auth.passwordPlaceholder')}
        value={values.password}
        onChange={update('password')}
        error={errors.password}
      />

      {formError && (
        <p role="alert" className="flex items-center gap-2 rounded-md bg-red-50 px-3 py-2.5 text-sm font-medium text-red-700">
          <LuCircleAlert className="size-4 shrink-0" aria-hidden />
          {formError}
        </p>
      )}

      <Button type="submit" size="lg" fullWidth loading={submitting}>
        {t('auth.signIn')}
      </Button>
    </form>
  );
}
