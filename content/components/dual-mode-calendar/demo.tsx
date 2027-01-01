"use client";

import { useState } from "react";
import { BedDouble } from "lucide-react";
import DualModeCalendar from "@/components/ui/dual-mode-calendar";

type Range = { from: Date | undefined; to?: Date };

export default function Demo() {
  const [range, setRange] = useState<Range | undefined>({
    from: new Date(2026, 5, 12),
    to: new Date(2026, 5, 16),
  });
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 5, 9));

  return (
    <div className="flex w-full justify-center p-4">
      <DualModeCalendar
        title={
          <>
            <BedDouble className="size-4 text-muted-foreground" aria-hidden />
            Casa Alba, Lisbon
          </>
        }
        defaultMode="range"
        numberOfMonths={2}
        defaultMonth={new Date(2026, 5, 1)}
        disabled={{ before: new Date(2026, 5, 3) }}
        range={range}
        onRangeChange={setRange}
        date={date}
        onDateChange={setDate}
        labels={{ single: "Day trip", from: "Check-in", to: "Check-out" }}
        onApply={() => {}}
        applyLabel="Reserve dates"
      />
    </div>
  );
}
