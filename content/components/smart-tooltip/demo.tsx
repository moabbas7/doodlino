"use client";

import { Bold, Italic, Link2, Underline } from "lucide-react";
import SmartTooltip from "@/components/ui/smart-tooltip";

const TOOLS = [
  { icon: Bold, label: "Bold", shortcut: "⌘B", side: "top" as const },
  { icon: Italic, label: "Italic", shortcut: "⌘I", side: "bottom" as const },
  { icon: Underline, label: "Underline", shortcut: "⌘U", side: "top" as const },
  { icon: Link2, label: "Add link", shortcut: "⌘K", side: "bottom" as const },
];

export default function Demo() {
  return (
    <div className="flex gap-1 rounded-2xl border bg-card p-1.5 shadow-sm">
      {TOOLS.map((t) => (
        <SmartTooltip key={t.label} content={t.label} shortcut={t.shortcut} side={t.side}>
          <button type="button" aria-label={t.label} className="inline-flex size-10 items-center justify-center rounded-xl hover:bg-muted">
            <t.icon className="size-4" />
          </button>
        </SmartTooltip>
      ))}
    </div>
  );
}
