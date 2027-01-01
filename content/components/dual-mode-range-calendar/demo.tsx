"use client";

import { useState } from "react";
import DualModeRangeCalendar, { type DateRange } from "@/components/ui/dual-mode-range-calendar";

const fmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

export default function Demo() {
  const [mode, setMode] = useState<"single" | "range">("range");
  const [day, setDay] = useState<Date | null>(new Date(2026, 2, 18));
  const [range, setRange] = useState<DateRange>({ from: new Date(2026, 2, 9), to: new Date(2026, 2, 14) });

  const nights = range.from && range.to ? Math.round((range.to.getTime() - range.from.getTime()) / 86400000) : 0;

  return (
    <div className="flex w-full flex-col items-center gap-4 p-4">
      <div role="tablist" aria-label="Selection mode" className="inline-flex rounded-xl border border-border bg-muted p-1 text-sm">
        {(["single", "range"] as const).map((m) => (
          <button
            key={m}
            role="tab"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={`rounded-lg px-4 py-1.5 font-medium capitalize transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              mode === m ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {m === "single" ? "Single date" : "Date range"}
          </button>
        ))}
      </div>

      {mode === "range" ? (
        <DualModeRangeCalendar
          mode="range"
          numberOfMonths={2}
          selected={range}
          onSelect={setRange}
          defaultMonth={new Date(2026, 2, 1)}
          minDate={new Date(2026, 1, 20)}
          aria-label="Choose check-in and check-out dates"
        />
      ) : (
        <DualModeRangeCalendar
          selected={day}
          onSelect={setDay}
          defaultMonth={new Date(2026, 2, 1)}
          isDateDisabled={(d) => d.getDay() === 0}
          aria-label="Choose a delivery date"
        />
      )}

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {mode === "range"
          ? range.from && range.to
            ? `Check-in ${fmt.format(range.from)} · Check-out ${fmt.format(range.to)} · ${nights} nights`
            : range.from
              ? `Check-in ${fmt.format(range.from)} · pick a check-out date`
              : "Pick your check-in date"
          : day
            ? `Delivery on ${fmt.format(day)} (no Sunday drops)`
            : "Pick a delivery day"}
      </p>
    </div>
  );
}
