import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { LuChevronDown } from 'react-icons/lu';
import { cn } from '../../lib/cn';

export interface AccordionItem {
  id: string;
  question: string;
  answer: string;
}

/** Disclosure list: one answer open at a time, the first one open initially. */
export default function Accordion({ items }: { items: readonly AccordionItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="divide-y divide-neutral-200 overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-soft">
      {items.map((item) => {
        const open = item.id === openId;
        const buttonId = `faq-button-${item.id}`;
        const panelId = `faq-panel-${item.id}`;

        return (
          <div key={item.id}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenId(open ? null : item.id)}
                className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left text-base font-semibold text-neutral-900 transition-colors hover:bg-neutral-50 sm:px-7"
              >
                {item.question}
                <LuChevronDown
                  className={cn('size-5 shrink-0 text-neutral-400 transition-transform duration-300', open && 'rotate-180 text-brand-600')}
                  aria-hidden
                />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: 'easeInOut' }}
                  className="overflow-hidden"
                >
                  <p className="px-5 pb-6 leading-relaxed text-pretty text-neutral-600 sm:px-7">{item.answer}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
