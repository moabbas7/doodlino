"use client";

import { CalendarPlus, CreditCard, FileText, Rocket, Settings, UserPlus } from "lucide-react";
import QuickActionSearchBar from "@/components/ui/quick-action-search-bar";

export default function Demo() {
  return (
    <div className="flex min-h-[460px] w-full justify-center px-4 pt-10 pb-6">
      <div className="w-full max-w-xl">
        <p className="mb-3 text-center text-sm text-muted-foreground">
          Press <span className="font-medium text-foreground">⌘K</span> or click the bar, then type to filter
        </p>
        <QuickActionSearchBar
          defaultOpen
          placeholder="Search Orbit actions…"
          actions={[
            { id: "deploy", label: "Deploy to production", description: "orbit-web · main branch", icon: Rocket, hint: "⌘D", keywords: ["ship", "release"] },
            { id: "invite", label: "Invite teammate", description: "Send an email invite", icon: UserPlus, hint: "Team", keywords: ["member", "add"] },
            { id: "meeting", label: "Schedule meeting", description: "Find a time with your team", icon: CalendarPlus, hint: "Calendar", keywords: ["call", "event"] },
            { id: "invoice", label: "Create invoice", description: "Bill a customer in USD", icon: CreditCard, hint: "Billing", keywords: ["payment"] },
            { id: "doc", label: "New document", description: "Start from a blank page", icon: FileText, hint: "⌘N", keywords: ["write", "note"] },
            { id: "settings", label: "Open settings", description: "Workspace preferences", icon: Settings, hint: "⌘,", keywords: ["preferences", "config"] },
          ]}
        />
      </div>
    </div>
  );
}
