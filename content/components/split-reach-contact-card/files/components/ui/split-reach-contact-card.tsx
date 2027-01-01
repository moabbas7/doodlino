"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, ArrowRight, CheckCircle2, Clock, Loader2, Mail, MapPin, Phone } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { cn } from "@/lib/utils";

export interface ContactValues {
  name: string;
  email: string;
  message: string;
}

export interface ContactDetail {
  icon: "email" | "phone" | "address" | "hours";
  label: string;
  value: string;
  href?: string;
}

export interface SplitReachContactCardProps {
  title?: string;
  subtitle?: string;
  details?: ContactDetail[];
  /** Called with valid values. Throw or reject to show the error state. */
  onSubmit?: (values: ContactValues) => void | Promise<void>;
  submitLabel?: string;
  className?: string;
}

const DEFAULT_DETAILS: ContactDetail[] = [
  { icon: "email", label: "Email", value: "hello@lumenworks.io", href: "mailto:hello@lumenworks.io" },
  { icon: "phone", label: "Phone", value: "+1 (415) 555-0142", href: "tel:+14155550142" },
  { icon: "address", label: "Studio", value: "214 Mission St, San Francisco" },
  { icon: "hours", label: "Hours", value: "Mon to Fri, 9am to 6pm PT" },
];

const ICONS = { email: Mail, phone: Phone, address: MapPin, hours: Clock } as const;

type Errors = Partial<Record<keyof ContactValues, string>>;

