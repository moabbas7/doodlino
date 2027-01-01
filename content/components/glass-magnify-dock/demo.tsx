"use client";

import { Calendar, Camera, Compass, FolderOpen, Mail, Music, NotebookPen, Settings } from "lucide-react";
import GlassMagnifyDock from "@/components/ui/glass-magnify-dock";

const APPS = [
  { id: "finder", label: "Files", icon: FolderOpen, active: true },
  { id: "browser", label: "Browser", icon: Compass, active: true },
  { id: "mail", label: "Mail", icon: Mail },
  { id: "calendar", label: "Calendar", icon: Calendar },
  { id: "notes", label: "Notes", icon: NotebookPen, active: true },
  { id: "photos", label: "Photos", icon: Camera },
  { id: "music", label: "Music", icon: Music },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function Demo() {
  return (
    <div className="relative flex h-[420px] w-full items-end justify-center overflow-hidden rounded-2xl bg-sky-200 bg-[url('https://picsum.photos/seed/dd-dock-meadow-7/1400/900')] bg-cover bg-center p-8">
      <GlassMagnifyDock apps={APPS} size={56} magnified={88} />
    </div>
  );
}
