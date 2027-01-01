"use client";

import ThemeRevealToggle from "@/components/ui/theme-reveal-toggle";

export default function Demo() {
  return (
    <div className="flex flex-col items-center gap-6 p-6 text-center">
      <ThemeRevealToggle />
      <div className="max-w-xs">
        <p className="font-semibold">Tap the button</p>
        <p className="mt-1 text-sm text-muted-foreground">The new theme grows out of it in a circle.</p>
      </div>
    </div>
  );
}
