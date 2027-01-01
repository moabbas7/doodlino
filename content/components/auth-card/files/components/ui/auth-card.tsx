"use client";

import { useId, useState } from "react";
import { ArrowRight, KeyRound, Loader2, Mail } from "lucide-react";
import { cn } from "@/lib/utils";

type Mode = "sign-in" | "sign-up";

export interface AuthValues {
  name?: string;
  email: string;
  password: string;
}

export function AuthCard({
  brand = "Acme",
  defaultMode = "sign-in",
  onSubmit,
  onProvider,
  className,
}: {
  brand?: React.ReactNode;
  defaultMode?: Mode;
  /** Return a string to show it as an error. */
  onSubmit?: (mode: Mode, values: AuthValues) => Promise<string | void> | string | void;
  onProvider?: (provider: "passkey" | "email-link") => void;
  className?: string;
}) {
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const id = useId();

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    try {
      const res = await onSubmit?.(mode, {
        name: (f.get("name") as string) || undefined,
        email: f.get("email") as string,
        password: f.get("password") as string,
      });
      if (typeof res === "string") setError(res);
    } finally {
      setBusy(false);
    }
  }

  const field = "h-11 w-full rounded-xl border bg-background px-3.5 text-sm outline-none transition-shadow focus:ring-4 focus:ring-ring/15";

  return (
    <div className={cn("w-full max-w-sm rounded-3xl border bg-card p-7 shadow-xl", className)}>
      <div className="text-center">
        <div className="text-lg font-semibold">{brand}</div>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">{mode === "sign-in" ? "Welcome back" : "Create your account"}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {mode === "sign-in" ? "Sign in to continue to your workspace." : "Start free. No card needed."}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onProvider?.("passkey")}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border bg-background text-sm font-medium hover:bg-muted"
        >
          <KeyRound className="size-4" /> Passkey
        </button>
        <button
          type="button"
          onClick={() => onProvider?.("email-link")}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border bg-background text-sm font-medium hover:bg-muted"
        >
          <Mail className="size-4" /> Magic link
        </button>
      </div>

      <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> or with email <span className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={submit} className="space-y-3">
        <div className={cn("grid transition-[grid-template-rows] duration-300", mode === "sign-up" ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
          <div className="overflow-hidden">
            <label className="sr-only" htmlFor={`${id}-name`}>
              Full name
            </label>
            <input
              id={`${id}-name`}
              name="name"
              autoComplete="name"
              placeholder="Full name"
              required={mode === "sign-up"}
              disabled={mode !== "sign-up"}
              className={field}
            />
          </div>
        </div>
        <label className="sr-only" htmlFor={`${id}-email`}>
          Email
        </label>
        <input id={`${id}-email`} name="email" type="email" autoComplete="email" placeholder="you@company.com" required className={field} />
        <label className="sr-only" htmlFor={`${id}-password`}>
          Password
        </label>
        <input
          id={`${id}-password`}
          name="password"
          type="password"
          autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
          placeholder="Password (8+ characters)"
          minLength={8}
          required
          className={field}
        />
        {error && (
          <p role="alert" className="text-sm text-red-500">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-foreground text-sm font-medium text-background transition-opacity disabled:opacity-70"
        >
          {busy && <Loader2 className="size-4 animate-spin" />}
          {mode === "sign-in" ? "Sign in" : "Create account"}
          {!busy && <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        {mode === "sign-in" ? "New here?" : "Already have an account?"}{" "}
        <button
          type="button"
          onClick={() => {
            setMode(mode === "sign-in" ? "sign-up" : "sign-in");
            setError(null);
          }}
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          {mode === "sign-in" ? "Create an account" : "Sign in"}
        </button>
      </p>
    </div>
  );
}

export default AuthCard;
