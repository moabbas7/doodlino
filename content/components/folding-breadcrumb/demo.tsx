"use client";

import { useState } from "react";
import { FileText, House } from "lucide-react";
import FoldingBreadcrumb from "@/components/ui/folding-breadcrumb";

const items = [
  { label: "Home", href: "#home", icon: <House className="size-4 shrink-0" aria-hidden="true" /> },
  { label: "Client work", href: "#clients", siblings: [{ label: "Internal", href: "#internal" }, { label: "Archive", href: "#archive" }] },
  { label: "Harbour Museum", href: "#harbour" },
  { label: "Signage", href: "#signage", siblings: [{ label: "Exhibition", href: "#exhibition" }, { label: "Website", href: "#website" }] },
  { label: "Entrance hall plan", href: "#plan", icon: <FileText className="size-4 shrink-0" aria-hidden="true" /> },
];

export default function Demo() {
  const [width, setWidth] = useState(100);
  return (
    <div className="mx-auto min-h-[340px] w-full max-w-3xl p-4 pt-10 sm:p-10">
      <div className="rounded-2xl border bg-background p-3 shadow-sm" style={{ width: `${width}%`, minWidth: 250 }}>
        <FoldingBreadcrumb items={items} onNavigate={() => {}} />
      </div>
      <label className="mt-8 flex max-w-xs items-center gap-4 text-sm text-muted-foreground">
        Room
        <input type="range" min={38} max={100} value={width} onChange={(e) => setWidth(+e.target.value)} className="w-full accent-foreground" />
      </label>
    </div>
  );
}
