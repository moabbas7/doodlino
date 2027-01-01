"use client";

import { useId, useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Eye, EyeOff, KeyRound, LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PostcardSignInProps {
  /** The picture side of the card. */
  photo: { src: string; alt: string };
  /** Large words on the picture. */
  greeting: string;
  place?: string;
  /** Shown on the stamp, e.g. your logo. */
  stamp?: React.ReactNode;
  /** Resolve to let people in; throw an Error to show its message on the card. */
  onSubmit?: (values: { email: string; password: string }) => Promise<void> | void;
  onPasskey?: () => void;
  forgotHref?: string;
  signUpHref?: string;
  className?: string;
}

/** Red, white and blue, as on the edge of an airmail envelope. */
const AIRMAIL = "repeating-linear-gradient(135deg,#d6303f 0 14px,#fff 14px 24px,#1f4fa3 24px 38px,#fff 38px 48px)";

/**
 * A sign-in page written on a postcard: the picture on one side, the address lines of the other
 * side are the form. When the sign-in goes through, the stamp is cancelled with a postmark.
 */
export default function PostcardSignIn({ photo, greeting, place, stamp, onSubmit, onPasskey, forgotHref = "#", signUpHref = "#", className }: PostcardSignInProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const [show, setShow] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const wrong: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) wrong.email = "Enter the address you signed up with";
    if (password.length < 8) wrong.password = "Passwords here have at least 8 characters";
    setErrors(wrong);
    if (wrong.email || wrong.password) return;
    setState("busy");
    try {
      await onSubmit?.({ email, password });
      setState("done");
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : "That did not work. Try again." });
      setState("idle");
    }
  };

  const line = "peer h-11 w-full border-0 border-b-2 border-[#1b2b52]/25 bg-transparent px-0 text-base text-[#1b2b52] outline-none transition-colors placeholder:text-[#1b2b52]/35 focus:border-[#1f4fa3] aria-[invalid=true]:border-[#d6303f]";

  return (
    <div className={cn("mx-auto w-full max-w-4xl rounded-xl p-2.5 shadow-2xl shadow-black/20 sm:p-3", className)} style={{ background: AIRMAIL }}>
      <div className="grid overflow-hidden rounded-md bg-white md:grid-cols-[1.05fr_1fr]">
        <div className="relative min-h-52 overflow-hidden md:min-h-[30rem]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.src} alt={photo.alt} className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-linear-to-b from-black/45 via-transparent to-black/10" />
          <p className="absolute left-6 top-5 max-w-[80%] text-balance text-4xl font-bold leading-[0.95] tracking-tight text-white drop-shadow-md sm:text-5xl">{greeting}</p>
          {place && <p className="absolute bottom-4 left-6 text-sm font-medium text-white drop-shadow">{place}</p>}
        </div>

        <form onSubmit={submit} noValidate className="relative flex flex-col gap-5 p-6 text-[#1b2b52] sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div className="pt-1">
              <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
              <p className="mt-1 text-sm text-[#1b2b52]/70">Address the card to yourself.</p>
            </div>
            <div className="relative shrink-0">
              <div
                aria-hidden="true"
                className="grid h-[4.75rem] w-16 place-items-center bg-[#1f4fa3] p-1 text-white"
                style={{ mask: "radial-gradient(circle 3px at center, transparent 97%, #000) -4px -4px / 8px 8px, linear-gradient(#000 0 0) center / calc(100% - 8px) calc(100% - 8px) no-repeat" }}
              >
                <span className="grid size-full place-items-center border border-white/50 text-lg font-bold">{stamp ?? "1st"}</span>
              </div>
              <motion.svg
                aria-hidden="true"
                viewBox="0 0 120 70"
                className="pointer-events-none absolute -left-14 top-3 w-28 text-[#1b2b52]"
                initial={false}
                animate={state === "done" ? { opacity: 0.85, scale: 1, rotate: -8 } : { opacity: 0, scale: reduce ? 1 : 1.7, rotate: -14 }}
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 24 }}
              >
                <g fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="35" cy="35" r="31" />
                  <circle cx="35" cy="35" r="22" />
                  {[17, 28, 39, 50].map((y) => (
                    <path key={y} d={`M68 ${y}q7-6 13 0t13 0 13 0 13 0`} />
                  ))}
                </g>
                <text x="35" y="33" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">
                  SIGNED
                </text>
                <text x="35" y="44" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">
                  IN
                </text>
              </motion.svg>
            </div>
          </div>

          <div className="grid gap-4">
            <div>
              <label htmlFor={`${id}-e`} className="text-sm font-medium">
                Email
              </label>
              <input id={`${id}-e`} name="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} aria-describedby={errors.email ? `${id}-ee` : undefined} className={line} />
              {errors.email && (
                <p id={`${id}-ee`} className="mt-1.5 text-sm text-[#b3202f]">
                  {errors.email}
                </p>
              )}
            </div>
            <div>
              <div className="flex items-baseline justify-between">
                <label htmlFor={`${id}-p`} className="text-sm font-medium">
                  Password
                </label>
                <a href={forgotHref} className="rounded text-sm text-[#1f4fa3] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f4fa3]">
                  Forgot it?
                </a>
              </div>
              <div className="relative">
                <input id={`${id}-p`} name="password" type={show ? "text" : "password"} autoComplete="current-password" aria-invalid={!!errors.password} aria-describedby={errors.password ? `${id}-pe` : undefined} className={cn(line, "pr-11")} />
                <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-0 top-1 grid size-9 place-items-center rounded-full text-[#1b2b52]/70 hover:bg-[#1b2b52]/5 focus-visible:outline-2 focus-visible:outline-[#1f4fa3]">
                  {show ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
                </button>
              </div>
              {errors.password && (
                <p id={`${id}-pe`} className="mt-1.5 text-sm text-[#b3202f]">
                  {errors.password}
                </p>
              )}
            </div>
          </div>

          <p role="alert" className={cn("text-sm text-[#b3202f]", !errors.form && "sr-only")}>
            {errors.form}
          </p>

          <div className="mt-auto grid gap-2.5">
            <button type="submit" disabled={state !== "idle"} className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#1b2b52] text-sm font-semibold text-white transition-colors hover:bg-[#1f4fa3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f4fa3] disabled:cursor-default">
              {state === "busy" && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
              {state === "done" ? "Signed in" : state === "busy" ? "Signing in" : "Sign in"}
            </button>
            <button type="button" onClick={onPasskey} className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-[#1b2b52]/20 text-sm font-semibold transition-colors hover:bg-[#1b2b52]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f4fa3]">
              <KeyRound className="size-4" aria-hidden="true" /> Use a passkey
            </button>
          </div>
          <p className="text-center text-sm text-[#1b2b52]/75">
            First time here?{" "}
            <a href={signUpHref} className="font-semibold text-[#1f4fa3] underline-offset-4 hover:underline">
              Create an account
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}
