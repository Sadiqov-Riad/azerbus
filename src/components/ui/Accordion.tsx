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
    <div className="divide-y divide-ink-200 border-t-2 border-b border-t-ink-900">
      {items.map((item) => {
        const open = item.id === openId;
        const buttonId = `faq-button-${item.id}`;
        const panelId = `faq-panel-${item.id}`;

        return (
          <div key={item.id}>
            <h2>
              <button
                id={buttonId}
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenId(open ? null : item.id)}
                className="flex w-full items-center justify-between gap-4 py-5 text-left text-lg font-bold text-ink-900 hover:underline"
              >
                {item.question}
                <LuChevronDown
                  className={cn('size-5 shrink-0 text-ink-600 transition-transform duration-300', open && 'rotate-180')}
                  aria-hidden
                />
              </button>
            </h2>
            {/* Closed answers stay in the page, so search engines can read them. */}
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={cn(
                'grid transition-[grid-template-rows,visibility] duration-300',
                open ? 'grid-rows-[1fr]' : 'invisible grid-rows-[0fr]',
              )}
            >
              <div className="overflow-hidden">
                <p className="max-w-[65ch] pb-6 text-pretty text-ink-600">{item.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
