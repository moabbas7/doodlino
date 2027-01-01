"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CalendarDays, ChevronLeft, ChevronRight, Clock, MapPin, Plus, Trash2, Users, X } from "lucide-react";
import { useId, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type EventCategory = "conference" | "workshop" | "meetup" | "social";

export interface PlannerEvent {
  id: string;
  title: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  /** 24h time, HH:MM. */
  start: string;
  end: string;
  location: string;
  category: EventCategory;
  /** Ticket price in the planner currency. 0 means free. */
  price: number;
  attendees: number;
  capacity: number;
}

export interface AgendaEventPlannerProps {
  events?: PlannerEvent[];
  /** The date treated as "today", YYYY-MM-DD. Kept as a prop so server and client render the same. */
  today?: string;
  currency?: string;
  locale?: string;
  title?: string;
  onRegister?: (event: PlannerEvent) => void;
  onCreate?: (event: PlannerEvent) => void;
  onDelete?: (event: PlannerEvent) => void;
  className?: string;
}

const CATEGORY_STYLE: Record<EventCategory, { label: string; dot: string; pill: string }> = {
  conference: { label: "Conference", dot: "bg-indigo-500", pill: "bg-indigo-500/12 text-indigo-700 dark:text-indigo-300" },
  workshop: { label: "Workshop", dot: "bg-emerald-500", pill: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300" },
  meetup: { label: "Meetup", dot: "bg-amber-500", pill: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
  social: { label: "Social", dot: "bg-rose-500", pill: "bg-rose-500/12 text-rose-700 dark:text-rose-300" },
};
const CATEGORIES = Object.keys(CATEGORY_STYLE) as EventCategory[];

const DEFAULT_EVENTS: PlannerEvent[] = [
  { id: "e1", title: "Design Systems Summit", date: "2026-03-04", start: "09:00", end: "17:30", location: "Pier 27, San Francisco", category: "conference", price: 349, attendees: 412, capacity: 500 },
  { id: "e2", title: "Figma to Code Workshop", date: "2026-03-06", start: "14:00", end: "16:30", location: "Studio B, Mission St", category: "workshop", price: 89, attendees: 22, capacity: 30 },
  { id: "e3", title: "Frontend Friday Drinks", date: "2026-03-06", start: "18:30", end: "21:00", location: "The Grove, SoMa", category: "social", price: 0, attendees: 64, capacity: 120 },
  { id: "e4", title: "React Bay Area Meetup", date: "2026-03-10", start: "18:00", end: "20:30", location: "Lattice HQ, Floor 4", category: "meetup", price: 0, attendees: 148, capacity: 150 },
  { id: "e5", title: "Accessibility Deep Dive", date: "2026-03-12", start: "10:00", end: "12:00", location: "Online, live stream", category: "workshop", price: 49, attendees: 230, capacity: 400 },
  { id: "e6", title: "Product Leaders Breakfast", date: "2026-03-12", start: "08:00", end: "09:30", location: "Café Réveille", category: "social", price: 25, attendees: 18, capacity: 24 },
  { id: "e7", title: "Motion on the Web", date: "2026-03-17", start: "13:00", end: "17:00", location: "Gray Area, Mission", category: "workshop", price: 129, attendees: 40, capacity: 40 },
  { id: "e8", title: "Startup Demo Night", date: "2026-03-19", start: "19:00", end: "22:00", location: "Founders Hall", category: "meetup", price: 15, attendees: 210, capacity: 260 },
  { id: "e9", title: "AI in Product Conference", date: "2026-03-24", start: "09:30", end: "18:00", location: "Moscone West", category: "conference", price: 499, attendees: 1820, capacity: 2400 },
  { id: "e10", title: "Spring Rooftop Social", date: "2026-03-27", start: "17:00", end: "20:00", location: "Hotel Zephyr Roof", category: "social", price: 35, attendees: 96, capacity: 150 },
  { id: "e11", title: "TypeScript Office Hours", date: "2026-03-31", start: "12:00", end: "13:00", location: "Online", category: "meetup", price: 0, attendees: 75, capacity: 300 },
];

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const pad = (n: number) => String(n).padStart(2, "0");
const toISO = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const fromISO = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};
const addDays = (s: string, n: number) => {
  const d = fromISO(s);
  d.setUTCDate(d.getUTCDate() + n);
  return toISO(d);
};

function monthGrid(year: number, month: number) {
  const first = new Date(Date.UTC(year, month, 1));
  const offset = (first.getUTCDay() + 6) % 7; // Monday first
  const start = new Date(Date.UTC(year, month, 1 - offset));
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + i);
    return { iso: toISO(d), day: d.getUTCDate(), inMonth: d.getUTCMonth() === month };
  });
}

