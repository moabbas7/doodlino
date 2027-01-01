"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Plus, type LucideIcon } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export interface SoftStackAccordionItem {
  id: string;
  title: string;
  /** Small line under the title. */
  subtitle?: string;
  content: string;
  icon?: LucideIcon;
}

export interface SoftStackAccordionProps {
  items?: SoftStackAccordionItem[];
  /** "single" keeps one panel open, "multiple" lets any number stay open. */
  type?: "single" | "multiple";
  /** Ids open on first render. */
  defaultValue?: string[];
  /** In single mode, allow closing the open panel. */
  collapsible?: boolean;
  onValueChange?: (open: string[]) => void;
  className?: string;
}

const DEFAULT_ITEMS: SoftStackAccordionItem[] = [
  {
    id: "billing",
    title: "How does billing work?",
    subtitle: "Monthly or yearly, cancel anytime",
    content: "You are billed at the start of each cycle. Switching to yearly billing saves 20% and unused days are credited back to your account automatically.",
  },
  {
    id: "seats",
    title: "Can I add more seats later?",
    subtitle: "Prorated to the day",
    content: "Yes. New seats are prorated to the day, so you only pay for the time each teammate has access. Remove a seat and the credit shows up on your next invoice.",
  },
  {
    id: "data",
    title: "Where is my data stored?",
    subtitle: "EU and US regions",
    content: "Workspaces are hosted in Frankfurt or Virginia, encrypted at rest with AES-256 and backed up every six hours to a second region.",
  },
  {
    id: "export",
    title: "Can I export everything?",
    subtitle: "CSV, JSON or Markdown",
    content: "Every document, comment and attachment can be exported at any time from Settings. Large exports are zipped and emailed to you within a few minutes.",
  },
];

export default function SoftStackAccordion({
  items = DEFAULT_ITEMS,
  type = "single",
  defaultValue = [DEFAULT_ITEMS[0].id],
  collapsible = true,
  onValueChange,
  className,
}: SoftStackAccordionProps) {
  const [open, setOpen] = useState<string[]>(defaultValue);
  const reduce = useReducedMotion();
  const baseId = useId();
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);

  const toggle = (id: string) => {
    const isOpen = open.includes(id);
    let next: string[];
    if (type === "multiple") next = isOpen ? open.filter((v) => v !== id) : [...open, id];
    else if (isOpen) next = collapsible ? [] : open;
    else next = [id];
    setOpen(next);
    onValueChange?.(next);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = items.length - 1;
    let target: number | null = null;
    if (e.key === "ArrowDown") target = index === last ? 0 : index + 1;
    else if (e.key === "ArrowUp") target = index === 0 ? last : index - 1;
    else if (e.key === "Home") target = 0;
    else if (e.key === "End") target = last;
    if (target !== null) {
      e.preventDefault();
      triggers.current[target]?.focus();
    }
  };

  return (
    <div className={cn("mx-auto w-full max-w-2xl space-y-3", className)}>
      {items.map((item, i) => {
        const isOpen = open.includes(item.id);
        const triggerId = `${baseId}-trigger-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;
        const Icon = item.icon;
        return (
          <div
            key={item.id}
            className={cn(
              "rounded-2xl border bg-card text-card-foreground transition-[box-shadow,border-color,background-color] duration-300",
              isOpen ? "border-foreground/15 shadow-lg shadow-black/5 dark:shadow-black/30" : "border-border shadow-sm hover:border-foreground/15",
            )}
          >
            <h3>
              <button
                ref={(el) => {
                  triggers.current[i] = el;
                }}
                id={triggerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className="flex w-full items-center gap-4 rounded-2xl px-5 py-4 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:px-6 sm:py-5"
              >
                {Icon ? (
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-foreground">
                    <Icon className="size-5" aria-hidden />
                  </span>
                ) : (
                  <span
                    aria-hidden
                    className={cn(
                      "grid size-8 shrink-0 place-items-center rounded-lg text-xs font-semibold tabular-nums transition-colors duration-300",
                      isOpen ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                    )}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold sm:text-base">{item.title}</span>
                  {item.subtitle && <span className="mt-0.5 block text-xs text-muted-foreground sm:text-sm">{item.subtitle}</span>}
                </span>
                <motion.span
                  aria-hidden
                  animate={{ rotate: isOpen ? 45 : 0 }}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 400, damping: 28 }}
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-full border transition-colors duration-300",
                    isOpen ? "border-transparent bg-foreground text-background" : "border-border text-muted-foreground",
                  )}
                >
                  <Plus className="size-4" />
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
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={reduce ? { duration: 0 } : { height: { duration: 0.32, ease: [0.22, 1, 0.36, 1] }, opacity: { duration: 0.2 } }}
                  className="overflow-hidden"
                >
                  <motion.p
                    initial={reduce ? false : { y: -6 }}
                    animate={{ y: 0 }}
                    exit={reduce ? undefined : { y: -6 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className={cn("pr-6 pb-5 pl-5 text-sm leading-relaxed text-muted-foreground sm:pr-16 sm:pb-6", Icon ? "sm:pl-[5.25rem]" : "sm:pl-[4.5rem]")}
                  >
                    {item.content}
                  </motion.p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
