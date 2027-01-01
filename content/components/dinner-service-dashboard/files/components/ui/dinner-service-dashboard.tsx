"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type TableState = "free" | "booked" | "eating" | "waiting" | "paying";
export interface DiningTable {
  id: string;
  /** Place on the floor in percent. */
  x: number;
  y: number;
  seats: 2 | 4 | 6;
  round?: boolean;
  state: TableState;
  guest?: string;
  /** "since 19:10" or "from 20:30" */
  time?: string;
  bill?: number;
}
export interface KitchenTicket {
  id: string;
  table: string;
  minutes: number;
  dishes: { name: string; done?: boolean }[];
}
export interface DinnerServiceDashboardProps {
  place: string;
  evening: string;
  tables: DiningTable[];
  tickets: KitchenTicket[];
  /** Guests for every half hour; `now` marks the present one. */
  covers: { time: string; guests: number; now?: boolean }[];
  currency?: string;
  className?: string;
}

const STATE: Record<TableState, { name: string; box: string; dot: string }> = {
  free: { name: "Free", box: "border-dashed border-foreground/35 bg-background text-foreground", dot: "border border-dashed border-foreground/50" },
  booked: { name: "Booked", box: "border-foreground/50 bg-background text-foreground", dot: "border border-foreground/60" },
  eating: { name: "Eating", box: "border-[#2f6b5e] bg-[#2f6b5e] text-white", dot: "bg-[#2f6b5e]" },
  waiting: { name: "Waiting for food", box: "border-[#f0b429] bg-[#f0b429] text-black", dot: "bg-[#f0b429]" },
  paying: { name: "Asked for the bill", box: "border-[#d6453d] bg-[#d6453d] text-white", dot: "bg-[#d6453d]" },
};
const SIZE = { 2: "h-12 w-12 sm:h-14 sm:w-14", 4: "h-14 w-14 sm:h-[4.5rem] sm:w-[4.5rem]", 6: "h-14 w-24 sm:h-[4.5rem] sm:w-36" };

/**
 * One evening in a restaurant on one screen: who sits where, what the kitchen still owes them, and
 * when the rush comes. Press a table to see its guests and find its ticket; tick dishes off as they leave.
 */
