"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, AtSign, Check, Loader2, MessagesSquare, Rss, Video, type LucideIcon } from "lucide-react";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface FooterLink {
  label: string;
  href: string;
  /** Small pill next to the link, e.g. "New". */
  badge?: string;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export interface FooterSocial {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface NewsletterColumnFooterProps {
  /** Logo or wordmark slot. */
  brand?: ReactNode;
  tagline?: string;
  columns?: FooterColumn[];
  socials?: FooterSocial[];
  newsletterTitle?: string;
  newsletterText?: string;
  /** Return a promise to show a loading state; reject to show an error. */
  onSubscribe?: (email: string) => void | Promise<void>;
  copyright?: string;
  legalLinks?: FooterLink[];
  className?: string;
}

function DefaultBrand() {
  return (
    <span className="inline-flex items-center gap-2 text-lg font-semibold tracking-tight">
      <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
        <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
          <path d="M4 18 12 4l8 14H4Z" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      </span>
      Northwind
    </span>
  );
}

const DEFAULT_COLUMNS: FooterColumn[] = [
  {
    title: "Product",
    links: [
      { label: "Overview", href: "#" },
      { label: "Workflows", href: "#", badge: "New" },
      { label: "Integrations", href: "#" },
      { label: "Pricing", href: "#" },
      { label: "Changelog", href: "#" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#" },
      { label: "Careers", href: "#", badge: "6" },
      { label: "Customers", href: "#" },
      { label: "Press kit", href: "#" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", href: "#" },
      { label: "Guides", href: "#" },
      { label: "API status", href: "#" },
      { label: "Help center", href: "#" },
    ],
  },
];

const DEFAULT_SOCIALS: FooterSocial[] = [
  { label: "Community forum", href: "#", icon: MessagesSquare },
  { label: "Video tutorials", href: "#", icon: Video },
  { label: "RSS feed", href: "#", icon: Rss },
  { label: "Email us", href: "#", icon: AtSign },
];

const DEFAULT_LEGAL: FooterLink[] = [
  { label: "Privacy", href: "#" },
  { label: "Terms", href: "#" },
  { label: "Cookies", href: "#" },
];

type Status = "idle" | "loading" | "done" | "error";

export default function NewsletterColumnFooter({
  brand = <DefaultBrand />,
  tagline = "The planning workspace for teams that ship on time, every time.",
  columns = DEFAULT_COLUMNS,
  socials = DEFAULT_SOCIALS,
  newsletterTitle = "Get the monthly digest",
  newsletterText = "Product updates and one long read on how great teams plan. No spam, unsubscribe any time.",
  onSubscribe,
  copyright = "© 2026 Northwind Labs, Inc. All rights reserved.",
  legalLinks = DEFAULT_LEGAL,
  className,
}: NewsletterColumnFooterProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus("error");
      setError("Please enter a valid email address.");
      return;
    }
    setStatus("loading");
    setError("");
    try {
      await (onSubscribe ? onSubscribe(email) : new Promise<void>((r) => setTimeout(r, 900)));
      setStatus("done");
    } catch {
      setStatus("error");
      setError("Something went wrong. Please try again.");
    }
  };

  const linkCls =
    "rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

  return (
    <footer className={cn("w-full border-t border-border bg-background text-foreground", className)}>
      <div className="mx-auto max-w-6xl px-5 pt-14 pb-8 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_2fr]">
          <div className="max-w-sm">
            <a href="#" aria-label="Home" className="inline-block rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
              {brand}
            </a>
            <p className="mt-4 text-sm text-pretty text-muted-foreground">{tagline}</p>

            <div className="mt-8 rounded-2xl border border-border bg-card p-4 shadow-sm">
              <h2 id={`${id}-nl`} className="text-sm font-semibold text-card-foreground">
                {newsletterTitle}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">{newsletterText}</p>
              <AnimatePresence mode="wait" initial={false}>
                {status === "done" ? (
                  <motion.p
                    key="done"
                    role="status"
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-3 flex items-center gap-2 rounded-lg bg-muted px-3 py-2.5 text-sm font-medium"
                  >
                    <Check className="size-4 text-[var(--chart-3)]" aria-hidden />
                    You&apos;re in. Check {email} to confirm.
                  </motion.p>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={submit}
                    noValidate
                    aria-labelledby={`${id}-nl`}
                    exit={reduce ? undefined : { opacity: 0, y: -6 }}
                    className="mt-3"
                  >
                    <div className="flex gap-2">
                      <label htmlFor={`${id}-email`} className="sr-only">
                        Email address
                      </label>
                      <input
                        id={`${id}-email`}
                        type="email"
                        autoComplete="email"
                        placeholder="you@company.com"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (status === "error") setStatus("idle");
                        }}
                        aria-invalid={status === "error"}
                        aria-describedby={status === "error" ? `${id}-err` : undefined}
                        className="h-10 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 text-sm placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none aria-[invalid=true]:border-destructive"
                      />
                      <button
                        type="submit"
                        disabled={status === "loading"}
                        aria-label="Subscribe"
                        className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none disabled:opacity-70"
                      >
                        {status === "loading" ? (
                          <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
                        ) : (
                          <>
                            <span className="hidden sm:inline">Subscribe</span>
                            <ArrowRight className="size-4" aria-hidden />
                          </>
                        )}
                      </button>
                    </div>
                    {status === "error" && (
                      <p id={`${id}-err`} role="alert" className="mt-2 text-xs text-destructive">
                        {error}
                      </p>
                    )}
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((col) => (
              <div key={col.title}>
                <h3 className="text-xs font-semibold tracking-wider text-foreground uppercase">{col.title}</h3>
                <ul className="mt-4 space-y-3">
                  {col.links.map((l) => (
                    <li key={l.label} className="flex items-center gap-2">
                      <a href={l.href} className={linkCls}>
                        {l.label}
                      </a>
                      {l.badge && (
                        <span className="rounded-full border border-border bg-muted px-1.5 py-px text-[10px] font-medium text-muted-foreground">
                          {l.badge}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-14 flex flex-col-reverse gap-6 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:gap-6">
            <p>{copyright}</p>
            <ul className="flex flex-wrap gap-4">
              {legalLinks.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className={cn(linkCls, "text-xs")}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <ul className="flex gap-2">
            {socials.map(({ label, href, icon: Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  aria-label={label}
                  title={label}
                  className="grid size-9 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <Icon className="size-4" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
