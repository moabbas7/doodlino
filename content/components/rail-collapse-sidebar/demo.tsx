"use client";

import { useState } from "react";
import { BarChart3, FileText, FolderKanban, Home, Inbox, Settings, Users } from "lucide-react";
import RailCollapseSidebar from "@/components/ui/rail-collapse-sidebar";

const NAV = [
  { title: "Workspace", items: [
    { href: "#home", label: "Home", icon: Home },
    { href: "#inbox", label: "Inbox", icon: Inbox, badge: 4 },
    { href: "#projects", label: "Projects", icon: FolderKanban },
    { href: "#reports", label: "Reports", icon: BarChart3 },
  ] },
  { title: "Team", items: [
    { href: "#people", label: "People", icon: Users },
    { href: "#docs", label: "Docs", icon: FileText },
    { href: "#settings", label: "Settings", icon: Settings },
  ] },
];

export default function Demo() {
  const [at, setAt] = useState("#projects");
  const groups = NAV.map((g) => ({ ...g, items: g.items.map((i) => ({ ...i, active: i.href === at })) }));
  const page = NAV.flatMap((g) => g.items).find((i) => i.href === at)?.label ?? "Home";
  return (
    <div className="w-full max-w-4xl p-4">
      <RailCollapseSidebar
        className="h-[460px]"
        groups={groups}
        onNavigate={setAt}
        brand={<span className="flex items-center gap-2 text-sm font-semibold"><span className="grid size-7 place-items-center rounded-lg bg-primary text-xs text-primary-foreground">N</span>Northwind</span>}
        footer={<div className="flex items-center gap-2 text-sm"><img src="https://i.pravatar.cc/64?img=47" alt="" width={28} height={28} className="size-7 rounded-full" /><span className="truncate">Maya Lindqvist</span></div>}
      >
        <div className="grid gap-3 p-6">
          <h2 className="text-xl font-semibold tracking-tight">{page}</h2>
          <p className="max-w-md text-sm text-muted-foreground">Fold the sidebar to an icon rail with the button at its top. On a phone it opens as a drawer from the menu button.</p>
          <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="h-20 rounded-xl bg-muted/60" />)}
          </div>
        </div>
      </RailCollapseSidebar>
    </div>
  );
}