function validate(v: ContactValues): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = "Enter a valid email address.";
  if (v.message.trim().length < 10) e.message = "Tell us a little more (at least 10 characters).";
  return e;
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** A two-panel contact card: details with icons on one side, a validated form with loading, success and error states on the other. */
export default function SplitReachContactCard({
  title = "Let's talk about your project",
  subtitle = "Send us a note and a real person will reply within one business day.",
  details = DEFAULT_DETAILS,
  onSubmit = () => wait(1200),
  submitLabel = "Send message",
  className,
}: SplitReachContactCardProps) {
  const reduce = useReducedMotion();
  const id = useId();
  const [values, setValues] = useState<ContactValues>({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof ContactValues, boolean>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  const set = (k: keyof ContactValues, v: string) => {
    const next = { ...values, [k]: v };
    setValues(next);
    if (touched[k]) setErrors(validate(next));
  };

  const blur = (k: keyof ContactValues) => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors(validate(values));
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    setTouched({ name: true, email: true, message: true });
    if (Object.keys(errs).length) {
      const first = (["name", "email", "message"] as const).find((k) => errs[k]);
      if (first) document.getElementById(`${id}-${first}`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      await onSubmit({ name: values.name.trim(), email: values.email.trim(), message: values.message.trim() });
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  const reset = () => {
    setValues({ name: "", email: "", message: "" });
    setErrors({});
    setTouched({});
    setStatus("idle");
  };

  const field = (k: keyof ContactValues) => ({
    id: `${id}-${k}`,
    name: k,
    value: values[k],
    "aria-invalid": touched[k] && !!errors[k],
    "aria-describedby": touched[k] && errors[k] ? `${id}-${k}-err` : undefined,
    onBlur: () => blur(k),
    disabled: status === "sending",
    className: cn(
      "w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm text-foreground shadow-xs transition-colors outline-none placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
      touched[k] && errors[k] ? "border-destructive" : "border-input",
    ),
  });

  const Err = ({ k }: { k: keyof ContactValues }) => (
    <AnimatePresence initial={false}>
      {touched[k] && errors[k] && (
        <motion.p
          id={`${id}-${k}-err`}
          initial={{ opacity: 0, y: reduce ? 0 : -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="mt-1.5 text-xs text-destructive"
        >
          {errors[k]}
        </motion.p>
      )}
    </AnimatePresence>
  );

  return (
    <div
      className={cn(
        "grid w-full max-w-4xl overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-sm md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]",
        className,
      )}
    >
      <aside className="relative overflow-hidden bg-primary p-6 text-primary-foreground sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-primary-foreground/10 blur-2xl"
        />
        <div aria-hidden className="pointer-events-none absolute -bottom-20 -left-16 size-56 rounded-full bg-primary-foreground/10" />
        <h2 className="relative text-2xl leading-tight font-semibold tracking-tight text-balance">{title}</h2>
        <p className="relative mt-3 text-sm text-pretty text-primary-foreground/75">{subtitle}</p>
        <ul className="relative mt-8 space-y-4">
          {details.map((d) => {
            const Icon = ICONS[d.icon];
            const body = (
              <>
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-foreground/10 ring-1 ring-primary-foreground/15">
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs text-primary-foreground/65">{d.label}</span>
                  <span className="block truncate text-sm font-medium">{d.value}</span>
                </span>
              </>
            );
            return (
              <li key={d.label}>
                {d.href ? (
                  <a
                    href={d.href}
                    className="-m-1.5 flex items-center gap-3 rounded-xl p-1.5 transition-colors outline-none hover:bg-primary-foreground/10 focus-visible:ring-2 focus-visible:ring-primary-foreground"
                  >
                    {body}
                  </a>
                ) : (
                  <div className="flex items-center gap-3">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </aside>

      <div className="relative p-6 sm:p-8">
        <AnimatePresence mode="wait" initial={false}>
          {status === "success" ? (
            <motion.div
              key="ok"
              role="status"
              initial={{ opacity: 0, scale: reduce ? 1 : 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex h-full min-h-[360px] flex-col items-center justify-center text-center"
            >
              <motion.span
                initial={reduce ? false : { scale: 0, rotate: -30 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
                className="grid size-14 place-items-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
              >
                <CheckCircle2 className="size-7" aria-hidden />
              </motion.span>
              <h3 className="mt-4 text-lg font-semibold">Message sent</h3>
              <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                Thanks{values.name ? `, ${values.name.trim().split(" ")[0]}` : ""}. We will reply to {values.email || "you"} soon.
              </p>
              <button
                type="button"
                onClick={reset}
                className="mt-6 rounded-full border border-border px-4 py-2 text-sm font-medium transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
              >
                Send another
              </button>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              noValidate
              onSubmit={submit}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
              aria-label="Contact form"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor={`${id}-name`} className="mb-1.5 block text-sm font-medium">
                    Name
                  </label>
                  <input {...field("name")} type="text" autoComplete="name" placeholder="Ada Fischer" onChange={(e) => set("name", e.target.value)} />
                  <Err k="name" />
                </div>
                <div>
                  <label htmlFor={`${id}-email`} className="mb-1.5 block text-sm font-medium">
                    Email
                  </label>
                  <input
                    {...field("email")}
                    type="email"
                    autoComplete="email"
                    placeholder="ada@company.com"
                    onChange={(e) => set("email", e.target.value)}
                  />
                  <Err k="email" />
                </div>
              </div>
              <div>
                <label htmlFor={`${id}-message`} className="mb-1.5 block text-sm font-medium">
                  Message
                </label>
                <textarea
                  {...field("message")}
                  rows={5}
                  placeholder="We are planning a new onboarding flow and would love a hand with…"
                  onChange={(e) => set("message", e.target.value)}
                  className={cn(field("message").className, "resize-none")}
                />
                <div className="flex items-start justify-between gap-3">
                  <Err k="message" />
                  <span className="mt-1.5 ml-auto text-xs text-muted-foreground tabular-nums">{values.message.length}/1000</span>
                </div>
              </div>

              <AnimatePresence>
                {status === "error" && (
                  <motion.div
                    role="alert"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <p className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                      <AlertCircle className="size-4 shrink-0" aria-hidden />
                      Something went wrong. Please try again in a moment.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                type="submit"
                disabled={status === "sending"}
                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground shadow-sm transition outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-70 sm:w-auto"
              >
                {status === "sending" ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                    Sending…
                  </>
                ) : (
                  <>
                    {submitLabel}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </>
                )}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