export default function DinnerServiceDashboard({ place, evening, tables: first, tickets: given, covers, currency = "EUR", className }: DinnerServiceDashboardProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const [tables, setTables] = useState(first);
  const [tickets, setTickets] = useState(given);
  const [pick, setPick] = useState(first.find((t) => t.state === "waiting")?.id ?? first[0].id);
  const table = tables.find((t) => t.id === pick)!;
  const taken = tables.filter((t) => ["eating", "waiting", "paying"].includes(t.state));
  const most = Math.max(...covers.map((c) => c.guests));
  const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency });

  const serve = (ticket: string, dish: number) => {
    const next = tickets.map((t) => (t.id === ticket ? { ...t, dishes: t.dishes.map((d, i) => (i === dish ? { ...d, done: !d.done } : d)) } : t));
    const ready = next.find((t) => t.id === ticket && t.dishes.every((d) => d.done));
    setTickets(ready ? next.filter((t) => t !== ready) : next);
    if (ready) setTables(tables.map((t) => (t.id === ready.table ? { ...t, state: "eating" } : t)));
  };
  const step: Partial<Record<TableState, { label: string; to: Partial<DiningTable> & { state: TableState } }>> = {
    booked: { label: "Seat them", to: { state: "waiting", time: "since just now" } },
    eating: { label: "Bring the bill", to: { state: "paying" } },
    paying: { label: "Paid, clear the table", to: { state: "free", guest: undefined, time: undefined, bill: undefined } },
  };
  const next = step[table.state];

  return (
    <div className={cn("w-full bg-background text-foreground", className)}>
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 border-b px-5 py-5 sm:px-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{place}</h1>
          <p className="text-muted-foreground">{evening}</p>
        </div>
        <p className="text-muted-foreground">
          <span className="font-semibold tabular-nums text-foreground">
            {taken.length} of {tables.length}
          </span>{" "}
          tables taken, <span className="font-semibold tabular-nums text-foreground">{tickets.length}</span> {tickets.length === 1 ? "ticket" : "tickets"} in the kitchen
        </p>
      </header>
      <div className="grid lg:grid-cols-[1fr_21rem]">
        <div className="min-w-0 border-b lg:border-b-0 lg:border-r">
          <div className="relative m-4 h-[22rem] rounded-2xl bg-muted/60 sm:m-6 sm:h-[25rem]" role="group" aria-label="Floor">
            <span aria-hidden="true" className="absolute left-0 top-[38%] h-[30%] w-1.5 rounded-r bg-foreground/60" />
            <span aria-hidden="true" className="absolute left-4 top-[50%] text-xs text-muted-foreground">Door</span>
            {tables.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={t.id === pick}
                aria-label={`Table ${t.id}, ${STATE[t.state].name.toLowerCase()}, ${t.seats} seats`}
                onClick={() => setPick(t.id)}
                style={{ left: `${t.x}%`, top: `${t.y}%` }}
                className={cn("absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center border-2 text-base font-semibold tabular-nums transition-[background-color,border-color,box-shadow] duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring", SIZE[t.seats], t.round ? "rounded-full" : "rounded-xl", STATE[t.state].box, t.id === pick && "shadow-[0_0_0_3px_var(--color-background),0_0_0_6px_var(--color-foreground)]")}
              >
                {t.id}
              </button>
            ))}
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 px-5 text-sm text-muted-foreground sm:px-8">
            {Object.values(STATE).map((s) => (
              <li key={s.name} className="flex items-center gap-2">
                <span className={cn("size-3 rounded-[4px]", s.dot)} />
                {s.name}
              </li>
            ))}
          </ul>
          <div className="grid gap-6 p-5 sm:grid-cols-[1fr_1.1fr] sm:p-8">
            <section aria-live="polite" aria-labelledby={`${id}-table`}>
              <h2 id={`${id}-table`} className="text-lg font-semibold">
                Table {table.id}
              </h2>
              <p className="mt-1 text-muted-foreground">
                {table.guest ? `${table.guest}, ${table.time}.` : `Free, ${table.seats} seats.`} {table.guest && `${STATE[table.state].name}.`}
              </p>
              {table.bill !== undefined && <p className="mt-2 text-2xl font-semibold tabular-nums">{money(table.bill)}</p>}
              {next && (
                <button type="button" onClick={() => setTables(tables.map((t) => (t.id === pick ? { ...t, ...next.to } : t)))} className="mt-4 h-10 rounded-lg bg-foreground px-4 text-sm font-medium text-background transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                  {next.label}
                </button>
              )}
            </section>
            <section aria-labelledby={`${id}-covers`}>
              <h2 id={`${id}-covers`} className="text-lg font-semibold">
                Guests through the evening
              </h2>
              <ol className="mt-3 flex h-28 items-end gap-1.5">
                {covers.map((c) => (
                  <li key={c.time} className="flex h-full flex-1 flex-col items-center justify-end gap-1 text-xs tabular-nums">
                    <span className={c.now ? "font-semibold" : "text-muted-foreground"}>{c.guests}</span>
                    <motion.span initial={reduce ? false : { scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.5, ease: "easeOut" }} style={{ height: `${(c.guests / most) * 62}%` }} className={cn("w-full origin-bottom rounded-t-md", c.now ? "bg-foreground" : "bg-foreground/20")} />
                    <span className={c.now ? "font-semibold" : "text-muted-foreground"}>{c.time}</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>
        <section aria-labelledby={`${id}-kitchen`} className="min-w-0 p-5 sm:p-6">
          <h2 id={`${id}-kitchen`} className="text-lg font-semibold">
            Kitchen
          </h2>
          <ul className="mt-4 space-y-3">
            <AnimatePresence initial={false}>
              {[...tickets].sort((a, b) => b.minutes - a.minutes).map((t) => {
                const late = t.minutes >= 20;
                return (
                  <motion.li key={t.id} layout={!reduce} exit={reduce ? { opacity: 0 } : { opacity: 0, x: 60 }} transition={{ duration: 0.28 }} className={cn("rounded-xl border bg-background p-4 transition-shadow", t.table === pick && "shadow-[0_0_0_2px_var(--color-foreground)]")}>
                    <button type="button" onClick={() => setPick(t.table)} className="flex w-full items-baseline justify-between rounded text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      <span className="font-semibold">Table {t.table}</span>
                      <span className={cn("text-sm tabular-nums", late ? "font-semibold text-[#c2332b] dark:text-[#ff8f88]" : "text-muted-foreground")}>
                        {t.minutes} min{late && ", late"}
                      </span>
                    </button>
                    <ul className="mt-2">
                      {t.dishes.map((d, i) => (
                        <li key={d.name}>
                          <button type="button" role="checkbox" aria-checked={!!d.done} onClick={() => serve(t.id, i)} className="flex min-h-9 w-full items-center gap-3 rounded-md text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                            <span className={cn("grid size-5 shrink-0 place-items-center rounded-md border", d.done ? "border-foreground bg-foreground text-background" : "border-foreground/35")}>{d.done && <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />}</span>
                            <span className={cn(d.done && "text-muted-foreground line-through")}>{d.name}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
          {!tickets.length && <p className="text-muted-foreground">Every plate is out. Time for a coffee.</p>}
        </section>
      </div>
    </div>
  );
}
