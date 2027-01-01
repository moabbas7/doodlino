"use client";

import { Bold, Italic, Link2, ListChecks, MessageSquarePlus, Share2, Underline } from "lucide-react";
import DelayedHintTooltip from "@/components/ui/delayed-hint-tooltip";

const btn =
  "inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";

const TOOLS = [
  { icon: Bold, label: "Bold", shortcut: "⌘B" },
  { icon: Italic, label: "Italic", shortcut: "⌘I" },
  { icon: Underline, label: "Underline", shortcut: "⌘U" },
  { icon: Link2, label: "Insert link", shortcut: "⌘K" },
  { icon: ListChecks, label: "Checklist", shortcut: "⌘⇧9" },
];

export default function Demo() {
  return (
    <div className="flex min-h-[360px] w-full flex-col items-center justify-center gap-12 p-6">
      <div className="flex flex-wrap items-center gap-0.5 rounded-xl border bg-card p-1 shadow-sm" role="toolbar" aria-label="Text formatting">
        {TOOLS.map(({ icon: Icon, label, shortcut }) => (
          <DelayedHintTooltip key={label} content={label} shortcut={shortcut}>
            <button type="button" aria-label={label} className={btn}>
              <Icon className="size-4" aria-hidden />
            </button>
          </DelayedHintTooltip>
        ))}
        <span className="mx-1 h-5 w-px bg-border" aria-hidden />
        <DelayedHintTooltip content="Add a comment for reviewers" side="bottom" align="end">
          <button type="button" aria-label="Add comment" className={btn}>
            <MessageSquarePlus className="size-4" aria-hidden />
          </button>
        </DelayedHintTooltip>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <DelayedHintTooltip content="Visible to 12 people in Design Ops" side="right" delay={150}>
          <button
            type="button"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Share2 className="size-4" aria-hidden /> Share draft
          </button>
        </DelayedHintTooltip>
        <DelayedHintTooltip content="Last edited by Priya 4 minutes ago" side="left">
          <img
            src="https://i.pravatar.cc/80?img=47"
            width={40}
            height={40}
            alt="Priya Raman"
            tabIndex={0}
            className="size-10 rounded-full border-2 border-background object-cover ring-1 ring-border outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </DelayedHintTooltip>
      </div>
    </div>
  );
}
