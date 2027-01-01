"use client";

import { useState } from "react";
import { type DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar-range-select-utils/calendar";

const CustomRangeSelectDemo = () => {
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(2026, 5, 4),
    to: new Date(2026, 5, 17),
  });

  return (
    <>
      <Calendar
        mode="range"
        defaultMonth={dateRange?.from}
        selected={dateRange}
        onSelect={setDateRange}
        className="rounded-md border"
        classNames={{
          day: "h-9 w-9 p-0 text-center text-sm first:rounded-l-full last:rounded-r-full",
          day_button:
            "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-sm outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-blue-500",
          selected: "",
          range_start:
            "rounded-l-full bg-blue-500/15 [&>button]:bg-blue-600 [&>button]:text-white [&>button]:hover:bg-blue-600",
          range_middle: "bg-blue-500/15 [&>button]:hover:bg-blue-500/20",
          range_end: "rounded-r-full bg-blue-500/15 [&>button]:bg-blue-600 [&>button]:text-white [&>button]:hover:bg-blue-600",
          today: "[&>button]:font-bold",
          outside: "text-muted-foreground",
        }}
      />
    </>
  );
};

export default CustomRangeSelectDemo;
