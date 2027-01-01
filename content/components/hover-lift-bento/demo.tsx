"use client";

import { BarChart3, Globe2, Lock, Sparkles, Zap } from "lucide-react";
import HoverLiftBento from "@/components/ui/hover-lift-bento";

const bars = [38, 52, 44, 68, 59, 81, 74];

export default function Demo() {
  return (
    <div className="w-full max-w-5xl p-4 sm:p-6">
      <HoverLiftBento
        tiles={[
          {
            id: "analytics", cols: 2, rows: 2, title: "Analytics that explain themselves", description: "Every chart comes with a one-line summary of what changed and why.",
            children: (
              <div className="absolute inset-0 flex items-end gap-2 p-5" aria-hidden="true">
                {bars.map((b, i) => <div key={i} className="flex-1 rounded-t-md bg-foreground/80 transition-all duration-500 group-hover:bg-foreground" style={{ height: `${b}%` }} />)}
                <BarChart3 className="absolute left-5 top-5 size-5 text-muted-foreground" />
              </div>
            ),
          },
          { id: "speed", title: "Edge fast", description: "Pages answer in under 50 ms worldwide.", children: <Zap className="absolute left-1/2 top-1/2 size-9 -translate-x-1/2 -translate-y-1/2 transition-transform duration-500 group-hover:scale-125" aria-hidden="true" /> },
          { id: "secure", title: "Private by default", description: "SSO, audit logs and per-project keys.", children: <Lock className="absolute left-1/2 top-1/2 size-9 -translate-x-1/2 -translate-y-1/2 transition-transform duration-500 group-hover:-rotate-12" aria-hidden="true" /> },
          { id: "global", cols: 2, title: "Ships in 34 regions", description: "Pick where your data lives; move it later without downtime.", children: <Globe2 className="absolute right-6 top-1/2 size-16 -translate-y-1/2 text-muted-foreground transition-transform duration-700 group-hover:rotate-45" aria-hidden="true" /> },
          { id: "ai", cols: 2, title: "Drafts written for you", description: "Release notes and changelogs written from your merged pull requests.", children: <Sparkles className="absolute left-6 top-1/2 size-10 -translate-y-1/2 transition-transform duration-500 group-hover:scale-110" aria-hidden="true" /> },
          { id: "uptime", cols: 2, title: "99.99% uptime", description: "Measured over the last 12 months, published every week." , children: <p className="absolute inset-0 grid place-items-center text-4xl font-semibold tabular-nums tracking-tight">99.99%</p> },
        ]}
      />
    </div>
  );
}
