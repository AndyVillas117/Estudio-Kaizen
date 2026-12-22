import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FaqItem } from '../../data/content';

interface FaqAccordionProps {
  readonly items: readonly FaqItem[];
}

export default function FaqAccordion({ items }: FaqAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(null);

  function toggleItem(id: string) {
    setOpenId((current) => (current === id ? null : id));
  }

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const isExpanded = openId === item.id;
        const buttonId = `${item.id}-trigger`;
        const panelId = `${item.id}-panel`;

        return (
          <div
            key={item.id}
            className="overflow-hidden rounded-[20px] border-[1.5px] border-[var(--color-brand)]/45 bg-[var(--color-surface-elevated)] shadow-[var(--shadow-card)] transition-colors hover:border-[var(--color-brand)]"
          >
            <h3 className="text-base font-semibold text-[var(--color-ink-strong)] sm:text-lg">
              <button
                id={buttonId}
                type="button"
                aria-expanded={isExpanded}
                aria-controls={panelId}
                onClick={() => toggleItem(item.id)}
                className="flex min-h-12 w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-[var(--color-ink-strong)] transition-colors hover:bg-[var(--color-surface)]/55 sm:px-6"
              >
                <span>{item.question}</span>
                <ChevronDown
                  aria-hidden="true"
                  strokeWidth={2}
                  className={`h-5 w-5 shrink-0 text-[var(--color-brand)] transition-transform duration-150 ${
                    isExpanded ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </h3>

            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isExpanded}
              className="border-t border-[var(--color-brand)]/20 bg-[var(--color-surface)]/35 px-5 py-4 text-[0.9375rem] leading-relaxed text-[var(--color-ink)] sm:px-6"
            >
              <p className="max-w-prose">{item.answer}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
