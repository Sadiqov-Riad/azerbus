import { useRef, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { LuArrowLeft, LuArrowRight } from 'react-icons/lu';
import { useFocusFirstInvalid } from '../../hooks/useFocusFirstInvalid';
import { isValidEmail, isValidName, isValidPhone } from '../../lib/validation';
import Button from '../ui/Button';
import TextField from '../ui/TextField';

export interface ContactDetails {
  email: string;
  phone: string;
}

interface PassengersStepProps {
  seats: readonly string[];
  /** One name per seat, in the same order. */
  names: readonly string[];
  onNameChange: (seat: string, name: string) => void;
  contact: ContactDetails;
  onContactChange: (contact: ContactDetails) => void;
  onBack: () => void;
  onNext: () => void;
}

interface Errors {
  names: Record<string, string>;
  email?: string;
  phone?: string;
}

export default function PassengersStep({
  seats,
  names,
  onNameChange,
  contact,
  onContactChange,
  onBack,
  onNext,
}: PassengersStepProps) {
  const { t } = useTranslation();
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({ names: {} });
  const [attempt, setAttempt] = useState(0);

  useFocusFirstInvalid(formRef, attempt);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    const next: Errors = { names: {} };
    seats.forEach((seat, index) => {
      if (!isValidName(names[index])) next.names[seat] = t('booking.passengers.errors.name');
    });
    if (!isValidEmail(contact.email)) next.email = t('booking.passengers.errors.email');
    if (!isValidPhone(contact.phone)) next.phone = t('booking.passengers.errors.phone');
    setErrors(next);

    if (Object.keys(next.names).length > 0 || next.email || next.phone) setAttempt((count) => count + 1);
    else onNext();
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate aria-labelledby="passengers-step-title">
      <h2 id="passengers-step-title" className="text-xl font-bold tracking-tight text-neutral-900">
        {t('booking.passengers.title')}
      </h2>

      <div className="mt-6 space-y-5">
        {seats.map((seat, index) => (
          <fieldset key={seat} className="rounded-2xl border border-neutral-200 p-4 sm:p-5">
            <legend className="flex items-center gap-2 px-2 text-sm font-bold text-neutral-900">
              {t('booking.passengers.passenger', { number: index + 1 })}
              <span className="rounded-md bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-700 tabular-nums">
                {t('booking.passengers.seat', { seat })}
              </span>
            </legend>
            <TextField
              label={t('booking.passengers.fullName')}
              name={`passenger-${index}`}
              autoComplete={index === 0 ? 'name' : 'off'}
              placeholder={t('booking.passengers.fullNamePlaceholder')}
              value={names[index]}
              onChange={(event) => {
                onNameChange(seat, event.target.value);
                setErrors((current) => ({ ...current, names: { ...current.names, [seat]: '' } }));
              }}
              error={errors.names[seat] || undefined}
            />
          </fieldset>
        ))}

        <fieldset className="rounded-2xl border border-neutral-200 p-4 sm:p-5">
          <legend className="px-2 text-sm font-bold text-neutral-900">{t('booking.passengers.contactTitle')}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label={t('booking.passengers.email')}
              type="email"
              name="email"
              autoComplete="email"
              placeholder={t('auth.emailPlaceholder')}
              value={contact.email}
              onChange={(event) => {
                onContactChange({ ...contact, email: event.target.value });
                setErrors((current) => ({ ...current, email: undefined }));
              }}
              error={errors.email}
            />
            <TextField
              label={t('booking.passengers.phone')}
              type="tel"
              name="phone"
              autoComplete="tel"
              inputMode="tel"
              placeholder={t('booking.passengers.phonePlaceholder')}
              value={contact.phone}
              onChange={(event) => {
                onContactChange({ ...contact, phone: event.target.value });
                setErrors((current) => ({ ...current, phone: undefined }));
              }}
              error={errors.phone}
            />
          </div>
          <p className="mt-3 text-xs text-neutral-500">{t('booking.passengers.note')}</p>
        </fieldset>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-100 pt-6">
        <Button variant="ghost" size="lg" onClick={onBack}>
          <LuArrowLeft className="size-5" aria-hidden />
          {t('common.back')}
        </Button>
        <Button type="submit" size="lg">
          {t('common.continue')}
          <LuArrowRight className="size-5" aria-hidden />
        </Button>
      </div>
    </form>
  );
}
