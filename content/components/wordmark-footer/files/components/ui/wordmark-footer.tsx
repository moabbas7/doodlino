"use client";

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FooterColumn {
  title: string;
  links: { label: string; href: string }[];
}

export interface WordmarkFooterProps {
  brand: string;
  tagline?: string;
  columns: FooterColumn[];
  socials?: { label: string; href: string; icon: ReactNode }[];
  /** Called with the email when someone subscribes; leave out to hide the form. */
  onSubscribe?: (email: string) => void | Promise<void>;
  copyright?: string;
  className?: string;
}

/** A SaaS footer with link columns, socials and a newsletter form, closed by a huge wordmark that rises into view as you reach it. */
export default function WordmarkFooter({ brand, tagline, columns, socials = [], onSubscribe, copyright, className }: WordmarkFooterProps) {
  const ref = useRef<HTMLElement>(null);
  const emailId = useId();
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["35%", "0%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.9], reduce ? [1, 1] : [0.2, 1]);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!onSubscribe) return;
    setState("busy");
    try {
      await onSubscribe(email.trim());
      setState("done");
      setEmail("");
    } catch {
      setState("error");
    }
  };

  return (
    <footer ref={ref} className={cn("relative overflow-hidden border-t bg-background", className)}>
      <div className="mx-auto grid max-w-6xl gap-12 px-6 pb-8 pt-16 lg:grid-cols-[1.3fr_2fr]">
        <div className="grid content-start gap-5">
          <p className="text-lg font-semibold tracking-tight">{brand}</p>
          {tagline && <p className="max-w-xs text-sm text-muted-foreground">{tagline}</p>}
          {onSubscribe && (
            <form onSubmit={submit} className="grid max-w-sm gap-2">
              <label htmlFor={emailId} className="text-sm font-medium">Get the monthly update</label>
              <div className="flex rounded-full border bg-card p-1 focus-within:ring-2 focus-within:ring-ring">
                <input
                  id={emailId}
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (state !== "busy") setState("idle");
                  }}
                  placeholder="you@company.com"
                  autoComplete="email"
                  className="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground"
                />
                <button type="submit" disabled={state === "busy"} aria-label="Subscribe" className="grid size-9 shrink-0 place-items-center rounded-full bg-foreground text-background transition hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {state === "done" ? <Check className="size-4" aria-hidden="true" /> : <ArrowRight className="size-4" aria-hidden="true" />}
                </button>
              </div>
              <p className="min-h-5 text-xs text-muted-foreground" role="status">
                {state === "done" ? "Thanks — check your inbox to confirm." : state === "error" ? "That didn't go through. Try again." : "One email a month. No spam."}
              </p>
            </form>
          )}
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {columns.map((c) => (
            <div key={c.title} className="grid content-start gap-3">
              <p className="text-sm font-semibold">{c.title}</p>
              <ul className="grid gap-2">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} className="group inline-flex items-center text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      <span className="relative">
                        {l.label}
                        <span className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-current transition-transform duration-300 group-hover:scale-x-100" />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t px-6 py-6">
        <p className="text-xs text-muted-foreground">{copyright ?? `© ${new Date().getFullYear()} ${brand}. All rights reserved.`}</p>
        {socials.length > 0 && (
          <ul className="flex gap-2">
            {socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} aria-label={s.label} className="grid size-9 place-items-center rounded-full border text-muted-foreground transition hover:-translate-y-0.5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {s.icon}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="pointer-events-none select-none overflow-hidden px-4" aria-hidden="true">
        <motion.p
          style={{ y, opacity }}
          className="translate-y-[12%] bg-gradient-to-b from-foreground/90 to-foreground/10 bg-clip-text text-center font-display text-[22vw] font-black leading-[0.8] tracking-tighter text-transparent lg:text-[16rem]"
        >
          {brand}
        </motion.p>
      </div>
    </footer>
  );
}
