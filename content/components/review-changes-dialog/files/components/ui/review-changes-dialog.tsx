"use client";

import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Undo2, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PendingChange {
  id: string;
  field: string;
  from: string;
  to: string;
}
export interface ReviewChangesDialogProps {
  open: boolean;
  onClose: () => void;
  changes: PendingChange[];
  /** Puts one change back to what it was. */
  onUndo: (id: string) => void;
  /** Saves what is left. Reject to keep the dialog open. */
  onSave: (changes: PendingChange[]) => Promise<void> | void;
  title?: string;
  className?: string;
}

/**
 * The step between "Save" and saved: every change with its old and new value. Each one can be put
 * back on the spot, the button counts what is left, and an empty list closes the dialog.
 */
export default function ReviewChangesDialog({ open, onClose, changes, onUndo, onSave, title = "Before you save", className }: ReviewChangesDialogProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const n = changes.length;

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const outside = (e: MouseEvent<HTMLDialogElement>) => {
    // The dialog element itself is only hit around the card.
    if (e.target === e.currentTarget && state !== "busy") onClose();
  };
  const undo = (change: PendingChange) => {
    onUndo(change.id);
    if (n === 1) onClose();
    else dialog.current?.focus();
  };
  const save = async () => {
    setState("busy");
    try {
      await onSave(changes);
      setState("idle");
      onClose();
    } catch {
      setState("failed");
    }
  };

  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
      onClick={outside}
      onCancel={(e) => (e.preventDefault(), state !== "busy" && onClose())}
      className={cn("m-auto w-[calc(100%-2rem)] max-w-lg overflow-visible bg-transparent text-popover-foreground outline-none backdrop:bg-black/45 backdrop:backdrop-blur-[2px]", className)}
    >
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: reduce ? 0 : 18, scale: reduce ? 1 : 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 32 }} className="overflow-hidden rounded-[26px] bg-popover shadow-2xl shadow-black/30">
            <header className="flex items-start justify-between gap-4 pl-6 pr-4 pt-5">
              <div>
                <h2 id={`${id}-title`} className="text-2xl font-semibold tracking-tight">
                  {title}
                </h2>
                <p role="status" className="mt-1 text-muted-foreground">
                  {n === 1 ? "One thing is different." : `${n} things are different.`}
                </p>
              </div>
              <button type="button" aria-label="Close" onClick={onClose} className="grid size-10 shrink-0 place-items-center rounded-full outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
                <X className="size-5" aria-hidden="true" />
              </button>
            </header>
            <ul className="mt-4 max-h-[46svh] overflow-y-auto px-6">
              <AnimatePresence initial={false}>
                {changes.map((c) => (
                  <motion.li key={c.id} layout={reduce ? false : "position"} exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0, x: -36 }} transition={{ type: "spring", stiffness: 420, damping: 38 }} className="overflow-hidden border-t">
                    <div className="flex items-center gap-4 py-3.5">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-muted-foreground">{c.field}</p>
                        <p className="mt-0.5 text-pretty break-words leading-snug">
                          <del className="text-muted-foreground decoration-[#d8433b] decoration-2">
                            <span className="sr-only">was </span>
                            {c.from || "empty"}
                          </del>{" "}
                          <ins className="ml-1 rounded-md box-decoration-clone bg-[#1c9a5f]/15 px-1.5 py-0.5 font-medium no-underline">
                            <span className="sr-only">now </span>
                            {c.to || "empty"}
                          </ins>
                        </p>
                      </div>
                      <button type="button" aria-label={`Undo ${c.field}`} disabled={state === "busy"} onClick={() => undo(c)} className="group flex h-10 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
                        <Undo2 className="size-4 transition-transform duration-300 group-hover:-rotate-45" aria-hidden="true" />
                        Undo
                      </button>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <footer className="flex flex-wrap items-center justify-end gap-2 border-t bg-muted/50 px-6 py-4">
              <p role="alert" className="flex-1 basis-40 text-sm text-destructive">
                {state === "failed" && "Not saved. Please try again."}
              </p>
              <button type="button" onClick={onClose} className="h-11 rounded-full px-4 text-sm font-medium outline-none hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring">
                Keep editing
              </button>
              <button type="button" disabled={!n || state === "busy"} onClick={save} className="h-11 rounded-full bg-foreground px-5 text-sm font-semibold text-background outline-none transition-opacity hover:opacity-85 focus-visible:ring-4 focus-visible:ring-ring/40 disabled:opacity-50">
                {state === "busy" ? "Saving" : n === 1 ? "Save this change" : `Save ${n} changes`}
              </button>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>
    </dialog>
  );
}
