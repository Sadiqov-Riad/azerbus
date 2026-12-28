import { useTranslation } from 'react-i18next';
import ServiceCard from './ServiceCard';
import { SERVICES } from './services-data';

export default function ServicesGrid() {
  const { t } = useTranslation();

  return (
    <ul className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {SERVICES.map(({ key, icon }) => (
        <li key={key} className="reveal">
          <ServiceCard
            icon={icon}
            title={t(`services.${key}.title`)}
            description={t(`services.${key}.description`)}
            heading="h2"
          />
        </li>
      ))}
    </ul>
  );
}
