"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown, MessageCircle } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export interface GradientFaqItem {
  question: string;
  answer: string;
}

export interface GradientGlowFaqProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  items?: GradientFaqItem[];
  /** Index opened on first render, or null for all closed. */
  defaultOpen?: number | null;
  /** Optional help card under the list. Pass null to hide it. */
  contact?: { title: string; text: string; label: string; href: string } | null;
  className?: string;
}

const DEFAULT_ITEMS: GradientFaqItem[] = [
  {
    question: "How does the 30-day trial work?",
    answer:
      "You get every feature of the Growth plan for 30 days with up to 10 teammates. We only ask for a card when you decide to stay, and your boards, files and history carry over untouched.",
  },
  {
    question: "Can I import projects from another tool?",
    answer:
      "Yes. One-click importers bring in boards, tasks, comments and attachments from the most common tools, and a CSV importer covers everything else. Large imports finish in the background while you keep working.",
  },
  {
    question: "Is my data secure?",
    answer:
      "All data is encrypted with AES-256 at rest and TLS 1.3 in transit. We are SOC 2 Type II audited, run daily backups across two regions, and offer SSO and audit logs on Business plans.",
  },
  {
    question: "What happens if I go over my seat limit?",
    answer:
      "Nothing breaks. New members join right away and we add the extra seats, pro-rated, to your next invoice. Admins get an email before anything is billed.",
  },
  {
    question: "Do you offer discounts for education or non-profits?",
    answer:
      "Schools, universities and registered non-profits get 60% off any paid plan. Send us proof of status from your organisation email and we will apply it within a day.",
  },
];

/** An FAQ section with gradient headline, glowing accordion cards that expand smoothly, and an optional help card. */
export default function GradientGlowFaq({
  eyebrow = "Support",
  title = "Questions, answered",
  description = "Everything teams ask us before they switch. If yours is missing, our team replies in under two hours.",
  items = DEFAULT_ITEMS,
  defaultOpen = 0,
  contact = {
    title: "Still curious?",
    text: "Talk to a real person on our product team, weekdays from 8am to 8pm.",
    label: "Chat with us",
    href: "#contact",
  },
  className,
}: GradientGlowFaqProps) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  const reduce = useReducedMotion() ?? false;
  const base = useId();
  const btns = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let next: number | null = null;
    if (e.key === "ArrowDown") next = (i + 1) % items.length;
    else if (e.key === "ArrowUp") next = (i - 1 + items.length) % items.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = items.length - 1;
    if (next === null) return;
    e.preventDefault();
    btns.current[next]?.focus();
  };

  return (
    <section className={cn("relative mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24", className)}>
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-10 -z-10 h-64 w-[min(42rem,90%)] -translate-x-1/2 rounded-full bg-gradient-to-r from-chart-2/25 via-chart-3/20 to-chart-5/20 blur-3xl"
      />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <header className="lg:sticky lg:top-24 lg:self-start">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">{eyebrow}</p>
          <h2 className="mt-3 bg-gradient-to-br from-foreground via-chart-2 to-chart-3 bg-clip-text text-[clamp(2rem,4.5vw,3rem)] font-semibold leading-[1.08] tracking-tight text-transparent text-balance">
            {title}
          </h2>
          <p className="mt-4 max-w-md text-pretty text-muted-foreground">{description}</p>

          {contact && (
            <div className="relative mt-8 hidden overflow-hidden rounded-2xl border bg-card p-5 shadow-sm lg:block">
              <ContactCard contact={contact} />
            </div>
          )}
        </header>

        <div className="space-y-3">
          {items.map((item, i) => {
            const isOpen = open === i;
            const btn = `${base}-q${i}`;
            const panel = `${base}-a${i}`;
            return (
              <div key={item.question} className="relative rounded-2xl p-px">
                <motion.div
                  aria-hidden
                  initial={false}
                  animate={{ opacity: isOpen ? 1 : 0 }}
                  transition={{ duration: reduce ? 0 : 0.3 }}
                  className="absolute inset-0 rounded-2xl bg-gradient-to-br from-chart-2 via-chart-3 to-chart-5"
                />
                <div
                  className={cn(
                    "relative rounded-[15px] border bg-card transition-[border-color,box-shadow] duration-300",
                    isOpen ? "border-transparent shadow-lg shadow-chart-2/10" : "hover:border-foreground/20",
                  )}
                >
                  <h3>
                    <button
                      ref={(el) => {
                        btns.current[i] = el;
                      }}
                      id={btn}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panel}
                      onClick={() => setOpen(isOpen ? null : i)}
                      onKeyDown={(e) => onKey(e, i)}
                      className="flex w-full items-center gap-4 rounded-[15px] px-4 py-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-5 sm:py-5"
                    >
                      <span
                        className={cn(
                          "grid size-8 shrink-0 place-items-center rounded-lg text-xs font-semibold tabular-nums transition-colors duration-300",
                          isOpen ? "bg-gradient-to-br from-chart-2 to-chart-3 text-white" : "bg-muted text-muted-foreground",
                        )}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="flex-1 text-[15px] font-medium sm:text-base">{item.question}</span>
                      <motion.span
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: reduce ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="text-muted-foreground"
                      >
                        <ChevronDown className="size-5" aria-hidden />
                      </motion.span>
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
                        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="pb-5 pl-16 pr-5 text-[15px] leading-relaxed text-muted-foreground sm:pl-[4.25rem] sm:pr-6">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}

          {contact && (
            <div className="relative mt-6 overflow-hidden rounded-2xl border bg-card p-5 shadow-sm lg:hidden">
              <ContactCard contact={contact} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function ContactCard({ contact }: { contact: NonNullable<GradientGlowFaqProps["contact"]> }) {
  return (
    <>
      <div aria-hidden className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-gradient-to-br from-chart-2/30 to-chart-3/10 blur-2xl" />
      <div className="relative flex items-start gap-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-chart-2 to-chart-3 text-white shadow-sm">
          <MessageCircle className="size-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="font-medium">{contact.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{contact.text}</p>
          <a
            href={contact.href}
            className="mt-4 inline-flex h-9 items-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground outline-none transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {contact.label}
          </a>
        </div>
      </div>
    </>
  );
}
