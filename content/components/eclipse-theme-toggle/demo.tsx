"use client";

import EclipseThemeToggle from "@/components/ui/eclipse-theme-toggle";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-6 p-10">
      <div className="flex items-center gap-4">
        <EclipseThemeToggle size={36} />
        <EclipseThemeToggle size={48} />
        <EclipseThemeToggle size={64} />
      </div>
      <p className="text-sm text-muted-foreground">Switches the whole page between light and dark, and remembers it.</p>
    </div>
  );
}
