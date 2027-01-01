"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowDown, Check, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ProjectRow {
  id: string;
  name: string;
  client: string;
  owner: { name: string; photo?: string };
  /** ISO date, "2027-02-14". */
  due: string;
  budget: number;
  spent: number;
  steps: { title: string; date: string; done?: boolean }[];
  note?: string;
}
export interface ExpandingRowTableProps {
  rows: ProjectRow[];
  /** Name of the table for screen readers. */
  caption: string;
  currency?: string;
  defaultOpen?: string;
  onOpen?: (id: string | null) => void;
  className?: string;
}

const COLUMNS = [
  { key: "name", label: "Project", by: (r: ProjectRow) => r.name },
  { key: "owner", label: "Lead", by: (r: ProjectRow) => r.owner.name, hide: "hidden md:table-cell" },
  { key: "due", label: "Due", by: (r: ProjectRow) => r.due, hide: "hidden sm:table-cell" },
  { key: "budget", label: "Budget used", by: (r: ProjectRow) => r.spent / r.budget },
];
const day = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/**
 * A table of projects that opens in place: press a row and its milestones unfold beneath it.
 * Sorting moves the rows to their new places instead of swapping them out.
 */
export default function ExpandingRowTable({ rows, caption, currency = "EUR", defaultOpen, onOpen, className }: ExpandingRowTableProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const [sort, setSort] = useState({ key: "due", down: false });
  const [open, setOpen] = useState<string | null>(defaultOpen ?? null);
  const by = COLUMNS.find((c) => c.key === sort.key)!.by;
  const sorted = [...rows].sort((a, b) => (by(a) < by(b) ? -1 : by(a) > by(b) ? 1 : 0) * (sort.down ? -1 : 1));
  const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency, maximumFractionDigits: 0 });
  const toggle = (key: string) => {
    const next = open === key ? null : key;
    setOpen(next);
    onOpen?.(next);
  };

  return (
    <div className={cn("overflow-hidden rounded-2xl border bg-background", className)}>
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b">
            {COLUMNS.map((c) => (
              <th key={c.key} scope="col" aria-sort={sort.key === c.key ? (sort.down ? "descending" : "ascending") : "none"} className={cn("p-0 font-medium first:pl-9", c.hide)}>
                <button type="button" onClick={() => setSort({ key: c.key, down: sort.key === c.key && !sort.down })} className={cn("flex h-11 items-center gap-1.5 rounded-md px-3 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring", sort.key === c.key ? "text-foreground" : "text-muted-foreground")}>
                  {c.label}
                  <ArrowDown aria-hidden="true" className={cn("size-3.5 transition-[rotate,opacity] duration-200", sort.key !== c.key && "opacity-0", !sort.down && "rotate-180")} />
                </button>
              </th>
            ))}
          </tr>
        </thead>
        {sorted.map((r) => {
          const used = r.spent / r.budget;
          const on = open === r.id;
          const next = r.steps.findIndex((s) => !s.done);
          return (
            <motion.tbody key={r.id} layout={reduce ? false : "position"} transition={{ type: "spring", stiffness: 420, damping: 40 }} className="border-b last:border-0">
              <tr onClick={() => toggle(r.id)} className={cn("cursor-pointer transition-colors hover:bg-muted/50", on && "bg-muted/50")}>
                <th scope="row" className="p-0 font-normal">
                  <button type="button" aria-expanded={on} aria-controls={`${id}-${r.id}`} onClick={(e) => { e.stopPropagation(); toggle(r.id); }} className="flex w-full items-center gap-2 rounded-lg py-3 pl-3 pr-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                    <ChevronRight aria-hidden="true" className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-200", on && "rotate-90")} />
                    <span className="min-w-0 pl-3">
                      <span className="block font-medium">{r.name}</span>
                      <span className="block text-muted-foreground">{r.client}</span>
                    </span>
                  </button>
                </th>
                <td className="hidden px-3 md:table-cell">
                  <span className="flex items-center gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {r.owner.photo && <img src={r.owner.photo} alt="" className="size-6 rounded-full" />}
                    {r.owner.name}
                  </span>
                </td>
                <td className="hidden whitespace-nowrap px-3 tabular-nums sm:table-cell">{day(r.due)}</td>
                <td className="w-40 px-3">
                  <span className="flex items-center gap-2.5">
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <span className={cn("block h-full rounded-full", used > 0.9 ? "bg-red-500" : "bg-emerald-600")} style={{ width: `${Math.min(1, used) * 100}%` }} />
                    </span>
                    <span className="w-9 text-right tabular-nums">{Math.round(used * 100)}%</span>
                  </span>
                </td>
              </tr>
              <tr id={`${id}-${r.id}`}>
                <td colSpan={COLUMNS.length} className="p-0">
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduce ? 0 : 0.28, ease: [0.3, 0.7, 0.2, 1] }} className="overflow-hidden bg-muted/50">
                        <div className="grid gap-5 pb-6 pl-10 pr-4 pt-2 sm:pl-12">
                          <ol className="flex flex-col gap-3 sm:flex-row sm:gap-0">
                            {r.steps.map((s, i) => (
                              <li key={s.title} className="relative flex-1 pl-8 sm:pl-0 sm:pr-3 sm:pt-8">
                                {i < r.steps.length - 1 && <span aria-hidden="true" className={cn("absolute hidden h-0.5 sm:left-6 sm:right-1 sm:top-[9px] sm:block", s.done ? "bg-emerald-600" : "bg-border")} />}
                                <span className={cn("absolute left-0 top-0 grid size-5 place-items-center rounded-full", s.done ? "bg-emerald-600 text-white" : i === next ? "border-2 border-emerald-600 bg-background" : "border-2 bg-background")}>{s.done && <Check className="size-3" strokeWidth={3.5} aria-label="Done" />}</span>
                                <span className={cn("block font-medium", !s.done && i !== next && "text-muted-foreground")}>{s.title}</span>
                                <span className="block tabular-nums text-muted-foreground">{day(s.date)}</span>
                              </li>
                            ))}
                          </ol>
                          <p className="max-w-prose text-pretty text-muted-foreground">
                            <span className="font-medium tabular-nums text-foreground">{money(r.budget - r.spent)} left</span> of {money(r.budget)}. {r.note}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </td>
              </tr>
            </motion.tbody>
          );
        })}
      </table>
    </div>
  );
}
