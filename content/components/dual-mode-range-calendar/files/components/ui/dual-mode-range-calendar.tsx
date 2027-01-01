"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export type DateRange = { from: Date | null; to: Date | null };

type BaseProps = {
  /** Month shown first when nothing is selected. Defaults to the current month. */
  defaultMonth?: Date;
  /** 0 = Sunday, 1 = Monday. */
  weekStartsOn?: 0 | 1;
  /** Dates before this cannot be picked. */
  minDate?: Date;
  /** Dates after this cannot be picked. */
  maxDate?: Date;
  /** Return true to disable a day. */
  isDateDisabled?: (date: Date) => boolean;
  /** Number of months side by side (1 or 2). Two months stack on small screens. */
  numberOfMonths?: 1 | 2;
  locale?: string;
  className?: string;
  "aria-label"?: string;
};

export type DualModeRangeCalendarProps = BaseProps &
  (
    | { mode?: "single"; selected?: Date | null; defaultSelected?: Date | null; onSelect?: (date: Date | null) => void }
    | { mode: "range"; selected?: DateRange; defaultSelected?: DateRange; onSelect?: (range: DateRange) => void }
  );

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addMonths = (d: Date, n: number) => {
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(d.getDate(), last));
};
const sameDay = (a: Date | null | undefined, b: Date | null | undefined) =>
  !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const sameMonth = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
const keyOf = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

function todayKey() {
  return keyOf(new Date());
}
const noopSubscribe = () => () => {};

function parseKey(key: string | null) {
  if (!key) return null;
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function buildWeeks(month: Date, weekStartsOn: 0 | 1) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const offset = (first.getDay() - weekStartsOn + 7) % 7;
  const start = addDays(first, -offset);
  return Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d)));
}

