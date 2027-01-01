"use client";

import { useState } from "react";
import { Calendar, Camera, FolderOpen, Home, Mail, MessageCircle, Music2, Settings } from "lucide-react";
import MagnifyIconDock, { type DockItem } from "@/components/ui/magnify-icon-dock";

const BASE = [
  { id: "home", label: "Home", icon: Home },
  { id: "mail", label: "Mail", icon: Mail, badge: 4 },
  { id: "messages", label: "Messages", icon: MessageCircle, badge: 12 },
  { id: "calendar", label: "Calendar", icon: Calendar },
  { id: "photos", label: "Photos", icon: Camera },
  { id: "files", label: "Files", icon: FolderOpen },
  { id: "music", label: "Music", icon: Music2 },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function Demo() {
  const [open, setOpen] = useState<string[]>(["home", "mail"]);
  const [last, setLast] = useState("Home");

  const items: DockItem[] = BASE.map((b) => ({
    ...b,
    active: open.includes(b.id),
    onSelect: () => {
      setLast(b.label);
      setOpen((cur) => (cur.includes(b.id) ? cur : [...cur, b.id]));
    },
  }));

  return (
    <div className="flex min-h-[340px] w-full flex-col items-center justify-end gap-10 px-2 pb-8 pt-16">
      <p className="text-sm text-muted-foreground" aria-live="polite">
        Last opened: <span className="font-medium text-foreground">{last}</span> · {open.length} apps running
      </p>
      <MagnifyIconDock items={items} baseSize={34} />
    </div>
  );
}
