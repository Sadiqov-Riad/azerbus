import { AnimatePresence, motion } from 'framer-motion';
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
        aria-label={t('nav.accountMenu')}
        onClick={() => setOpen((value) => !value)}
        className="flex h-10 items-center gap-2 rounded-full border border-neutral-200 bg-white py-1 pr-3 pl-1 shadow-sm transition-colors hover:border-neutral-300"
      >
        <span className="grid size-8 place-items-center rounded-full bg-brand-600 text-xs font-bold text-white">
          {initials(user.name)}
        </span>
        <span className="hidden max-w-28 truncate text-sm font-semibold text-neutral-800 xl:block">
          {user.name.split(' ')[0]}
        </span>
        <LuChevronDown className={cn('size-3.5 text-neutral-400 transition-transform', open && 'rotate-180')} aria-hidden />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full right-0 z-50 mt-2 w-64 origin-top-right rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-lift"
          >
            <div className="px-3 py-2.5">
              <p className="truncate text-sm font-semibold text-neutral-900">{user.name}</p>
              <p className="truncate text-xs text-neutral-500">{user.email}</p>
            </div>
            <div className="my-1 h-px bg-neutral-100" />
            <Link
              to="/account"
              onClick={close}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100"
            >
              <LuTicket className="size-4 text-neutral-500" aria-hidden />
              {t('nav.myTickets')}
            </Link>
            <button
              type="button"
              onClick={() => {
                close();
                signOut();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100"
            >
              <LuLogOut className="size-4 text-neutral-500" aria-hidden />
              {t('nav.signOut')}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
