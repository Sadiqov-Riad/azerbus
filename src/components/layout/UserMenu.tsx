import { AnimatePresence, m } from 'framer-motion';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { LuChevronDown, LuLogOut, LuTicket } from 'react-icons/lu';
import { useAuth } from '../../hooks/useAuth';
import { useDismiss } from '../../hooks/useDismiss';
import { cn } from '../../lib/cn';
import { initials } from '../../lib/format';

/** Avatar button with a small account dropdown (desktop header). */
export default function UserMenu() {
  const { t } = useTranslation();
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);

  useDismiss(rootRef, open, close);

  if (!user) return null;

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex h-10 items-center gap-2 rounded-full border border-ink-200 bg-surface py-1 pr-3 pl-1 transition-colors hover:border-ink-900"
      >
        <span className="sr-only">{t('nav.accountMenu')}</span>
        <span className="grid size-8 place-items-center rounded-full bg-brand-600 text-sm font-bold text-white" aria-hidden>
          {initials(user.name)}
        </span>
        <span className="hidden max-w-28 truncate text-sm font-semibold text-ink-800 xl:block">
          {user.name.split(' ')[0]}
        </span>
        <LuChevronDown className={cn('size-3.5 text-ink-400 transition-transform', open && 'rotate-180')} aria-hidden />
      </button>

      <AnimatePresence>
        {open && (
          <m.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full right-0 z-50 mt-2 w-64 origin-top-right rounded-lg border border-ink-200 bg-surface p-1.5 shadow-lift"
          >
            <div className="px-3 py-2.5">
              <p className="truncate text-sm font-semibold text-ink-900">{user.name}</p>
              <p className="truncate text-sm text-ink-500">{user.email}</p>
            </div>
            <div className="my-1 h-px bg-ink-100" />
            <Link
              viewTransition
              to="/account"
              onClick={close}
              className="flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-medium text-ink-700 transition-colors hover:bg-ink-100"
            >
              <LuTicket className="size-4 text-ink-500" aria-hidden />
              {t('nav.myTickets')}
            </Link>
            <button
              type="button"
              onClick={() => {
                close();
                signOut();
              }}
              className="flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-left text-sm font-medium text-ink-700 transition-colors hover:bg-ink-100"
            >
              <LuLogOut className="size-4 text-ink-500" aria-hidden />
              {t('nav.signOut')}
            </button>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
