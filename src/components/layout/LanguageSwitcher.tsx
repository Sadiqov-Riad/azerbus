import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LuCheck, LuChevronDown, LuGlobe } from 'react-icons/lu';
import { useDismiss } from '../../hooks/useDismiss';
import { useLanguage } from '../../hooks/useLanguage';
import { cn } from '../../lib/cn';
import { LANGUAGE_NAMES, SUPPORTED_LANGUAGES } from '../../lib/languages';

interface LanguageSwitcherProps {
  /** `dropdown` for the desktop header, `segmented` for the mobile menu. */
  variant?: 'dropdown' | 'segmented';
}

export default function LanguageSwitcher({ variant = 'dropdown' }: LanguageSwitcherProps) {
  const { t } = useTranslation();
  const { language, setLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);

  useDismiss(rootRef, open, close);

  if (variant === 'segmented') {
    return (
      <div role="group" aria-label={t('common.language')} className="grid grid-cols-3 gap-1 rounded-2xl bg-neutral-100 p-1">
        {SUPPORTED_LANGUAGES.map((code) => (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={code === language}
            onClick={() => setLanguage(code)}
            className={cn(
              'h-11 rounded-xl text-sm font-semibold uppercase transition-all',
              code === language ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-800',
            )}
          >
            {code}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-label={t('common.language')}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
      >
        <LuGlobe className="size-4" aria-hidden />
        <span className="uppercase">{language}</span>
        <LuChevronDown className={cn('size-3.5 text-neutral-400 transition-transform', open && 'rotate-180')} aria-hidden />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full right-0 z-50 mt-2 w-48 origin-top-right rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-lift"
          >
            {SUPPORTED_LANGUAGES.map((code) => (
              <li key={code}>
                <button
                  type="button"
                  lang={code}
                  aria-pressed={code === language}
                  onClick={() => {
                    setLanguage(code);
                    close();
                  }}
                  className={cn(
                    'flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors',
                    code === language ? 'bg-brand-50 text-brand-700' : 'text-neutral-700 hover:bg-neutral-100',
                  )}
                >
                  {LANGUAGE_NAMES[code]}
                  {code === language && <LuCheck className="size-4" aria-hidden />}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
