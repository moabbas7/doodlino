"use client";
import Link from "next/link";
import { useState } from "react";
import { Plus } from "lucide-react";
import type { FaqItem } from "./faqData";

/** Accordion. Each header is a real button; closed panels are inert, so links inside them cannot be reached. */
export function Faq({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<number[]>([0]);
  const toggle = (i: number) => setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]));
  const linkClass = "font-semibold text-ink underline underline-offset-4";
  return (
    <div className="border-t border-line">
      {items.map((it, i) => {
        const isOpen = open.includes(i);
        return (
          <div key={it.q} className="border-b border-line">
            <h3>
              <button type="button" id={`faq-q-${i}`} aria-expanded={isOpen} aria-controls={`faq-a-${i}`} onClick={() => toggle(i)}
                className="flex w-full items-center justify-between gap-6 py-5 text-left text-[1.0625rem] font-semibold tracking-[-0.015em]">
                {it.q}
                <Plus aria-hidden className={`size-5 shrink-0 transition-transform duration-200 motion-reduce:transition-none ${isOpen ? "rotate-45" : ""}`} />
              </button>
            </h3>
            <div id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} inert={!isOpen}
              className={`grid transition-[grid-template-rows] duration-[250ms] ease-out motion-reduce:transition-none ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
              <div className="min-h-0 overflow-hidden">
                <p className="max-w-[40rem] pb-6 text-[0.9375rem] leading-relaxed text-soft">
                  {it.a}
                  {it.link && <>{" "}{it.link.external
                    ? <a href={it.link.href} target="_blank" rel="noreferrer" className={linkClass}>{it.link.label}<span className="sr-only"> (opens in a new tab)</span></a>
                    : <Link href={it.link.href} className={linkClass}>{it.link.label}</Link>}</>}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
