"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export type InvoiceStatus = "paid" | "pending" | "overdue" | "refunded";

export interface InvoiceRow {
  id: string;
  customer: string;
  email: string;
  avatar?: string;
  plan: string;
  amount: number;
  date: string;
  status: InvoiceStatus;
}

export interface TableTab {
  value: "all" | InvoiceStatus;
  label: string;
}

export interface SlidingTabTableProps {
  rows?: InvoiceRow[];
  tabs?: TableTab[];
  /** Controlled active tab. */
  value?: TableTab["value"];
  /** Initial tab when uncontrolled. */
  defaultValue?: TableTab["value"];
  onValueChange?: (value: TableTab["value"]) => void;
  title?: string;
  description?: string;
  currency?: string;
  className?: string;
}

const DEFAULT_TABS: TableTab[] = [
  { value: "all", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "overdue", label: "Overdue" },
];

const DEFAULT_ROWS: InvoiceRow[] = [
  { id: "INV-2041", customer: "Maya Lindqvist", email: "maya@northwind.io", avatar: "https://i.pravatar.cc/64?img=45", plan: "Team", amount: 1240, date: "Aug 14", status: "paid" },
  { id: "INV-2040", customer: "Oren Kaplan", email: "oren@brightlabs.co", avatar: "https://i.pravatar.cc/64?img=59", plan: "Pro", amount: 290, date: "Aug 13", status: "pending" },
  { id: "INV-2039", customer: "Sofia Reyes", email: "sofia@lumen.studio", avatar: "https://i.pravatar.cc/64?img=26", plan: "Enterprise", amount: 4800, date: "Aug 11", status: "paid" },
  { id: "INV-2038", customer: "Daniel Okafor", email: "dan@quarry.dev", avatar: "https://i.pravatar.cc/64?img=68", plan: "Pro", amount: 290, date: "Aug 09", status: "overdue" },
  { id: "INV-2037", customer: "Hana Sato", email: "hana@paperkite.jp", avatar: "https://i.pravatar.cc/64?img=9", plan: "Team", amount: 1240, date: "Aug 06", status: "refunded" },
  { id: "INV-2036", customer: "Lucas Moreau", email: "lucas@atelierm.fr", avatar: "https://i.pravatar.cc/64?img=53", plan: "Starter", amount: 49, date: "Aug 02", status: "pending" },
];

