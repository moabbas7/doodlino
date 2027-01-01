"use client";

import { useId, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface GlowWaitlistFormProps {
  onSubmit: (email: string) => Promise<void> | void;
  title?: string;
  subtitle?: string;
  /** People already on the list, shown under the form. */
  count?: number;
  className?: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * A minimal waitlist form: one email field in a pill with a soft glow that follows focus,
 * inline validation, a sending state and a success swap.
 */
export default function GlowWaitlistForm({ onSubmit, title = "Join the waitlist", subtitle, count, className }: GlowWaitlistFormProps) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const reduce = useReducedMotion();
  const id = useId();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const v = email.trim();
    if (!EMAIL.test(v)) return setError("Enter an email like you@company.com.");
    setError(null);
    setState("sending");
    try {
      await onSubmit(v);
      setState("done");
    } catch {
      setState("idle");
      setError("We couldn't add you. Check your connection and try again.");
    }
  };

  return (
    <div className={cn("mx-auto w-full max-w-md text-center", className)}>
      <h2 className="font-display text-3xl font-semibold tracking-tight">{title}</h2>
      {subtitle && <p className="mt-2 text-muted-foreground text-pretty">{subtitle}</p>}
      <AnimatePresence mode="wait" initial={false}>
        {state === "done" ? (
          <motion.p
            key="done"
            role="status"
            initial={reduce ? false : { opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-8 inline-flex items-center gap-2 rounded-full border bg-card px-5 py-3 text-sm font-medium"
          >
            <span className="grid size-6 place-items-center rounded-full bg-emerald-500 text-white"><Check className="size-3.5" aria-hidden="true" /></span>
            You&apos;re on the list. We&apos;ll email {email.trim()}.
          </motion.p>
        ) : (
          <motion.form key="form" noValidate onSubmit={submit} exit={reduce ? undefined : { opacity: 0, y: -6 }} className="mt-8">
            <div className="group relative">
              <div aria-hidden="true" className="absolute -inset-1 rounded-full bg-[conic-gradient(from_var(--a,0deg),#a78bfa,#38bdf8,#34d399,#fbbf24,#a78bfa)] opacity-0 blur-lg transition-opacity duration-500 group-focus-within:opacity-60 motion-safe:animate-[spin-glow_6s_linear_infinite]" />
              <div className={cn("relative flex items-center gap-1 rounded-full border bg-background p-1.5 shadow-sm", error && "border-destructive")}>
                <label htmlFor={`${id}-e`} className="sr-only">Email address</label>
                <input
                  id={`${id}-e`}
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); if (error) setError(null); }}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? `${id}-err` : undefined}
                  className="h-10 min-w-0 flex-1 bg-transparent px-4 text-sm outline-none placeholder:text-muted-foreground"
                />
                <button type="submit" disabled={state === "sending"} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                  {state === "sending" ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                  Join
                  {state !== "sending" && <ArrowRight className="size-4" aria-hidden="true" />}
                </button>
              </div>
            </div>
            <p id={`${id}-err`} role={error ? "alert" : undefined} className="mt-2 min-h-5 text-left text-xs text-destructive">{error}</p>
          </motion.form>
        )}
      </AnimatePresence>
      {count !== undefined && <p className="mt-2 text-sm text-muted-foreground"><span className="font-semibold tabular-nums text-foreground">{count.toLocaleString("en-US")}</span> people are already waiting</p>}
      <style>{`@property --a{syntax:"<angle>";inherits:false;initial-value:0deg}@keyframes spin-glow{to{--a:360deg}}`}</style>
    </div>
  );
}
