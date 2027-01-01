"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface AccordionEntry {
  id: string;
  title: string;
  content: ReactNode;
  /** Optional small icon shown before the title. */
  icon?: ReactNode;
  disabled?: boolean;
}

export interface StackedRevealAccordionProps {
  items?: AccordionEntry[];
  /** "single" keeps one panel open, "multiple" lets several stay open. */
  type?: "single" | "multiple";
  /** In single mode, allow closing the open panel so none is open. */
  collapsible?: boolean;
  /** Ids open on first render. */
  defaultValue?: string[];
  /** Called with the ids of the open panels whenever they change. */
  onValueChange?: (value: string[]) => void;
  /** "cards" draws each item as its own card; "plain" uses dividers. */
  variant?: "cards" | "plain";
  className?: string;
}

const DEFAULT_ITEMS: AccordionEntry[] = [
  {
    id: "shipping",
    title: "How long does shipping take?",
    content:
      "Orders placed before 2 pm ship the same day from our Rotterdam warehouse. Delivery takes 1 to 2 business days in the EU and 3 to 5 days to the UK, US and Canada.",
  },
  {
    id: "returns",
    title: "What is your return policy?",
    content:
      "You have 30 days from delivery to return anything unworn and unwashed. Start a return from your order page and we will email a prepaid label within minutes.",
  },
  {
    id: "sizing",
    title: "How do I find my size?",
    content:
      "Every product page has a size chart measured on the garment, not the body. If you are between sizes, our fit notes say whether to size up or down.",
  },
  {
    id: "care",
    title: "How should I wash merino?",
    content:
      "Cold machine wash on a wool cycle, lay flat to dry, and skip the dryer. Merino resists odour, so most pieces only need a wash every few wears.",
  },
];

/** An accessible accordion with single or multiple open modes, smooth height animation and full arrow-key navigation. */
export default function StackedRevealAccordion({
  items = DEFAULT_ITEMS,
  type = "single",
  collapsible = true,
  defaultValue,
  onValueChange,
  variant = "cards",
  className,
}: StackedRevealAccordionProps) {
  const baseId = useId();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<string[]>(() => defaultValue ?? (items[0] ? [items[0].id] : []));
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);

  const toggle = (id: string) => {
    const isOpen = open.includes(id);
    let next: string[];
    if (type === "multiple") next = isOpen ? open.filter((v) => v !== id) : [...open, id];
    else next = isOpen ? (collapsible ? [] : open) : [id];
    setOpen(next);
    onValueChange?.(next);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const enabled = items.map((it, i) => (it.disabled ? -1 : i)).filter((i) => i >= 0);
    const pos = enabled.indexOf(index);
    let target: number | undefined;
    if (e.key === "ArrowDown") target = enabled[(pos + 1) % enabled.length];
    else if (e.key === "ArrowUp") target = enabled[(pos - 1 + enabled.length) % enabled.length];
    else if (e.key === "Home") target = enabled[0];
    else if (e.key === "End") target = enabled[enabled.length - 1];
    if (target !== undefined) {
      e.preventDefault();
      triggers.current[target]?.focus();
    }
  };

  return (
    <div
      className={cn(
        "w-full",
        variant === "cards" ? "flex flex-col gap-3" : "divide-y divide-border rounded-2xl border border-border bg-card",
        className,
      )}
    >
      {items.map((item, i) => {
        const isOpen = open.includes(item.id);
        const triggerId = `${baseId}-trigger-${i}`;
        const panelId = `${baseId}-panel-${i}`;
        return (
          <div
            key={item.id}
            data-state={isOpen ? "open" : "closed"}
            className={cn(
              "text-card-foreground transition-colors",
              variant === "cards" &&
                "rounded-2xl border border-border bg-card shadow-sm data-[state=open]:border-foreground/15 data-[state=open]:shadow-md",
              item.disabled && "opacity-50",
            )}
          >
            <h3 className="m-0">
              <button
                ref={(el) => {
                  triggers.current[i] = el;
                }}
                id={triggerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                aria-disabled={item.disabled || (isOpen && type === "single" && !collapsible) || undefined}
                disabled={item.disabled}
                onClick={() => toggle(item.id)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className={cn(
                  "flex w-full items-center gap-3 px-5 py-4 text-left text-base font-medium sm:px-6",
                  "rounded-2xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset",
                  "disabled:cursor-not-allowed",
                )}
              >
                {item.icon && (
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground" aria-hidden>
                    {item.icon}
                  </span>
                )}
                <span className="flex-1">{item.title}</span>
                <motion.span
                  aria-hidden
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: reduce ? 0 : 0.25, ease: "easeOut" }}
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors",
                    isOpen && "bg-primary text-primary-foreground border-transparent",
                  )}
                >
                  <ChevronDown className="size-4" />
                </motion.span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  key="panel"
                  initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                  exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={{ duration: reduce ? 0.1 : 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div
                    className={cn(
                      "px-5 pb-5 text-sm leading-relaxed text-muted-foreground sm:px-6",
                      item.icon && "sm:pl-[4.5rem]",
                    )}
                  >
                    {item.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
