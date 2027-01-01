"use client";

import { useState } from "react";
import DayNightThemeSwitch, { type ThemeMode } from "@/components/ui/day-night-theme-switch";

export default function Demo() {
  const [reader, setReader] = useState<ThemeMode>("dark");

  return (
    <div className="flex w-full max-w-md flex-col gap-4 p-6">
      <div className="flex items-center justify-between rounded-2xl border border-border bg-card p-5 shadow-sm">
        <div>
          <p className="text-sm font-semibold text-card-foreground">Appearance</p>
          <p className="mt-0.5 text-xs text-muted-foreground">Switch the whole site between day and night.</p>
        </div>
        <DayNightThemeSwitch label="Toggle site dark mode" />
      </div>
      <div className="flex items-center justify-between rounded-2xl border border-border bg-card p-5 shadow-sm">
        <div>
          <p className="text-sm font-semibold text-card-foreground">Reader view</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Controlled example: now in <span className="font-medium text-foreground">{reader}</span> mode.
          </p>
        </div>
        <DayNightThemeSwitch size="sm" theme={reader} onThemeChange={setReader} label="Reader view dark mode" />
      </div>
      <div className="flex items-center justify-center gap-6 pt-2">
        <DayNightThemeSwitch size="lg" theme={reader} onThemeChange={setReader} label="Reader view dark mode, large" />
      </div>
    </div>
  );
}