export default function DualModeRangeCalendar(props: DualModeRangeCalendarProps) {
  const {
    defaultMonth,
    weekStartsOn = 1,
    minDate,
    maxDate,
    isDateDisabled,
    numberOfMonths = 1,
    locale = "en-US",
    className,
  } = props;
  const isRange = props.mode === "range";
  const titleId = useId();

  const today = parseKey(useSyncExternalStore(noopSubscribe, todayKey, () => null));

  // Selection: controlled when `selected` is passed, otherwise internal.
  const [innerSingle, setInnerSingle] = useState<Date | null>(
    props.mode !== "range" ? (props.defaultSelected ?? null) : null,
  );
  const [innerRange, setInnerRange] = useState<DateRange>(
    props.mode === "range" ? (props.defaultSelected ?? { from: null, to: null }) : { from: null, to: null },
  );
  const single = props.mode !== "range" ? (props.selected !== undefined ? props.selected : innerSingle) : null;
  const range = props.mode === "range" ? (props.selected ?? innerRange) : { from: null, to: null };

  const anchor = isRange ? range.from : single;
  const [viewMonth, setViewMonth] = useState<Date | null>(() => {
    const base = anchor ?? defaultMonth;
    return base ? new Date(base.getFullYear(), base.getMonth(), 1) : null;
  });
  const fallback = useMemo(() => new Date(2026, 0, 1), []);
  const month = viewMonth ?? (today ? new Date(today.getFullYear(), today.getMonth(), 1) : fallback);

  const [focusDate, setFocusDate] = useState<Date | null>(null);
  const [hovered, setHovered] = useState<Date | null>(null);
  const [shouldFocus, setShouldFocus] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);

  const months = Array.from({ length: numberOfMonths }, (_, i) => addMonths(month, i));
  const lastMonth = months[months.length - 1];

  const disabled = (d: Date) =>
    (!!minDate && d < startOfDay(minDate)) || (!!maxDate && d > startOfDay(maxDate)) || !!isDateDisabled?.(d);

  // The roving tab stop: the focused date, else the selection, else today, else the 1st.
  const inView = (d: Date | null) => !!d && months.some((m) => sameMonth(m, d));
  const tabStop =
    (inView(focusDate) && focusDate) ||
    (inView(anchor) && anchor) ||
    (inView(today) && today) ||
    new Date(month.getFullYear(), month.getMonth(), 1);

  const tabStopKey = keyOf(tabStop);
  useEffect(() => {
    if (!shouldFocus || !gridRef.current) return;
    const el = gridRef.current.querySelector<HTMLButtonElement>(`[data-day="${tabStopKey}"]`);
    el?.focus();
  }, [shouldFocus, tabStopKey]);

  function select(d: Date) {
    if (disabled(d)) return;
    if (props.mode === "range") {
      let next: DateRange;
      if (!range.from || range.to) next = { from: d, to: null };
      else if (d < range.from) next = { from: d, to: range.from };
      else next = { from: range.from, to: d };
      if (props.selected === undefined) setInnerRange(next);
      props.onSelect?.(next);
    } else {
      const next = sameDay(single, d) ? null : d;
      if (props.selected === undefined) setInnerSingle(next);
      props.onSelect?.(next);
    }
    setFocusDate(d);
  }

  function moveFocus(next: Date) {
    setFocusDate(next);
    setShouldFocus(true);
    if (next < month) setViewMonth(new Date(next.getFullYear(), next.getMonth(), 1));
    else if (next > new Date(lastMonth.getFullYear(), lastMonth.getMonth() + 1, 0))
      setViewMonth(new Date(next.getFullYear(), next.getMonth() - (numberOfMonths - 1), 1));
  }

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>, d: Date) {
    const dow = (d.getDay() - weekStartsOn + 7) % 7;
    const map: Record<string, () => Date> = {
      ArrowLeft: () => addDays(d, -1),
      ArrowRight: () => addDays(d, 1),
      ArrowUp: () => addDays(d, -7),
      ArrowDown: () => addDays(d, 7),
      Home: () => addDays(d, -dow),
      End: () => addDays(d, 6 - dow),
      PageUp: () => (e.shiftKey ? addMonths(d, -12) : addMonths(d, -1)),
      PageDown: () => (e.shiftKey ? addMonths(d, 12) : addMonths(d, 1)),
    };
    const fn = map[e.key];
    if (fn) {
      e.preventDefault();
      moveFocus(fn());
    }
  }

  const step = (n: number) => {
    setShouldFocus(false);
    setViewMonth(addMonths(month, n));
  };

  // Range preview while picking the end date.
  const previewEnd = isRange && range.from && !range.to ? (hovered ?? focusDate) : null;
  const [rStart, rEnd] = (() => {
    if (!isRange || !range.from) return [null, null] as const;
    const end = range.to ?? previewEnd;
    if (!end) return [range.from, range.from] as const;
    return end < range.from ? ([end, range.from] as const) : ([range.from, end] as const);
  })();

  const monthFmt = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
  const dayFmt = new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  const weekdayFmt = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const weekdays = Array.from({ length: 7 }, (_, i) => addDays(new Date(2024, 0, 7), i + weekStartsOn)); // Jan 7 2024 is a Sunday

  const prevDisabled = !!minDate && addMonths(month, -1) < new Date(minDate.getFullYear(), minDate.getMonth(), 1);
  const nextDisabled = !!maxDate && addMonths(lastMonth, 1) > new Date(maxDate.getFullYear(), maxDate.getMonth(), 1);

  const navBtn =
    "inline-flex size-8 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40";

  return (
    <div
      ref={gridRef}
      role="group"
      aria-label={props["aria-label"] ?? (isRange ? "Choose a date range" : "Choose a date")}
      onMouseLeave={() => setHovered(null)}
      className={cn(
        "inline-block w-full max-w-fit rounded-2xl border border-border bg-card p-3 text-card-foreground shadow-sm sm:p-4",
        className,
      )}
    >
      <div className={cn("flex flex-col gap-6", numberOfMonths === 2 && "md:flex-row")}>
        {months.map((m, mi) => {
          const weeks = buildWeeks(m, weekStartsOn);
          const label = monthFmt.format(m);
          return (
            <div key={keyOf(m)} className="w-full min-w-0">
              <div className="mb-3 flex h-8 items-center justify-between gap-2">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() => step(-1)}
                  disabled={prevDisabled}
                  className={cn(navBtn, mi !== 0 && "invisible")}
                  tabIndex={mi !== 0 ? -1 : undefined}
                >
                  <ChevronLeft className="size-4" aria-hidden />
                </button>
                <h3 id={`${titleId}-${mi}`} aria-live="polite" className="text-sm font-semibold tracking-tight">
                  {label}
                </h3>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() => step(1)}
                  disabled={nextDisabled}
                  className={cn(navBtn, mi !== months.length - 1 && "invisible")}
                  tabIndex={mi !== months.length - 1 ? -1 : undefined}
                >
                  <ChevronRight className="size-4" aria-hidden />
                </button>
              </div>
              <table role="grid" aria-labelledby={`${titleId}-${mi}`} className="w-full border-collapse">
                <thead>
                  <tr>
                    {weekdays.map((w) => (
                      <th
                        key={w.getDay()}
                        scope="col"
                        abbr={new Intl.DateTimeFormat(locale, { weekday: "long" }).format(w)}
                        className="pb-1.5 text-[0.7rem] font-medium tracking-wide text-muted-foreground uppercase"
                      >
                        {weekdayFmt.format(w).slice(0, 2)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {weeks.map((week, wi) => (
                    <tr key={wi}>
                      {week.map((d) => {
                        const outside = !sameMonth(d, m);
                        if (outside) return <td key={keyOf(d)} className="p-0" aria-hidden />;
                        const isDisabled = disabled(d);
                        const isToday = sameDay(d, today);
                        const isStart = isRange ? sameDay(d, rStart) : false;
                        const isEnd = isRange ? sameDay(d, rEnd) : false;
                        const inRange = isRange && !!rStart && !!rEnd && d > rStart && d < rEnd;
                        const isSelected = isRange ? isStart || isEnd : sameDay(d, single);
                        const committed = !isRange || !!range.to || (isStart && isEnd);
                        const col = (d.getDay() - weekStartsOn + 7) % 7;
                        const hasSpan = isRange && rStart && rEnd && !sameDay(rStart, rEnd);
                        return (
                          <td
                            key={keyOf(d)}
                            className={cn(
                              "relative p-0 text-center",
                              hasSpan && (inRange || isStart || isEnd) && "bg-muted",
                              hasSpan && isStart && "rounded-l-lg",
                              hasSpan && isEnd && "rounded-r-lg",
                              hasSpan && inRange && col === 0 && "rounded-l-lg",
                              hasSpan && inRange && col === 6 && "rounded-r-lg",
                              !committed && hasSpan && "bg-muted/60",
                            )}
                            aria-selected={isSelected || inRange || undefined}
                          >
                            <button
                              type="button"
                              data-day={keyOf(d)}
                              tabIndex={sameDay(d, tabStop) ? 0 : -1}
                              disabled={isDisabled}
                              aria-label={dayFmt.format(d)}
                              aria-pressed={isSelected}
                              aria-current={isToday ? "date" : undefined}
                              onClick={() => select(d)}
                              onKeyDown={(e) => onKeyDown(e, d)}
                              onFocus={() => setFocusDate(d)}
                              onMouseEnter={() => setHovered(d)}
                              className={cn(
                                "relative mx-auto flex size-9 items-center justify-center rounded-lg text-sm tabular-nums transition-colors outline-none sm:size-10",
                                "hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card",
                                "disabled:pointer-events-none disabled:text-muted-foreground/40 disabled:line-through",
                                inRange && "hover:bg-background/70",
                                isSelected && "bg-primary font-semibold text-primary-foreground hover:bg-primary hover:text-primary-foreground",
                                isToday && !isSelected && "font-semibold text-foreground",
                              )}
                            >
                              {d.getDate()}
                              {isToday && (
                                <span
                                  aria-hidden
                                  className={cn(
                                    "absolute bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full",
                                    isSelected ? "bg-primary-foreground" : "bg-primary",
                                  )}
                                />
                              )}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>
    </div>
  );
}
