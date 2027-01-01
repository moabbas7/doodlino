"use client";

import { useId, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type Mood = "awful" | "bad" | "okay" | "good" | "great";

export interface FeedbackPayload {
  mood: Mood;
  message: string;
}

export interface MoodFeedbackWidgetProps {
  title?: string;
  placeholder?: string;
  /** Receives the feedback; resolve when saved, throw to show an error. */
  onSubmit?: (payload: FeedbackPayload) => Promise<void> | void;
  className?: string;
}

const MOODS: { id: Mood; face: string; label: string }[] = [
  { id: "awful", face: "😣", label: "Awful" },
  { id: "bad", face: "🙁", label: "Bad" },
  { id: "okay", face: "😐", label: "Okay" },
  { id: "good", face: "🙂", label: "Good" },
  { id: "great", face: "🤩", label: "Great" },
];

/** A compact widget that asks how something felt (five faces) plus an optional note. */
export default function MoodFeedbackWidget({ title = "How was your experience?", placeholder = "Tell us more (optional)", onSubmit, className }: MoodFeedbackWidgetProps) {
  const [mood, setMood] = useState<Mood | null>(null);
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const reduce = useReducedMotion();
  const id = useId();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!mood) return;
    setState("sending");
    try {
      await onSubmit?.({ mood, message: message.trim() });
      setState("sent");
    } catch {
      setState("error");
    }
  };

  return (
    <section aria-labelledby={`${id}-t`} className={cn("w-full max-w-sm rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-sm", className)}>
      <AnimatePresence mode="wait" initial={false}>
        {state === "sent" ? (
          <motion.div key="done" initial={reduce ? false : { opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="grid justify-items-center gap-3 py-6 text-center" role="status">
            <span className="grid size-11 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="size-5" aria-hidden="true" /></span>
            <p id={`${id}-t`} className="font-semibold">Thanks for the feedback</p>
            <button type="button" onClick={() => { setMood(null); setMessage(""); setState("idle"); }} className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded">
              Send another
            </button>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={submit} initial={false} exit={reduce ? undefined : { opacity: 0, y: -6 }} className="grid gap-4">
            <h3 id={`${id}-t`} className="font-semibold">{title}</h3>
            <div role="radiogroup" aria-labelledby={`${id}-t`} className="flex justify-between gap-1">
              {MOODS.map((m, i) => {
                const on = mood === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={m.label}
                    tabIndex={on || (!mood && i === 2) ? 0 : -1}
                    onClick={() => setMood(m.id)}
                    onKeyDown={(e) => {
                      const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
                      if (!d) return;
                      e.preventDefault();
                      const cur = mood ? MOODS.findIndex((x) => x.id === mood) : 2;
                      const next = MOODS[(cur + d + MOODS.length) % MOODS.length]!;
                      setMood(next.id);
                      (e.currentTarget.parentElement?.children[MOODS.indexOf(next)] as HTMLElement | undefined)?.focus();
                    }}
                    className={cn("grid size-12 place-items-center rounded-xl border text-2xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", on ? "scale-110 border-foreground bg-muted" : "border-transparent grayscale hover:bg-muted hover:grayscale-0")}
                  >
                    <span aria-hidden="true">{m.face}</span>
                  </button>
                );
              })}
            </div>
            <AnimatePresence initial={false}>
              {mood && (
                <motion.div initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} className="grid gap-3 overflow-hidden">
                  <label htmlFor={`${id}-m`} className="sr-only">Your feedback</label>
                  <textarea id={`${id}-m`} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={500} rows={3} placeholder={placeholder} className="w-full resize-none rounded-xl border border-input bg-background p-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring" />
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-muted-foreground tabular-nums">{message.length}/500</span>
                    <button type="submit" disabled={state === "sending"} className="inline-flex h-9 items-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card">
                      {state === "sending" && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                      Send feedback
                    </button>
                  </div>
                  {state === "error" && <p role="alert" className="text-sm text-destructive">That didn&apos;t send. Check your connection and try again.</p>}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.form>
        )}
      </AnimatePresence>
    </section>
  );
}
