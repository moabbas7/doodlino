"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Plus } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/utils";

export interface FaqItem {
  question: string;
  answer: string;
}

export interface CenteredFaqProps {
  title?: string;
  subtitle?: string;
  items?: FaqItem[];
  /** Allow several answers open at once. */
  multiple?: boolean;
  contact?: { label: string; href: string };
  className?: string;
}

const DEFAULT_ITEMS: FaqItem[] = [
  {
    question: "Can I try it before I pay?",
    answer: "Yes. Every plan starts with a 14-day free trial with all features on. No card is needed, and nothing renews unless you choose a plan.",
  },
  {
    question: "Can I change or cancel my plan later?",
    answer: "Any time, from Settings. Upgrades apply at once; downgrades and cancellations take effect at the end of the current billing period.",
  },
  {
    question: "Do you offer discounts for startups or non-profits?",
    answer: "We do. Startups under two years old and registered non-profits get 50% off for the first year. Write to us with a link to your project.",
  },
  {
    question: "Where is my data stored?",
    answer: "In the region you pick when you sign up: the EU, the US or Asia. Data is encrypted at rest and in transit, and backed up every hour.",
  },
  {
    question: "Do you have an API?",
    answer: "A full REST API and webhooks for every event, with typed SDKs for TypeScript and Python. Rate limits scale with your plan.",
  },
];

/** A centred FAQ with smooth height animation, a rotating plus, and proper accordion semantics. */
export default function CenteredFaq({
  title = "Frequently asked questions",
  subtitle = "Everything you need to know before you start. Can't find an answer? Talk to us.",
  items = DEFAULT_ITEMS,
  multiple = false,
  contact = { label: "Contact support", href: "#contact" },
  className,
}: CenteredFaqProps) {
  const [open, setOpen] = useState<number[]>([0]);
  const reduce = useReducedMotion();
  const base = useId();

  const toggle = (i: number) =>
    setOpen((cur) => (cur.includes(i) ? cur.filter((x) => x !== i) : multiple ? [...cur, i] : [i]));

  return (
    <section className={cn("mx-auto w-full max-w-3xl px-4 py-16", className)}>
      <div className="text-center">
        <h2 className="text-[clamp(1.8rem,3.6vw,2.5rem)] leading-tight font-semibold tracking-tight text-balance">{title}</h2>
        <p className="mx-auto mt-3 max-w-xl text-pretty text-muted-foreground">{subtitle}</p>
      </div>

      <div className="mt-10 divide-y rounded-3xl border bg-card px-2 sm:px-4">
        {items.map((item, i) => {
          const isOpen = open.includes(i);
          const btn = `${base}-q${i}`;
          const panel = `${base}-a${i}`;
          return (
            <div key={item.question}>
              <h3>
                <button
                  id={btn}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panel}
                  onClick={() => toggle(i)}
                  className="flex w-full items-center justify-between gap-6 rounded-2xl px-3 py-5 text-left text-[15px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-base"
                >
                  {item.question}
                  <span
                    className={cn(
                      "grid size-8 shrink-0 place-items-center rounded-full border transition-colors duration-300",
                      isOpen ? "border-foreground bg-foreground text-background" : "bg-background text-muted-foreground",
                    )}
                  >
                    <Plus className={cn("size-4 transition-transform duration-300", isOpen && "rotate-45")} aria-hidden />
                  </span>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={panel}
                    role="region"
                    aria-labelledby={btn}
                    initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                    exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="max-w-2xl px-3 pb-5 text-[15px] leading-relaxed text-muted-foreground">{item.answer}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {contact && (
        <p className="mt-8 text-center text-sm text-muted-foreground">
          Still have a question?{" "}
          <a href={contact.href} className="font-medium text-foreground underline underline-offset-4">
            {contact.label}
          </a>
        </p>
      )}
    </section>
  );
}