function fmtTime(t: string, locale: string) {
  const [h, m] = t.split(":").map(Number);
  return new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(new Date(Date.UTC(2000, 0, 1, h, m)));
}

export default function AgendaEventPlanner({
  events: initialEvents = DEFAULT_EVENTS,
  today = "2026-03-12",
  currency = "USD",
  locale = "en-US",
  title = "Events",
  onRegister,
  onCreate,
  onDelete,
  className,
}: AgendaEventPlannerProps) {
  const reduce = useReducedMotion();
  const formId = useId();
  const [events, setEvents] = useState<PlannerEvent[]>(initialEvents);
  const [selected, setSelected] = useState(today);
  const [view, setView] = useState(() => {
    const d = fromISO(today);
    return { y: d.getUTCFullYear(), m: d.getUTCMonth() };
  });
  const [filter, setFilter] = useState<Set<EventCategory>>(() => new Set(CATEGORIES));
  const [registered, setRegistered] = useState<Set<string>>(() => new Set());
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState({ title: "", start: "18:00", end: "20:00", location: "", category: "meetup" as EventCategory, price: "0", capacity: "50" });
  const gridRef = useRef<HTMLDivElement>(null);

  const money = useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }), [locale, currency]);
  const monthLabel = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(view.y, view.m, 1)));
  const dayLabel = (iso: string, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...opts, timeZone: "UTC" }).format(fromISO(iso));

  const visible = useMemo(() => events.filter((e) => filter.has(e.category)), [events, filter]);
  const byDay = useMemo(() => {
    const map = new Map<string, PlannerEvent[]>();
    for (const e of visible) {
      const list = map.get(e.date) ?? [];
      list.push(e);
      map.set(e.date, list);
    }
    for (const list of map.values()) list.sort((a, b) => a.start.localeCompare(b.start));
    return map;
  }, [visible]);

  const cells = monthGrid(view.y, view.m);
  const dayEvents = byDay.get(selected) ?? [];
  const monthPrefix = `${view.y}-${pad(view.m + 1)}`;
  const monthCount = visible.filter((e) => e.date.startsWith(monthPrefix)).length;

  const shiftMonth = (delta: number) => {
    setView((v) => {
      const d = new Date(Date.UTC(v.y, v.m + delta, 1));
      return { y: d.getUTCFullYear(), m: d.getUTCMonth() };
    });
  };

  const select = (iso: string, focus = false) => {
    setSelected(iso);
    const d = fromISO(iso);
    if (d.getUTCFullYear() !== view.y || d.getUTCMonth() !== view.m) setView({ y: d.getUTCFullYear(), m: d.getUTCMonth() });
    if (focus) {
      requestAnimationFrame(() => {
        gridRef.current?.querySelector<HTMLButtonElement>(`[data-iso="${iso}"]`)?.focus();
      });
    }
  };

  const onGridKey = (e: React.KeyboardEvent) => {
    const map: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (e.key in map) {
      e.preventDefault();
      select(addDays(selected, map[e.key]), true);
    } else if (e.key === "Home") {
      e.preventDefault();
      select(`${monthPrefix}-01`, true);
    } else if (e.key === "PageUp" || e.key === "PageDown") {
      e.preventDefault();
      const d = fromISO(selected);
      const next = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + (e.key === "PageDown" ? 1 : -1), 1));
      select(toISO(next), true);
    }
  };

  const toggleFilter = (c: EventCategory) => {
    setFilter((prev) => {
      const next = new Set(prev);
      if (next.has(c)) {
        if (next.size > 1) next.delete(c);
      } else next.add(c);
      return next;
    });
  };

  const register = (ev: PlannerEvent) => {
    const isIn = registered.has(ev.id);
    setRegistered((prev) => {
      const next = new Set(prev);
      if (isIn) next.delete(ev.id);
      else next.add(ev.id);
      return next;
    });
    setEvents((prev) => prev.map((x) => (x.id === ev.id ? { ...x, attendees: x.attendees + (isIn ? -1 : 1) } : x)));
    if (!isIn) onRegister?.(ev);
  };

  const remove = (ev: PlannerEvent) => {
    setEvents((prev) => prev.filter((x) => x.id !== ev.id));
    onDelete?.(ev);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) return;
    const ev: PlannerEvent = {
      id: `new-${events.length}-${draft.title.length}-${selected}`,
      title: draft.title.trim(),
      date: selected,
      start: draft.start,
      end: draft.end,
      location: draft.location.trim() || "To be announced",
      category: draft.category,
      price: Math.max(0, Number(draft.price) || 0),
      attendees: 0,
      capacity: Math.max(1, Number(draft.capacity) || 1),
    };
    setEvents((prev) => [...prev, ev]);
    setFilter((prev) => new Set(prev).add(ev.category));
    setCreating(false);
    setDraft((d) => ({ ...d, title: "", location: "" }));
    onCreate?.(ev);
  };

  const field =
    "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <section className={cn("w-full bg-background p-4 text-foreground sm:p-6 lg:p-8", className)} aria-label={`${title} calendar`}>
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground">
              <CalendarDays className="size-5" aria-hidden />
            </span>
            <div>
              <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
              <p className="text-sm text-muted-foreground">
                {monthCount} {monthCount === 1 ? "event" : "events"} in {monthLabel}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => select(today)}
              className="h-9 rounded-lg border border-border px-3 text-sm font-medium transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              Today
            </button>
            <div className="flex rounded-lg border border-border">
              <button type="button" aria-label="Previous month" onClick={() => shiftMonth(-1)} className="grid size-9 place-items-center rounded-l-lg transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                <ChevronLeft className="size-4" aria-hidden />
              </button>
              <button type="button" aria-label="Next month" onClick={() => shiftMonth(1)} className="grid size-9 place-items-center rounded-r-lg border-l border-border transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                <ChevronRight className="size-4" aria-hidden />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
            >
              <Plus className="size-4" aria-hidden />
              New event
            </button>
          </div>
        </header>

        {/* Filters */}
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {CATEGORIES.map((c) => {
            const on = filter.has(c);
            return (
              <button
                key={c}
                type="button"
                aria-pressed={on}
                onClick={() => toggleFilter(c)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  on ? "border-border bg-card text-foreground" : "border-dashed border-border text-muted-foreground opacity-60",
                )}
              >
                <span className={cn("size-2 rounded-full", CATEGORY_STYLE[c].dot)} aria-hidden />
                {CATEGORY_STYLE[c].label}
              </button>
            );
          })}
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_360px]">
          {/* Month grid */}
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <h3 className="font-semibold" aria-live="polite">{monthLabel}</h3>
              <p className="hidden text-xs text-muted-foreground sm:block">Arrow keys move, Page Up/Down change month</p>
            </div>
            <div className="grid grid-cols-7 border-b border-border text-center text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
              {WEEKDAYS.map((w) => (
                <div key={w} className="py-2">
                  <span className="sm:hidden">{w[0]}</span>
                  <span className="hidden sm:inline">{w}</span>
                </div>
              ))}
            </div>
            <div ref={gridRef} role="grid" aria-label={monthLabel} onKeyDown={onGridKey} className="grid grid-cols-7">
              {cells.map((cell, i) => {
                const list = byDay.get(cell.iso) ?? [];
                const isSel = cell.iso === selected;
                const isToday = cell.iso === today;
                return (
                  <div key={cell.iso} role="gridcell" className={cn("border-border", i % 7 !== 6 && "border-r", i < 35 && "border-b")}>
                    <button
                      type="button"
                      data-iso={cell.iso}
                      tabIndex={isSel ? 0 : -1}
                      aria-selected={isSel}
                      aria-current={isToday ? "date" : undefined}
                      aria-label={`${dayLabel(cell.iso, { weekday: "long", month: "long", day: "numeric" })}, ${list.length} ${list.length === 1 ? "event" : "events"}`}
                      onClick={() => select(cell.iso)}
                      className={cn(
                        "relative flex h-14 w-full flex-col items-start gap-1 p-1.5 text-left transition-colors outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:h-24 sm:p-2",
                        cell.inMonth ? "hover:bg-muted/60" : "bg-muted/30 text-muted-foreground/60 hover:bg-muted/50",
                        isSel && "bg-muted",
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-6 place-items-center rounded-full text-xs font-medium tabular-nums",
                          isToday && "bg-primary text-primary-foreground",
                          isSel && !isToday && "ring-1 ring-foreground/40",
                        )}
                      >
                        {cell.day}
                      </span>
                      <span className="flex gap-0.5 sm:hidden" aria-hidden>
                        {list.slice(0, 3).map((e) => (
                          <span key={e.id} className={cn("size-1.5 rounded-full", CATEGORY_STYLE[e.category].dot)} />
                        ))}
                      </span>
                      <span className="hidden w-full flex-col gap-0.5 sm:flex" aria-hidden>
                        {list.slice(0, 2).map((e) => (
                          <span key={e.id} className={cn("truncate rounded px-1.5 py-0.5 text-[10px] font-medium", CATEGORY_STYLE[e.category].pill)}>
                            {e.title}
                          </span>
                        ))}
                        {list.length > 2 && <span className="px-1 text-[10px] text-muted-foreground">+{list.length - 2} more</span>}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Day panel */}
          <aside className="flex min-h-[320px] flex-col rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5" aria-label="Selected day">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{dayLabel(selected, { weekday: "long" })}</p>
                <h3 className="text-lg font-semibold">{dayLabel(selected, { month: "long", day: "numeric", year: "numeric" })}</h3>
              </div>
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground tabular-nums">{dayEvents.length}</span>
            </div>

            <AnimatePresence initial={false} mode="wait">
              {creating ? (
                <motion.form
                  key="form"
                  onSubmit={submit}
                  initial={reduce ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -8 }}
                  className="mt-4 space-y-3"
                  aria-label="New event"
                  onKeyDown={(e) => e.key === "Escape" && setCreating(false)}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">New event on this day</p>
                    <button type="button" aria-label="Cancel new event" onClick={() => setCreating(false)} className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                      <X className="size-4" aria-hidden />
                    </button>
                  </div>
                  <label className="block space-y-1 text-xs font-medium text-muted-foreground" htmlFor={`${formId}-t`}>
                    Title
                    <input id={`${formId}-t`} autoFocus required value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="Team offsite planning" className={field} />
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="block space-y-1 text-xs font-medium text-muted-foreground">
                      Starts
                      <input type="time" value={draft.start} onChange={(e) => setDraft({ ...draft, start: e.target.value })} className={field} />
                    </label>
                    <label className="block space-y-1 text-xs font-medium text-muted-foreground">
                      Ends
                      <input type="time" value={draft.end} onChange={(e) => setDraft({ ...draft, end: e.target.value })} className={field} />
                    </label>
                  </div>
                  <label className="block space-y-1 text-xs font-medium text-muted-foreground">
                    Location
                    <input value={draft.location} onChange={(e) => setDraft({ ...draft, location: e.target.value })} placeholder="Room 3A or online" className={field} />
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <label className="col-span-3 block space-y-1 text-xs font-medium text-muted-foreground sm:col-span-1">
                      Type
                      <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as EventCategory })} className={field}>
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>{CATEGORY_STYLE[c].label}</option>
                        ))}
                      </select>
                    </label>
                    <label className="col-span-3 block space-y-1 text-xs font-medium text-muted-foreground sm:col-span-1">
                      Price
                      <input type="number" min={0} inputMode="numeric" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} className={field} />
                    </label>
                    <label className="col-span-3 block space-y-1 text-xs font-medium text-muted-foreground sm:col-span-1">
                      Seats
                      <input type="number" min={1} inputMode="numeric" value={draft.capacity} onChange={(e) => setDraft({ ...draft, capacity: e.target.value })} className={field} />
                    </label>
                  </div>
                  <button type="submit" className="h-10 w-full rounded-lg bg-primary text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none">
                    Add event
                  </button>
                </motion.form>
              ) : (
                <motion.ul
                  key={selected}
                  initial={reduce ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="mt-4 flex flex-1 flex-col gap-3"
                >
                  {dayEvents.length === 0 && (
                    <li className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border p-6 text-center">
                      <p className="text-sm font-medium">Nothing planned</p>
                      <p className="mt-1 text-xs text-muted-foreground">Pick another day or add an event here.</p>
                      <button type="button" onClick={() => setCreating(true)} className="mt-3 inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                        <Plus className="size-3.5" aria-hidden /> Add event
                      </button>
                    </li>
                  )}
                  {dayEvents.map((ev) => {
                    const full = ev.attendees >= ev.capacity;
                    const isIn = registered.has(ev.id);
                    const pct = Math.min(100, Math.round((ev.attendees / ev.capacity) * 100));
                    return (
                      <li key={ev.id} className="rounded-xl border border-border bg-background p-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className={cn("inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase", CATEGORY_STYLE[ev.category].pill)}>
                              {CATEGORY_STYLE[ev.category].label}
                            </span>
                            <h4 className="mt-1.5 text-sm leading-snug font-semibold">{ev.title}</h4>
                          </div>
                          <button type="button" aria-label={`Delete ${ev.title}`} onClick={() => remove(ev)} className="grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-destructive focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                            <Trash2 className="size-3.5" aria-hidden />
                          </button>
                        </div>
                        <dl className="mt-2 space-y-1 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1.5">
                            <dt><Clock className="size-3.5" aria-label="Time" /></dt>
                            <dd>{fmtTime(ev.start, locale)} to {fmtTime(ev.end, locale)}</dd>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <dt><MapPin className="size-3.5" aria-label="Location" /></dt>
                            <dd className="truncate">{ev.location}</dd>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <dt><Users className="size-3.5" aria-label="Attendance" /></dt>
                            <dd className="tabular-nums">{ev.attendees.toLocaleString(locale)} of {ev.capacity.toLocaleString(locale)} going</dd>
                          </div>
                        </dl>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
                          <div className={cn("h-full rounded-full transition-[width] duration-500", full ? "bg-destructive" : "bg-foreground/70")} style={{ width: `${pct}%` }} />
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold tabular-nums">{ev.price === 0 ? "Free" : money.format(ev.price)}</span>
                          <button
                            type="button"
                            disabled={full && !isIn}
                            aria-pressed={isIn}
                            onClick={() => register(ev)}
                            className={cn(
                              "h-8 rounded-lg px-3 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
                              isIn ? "border border-border bg-muted text-foreground" : "bg-primary text-primary-foreground hover:opacity-90",
                            )}
                          >
                            {isIn ? "Registered ✓" : full ? "Sold out" : ev.price === 0 ? "RSVP" : "Get ticket"}
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </motion.ul>
              )}
            </AnimatePresence>
          </aside>
        </div>
      </div>
    </section>
  );
}
