"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Loader2, Mail, MapPin, Phone } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ContactMessage {
  name: string;
  email: string;
  message: string;
}

export interface ContactDetails {
  email: string;
  phone?: string;
  office?: string;
  hours?: string;
  socials?: { label: string; href: string }[];
}

export interface SplitContactPageProps {
  title?: string;
  intro?: ReactNode;
  details: ContactDetails;
  onSubmit: (msg: ContactMessage) => Promise<void> | void;
  className?: string;
}

type Errors = Partial<Record<keyof ContactMessage, string>>;

function check(v: ContactMessage): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = "Enter an email like you@company.com.";
  if (v.message.trim().length < 10) e.message = "Tell us a little more (at least 10 characters).";
  return e;
}

/** A contact page: details and socials on one side, a validated message form with sending, sent and error states on the other. */
export default function SplitContactPage({ title = "Get in touch", intro, details, onSubmit, className }: SplitContactPageProps) {
  const [v, setV] = useState<ContactMessage>({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const reduce = useReducedMotion();
  const id = useId();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = check(v);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) return document.getElementById(`${id}-${first}`)?.focus();
    setState("sending");
    try {
      await onSubmit({ name: v.name.trim(), email: v.email.trim(), message: v.message.trim() });
      setState("sent");
    } catch {
      setState("error");
    }
  };

  const set = (k: keyof ContactMessage, val: string) => {
    setV((x) => ({ ...x, [k]: val }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };
  const box = (k: keyof ContactMessage) => cn("w-full rounded-xl border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring", errors[k] ? "border-destructive" : "border-input");
  const err = (k: keyof ContactMessage) => errors[k] && <p id={`${id}-${k}-err`} className="text-xs text-destructive">{errors[k]}</p>;
  const aria = (k: keyof ContactMessage) => ({ "aria-invalid": Boolean(errors[k]), "aria-describedby": errors[k] ? `${id}-${k}-err` : undefined });

  const rows = [
    { icon: Mail, label: "Email", value: details.email, href: `mailto:${details.email}` },
    details.phone && { icon: Phone, label: "Phone", value: details.phone, href: `tel:${details.phone.replace(/[^+\d]/g, "")}` },
    details.office && { icon: MapPin, label: "Office", value: details.office },
  ].filter(Boolean) as { icon: typeof Mail; label: string; value: string; href?: string }[];

  return (
    <section className={cn("mx-auto grid w-full max-w-6xl gap-12 px-4 py-16 lg:grid-cols-[1fr_1.1fr] lg:gap-20", className)}>
      <div>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">{title}</h1>
        {intro && <div className="mt-4 max-w-md text-muted-foreground text-pretty">{intro}</div>}
        <dl className="mt-10 grid gap-6">
          {rows.map((r) => (
            <div key={r.label} className="flex gap-4">
              <span className="grid size-10 flex-none place-items-center rounded-xl border bg-card"><r.icon className="size-4" aria-hidden="true" /></span>
              <div>
                <dt className="text-sm text-muted-foreground">{r.label}</dt>
                <dd className="font-medium">{r.href ? <a href={r.href} className="rounded underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{r.value}</a> : r.value}</dd>
              </div>
            </div>
          ))}
          {details.hours && <p className="text-sm text-muted-foreground">{details.hours}</p>}
        </dl>
        {details.socials && details.socials.length > 0 && (
          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Social links">
            {details.socials.map((s) => (
              <li key={s.href}><a href={s.href} className="inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{s.label}</a></li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-3xl border bg-card p-6 shadow-sm sm:p-8">
        <AnimatePresence mode="wait" initial={false}>
          {state === "sent" ? (
            <motion.div key="sent" role="status" initial={reduce ? false : { opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="grid min-h-80 place-content-center justify-items-center gap-3 text-center">
              <span className="grid size-12 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="size-6" aria-hidden="true" /></span>
              <h2 className="text-lg font-semibold">Message sent</h2>
              <p className="max-w-xs text-sm text-muted-foreground">Thanks, {v.name.split(" ")[0]}. We reply within one working day at {v.email}.</p>
              <button type="button" onClick={() => { setV({ name: "", email: "", message: "" }); setState("idle"); }} className="text-sm font-medium underline-offset-4 hover:underline">Send another message</button>
            </motion.div>
          ) : (
            <motion.form key="form" noValidate onSubmit={submit} exit={reduce ? undefined : { opacity: 0 }} className="grid gap-4">
              <h2 className="text-lg font-semibold">Send us a message</h2>
              <div className="grid gap-1.5">
                <label htmlFor={`${id}-name`} className="text-sm font-medium">Name</label>
                <input id={`${id}-name`} value={v.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" className={cn(box("name"), "h-11")} {...aria("name")} />
                {err("name")}
              </div>
              <div className="grid gap-1.5">
                <label htmlFor={`${id}-email`} className="text-sm font-medium">Email</label>
                <input id={`${id}-email`} type="email" value={v.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" className={cn(box("email"), "h-11")} {...aria("email")} />
                {err("email")}
              </div>
              <div className="grid gap-1.5">
                <label htmlFor={`${id}-message`} className="text-sm font-medium">Message</label>
                <textarea id={`${id}-message`} rows={5} value={v.message} onChange={(e) => set("message", e.target.value)} maxLength={2000} className={cn(box("message"), "resize-y py-2.5")} {...aria("message")} />
                {err("message")}
              </div>
              {state === "error" && <p role="alert" className="text-sm text-destructive">Your message didn&apos;t send. Check your connection and try again, or email {details.email}.</p>}
              <button type="submit" disabled={state === "sending"} className="mt-1 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card">
                {state === "sending" && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                Send message
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
