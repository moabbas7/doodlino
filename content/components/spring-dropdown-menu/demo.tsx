"use client";

import { useState } from "react";
import { Archive, Copy, Download, Pencil, Share2, Star, Trash2 } from "lucide-react";
import SpringDropdownMenu from "@/components/ui/spring-dropdown-menu";

export default function Demo() {
  const [last, setLast] = useState<string | null>(null);
  return (
    <div className="flex min-h-[360px] w-full flex-col items-center gap-4 p-8">
      <SpringDropdownMenu
        label="Project actions"
        onSelect={setLast}
        items={[
          { id: "Rename", label: "Rename", icon: Pencil, shortcut: "F2" },
          { id: "Duplicate", label: "Duplicate", icon: Copy, shortcut: "⌘D" },
          { id: "Star", label: "Add to starred", icon: Star },
          { id: "Share", label: "Share", icon: Share2, shortcut: "⌘S" },
          { id: "Export", label: "Export as CSV", icon: Download, disabled: true },
          { id: "Archive", label: "Archive", icon: Archive, separated: true },
          { id: "Delete", label: "Move to trash", icon: Trash2, danger: true, shortcut: "⌫" },
        ]}
      />
      <p className="text-sm text-muted-foreground" aria-live="polite">{last ? `You chose: ${last}` : "Open it with a click or the arrow keys."}</p>
    </div>
  );
}
