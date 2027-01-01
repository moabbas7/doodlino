"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, ChevronDown, Loader2, Mail, ShieldCheck } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { cn } from "@/lib/utils";

export interface ConsentGatedWaitlistProps {
  badge?: string;
  title?: string;
  description?: string;
  placeholder?: string;
  buttonLabel?: string;
  /** Short label next to the agreement checkbox. */
  consentLabel?: string;
  /** Key points of the terms, shown in the expandable summary. */
  terms?: string[];
  termsHref?: string;
  privacyHref?: string;
  successTitle?: string;
  successText?: string;
  /** Called with the email once it is valid and the terms are accepted. Throw to show an error. */
  onSubmit?: (email: string) => void | Promise<void>;
  className?: string;
}

const DEFAULT_TERMS = [
  "We email you at most twice a month: product news and early-access invites.",
  "Your address is never sold or shared with advertisers.",
  "Every email has a one-click unsubscribe link, and we delete your data on request.",
  "Early-access spots are offered in sign-up order and are not transferable.",
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Status = "idle" | "loading" | "success";

/** A waitlist sign-up card that validates the email and requires agreeing to a readable terms summary before joining. */
export default function ConsentGatedWaitlist({
  badge = "Private beta",
  title = "Join the Lumen waitlist",
  description = "Be first to try the calmest way to write release notes. We are letting in 500 teams a week.",
  placeholder = "you@company.com",
  buttonLabel = "Join waitlist",
  consentLabel = "I agree to the terms and the privacy policy",
  terms = DEFAULT_TERMS,
  termsHref = "#terms",
  privacyHref = "#privacy",
  successTitle = "You're on the list",
  successText = "Check your inbox to confirm your address. We'll write when your spot opens.",
  onSubmit,
  className,
}: ConsentGatedWaitlistProps) {
  const [email, setEmail] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [consentError, setConsentError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const id = useId();

  const validateEmail = (value: string) => {
    if (!value.trim()) return "Enter your email address.";
    if (!EMAIL_RE.test(value.trim())) return "That doesn't look like a valid email.";
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const eErr = validateEmail(email);
    const cErr = agreed ? null : "Please accept the terms to continue.";
    setEmailError(eErr);
    setConsentError(cErr);
    setFormError(null);
    if (eErr || cErr) return;
    setStatus("loading");
    try {
      if (onSubmit) await onSubmit(email.trim());
      else await new Promise((r) => setTimeout(r, 1200));
      setStatus("success");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("idle");
    }
  };

  const reset = () => {
    setEmail("");
    setAgreed(false);
    setStatus("idle");
  };

  const fade = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -12 } };

  return (
    <section
      aria-labelledby={`${id}-title`}
      className={cn("relative mx-auto w-full max-w-lg overflow-hidden rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-xl shadow-black/5 sm:p-8", className)}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-28 -right-20 size-64 rounded-full bg-[radial-gradient(closest-side,var(--chart-2),transparent)] opacity-20 blur-2xl"
      />
      <AnimatePresence mode="wait" initial={false}>
        {status === "success" ? (
          <motion.div key="done" {...fade} transition={{ duration: 0.3 }} className="relative py-6 text-center" role="status" aria-live="polite">
            <motion.span
              initial={reduce ? false : { scale: 0.4, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 18 }}
              className="mx-auto grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg"
            >
              <Check className="size-7" aria-hidden />
            </motion.span>
            <h2 className="mt-5 text-2xl font-semibold tracking-tight">{successTitle}</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-pretty text-muted-foreground">{successText}</p>
            <p className="mt-4 text-sm font-medium break-all">{email.trim()}</p>
            <button
              type="button"
              onClick={reset}
              className="mt-6 rounded-full border border-border px-4 py-2 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            >
              Use a different email
            </button>
          </motion.div>
        ) : (
          <motion.div key="form" {...fade} transition={{ duration: 0.3 }} className="relative">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground">
              <span className="size-1.5 rounded-full bg-[var(--chart-2)]" aria-hidden />
              {badge}
            </span>
            <h2 id={`${id}-title`} className="mt-4 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
              {title}
            </h2>
            <p className="mt-2 text-sm text-pretty text-muted-foreground sm:text-base">{description}</p>

            <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor={`${id}-email`} className="text-sm font-medium">
                  Work email
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                  <input
                    id={`${id}-email`}
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={email}
                    placeholder={placeholder}
                    disabled={status === "loading"}
                    aria-invalid={!!emailError}
                    aria-describedby={emailError ? `${id}-email-err` : undefined}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError(validateEmail(e.target.value));
                    }}
                    onBlur={() => email && setEmailError(validateEmail(email))}
                    className={cn(
                      "h-12 w-full rounded-xl border bg-background pr-4 pl-10 text-sm outline-none transition-shadow placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
                      emailError ? "border-destructive" : "border-input",
                    )}
                  />
                </div>
                {emailError && (
                  <p id={`${id}-email-err`} className="mt-1.5 text-xs text-destructive">
                    {emailError}
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-border bg-background/60">
                <div className="flex items-start gap-3 p-3.5">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={agreed}
                    id={`${id}-consent-box`}
                    aria-describedby={consentError ? `${id}-consent-err` : undefined}
                    disabled={status === "loading"}
                    onClick={() => {
                      setAgreed((v) => !v);
                      setConsentError(null);
                    }}
                    className={cn(
                      "mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      agreed ? "border-primary bg-primary text-primary-foreground" : consentError ? "border-destructive" : "border-input bg-background",
                    )}
                  >
                    {agreed && <Check className="size-3.5" strokeWidth={3} aria-hidden />}
                  </button>
                  <div className="min-w-0 flex-1 text-sm">
                    <label htmlFor={`${id}-consent-box`} className="cursor-pointer select-none">
                      {consentLabel}
                    </label>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      Read the full{" "}
                      <a href={termsHref} className="underline underline-offset-2 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
                        terms
                      </a>{" "}
                      and{" "}
                      <a href={privacyHref} className="underline underline-offset-2 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
                        privacy policy
                      </a>
                      .
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  aria-expanded={showTerms}
                  aria-controls={`${id}-terms`}
                  onClick={() => setShowTerms((v) => !v)}
                  className="flex w-full items-center justify-between gap-2 border-t border-border px-3.5 py-2.5 text-xs font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                >
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="size-3.5" aria-hidden />
                    Terms in plain words
                  </span>
                  <ChevronDown className={cn("size-4 transition-transform duration-300", showTerms && "rotate-180")} aria-hidden />
                </button>
                <AnimatePresence initial={false}>
                  {showTerms && (
                    <motion.div
                      id={`${id}-terms`}
                      initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                      exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <ul className="space-y-2 px-3.5 pb-3.5">
                        {terms.map((t) => (
                          <li key={t} className="flex gap-2 text-xs leading-relaxed text-muted-foreground">
                            <Check className="mt-0.5 size-3.5 shrink-0 text-foreground" aria-hidden />
                            {t}
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              {consentError && (
                <p id={`${id}-consent-err`} className="-mt-2 text-xs text-destructive">
                  {consentError}
                </p>
              )}

              <button
                type="submit"
                disabled={status === "loading"}
                className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-medium text-primary-foreground shadow-sm transition-opacity outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-wait disabled:opacity-70"
              >
                {status === "loading" ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                    Joining…
                  </>
                ) : (
                  <>
                    {buttonLabel}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </>
                )}
              </button>
              <p aria-live="polite" className="min-h-4 text-center text-xs text-destructive">
                {formError}
              </p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
