"use client";

import { useState } from "react";
import { CreditCard, FileText, Moon, Plus, Settings, User, Users } from "lucide-react";
import CommandPalette from "@/components/ui/command-palette";

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [ran, setRan] = useState<string | null>(null);
  const cmd = (id: string, label: string, group: string, icon: React.ComponentType<{ className?: string }>, shortcut?: string) => ({
    id,
    label,
    group,
    icon,
    shortcut,
    onRun: () => setRan(label),
  });
  return (
    <div className="space-y-3 text-center">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-10 items-center gap-3 rounded-full border bg-card px-4 text-sm text-muted-foreground shadow-sm hover:text-foreground"
      >
        Search commands
        <kbd className="rounded border bg-muted px-1.5 py-0.5 text-[10px]">⌘K</kbd>
      </button>
      <p className="text-sm text-muted-foreground">{ran ? `Ran: ${ran}` : "Press ⌘K or Ctrl+K"}</p>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        commands={[
          cmd("new", "New project", "Actions", Plus, "⌘N"),
          cmd("doc", "New document", "Actions", FileText),
          cmd("invite", "Invite people", "Actions", Users),
          cmd("theme", "Toggle dark mode", "Preferences", Moon, "⌘⇧L"),
          cmd("settings", "Open settings", "Preferences", Settings, "⌘,"),
          cmd("profile", "Profile", "Account", User),
          cmd("billing", "Billing", "Account", CreditCard),
        ]}
      />
    </div>
  );
}
