"use client";

import { ArrowRight, AtSign, Camera, Check, MessageCircle, Moon, Play, Rss, Sun, type LucideIcon } from "lucide-react";
import { useId, useState, useSyncExternalStore, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface FooterLinkColumn {
  title: string;
  links: { label: string; href: string; badge?: string }[];
}

export interface FooterSocial {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface ToggleThemeFooterProps {
  /** Brand slot: logo or wordmark. */
  brand?: ReactNode;
  tagline?: string;
  columns?: FooterLinkColumn[];
  socials?: FooterSocial[];
  /** Hide the newsletter form by passing false. */
  newsletter?: { title: string; description: string; placeholder?: string; cta?: string } | false;
  onSubscribe?: (email: string) => void;
  copyright?: string;
  legal?: { label: string; href: string }[];
  /** Controlled theme. When omitted the footer toggles the "dark" class on <html>. */
  theme?: "light" | "dark";
  onThemeChange?: (theme: "light" | "dark") => void;
  className?: string;
}

const DEFAULT_COLUMNS: FooterLinkColumn[] = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#" },
      { label: "Integrations", href: "#" },
      { label: "Pricing", href: "#" },
      { label: "Changelog", href: "#", badge: "New" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", href: "#" },
      { label: "Guides", href: "#" },
      { label: "API status", href: "#" },
      { label: "Community", href: "#" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#" },
      { label: "Careers", href: "#", badge: "4 open" },
      { label: "Press kit", href: "#" },
      { label: "Contact", href: "#" },
    ],
  },
];

const DEFAULT_SOCIALS: FooterSocial[] = [
  { label: "Blog feed", href: "#", icon: Rss },
  { label: "Community chat", href: "#", icon: MessageCircle },
  { label: "Video tutorials", href: "#", icon: Play },
  { label: "Photo journal", href: "#", icon: Camera },
  { label: "Email us", href: "#", icon: AtSign },
];

const DEFAULT_LEGAL = [
  { label: "Privacy", href: "#" },
  { label: "Terms", href: "#" },
  { label: "Cookies", href: "#" },
];

function DefaultBrand() {
  return (
    <span className="inline-flex items-center gap-2 text-lg font-semibold tracking-tight">
      <span className="grid size-8 place-items-center rounded-lg bg-primary text-sm font-bold text-primary-foreground" aria-hidden>
        H
      </span>
      Halcyon
    </span>
  );
}

function subscribeHtmlClass(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => mo.disconnect();
}
const getHtmlDark = () => document.documentElement.classList.contains("dark");
const getServerDark = () => false;

function ThemeToggle({ theme, onChange }: { theme: "light" | "dark"; onChange: (t: "light" | "dark") => void }) {
  const options = [
    { value: "light" as const, label: "Light theme", icon: Sun },
    { value: "dark" as const, label: "Dark theme", icon: Moon },
  ];
  return (
    <div role="radiogroup" aria-label="Color theme" className="relative inline-flex rounded-full border border-border bg-muted p-1">
      <span
        aria-hidden
        className={cn(
          "absolute top-1 bottom-1 left-1 w-8 rounded-full bg-background shadow-sm transition-transform duration-300 ease-out motion-reduce:transition-none",
          theme === "dark" && "translate-x-8",
        )}
      />
      {options.map((o) => {
        const Icon = o.icon;
        const active = theme === o.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={o.label}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => {
              if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
                e.preventDefault();
                const next = theme === "light" ? "dark" : "light";
                onChange(next);
                const group = e.currentTarget.parentElement;
                requestAnimationFrame(() => group?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus());
              }
            }}
            className={cn(
              "relative z-10 grid size-8 place-items-center rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="size-4" aria-hidden />
          </button>
        );
      })}
    </div>
  );
}

export default function ToggleThemeFooter({
  brand = <DefaultBrand />,
  tagline = "Calm, fast project planning for small teams. Built in Lisbon, used in 60 countries.",
  columns = DEFAULT_COLUMNS,
  socials = DEFAULT_SOCIALS,
  newsletter = {
    title: "The Friday brief",
    description: "One short email a week with product updates and planning tips. No spam.",
    placeholder: "you@company.com",
    cta: "Subscribe",
  },
  onSubscribe,
  copyright = "© 2026 Halcyon Labs, Inc. All rights reserved.",
  legal = DEFAULT_LEGAL,
  theme: themeProp,
  onThemeChange,
  className,
}: ToggleThemeFooterProps) {
  const emailId = useId();
  const htmlDark = useSyncExternalStore(subscribeHtmlClass, getHtmlDark, getServerDark);
  const theme = themeProp ?? (htmlDark ? "dark" : "light");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "done">("idle");

  const setTheme = (t: "light" | "dark") => {
    if (onThemeChange) onThemeChange(t);
    if (themeProp === undefined) {
      const root = document.documentElement;
      root.classList.toggle("dark", t === "dark");
      root.classList.toggle("light", t === "light");
      root.style.colorScheme = t;
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus("error");
      return;
    }
    setStatus("done");
    onSubscribe?.(email);
    setEmail("");
  };

  return (
    <footer className={cn("w-full border-t border-border bg-background text-foreground", className)}>
      <div className="mx-auto max-w-6xl px-4 pt-14 pb-8 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_2fr]">
          <div className="max-w-sm">
            {brand}
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{tagline}</p>
            {newsletter && (
              <form onSubmit={submit} noValidate className="mt-6">
                <p className="text-sm font-semibold">{newsletter.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{newsletter.description}</p>
                <div className="mt-3 flex gap-2">
                  <label htmlFor={emailId} className="sr-only">
                    Email address
                  </label>
                  <input
                    id={emailId}
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status !== "idle") setStatus("idle");
                    }}
                    placeholder={newsletter.placeholder ?? "you@company.com"}
                    aria-invalid={status === "error"}
                    aria-describedby={`${emailId}-msg`}
                    className="h-10 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <button
                    type="submit"
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
                  >
                    {newsletter.cta ?? "Subscribe"}
                    <ArrowRight className="size-4" aria-hidden />
                  </button>
                </div>
                <p id={`${emailId}-msg`} aria-live="polite" className={cn("mt-2 min-h-4 text-xs", status === "error" ? "text-destructive" : "text-muted-foreground")}>
                  {status === "error" && "Please enter a valid email address."}
                  {status === "done" && (
                    <span className="inline-flex items-center gap-1 text-foreground">
                      <Check className="size-3.5" aria-hidden /> Thanks, you are on the list.
                    </span>
                  )}
                </p>
              </form>
            )}
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((col) => (
              <div key={col.title}>
                <h3 className="text-sm font-semibold">{col.title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <a
                        href={l.href}
                        className="inline-flex items-center gap-2 rounded text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      >
                        {l.label}
                        {l.badge && (
                          <span className="rounded-full border border-border bg-muted px-1.5 py-px text-[10px] font-medium text-foreground">{l.badge}</span>
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-6 border-t border-border pt-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <p className="text-xs text-muted-foreground">{copyright}</p>
            <ul className="flex gap-4">
              {legal.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="rounded text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex items-center justify-between gap-4 md:justify-end">
            <ul className="flex items-center gap-1">
              {socials.map((s) => {
                const Icon = s.icon;
                return (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      aria-label={s.label}
                      className="grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      <Icon className="size-4" aria-hidden />
                    </a>
                  </li>
                );
              })}
            </ul>
            <ThemeToggle theme={theme} onChange={setTheme} />
          </div>
        </div>
      </div>
    </footer>
  );
}
