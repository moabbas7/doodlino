"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Bug, ChevronsUpDown, Sparkles, Wrench, type LucideIcon } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/utils";

export type ReleaseNoteKind = "feature" | "fix" | "improvement";

export interface ReleaseNote {
  kind: ReleaseNoteKind;
  title: string;
  detail?: string;
}

export interface ReleaseNotesCollapsibleProps {
  version?: string;
  date?: string;
  title?: string;
  notes?: ReleaseNote[];
  /** How many notes stay visible while collapsed. */
  visibleCount?: number;
  defaultOpen?: boolean;
  /** Controlled open state. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const KIND: Record<ReleaseNoteKind, { icon: LucideIcon; label: string; tone: string }> = {
  feature: { icon: Sparkles, label: "New", tone: "bg-primary text-primary-foreground" },
  improvement: { icon: Wrench, label: "Improved", tone: "bg-secondary text-secondary-foreground border border-border" },
  fix: { icon: Bug, label: "Fixed", tone: "bg-muted text-muted-foreground border border-border" },
};

const DEFAULT_NOTES: ReleaseNote[] = [
  { kind: "feature", title: "Shared dashboards", detail: "Invite guests to a read-only dashboard with a single link." },
  { kind: "feature", title: "CSV import for contacts", detail: "Map columns once and re-use the mapping next time." },
  { kind: "improvement", title: "Search is 3x faster", detail: "Results now stream in as you type, even on large workspaces." },
  { kind: "improvement", title: "Keyboard shortcuts panel", detail: "Press ? anywhere to see every shortcut." },
  { kind: "fix", title: "Timezone drift in reminders", detail: "Reminders set across DST changes now fire at the right hour." },
  { kind: "fix", title: "Export stalls over 10k rows", detail: "Large exports are now chunked and resume if interrupted." },
];

function NoteRow({ note }: { note: ReleaseNote }) {
  const k = KIND[note.kind];
  const Icon = k.icon;
  return (
    <li className="flex items-start gap-3 rounded-xl border border-border bg-background px-3.5 py-3">
      <span className={cn("mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium", k.tone)}>
        <Icon className="size-3" aria-hidden />
        {k.label}
      </span>
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{note.title}</p>
        {note.detail && <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{note.detail}</p>}
      </div>
    </li>
  );
}

/** A compact release-notes card: the headline changes stay visible and the rest expand from a toggle with a smooth height animation. */
export default function ReleaseNotesCollapsible({
  version = "v4.2.0",
  date = "March 18, 2026",
  title = "What's new in Fernway",
  notes = DEFAULT_NOTES,
  visibleCount = 1,
  defaultOpen = false,
  open: openProp,
  onOpenChange,
  className,
}: ReleaseNotesCollapsibleProps) {
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;
  const reduce = useReducedMotion();
  const panelId = useId();
  const shown = notes.slice(0, visibleCount);
  const hidden = notes.slice(visibleCount);

  const toggle = () => {
    const next = !open;
    if (openProp === undefined) setInner(next);
    onOpenChange?.(next);
  };

  return (
    <section className={cn("w-full max-w-md rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-sm sm:p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-border bg-background px-2 py-0.5 font-mono text-[11px] text-muted-foreground">{version}</span>
            <time className="text-xs text-muted-foreground">{date}</time>
          </div>
          <h3 className="mt-2 text-base font-semibold tracking-tight">{title}</h3>
          <p className="text-xs text-muted-foreground">
            {notes.length} changes in this release{hidden.length > 0 && !open ? `, ${hidden.length} hidden` : ""}
          </p>
        </div>
        {hidden.length > 0 && (
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={open ? "Show fewer changes" : "Show all changes"}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ChevronsUpDown className="size-4" aria-hidden />
          </button>
        )}
      </div>

      <ul className="mt-4 space-y-2">
        {shown.map((n) => (
          <NoteRow key={n.title} note={n} />
        ))}
      </ul>

      <AnimatePresence initial={false}>
        {open && hidden.length > 0 && (
          <motion.div
            id={panelId}
            key="panel"
            initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: reduce ? 0.1 : 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <ul className="space-y-2 pt-2">
              {hidden.map((n) => (
                <NoteRow key={n.title} note={n} />
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      {hidden.length > 0 && (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-controls={panelId}
          className="mt-3 w-full rounded-lg px-2 py-1.5 text-center text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {open ? "Show less" : `Show ${hidden.length} more`}
        </button>
      )}
    </section>
  );
}
