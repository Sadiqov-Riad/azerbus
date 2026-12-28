import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { LuArrowLeft, LuCreditCard, LuLock, LuUserRound } from 'react-icons/lu';
import { useFocusFirstInvalid } from '../../hooks/useFocusFirstInvalid';
import { useFormat } from '../../hooks/useFormat';
import {
  formatCardNumber,
  formatExpiry,
  isValidCardNumber,
  isValidCvc,
  isValidExpiry,
  isValidName,
  TEST_CARD_NUMBER,
} from '../../lib/validation';
import Button from '../ui/Button';
import EmptyState from '../ui/EmptyState';
import TextField from '../ui/TextField';

interface PaymentStepProps {
  amount: number;
  /** Pre-fills "name on card" for the test card. */
  cardholderName: string;
  signedIn: boolean;
  onSignIn: () => void;
  onSignUp: () => void;
  onBack: () => void;
  onPaid: () => void;
}

type Field = 'name' | 'number' | 'expiry' | 'cvc';

const PROCESSING_MS = 1400;

export default function PaymentStep({ amount, cardholderName, signedIn, onSignIn, onSignUp, onBack, onPaid }: PaymentStepProps) {
  const { t } = useTranslation();
  const { price } = useFormat();
  const formRef = useRef<HTMLFormElement>(null);
  const timer = useRef<number>(undefined);
  const [card, setCard] = useState({ name: '', number: '', expiry: '', cvc: '' });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [processing, setProcessing] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useFocusFirstInvalid(formRef, attempt);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const update = (field: Field, format: (value: string) => string = (value) => value) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setCard((current) => ({ ...current, [field]: format(event.target.value) }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const fillTestCard = () => {
    setCard({
      name: cardholderName.toUpperCase() || 'TEST TRAVELER',
      number: TEST_CARD_NUMBER,
      expiry: `12/${String((new Date().getFullYear() + 2) % 100).padStart(2, '0')}`,
      cvc: '123',
    });
    setErrors({});
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    const next: Partial<Record<Field, string>> = {};
    if (!isValidName(card.name)) next.name = t('booking.payment.errors.name');
    if (!isValidCardNumber(card.number)) next.number = t('booking.payment.errors.number');
    if (!isValidExpiry(card.expiry)) next.expiry = t('booking.payment.errors.expiry');
    if (!isValidCvc(card.cvc)) next.cvc = t('booking.payment.errors.cvc');
    setErrors(next);

    if (Object.keys(next).length > 0) {
      setAttempt((count) => count + 1);
      return;
    }
    // Nothing is sent anywhere: the delay just gives the demo a realistic "processing" moment.
    setProcessing(true);
    timer.current = window.setTimeout(onPaid, PROCESSING_MS);
  };

  if (!signedIn) {
    return (
      <section aria-labelledby="payment-step-title">
        <h2 id="payment-step-title" className="sr-only">
          {t('booking.payment.title')}
        </h2>
        <EmptyState icon={LuUserRound} title={t('booking.payment.signInTitle')} text={t('booking.payment.signInText')}>
          <Button size="lg" onClick={onSignUp}>
            {t('nav.signUp')}
          </Button>
          <Button size="lg" variant="secondary" onClick={onSignIn}>
            {t('nav.signIn')}
          </Button>
        </EmptyState>
        <div className="mt-6">
          <Button variant="ghost" size="lg" onClick={onBack}>
            <LuArrowLeft className="size-5" aria-hidden />
            {t('common.back')}
          </Button>
        </div>
      </section>
    );
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate aria-labelledby="payment-step-title">
      <div className="flex items-center justify-between gap-3">
        <h2 id="payment-step-title" className="text-xl font-bold tracking-tight text-neutral-900">
          {t('booking.payment.title')}
        </h2>
        <span className="flex items-center gap-1.5 text-xs font-semibold text-neutral-500">
          <LuLock className="size-3.5" aria-hidden />
          SSL
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-amber-50 p-4 text-amber-900 ring-1 ring-amber-200">
        <div className="min-w-0 flex-1 basis-56">
          <p className="text-sm font-bold">{t('booking.payment.demoTitle')}</p>
          <p className="mt-1 text-xs leading-relaxed text-amber-800">{t('booking.payment.demoText')}</p>
        </div>
        <Button type="button" size="sm" variant="secondary" onClick={fillTestCard} disabled={processing}>
          <LuCreditCard className="size-4" aria-hidden />
          {t('booking.payment.useTestCard')}
        </Button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <TextField
            label={t('booking.payment.cardName')}
            name="cc-name"
            autoComplete="cc-name"
            placeholder={t('booking.payment.cardNamePlaceholder')}
            value={card.name}
            onChange={update('name')}
            error={errors.name}
            disabled={processing}
          />
        </div>
        <div className="sm:col-span-2">
          <TextField
            label={t('booking.payment.cardNumber')}
            name="cc-number"
            autoComplete="cc-number"
            inputMode="numeric"
            placeholder="0000 0000 0000 0000"
            value={card.number}
            onChange={update('number', formatCardNumber)}
            error={errors.number}
            disabled={processing}
          />
        </div>
        <TextField
          label={t('booking.payment.expiry')}
          name="cc-exp"
          autoComplete="cc-exp"
          inputMode="numeric"
          placeholder={t('booking.payment.expiryPlaceholder')}
          value={card.expiry}
          onChange={update('expiry', formatExpiry)}
          error={errors.expiry}
          disabled={processing}
        />
        <TextField
          label={t('booking.payment.cvc')}
          name="cc-csc"
          autoComplete="cc-csc"
          inputMode="numeric"
          maxLength={4}
          placeholder="123"
          value={card.cvc}
          onChange={update('cvc', (value) => value.replace(/\D/g, '').slice(0, 4))}
          error={errors.cvc}
          disabled={processing}
        />
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-100 pt-6">
        <Button variant="ghost" size="lg" onClick={onBack} disabled={processing}>
          <LuArrowLeft className="size-5" aria-hidden />
          {t('common.back')}
        </Button>
        <Button type="submit" size="lg" loading={processing}>
          {processing ? t('booking.payment.processing') : t('booking.payment.pay', { amount: price(amount) })}
        </Button>
      </div>
    </form>
  );
}
