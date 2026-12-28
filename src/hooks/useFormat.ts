import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { CityId } from '../lib/cities';
import { formatDate, formatDuration, formatPrice } from '../lib/format';
import { useLanguage } from './useLanguage';

/** Locale-aware formatters bound to the current UI language. */
export function useFormat() {
  const { t } = useTranslation();
  const { language } = useLanguage();

  return useMemo(
    () => ({
      language,
      price: (amount: number) => formatPrice(amount, language),
      date: (iso: string, style?: Parameters<typeof formatDate>[2]) => formatDate(iso, language, style),
      duration: (minutes: number) => formatDuration(minutes, t),
      city: (id: CityId) => t(`cities.${id}`),
    }),
    [language, t],
  );
}
