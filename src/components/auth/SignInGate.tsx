import { useTranslation } from 'react-i18next';
import { LuTicket } from 'react-icons/lu';
import { useAuth } from '../../hooks/useAuth';
import Button from '../ui/Button';
import EmptyState from '../ui/EmptyState';

/** Shown in place of tickets that belong to an account while nobody is signed in. */
export default function SignInGate() {
  const { t } = useTranslation();
  const { openAuth } = useAuth();

  return (
    <EmptyState icon={LuTicket} title={t('account.gate.title')} text={t('account.gate.text')}>
      <Button size="lg" onClick={() => openAuth('signin')}>
        {t('nav.signIn')}
      </Button>
      <Button size="lg" variant="secondary" onClick={() => openAuth('signup')}>
        {t('nav.signUp')}
      </Button>
    </EmptyState>
  );
}
