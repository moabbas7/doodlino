"use client";

import { ChevronLeft, ChevronRight, ChevronDown, ChevronUp, CalendarDays, MoveRight } from "lucide-react";
import { useCallback, useState, type ReactNode } from "react";
import { DayPicker, type ChevronProps, type DateRange, type Matcher } from "react-day-picker";
import { cn } from "@/lib/utils";

export type CalendarMode = "single" | "range";

export interface DualModeCalendarProps {
  /** Controlled mode. Leave out to let the built-in switch manage it. */
  mode?: CalendarMode;
  defaultMode?: CalendarMode;
  onModeChange?: (mode: CalendarMode) => void;
  /** Controlled single date. */
  date?: Date;
  defaultDate?: Date;
  onDateChange?: (date: Date | undefined) => void;
  /** Controlled date range. */
  range?: DateRange;
  defaultRange?: DateRange;
  onRangeChange?: (range: DateRange | undefined) => void;
  /** Show the Single / Range switch at the top. */
  showModeSwitch?: boolean;
  /** How many months to show side by side (they stack on small screens). */
  numberOfMonths?: number;
  /** Month shown first. Defaults to the selected date, or the current month. */
  defaultMonth?: Date;
  /** Days that can't be picked, e.g. `{ before: someDate }` or a list of dates. */
  disabled?: Matcher | Matcher[];
  /** Labels for the two summary fields. */
  labels?: { single?: string; from?: string; to?: string };
  /** BCP 47 locale for date formatting. */
  locale?: string;
  /** Optional heading shown above the calendar. */
  title?: ReactNode;
  /** Called by the confirm button. Hide the footer buttons by leaving this out. */
  onApply?: (value: { mode: CalendarMode; date?: Date; range?: DateRange }) => void;
  applyLabel?: string;
  className?: string;
}

