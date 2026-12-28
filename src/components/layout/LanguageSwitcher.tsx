import { AnimatePresence, m } from 'framer-motion';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LuCheck, LuChevronDown, LuGlobe } from 'react-icons/lu';
import { useDismiss } from '../../hooks/useDismiss';
import { useLanguage } from '../../hooks/useLanguage';
import { cn } from '../../lib/cn';
import { LANGUAGE_NAMES, SUPPORTED_LANGUAGES } from '../../lib/languages';
import LanguageLink from './LanguageLink';

interface LanguageSwitcherProps {
  /** `dropdown` for the desktop header, `segmented` for the mobile menu. */
  variant?: 'dropdown' | 'segmented';
}

export default function LanguageSwitcher({ variant = 'dropdown' }: LanguageSwitcherProps) {
  const { t } = useTranslation();
  const language = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);

  useDismiss(rootRef, open, close);

  if (variant === 'segmented') {
    return (
      <div role="group" aria-label={t('common.language')} className="grid grid-cols-3 gap-1 rounded-lg bg-ink-100 p-1">
        {SUPPORTED_LANGUAGES.map((code) => (
          <LanguageLink
            key={code}
            language={code}
            className={cn(
              'grid h-11 place-items-center rounded-md text-sm font-semibold uppercase transition-all',
              code === language ? 'bg-surface text-ink-900 dark:bg-ink-300' : 'text-ink-600 hover:text-ink-800',
            )}
          >
            {code}
          </LanguageLink>
        ))}
      </div>
    );
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-10 items-center gap-1.5 rounded-md px-3 text-sm font-semibold text-ink-700 transition-colors hover:bg-ink-100 hover:text-ink-900"
      >
        <LuGlobe className="size-4" aria-hidden />
        <span className="sr-only">{t('common.language')}</span>
        <span className="uppercase">{language}</span>
        <LuChevronDown className={cn('size-3.5 text-ink-400 transition-transform', open && 'rotate-180')} aria-hidden />
      </button>

      <AnimatePresence>
        {open && (
          <m.ul
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full right-0 z-50 mt-2 w-48 origin-top-right rounded-lg border border-ink-200 bg-surface p-1.5 shadow-lift"
          >
            {SUPPORTED_LANGUAGES.map((code) => (
              <li key={code}>
                <LanguageLink
                  language={code}
                  className={cn(
                    'flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors',
                    code === language ? 'bg-mist text-ink-900' : 'text-ink-700 hover:bg-ink-100',
                  )}
                >
                  {LANGUAGE_NAMES[code]}
                  {code === language && <LuCheck className="size-4" aria-hidden />}
                </LanguageLink>
              </li>
            ))}
          </m.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
