"use client";

import { useState } from "react";
import QuickJumpCommandPalette from "@/components/ui/quick-jump-command-palette";

export default function Demo() {
  const [last, setLast] = useState<string | null>(null);
  return (
    <div className="relative flex min-h-[560px] w-full flex-col items-center gap-4 overflow-hidden rounded-xl p-6">
      <div className="flex w-full max-w-xl items-center justify-between gap-3">
        <span className="text-sm font-semibold">Lumen Workspace</span>
        <QuickJumpCommandPalette defaultOpen contained onSelect={(item) => setLast(item.label)} />
      </div>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {last ? `Last command: ${last}` : "Press Ctrl K or Cmd K anywhere to open the palette."}
      </p>
    </div>
  );
}
