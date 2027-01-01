"use client";

import { useState } from "react";
import { Copy, Download, Pencil, Share2, Star, Trash2 } from "lucide-react";
import ContextMenu from "@/components/ui/context-menu";

export default function Demo() {
  const [last, setLast] = useState("Nothing yet");
  const act = (label: string) => () => setLast(label);
  return (
    <div className="w-full max-w-md space-y-3 px-4 text-center">
      <ContextMenu
        actions={[
          { label: "Rename", icon: Pencil, shortcut: "F2", onSelect: act("Rename") },
          { label: "Duplicate", icon: Copy, shortcut: "⌘D", onSelect: act("Duplicate") },
          { label: "Add to favourites", icon: Star, onSelect: act("Favourite") },
          null,
          { label: "Share", icon: Share2, onSelect: act("Share") },
          { label: "Download", icon: Download, onSelect: act("Download") },
          null,
          { label: "Delete", icon: Trash2, shortcut: "⌫", danger: true, onSelect: act("Delete") },
        ]}
      >
        <div tabIndex={0} className="flex h-56 items-center justify-center rounded-2xl border-2 border-dashed text-sm text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
          Right-click anywhere in this box
        </div>
      </ContextMenu>
      <p className="text-sm text-muted-foreground">Last action: {last}</p>
    </div>
  );
}
