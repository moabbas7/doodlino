"use client";

import { useState } from "react";
import PresetDatePicker from "@/components/ui/preset-date-picker";

export default function Demo() {
  const [date, setDate] = useState<Date | null>(null);
  return (
    <div className="flex min-h-[440px] w-full flex-col items-center gap-3 p-8">
      <p className="text-sm text-muted-foreground">When should we deliver?</p>
      <PresetDatePicker value={date} onChange={setDate} minDate={new Date()} />
    </div>
  );
}