function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (v: T) => void) {
  const [inner, setInner] = useState<T>(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : inner;
  const set = useCallback(
    (next: T) => {
      if (!controlled) setInner(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [current, set] as const;
}

function CalendarChevron({ orientation, className }: ChevronProps) {
  const Icon =
    orientation === "left" ? ChevronLeft : orientation === "up" ? ChevronUp : orientation === "down" ? ChevronDown : ChevronRight;
  return <Icon className={cn("size-4", className)} aria-hidden />;
}

const DAY_MS = 86_400_000;

const CLASS_NAMES = {
  root: "w-fit",
  months: "relative flex flex-col gap-6 sm:flex-row sm:gap-8",
  month: "flex flex-col",
  month_caption: "flex h-9 items-center justify-center",
  caption_label: "text-sm font-semibold tracking-tight",
  nav: "absolute inset-x-0 top-0 z-20 flex items-center justify-between",
  button_previous:
    "grid size-9 place-items-center rounded-full border border-border bg-background text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40",
  button_next:
    "grid size-9 place-items-center rounded-full border border-border bg-background text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40",
  month_grid: "mt-3 border-collapse",
  weekdays: "flex",
  weekday: "w-10 pb-1 text-center text-[11px] font-medium tracking-wide text-muted-foreground uppercase",
  weeks: "",
  week: "mt-1 flex",
  day: "relative size-10 p-0 text-center text-sm",
  day_button:
    "relative z-10 inline-flex size-10 items-center justify-center rounded-full font-normal tabular-nums transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:pointer-events-none",
  selected:
    "[&>button]:bg-primary [&>button]:font-medium [&>button]:text-primary-foreground [&>button]:hover:bg-primary [&>button]:hover:text-primary-foreground",
  range_start: "rounded-l-full bg-accent",
  range_end: "rounded-r-full bg-accent",
  range_middle:
    "rounded-none bg-accent [&>button]:bg-transparent! [&>button]:font-normal! [&>button]:text-accent-foreground! [&>button]:hover:bg-background/60!",
  today: "[&>button]:ring-1 [&>button]:ring-border [&>button]:ring-inset",
  outside: "text-muted-foreground/50",
  disabled: "text-muted-foreground/40 [&>button]:line-through",
  hidden: "invisible",
};

/**
 * A calendar card built on react-day-picker that switches between picking one day and
 * picking a range, with a summary of the selection and optional clear / apply actions.
 */
export default function DualModeCalendar({
  mode: modeProp,
  defaultMode = "single",
  onModeChange,
  date: dateProp,
  defaultDate,
  onDateChange,
  range: rangeProp,
  defaultRange,
  onRangeChange,
  showModeSwitch = true,
  numberOfMonths = 1,
  defaultMonth,
  disabled,
  labels,
  locale = "en-US",
  title,
  onApply,
  applyLabel = "Apply",
  className,
}: DualModeCalendarProps) {
  const [mode, setMode] = useControllable<CalendarMode>(modeProp, defaultMode, onModeChange);
  const [date, setDate] = useControllable<Date | undefined>(dateProp, defaultDate, onDateChange);
  const [range, setRange] = useControllable<DateRange | undefined>(rangeProp, defaultRange, onRangeChange);

  const fmt = new Intl.DateTimeFormat(locale, { weekday: "short", month: "short", day: "numeric" });
  const show = (d?: Date) => (d ? fmt.format(d) : "Add date");
  const nights = range?.from && range?.to ? Math.round((range.to.getTime() - range.from.getTime()) / DAY_MS) : 0;
  const hasValue = mode === "single" ? !!date : !!range?.from;

  const firstMonth = defaultMonth ?? (mode === "single" ? date : range?.from);

  const common = {
    numberOfMonths,
    defaultMonth: firstMonth,
    disabled,
    showOutsideDays: numberOfMonths === 1,
    classNames: CLASS_NAMES,
    components: { Chevron: CalendarChevron },
  };

  const modes: { id: CalendarMode; label: string }[] = [
    { id: "single", label: "Single date" },
    { id: "range", label: "Date range" },
  ];

  return (
    <div
      className={cn(
        "w-full max-w-fit rounded-3xl border border-border bg-card p-4 text-card-foreground shadow-[0_20px_50px_-30px_rgba(0,0,0,0.35)] sm:p-5",
        className,
      )}
    >
      {(title || showModeSwitch) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {title && <div className="flex items-center gap-2 text-sm font-semibold">{title}</div>}
          {showModeSwitch && (
            <div role="group" aria-label="Selection mode" className="inline-flex rounded-full border border-border bg-muted p-1">
              {modes.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={mode === m.id}
                  onClick={() => setMode(m.id)}
                  className={cn(
                    "h-8 rounded-full px-3.5 text-xs font-medium transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    mode === m.id ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="flex justify-center">
        {mode === "single" ? (
          <DayPicker {...common} mode="single" selected={date} onSelect={setDate} />
        ) : (
          <DayPicker {...common} mode="range" selected={range} onSelect={setRange} />
        )}
      </div>

      <div className="mt-4 border-t border-border pt-4">
        <div aria-live="polite" className="flex items-stretch gap-2">
          {mode === "single" ? (
            <div className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-border bg-background px-3.5 py-2.5">
              <CalendarDays className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-muted-foreground">{labels?.single ?? "Date"}</p>
                <p className={cn("truncate text-sm font-medium", !date && "text-muted-foreground")}>{show(date)}</p>
              </div>
            </div>
          ) : (
            <>
              <div className="min-w-0 flex-1 rounded-2xl border border-border bg-background px-3.5 py-2.5">
                <p className="text-[11px] font-medium text-muted-foreground">{labels?.from ?? "Start"}</p>
                <p className={cn("truncate text-sm font-medium", !range?.from && "text-muted-foreground")}>{show(range?.from)}</p>
              </div>
              <span className="grid shrink-0 place-items-center text-muted-foreground">
                <MoveRight className="size-4" aria-hidden />
              </span>
              <div className="min-w-0 flex-1 rounded-2xl border border-border bg-background px-3.5 py-2.5">
                <p className="text-[11px] font-medium text-muted-foreground">{labels?.to ?? "End"}</p>
                <p className={cn("truncate text-sm font-medium", !range?.to && "text-muted-foreground")}>{show(range?.to)}</p>
              </div>
            </>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            {mode === "range"
              ? nights > 0
                ? `${nights} night${nights === 1 ? "" : "s"} selected`
                : range?.from
                  ? "Now pick an end date"
                  : "Pick a start date"
              : date
                ? "Tap another day to change it"
                : "Pick a day"}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!hasValue}
              onClick={() => (mode === "single" ? setDate(undefined) : setRange(undefined))}
              className="h-9 rounded-full px-4 text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"
            >
              Clear
            </button>
            {onApply && (
              <button
                type="button"
                disabled={mode === "single" ? !date : !(range?.from && range?.to)}
                onClick={() => onApply(mode === "single" ? { mode, date } : { mode, range })}
                className="h-9 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-all outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40"
              >
                {applyLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
