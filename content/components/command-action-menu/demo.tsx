"use client";

import { Archive, Copy, Pencil, Share2, Star, Trash2 } from "lucide-react";
import CommandActionMenu from "@/components/ui/command-action-menu";

export default function Demo() {
  return (
    <div className="flex min-h-[34rem] w-full items-start justify-center px-4 pt-10">
      <div className="flex w-full max-w-md items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-card-foreground">Q4 launch plan.docx</p>
          <p className="text-xs text-muted-foreground">Edited 12 minutes ago by Maya Chen</p>
        </div>
        <CommandActionMenu
          trigger="Actions"
          align="end"
          defaultOpen
          entries={[
            { type: "label", label: "Document" },
            { type: "item", id: "rename", label: "Rename", icon: Pencil, shortcut: "F2" },
            { type: "item", id: "duplicate", label: "Duplicate", icon: Copy, shortcut: "⌘D" },
            { type: "item", id: "share", label: "Share", icon: Share2, shortcut: "⌘S" },
            { type: "item", id: "star", label: "Add to starred", icon: Star },
            { type: "separator" },
            { type: "label", label: "View as" },
            { type: "radio", id: "grid", label: "Grid", group: "view", checked: false },
            { type: "radio", id: "list", label: "List", group: "view", checked: true },
            { type: "separator" },
            { type: "item", id: "archive", label: "Archive", icon: Archive, disabled: true },
            { type: "item", id: "delete", label: "Move to trash", icon: Trash2, shortcut: "⌫", destructive: true },
          ]}
        />
      </div>
    </div>
  );
}
