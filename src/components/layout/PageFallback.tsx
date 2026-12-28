import { useTranslation } from 'react-i18next';
import Spinner from '../ui/Spinner';

export default function PageFallback() {
  const { t } = useTranslation();

  return (
    <div className="grid min-h-[60vh] place-items-center" role="status">
      <Spinner className="size-8 text-route" />
      <span className="sr-only">{t('common.loading')}</span>
    </div>
  );
}
