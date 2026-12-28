import { useTranslation } from 'react-i18next';
import Reveal from '../ui/Reveal';
import ServiceCard from './ServiceCard';
import { SERVICES } from './services-data';

/** The first `count` services as a responsive grid of cards. */
export default function ServicesGrid({ count = SERVICES.length }: { count?: number }) {
  const { t } = useTranslation();

  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {SERVICES.slice(0, count).map(({ key, icon }, index) => (
        <li key={key}>
          <Reveal delay={(index % 3) * 0.08} className="h-full">
            <ServiceCard icon={icon} title={t(`services.${key}.title`)} description={t(`services.${key}.description`)} />
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
