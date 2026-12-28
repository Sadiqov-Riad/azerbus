import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { LuX } from 'react-icons/lu';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useScrollLock } from '../../hooks/useScrollLock';
import { cn } from '../../lib/cn';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  size?: 'sm' | 'md';
  children?: ReactNode;
}

/**
 * Accessible dialog: rendered in a portal, traps focus, closes on Escape / backdrop click,
 * locks page scroll and behaves as a bottom sheet on small screens.
 */
export default function Modal({ open, ...panelProps }: ModalProps) {
  return createPortal(<AnimatePresence>{open && <ModalPanel {...panelProps} />}</AnimatePresence>, document.body);
}

function ModalPanel({ onClose, title, description, size = 'md', children }: Omit<ModalProps, 'open'>) {
  const { t } = useTranslation();
  const titleId = useId();
  const descriptionId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useScrollLock(true);
  useFocusTrap(panelRef, { isolate: '#app-shell' });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4 print:hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="absolute inset-0 bg-neutral-950/55 backdrop-blur-sm" onClick={onClose} aria-hidden />

      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        initial={{ opacity: 0, y: 32, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.98 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-lift outline-none sm:rounded-3xl',
          size === 'md' ? 'sm:max-w-md' : 'sm:max-w-sm',
        )}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t('common.close')}
          className="absolute top-4 right-4 z-10 grid size-9 place-items-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
        >
          <LuX className="size-5" aria-hidden />
        </button>

        <div className="overflow-y-auto overscroll-contain p-6 sm:p-8">
          <div className="mb-6 pr-8">
            <h2 id={titleId} className="text-2xl font-bold tracking-tight text-neutral-900">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="mt-1.5 text-sm text-neutral-600">
                {description}
              </p>
            )}
          </div>
          {children}
        </div>
      </motion.div>
    </motion.div>
  );
}
