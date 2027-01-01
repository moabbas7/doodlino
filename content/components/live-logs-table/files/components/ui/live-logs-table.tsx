"use client";

import { Fragment, useId, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronRight, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export type LogLevel = "info" | "warn" | "error" | "debug";

export interface LogEntry {
  id: string;
  /** ISO time. */
  time: string;
  level: LogLevel;
  service: string;
  message: string;
  status?: number;
  durationMs?: number;
  /** Extra fields shown when the row is opened. */
  meta?: Record<string, string | number | boolean>;
}

export interface LiveLogsTableProps {
  logs: LogEntry[];
  title?: string;
  className?: string;
}

const LEVELS: LogLevel[] = ["error", "warn", "info", "debug"];
const DOT: Record<LogLevel, string> = { error: "bg-destructive", warn: "bg-amber-500", info: "bg-sky-500", debug: "bg-muted-foreground" };
const clock = new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: "UTC" });

/**
 * An observability log panel: level chips with counts, a service picker and search, and rows
 * that open to show their fields. Filtering animates rows in and out; it scrolls sideways on phones.
 */
export default function LiveLogsTable({ logs, title = "Logs", className }: LiveLogsTableProps) {
  const [levels, setLevels] = useState<Set<LogLevel>>(new Set(LEVELS));
  const [service, setService] = useState("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const id = useId();

  const services = useMemo(() => [...new Set(logs.map((l) => l.service))].sort(), [logs]);
  const counts = useMemo(() => Object.fromEntries(LEVELS.map((l) => [l, logs.filter((x) => x.level === l).length])) as Record<LogLevel, number>, [logs]);
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return logs.filter((l) => levels.has(l.level) && (service === "all" || l.service === service) && (!s || `${l.message} ${l.service} ${l.status ?? ""}`.toLowerCase().includes(s)));
  }, [logs, levels, service, q]);

  const toggleLevel = (l: LogLevel) =>
    setLevels((cur) => {
      const n = new Set(cur);
      if (n.has(l) && n.size > 1) n.delete(l);
      else n.add(l);
      return n;
    });

  return (
    <section aria-labelledby={`${id}-t`} className={cn("w-full overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-sm", className)}>
      <div className="flex flex-wrap items-center gap-2 border-b p-3">
        <h2 id={`${id}-t`} className="mr-2 text-sm font-semibold">{title}</h2>
        <div role="group" aria-label="Levels" className="flex flex-wrap gap-1">
          {LEVELS.map((l) => {
            const on = levels.has(l);
            return (
              <button key={l} type="button" aria-pressed={on} onClick={() => toggleLevel(l)} className={cn("inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", on ? "border-border bg-background" : "border-transparent text-muted-foreground opacity-60")}>
                <span className={cn("size-1.5 rounded-full", DOT[l])} aria-hidden="true" />
                {l}
                <span className="tabular-nums text-muted-foreground">{counts[l]}</span>
              </button>
            );
          })}
        </div>
        <label htmlFor={`${id}-svc`} className="sr-only">Service</label>
        <select id={`${id}-svc`} value={service} onChange={(e) => setService(e.target.value)} className="h-8 rounded-lg border border-input bg-background px-2 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <option value="all">All services</option>
          {services.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <div className="relative ml-auto min-w-44 flex-1 sm:max-w-64">
          <label htmlFor={`${id}-q`} className="sr-only">Search logs</label>
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input id={`${id}-q`} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search messages…" className="h-8 w-full rounded-lg border border-input bg-background pl-8 pr-2 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        </div>
      </div>
      <div className="max-h-[440px] overflow-auto">
        <table className="w-full min-w-[640px] border-collapse font-mono text-xs">
          <caption className="sr-only">{shown.length} log lines</caption>
          <thead className="sticky top-0 z-10 bg-card text-left text-[11px] uppercase tracking-wider text-muted-foreground">
            <tr className="border-b">
              <th scope="col" className="w-8 py-2 pl-3"><span className="sr-only">Details</span></th>
              <th scope="col" className="py-2 pr-3 font-medium">Time (UTC)</th>
              <th scope="col" className="py-2 pr-3 font-medium">Level</th>
              <th scope="col" className="py-2 pr-3 font-medium">Service</th>
              <th scope="col" className="py-2 pr-3 font-medium">Message</th>
              <th scope="col" className="py-2 pr-3 text-right font-medium">Status</th>
              <th scope="col" className="py-2 pr-3 text-right font-medium">Duration</th>
            </tr>
          </thead>
          <tbody>
              {shown.map((l) => {
                const isOpen = open === l.id;
                return (
                  <Fragment key={l.id}>
                    <motion.tr
                      layout={!reduce}
                      initial={reduce ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className={cn("border-b border-border/60 transition-colors hover:bg-muted/50", isOpen && "bg-muted/50", l.level === "error" && "bg-destructive/[0.04]")}
                    >
                      <td className="py-1.5 pl-3">
                        <button type="button" onClick={() => setOpen(isOpen ? null : l.id)} aria-expanded={isOpen} aria-label={`Details for ${l.message}`} className="grid size-5 place-items-center rounded text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                          <ChevronRight className={cn("size-3.5 transition-transform", isOpen && "rotate-90")} aria-hidden="true" />
                        </button>
                      </td>
                      <td className="whitespace-nowrap py-1.5 pr-3 tabular-nums text-muted-foreground"><time dateTime={l.time}>{clock.format(new Date(l.time))}</time></td>
                      <td className="py-1.5 pr-3"><span className="inline-flex items-center gap-1.5 capitalize"><span className={cn("size-1.5 rounded-full", DOT[l.level])} aria-hidden="true" />{l.level}</span></td>
                      <td className="whitespace-nowrap py-1.5 pr-3">{l.service}</td>
                      <td className="max-w-[28rem] truncate py-1.5 pr-3">{l.message}</td>
                      <td className={cn("py-1.5 pr-3 text-right tabular-nums", (l.status ?? 0) >= 500 ? "text-destructive" : (l.status ?? 0) >= 400 ? "text-amber-600 dark:text-amber-400" : "")}>{l.status ?? "–"}</td>
                      <td className="py-1.5 pr-3 text-right tabular-nums text-muted-foreground">{l.durationMs !== undefined ? `${l.durationMs} ms` : "–"}</td>
                    </motion.tr>
                    {isOpen && (
                      <tr className="border-b bg-muted/30">
                        <td />
                        <td colSpan={6} className="py-3 pr-3">
                          <p className="whitespace-pre-wrap break-words">{l.message}</p>
                          {l.meta && (
                            <dl className="mt-2 grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1 text-muted-foreground">
                              {Object.entries(l.meta).map(([k, v]) => (
                                <Fragment key={k}><dt>{k}</dt><dd className="text-foreground">{String(v)}</dd></Fragment>
                              ))}
                            </dl>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            {shown.length === 0 && (
              <tr><td colSpan={7} className="py-12 text-center font-sans text-sm text-muted-foreground">No log lines match. Clear the search or turn a level back on.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
