"use client";

import { useId, useState, type ReactNode } from "react";
import { Icon } from "./Icon";

export type AccordionItem = { id: string; title: ReactNode; content: ReactNode };

/** FAQ-style accordion. One item open at a time; height animates via CSS grid rows. */
export function Accordion({ items, defaultOpen = null, size = "md" }: { items: AccordionItem[]; defaultOpen?: string | null; size?: "md" | "sm" }) {
  const [open, setOpen] = useState<string | null>(defaultOpen);
  const base = useId();

  return (
    <div className="flex flex-col gap-3">
      {items.map((item) => {
        const isOpen = open === item.id;
        const btn = `${base}-${item.id}-btn`;
        const panel = `${base}-${item.id}-panel`;
        return (
          <div key={item.id} className="acc-item" data-open={isOpen}>
            <h3>
              <button
                id={btn}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panel}
                onClick={() => setOpen(isOpen ? null : item.id)}
                className={`flex w-full items-center justify-between gap-6 px-5 text-left font-semibold sm:px-6 ${size === "sm" ? "py-4 text-[16px] sm:text-[17px]" : "py-5 text-[17px] sm:text-[19px]"}`}
              >
                <span>{item.title}</span>
                <span className="pm">
                  <Icon name="plus" size={16} />
                </span>
              </button>
            </h3>
            <div id={panel} role="region" aria-labelledby={btn} className="acc-panel" inert={!isOpen}>
              <div>
                <div className="px-5 pb-6 text-[16px] leading-[1.65] text-slate sm:px-6 sm:pr-20 sm:text-[17px]">{item.content}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
