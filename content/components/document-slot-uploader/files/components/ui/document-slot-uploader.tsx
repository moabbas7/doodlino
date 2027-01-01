"use client";

import { useId, useRef, useState, type DragEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, RotateCcw, Trash2, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DocumentSlot {
  id: string;
  label: string;
  hint: string;
  icon: ReactNode;
  /** Words in a file name that belong to this slot, so a dropped pile sorts itself. */
  match?: string[];
}

export interface DocumentSlotUploaderProps {
  title: string;
  description?: string;
  slots: DocumentSlot[];
  /** File endings that are taken. */
  accept?: string[];
  maxMb?: number;
  /** Sends one file; call `progress` with 0 to 1. Throw an Error to show its message. */
  upload: (file: File, slot: string, progress: (ratio: number) => void) => Promise<void>;
  /** Papers that are already there: slot id to file name. */
  initial?: Record<string, string>;
  onComplete?: () => void;
  className?: string;
}

type Entry = { name: string; state: "sending" | "done" | "error"; ratio: number; error?: string; file?: File };

/**
 * An uploader for a fixed set of papers. Drop everything at once: files find their own place by
 * their names, the rest fills the next empty line. Each line shows its own progress and its own
 * mistakes.
 */
export default function DocumentSlotUploader({ title, description, slots, accept = ["pdf", "jpg", "jpeg", "png"], maxMb = 10, upload, initial = {}, onComplete, className }: DocumentSlotUploaderProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const input = useRef<HTMLInputElement>(null);
  const target = useRef<string | null>(null);
  const [files, setFiles] = useState<Record<string, Entry>>(() => Object.fromEntries(Object.entries(initial).map(([k, name]) => [k, { name, state: "done", ratio: 1 }])));
  const [over, setOver] = useState(false);
  const [note, setNote] = useState("");
  const ready = slots.filter((s) => files[s.id]?.state === "done").length;
  const share = slots.reduce((n, s) => n + (files[s.id]?.state === "error" ? 0 : (files[s.id]?.ratio ?? 0)), 0) / slots.length;

  const patch = (slot: string, e: Partial<Entry>) => setFiles((f) => (f[slot] ? { ...f, [slot]: { ...f[slot], ...e } } : f));

  const send = async (file: File, slot: string) => {
    const end = file.name.split(".").pop()?.toLowerCase() ?? "";
    const wrong = !accept.includes(end) ? `Use ${accept.map((a) => a.toUpperCase()).join(", ")}` : file.size > maxMb * 1048576 ? `Larger than ${maxMb} MB` : null;
    setFiles((f) => ({ ...f, [slot]: { name: file.name, file, state: wrong ? "error" : "sending", ratio: 0, error: wrong ?? undefined } }));
    if (wrong) return false;
    try {
      await upload(file, slot, (ratio) => patch(slot, { ratio: Math.min(1, ratio) }));
      patch(slot, { state: "done", ratio: 1 });
      return true;
    } catch (e) {
      patch(slot, { state: "error", error: e instanceof Error ? e.message : "The upload stopped. Try again." });
      return false;
    }
  };

  const take = async (list: File[], first?: string | null) => {
    const free = slots.map((s) => s.id).filter((s) => files[s]?.state !== "done" && files[s]?.state !== "sending");
    const plan: [File, string][] = [];
    const rest: File[] = [];
    if (first && list[0]) {
      plan.push([list[0], first]);
      list = list.slice(1);
    }
    const open = () => free.filter((s) => !plan.some(([, p]) => p === s));
    for (const file of list) {
      const own = slots.find((s) => open().includes(s.id) && s.match?.some((m) => file.name.toLowerCase().includes(m)));
      if (own) plan.push([file, own.id]);
      else rest.push(file);
    }
    for (const file of rest) {
      const next = open()[0];
      if (next) plan.push([file, next]);
    }
    const left = list.length + (first ? 1 : 0) - plan.length;
    setNote(left > 0 ? `${left} ${left === 1 ? "file" : "files"} had no place left` : "");
    const ok = await Promise.all(plan.map(([f, s]) => send(f, s)));
    if (ok.every(Boolean) && ready + plan.length >= slots.length) onComplete?.();
  };

  const browse = (slot: string | null) => {
    target.current = slot;
    input.current?.click();
  };
  const drop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    void take([...e.dataTransfer.files]);
  };
  const ring = 2 * Math.PI * 21;

  return (
    <section
      aria-labelledby={`${id}-h`}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOver(false)}
      onDrop={drop}
      className={cn("relative w-full max-w-lg overflow-hidden rounded-3xl border bg-background shadow-xl shadow-black/5", className)}
    >
      <header className="flex items-center gap-4 p-5 sm:p-6">
        <div className="min-w-0 flex-1">
          <h3 id={`${id}-h`} className="text-lg font-semibold tracking-tight">
            {title}
          </h3>
          {description && <p className="mt-0.5 text-pretty text-sm text-muted-foreground">{description}</p>}
        </div>
        <div className="relative grid size-14 shrink-0 place-items-center" role="img" aria-label={`${ready} of ${slots.length} ready`}>
          <svg aria-hidden="true" viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" fill="none" strokeWidth="4">
            <circle cx="24" cy="24" r="21" className="stroke-muted" />
            <motion.circle cx="24" cy="24" r="21" className="stroke-blue-600 dark:stroke-blue-400" strokeLinecap="round" strokeDasharray={ring} initial={false} animate={{ strokeDashoffset: ring * (1 - share) }} transition={{ duration: reduce ? 0 : 0.4 }} style={{ opacity: share ? 1 : 0 }} />
          </svg>
          <span aria-hidden="true" className="text-sm font-semibold tabular-nums">
            {ready}/{slots.length}
          </span>
        </div>
      </header>

      <ul className="border-t">
        {slots.map((s) => {
          const f = files[s.id];
          return (
            <li key={s.id} className="relative flex min-h-[4.5rem] items-center gap-3.5 border-b px-5 py-3 last:border-b-0 sm:px-6">
              {f?.state === "sending" && <motion.span aria-hidden="true" className="absolute inset-0 origin-left bg-blue-500/8" initial={{ scaleX: 0 }} animate={{ scaleX: f.ratio }} transition={{ duration: reduce ? 0 : 0.25 }} />}
              <span aria-hidden="true" className={cn("relative grid size-11 shrink-0 place-items-center rounded-xl transition-colors [&_svg]:size-5", f?.state === "done" ? "bg-blue-600 text-white" : f?.state === "error" ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground")}>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={f?.state === "done" ? "ok" : "icon"} initial={reduce ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 500, damping: 26 }}>
                    {f?.state === "done" ? <Check strokeWidth={2.6} /> : s.icon}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span className="relative min-w-0 flex-1">
                <span className="block text-sm font-medium">{s.label}</span>
                <span className={cn("block truncate text-sm", f?.state === "error" ? "text-destructive" : "text-muted-foreground")} aria-live="polite">
                  {!f ? s.hint : f.state === "sending" ? `${f.name}, ${Math.round(f.ratio * 100)}%` : f.state === "error" ? `${f.error}` : f.name}
                </span>
              </span>
              {!f || f.state === "error" ? (
                <button
                  type="button"
                  onClick={() => (f?.file && f.error?.includes("again") ? void send(f.file, s.id) : browse(s.id))}
                  aria-label={f ? `Choose another file for ${s.label}` : `Choose a file for ${s.label}`}
                  className="relative inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {f ? <RotateCcw className="size-3.5" aria-hidden="true" /> : null}
                  {f ? "Retry" : "Choose"}
                </button>
              ) : f.state === "done" ? (
                <button
                  type="button"
                  onClick={() => setFiles((all) => Object.fromEntries(Object.entries(all).filter(([k]) => k !== s.id)))}
                  aria-label={`Remove ${f.name}`}
                  className="relative grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              ) : null}
            </li>
          );
        })}
      </ul>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t bg-card px-5 py-4 text-sm sm:px-6">
        <p className="text-muted-foreground" role="status">
          {note || (ready === slots.length ? "Everything is here. Thank you." : `${accept.filter((a) => a !== "jpeg").map((a) => a.toUpperCase()).join(", ")}, up to ${maxMb} MB each`)}
        </p>
        {ready < slots.length && (
          <button type="button" onClick={() => browse(null)} className="inline-flex h-9 items-center gap-2 rounded-full bg-foreground px-4 font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
            <Upload className="size-4" aria-hidden="true" /> Add several
          </button>
        )}
      </footer>
      <input
        ref={input}
        type="file"
        multiple
        hidden
        accept={accept.map((a) => `.${a}`).join(",")}
        onChange={(e) => {
          void take([...(e.target.files ?? [])], target.current);
          e.target.value = "";
        }}
      />

      <AnimatePresence>
        {over && (
          <motion.div aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="pointer-events-none absolute inset-2 grid place-items-center rounded-2xl border-2 border-dashed border-blue-500 bg-background/90 text-center backdrop-blur-sm">
            <p className="text-lg font-semibold">
              Drop them all
              <span className="block text-sm font-normal text-muted-foreground">Each file goes to its own line</span>
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