const STATUS: Record<InvoiceStatus, { label: string; cls: string; dot: string }> = {
  paid: { label: "Paid", cls: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-400", dot: "bg-emerald-500" },
  pending: { label: "Pending", cls: "bg-amber-500/10 text-amber-700 ring-amber-500/25 dark:text-amber-300", dot: "bg-amber-500" },
  overdue: { label: "Overdue", cls: "bg-rose-500/10 text-rose-700 ring-rose-500/20 dark:text-rose-400", dot: "bg-rose-500" },
  refunded: { label: "Refunded", cls: "bg-muted text-muted-foreground ring-border", dot: "bg-muted-foreground" },
};

/** Invoices table with tabs that filter rows, a sliding active indicator and roving arrow-key focus. */
export default function SlidingTabTable({
  rows = DEFAULT_ROWS,
  tabs = DEFAULT_TABS,
  value,
  defaultValue = "all",
  onValueChange,
  title = "Invoices",
  description = "Payments from the last 30 days.",
  currency = "USD",
  className,
}: SlidingTabTableProps) {
  const [inner, setInner] = useState<TableTab["value"]>(defaultValue);
  const active = value ?? inner;
  const reduce = useReducedMotion();
  const base = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const fmt = useMemo(() => new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }), [currency]);
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: rows.length };
    for (const r of rows) c[r.status] = (c[r.status] ?? 0) + 1;
    return c;
  }, [rows]);
  const visible = active === "all" ? rows : rows.filter((r) => r.status === active);
  const total = visible.reduce((s, r) => s + (r.status === "refunded" ? 0 : r.amount), 0);
  const activeIndex = Math.max(0, tabs.findIndex((t) => t.value === active));

  const select = (v: TableTab["value"]) => {
    if (value === undefined) setInner(v);
    onValueChange?.(v);
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let n = i;
    if (e.key === "ArrowRight") n = (i + 1) % tabs.length;
    else if (e.key === "ArrowLeft") n = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = tabs.length - 1;
    else return;
    e.preventDefault();
    select(tabs[n].value);
    refs.current[n]?.focus();
  };

  return (
    <section className={cn("w-full overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm", className)}>
      <div className="flex flex-col gap-4 px-4 pt-5 sm:flex-row sm:items-end sm:justify-between sm:px-6">
        <div>
          <h3 className="text-base font-semibold tracking-tight">{title}</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-xs text-muted-foreground">Total in view</p>
          <p className="text-lg font-semibold tabular-nums">{fmt.format(total)}</p>
        </div>
      </div>

      <div role="tablist" aria-label={`${title} filter`} className="mt-4 flex gap-1 overflow-x-auto border-b border-border px-2 sm:px-4">
        {tabs.map((t, i) => {
          const selected = i === activeIndex;
          return (
            <button
              key={t.value}
              ref={(el) => {
                refs.current[i] = el;
              }}
              id={`${base}-tab-${t.value}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={`${base}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(t.value)}
              onKeyDown={(e) => onKey(e, i)}
              className={cn(
                "relative inline-flex shrink-0 items-center gap-2 rounded-t-md px-3 py-2.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset",
                selected ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-px text-[11px] tabular-nums transition-colors",
                  selected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                {counts[t.value] ?? 0}
              </span>
              {selected && (
                <motion.span
                  layoutId={`${base}-bar`}
                  className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-primary"
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 40 }}
                />
              )}
            </button>
          );
        })}
      </div>

      <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${active}`} className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <caption className="sr-only">
            {title}, {tabs[activeIndex]?.label}
          </caption>
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
              <th scope="col" className="px-4 py-2.5 font-medium sm:px-6">Customer</th>
              <th scope="col" className="px-3 py-2.5 font-medium">Invoice</th>
              <th scope="col" className="px-3 py-2.5 font-medium">Status</th>
              <th scope="col" className="hidden px-3 py-2.5 font-medium md:table-cell">Date</th>
              <th scope="col" className="px-4 py-2.5 text-right font-medium sm:px-6">Amount</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence initial={false} mode="popLayout">
              {visible.map((r, i) => {
                const s = STATUS[r.status];
                return (
                  <motion.tr
                    key={r.id}
                    layout={!reduce}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0 }}
                    transition={{ duration: 0.22, delay: reduce ? 0 : i * 0.03 }}
                    className="border-b border-border transition-colors last:border-0 hover:bg-muted/50"
                  >
                    <td className="px-4 py-3 sm:px-6">
                      <div className="flex items-center gap-3">
                        {r.avatar && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={r.avatar} alt="" width={32} height={32} className="size-8 shrink-0 rounded-full object-cover" />
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-medium">{r.customer}</p>
                          <p className="truncate text-xs text-muted-foreground">{r.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-mono text-xs">{r.id}</p>
                      <p className="text-xs text-muted-foreground">{r.plan}</p>
                    </td>
                    <td className="px-3 py-3">
                      <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset", s.cls)}>
                        <span className={cn("size-1.5 rounded-full", s.dot)} aria-hidden />
                        {s.label}
                      </span>
                    </td>
                    <td className="hidden px-3 py-3 text-muted-foreground md:table-cell">{r.date}</td>
                    <td className="px-4 py-3 text-right sm:px-6">
                      <span className="inline-flex items-center gap-1 font-medium tabular-nums">
                        {r.status === "refunded" ? (
                          <ArrowDownRight className="size-3.5 text-muted-foreground" aria-hidden />
                        ) : (
                          <ArrowUpRight className="size-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden />
                        )}
                        <span className={cn(r.status === "refunded" && "text-muted-foreground line-through")}>{fmt.format(r.amount)}</span>
                      </span>
                    </td>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
            {visible.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-sm text-muted-foreground">
                  No invoices in this view.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
