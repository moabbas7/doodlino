"use client";

import { useState } from "react";
import { Bell, Compass, FolderKanban, Home, Inbox, Settings, Star, Users } from "lucide-react";
import SpringHighlightLinks from "@/components/ui/spring-highlight-links";

const TOP = [
  { href: "#home", label: "Home", icon: Home },
  { href: "#explore", label: "Explore", icon: Compass },
  { href: "#projects", label: "Projects", icon: FolderKanban },
  { href: "#alerts", label: "Alerts", icon: Bell, badge: 3 },
];

const SIDE = [
  { href: "#inbox", label: "Inbox", icon: Inbox, badge: 12 },
  { href: "#starred", label: "Starred", icon: Star },
  { href: "#team", label: "Team", icon: Users },
  { href: "#settings", label: "Settings", icon: Settings },
];

export default function Demo() {
  const [top, setTop] = useState("#home");
  const [side, setSide] = useState("#inbox");
  return (
    <div className="flex w-full flex-col items-center gap-8 p-6">
      <SpringHighlightLinks links={TOP} activeHref={top} onNavigate={setTop} label="Main" />
      <SpringHighlightLinks links={SIDE} activeHref={side} onNavigate={setSide} orientation="vertical" label="Mailbox" />
    </div>
  );
}
