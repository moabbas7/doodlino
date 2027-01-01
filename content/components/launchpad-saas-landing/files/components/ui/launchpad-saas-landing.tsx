"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, BarChart3, Check, Layers, Menu, ShieldCheck, Sparkles, Workflow, X, Zap } from "lucide-react";
import { useEffect, useId, useState, type ComponentType } from "react";
import { cn } from "@/lib/utils";

type IconType = ComponentType<{ className?: string }>;

export interface LandingNavLink {
  label: string;
  href: string;
}

export interface LandingFeature {
  icon?: IconType;
  title: string;
  description: string;
}

export interface LandingStat {
  value: string;
  label: string;
}

export interface LandingFooterColumn {
  title: string;
  links: LandingNavLink[];
}

export interface LaunchpadSaasLandingConfig {
  brand: string;
  nav: LandingNavLink[];
  signIn: LandingNavLink;
  announcement?: { label: string; href: string };
  headline: string;
  highlight?: string;
  subheadline: string;
  primaryCta: LandingNavLink;
  secondaryCta?: LandingNavLink;
  bullets?: string[];
  heroImage: { src: string; alt: string };
  logos?: string[];
  featuresTitle: string;
  featuresSubtitle: string;
  features: LandingFeature[];
  stats?: LandingStat[];
  ctaTitle: string;
  ctaText: string;
  footerColumns: LandingFooterColumn[];
  copyright: string;
}

export interface LaunchpadSaasLandingProps {
  config?: Partial<LaunchpadSaasLandingConfig>;
  className?: string;
}

const DEFAULT_CONFIG: LaunchpadSaasLandingConfig = {
  brand: "Northwind",
  nav: [
    { label: "Product", href: "#product" },
    { label: "Features", href: "#features" },
    { label: "Pricing", href: "#pricing" },
    { label: "Customers", href: "#customers" },
    { label: "Docs", href: "#docs" },
  ],
  signIn: { label: "Sign in", href: "#signin" },
  announcement: { label: "New: AI forecasting is live for every plan", href: "#changelog" },
  headline: "Plan, ship and measure",
  highlight: "in one calm workspace",
  subheadline:
    "Northwind brings roadmaps, sprints and product analytics together, so your team spends less time updating tools and more time building.",
  primaryCta: { label: "Start free trial", href: "#signup" },
  secondaryCta: { label: "Book a demo", href: "#demo" },
  bullets: ["14-day free trial", "No card required", "Cancel any time"],
  heroImage: { src: "https://picsum.photos/seed/dashboard/1600/1000", alt: "Northwind product dashboard" },
  logos: ["Halcyon", "Ordinal", "Brightline", "Kestrel", "Sundial", "Vantage"],
  featuresTitle: "Everything your product team needs",
  featuresSubtitle: "Replace five tools with one, without losing the depth you rely on.",
  features: [
    { icon: Layers, title: "Living roadmaps", description: "Drag ideas from discovery to delivery and keep every stakeholder in sync automatically." },
    { icon: Workflow, title: "Sprint automation", description: "Rules move tickets, notify owners and close loops so nothing waits on a status update." },
    { icon: BarChart3, title: "Built-in analytics", description: "See adoption for every feature you ship, right next to the work that created it." },
    { icon: Zap, title: "Instant search", description: "Find any spec, decision or customer note in milliseconds with keyboard-first search." },
    { icon: ShieldCheck, title: "Enterprise security", description: "SSO, SCIM, audit logs and data residency in the EU or US, on every paid plan." },
    { icon: Sparkles, title: "AI summaries", description: "Turn a week of updates into a crisp changelog your whole company will actually read." },
  ],
  stats: [
    { value: "12k+", label: "teams shipping weekly" },
    { value: "38%", label: "faster release cycles" },
    { value: "99.99%", label: "uptime over 24 months" },
    { value: "4.9/5", label: "average review score" },
  ],
  ctaTitle: "Ready to give your team its focus back?",
  ctaText: "Set up in under ten minutes. Import from your current tools with one click.",
  footerColumns: [
    { title: "Product", links: [{ label: "Roadmaps", href: "#" }, { label: "Sprints", href: "#" }, { label: "Analytics", href: "#" }, { label: "Changelog", href: "#" }] },
    { title: "Company", links: [{ label: "About", href: "#" }, { label: "Careers", href: "#" }, { label: "Press", href: "#" }, { label: "Contact", href: "#" }] },
    { title: "Resources", links: [{ label: "Docs", href: "#" }, { label: "Guides", href: "#" }, { label: "API status", href: "#" }, { label: "Community", href: "#" }] },
  ],
  copyright: "© 2026 Northwind Labs, Inc. All rights reserved.",
};

const focusRing = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function Logo({ brand }: { brand: string }) {
  return (
    <span className="flex items-center gap-2 font-semibold tracking-tight">
      <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm">
        <Sparkles className="size-4" aria-hidden />
      </span>
      {brand}
    </span>
  );
}

function SiteHeader({ c }: { c: LaunchpadSaasLandingConfig }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#top" className={cn("rounded-md", focusRing)} aria-label={`${c.brand} home`}>
          <Logo brand={c.brand} />
        </a>
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {c.nav.map((l) => (
              <li key={l.label}>
                <a href={l.href} className={cn("rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground", focusRing)}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <a href={c.signIn.href} className={cn("rounded-md px-3 py-2 text-sm font-medium", focusRing)}>
            {c.signIn.label}
          </a>
          <a
            href={c.primaryCta.href}
            className={cn("rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90", focusRing)}
          >
            {c.primaryCta.label}
          </a>
        </div>
        <button
          type="button"
          className={cn("grid size-10 place-items-center rounded-lg border border-border md:hidden", focusRing)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
        </button>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.nav
            id={menuId}
            aria-label="Mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-border md:hidden"
          >
            <ul className="flex flex-col gap-1 px-4 py-3">
              {c.nav.map((l) => (
                <li key={l.label}>
                  <a href={l.href} onClick={() => setOpen(false)} className={cn("block rounded-md px-3 py-2.5 text-sm", focusRing)}>
                    {l.label}
                  </a>
                </li>
              ))}
              <li className="mt-2 grid grid-cols-2 gap-2">
                <a href={c.signIn.href} className={cn("rounded-full border border-border px-4 py-2.5 text-center text-sm font-medium", focusRing)}>
                  {c.signIn.label}
                </a>
                <a href={c.primaryCta.href} className={cn("rounded-full bg-primary px-4 py-2.5 text-center text-sm font-medium text-primary-foreground", focusRing)}>
                  {c.primaryCta.label}
                </a>
              </li>
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function Hero({ c, reduce }: { c: LaunchpadSaasLandingConfig; reduce: boolean }) {
  const rise = (delay: number) =>
    reduce
      ? {}
      : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const } };

  return (
    <section id="top" className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-40 mx-auto h-[520px] max-w-4xl rounded-full bg-[radial-gradient(closest-side,var(--chart-2),transparent)] opacity-25 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_70%)] bg-[size:48px_48px] opacity-50"
      />
      <div className="relative mx-auto max-w-6xl px-4 pt-16 pb-12 text-center sm:px-6 sm:pt-24">
        {c.announcement && (
          <motion.a
            {...rise(0)}
            href={c.announcement.href}
            className={cn(
              "group inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium shadow-sm sm:text-sm",
              focusRing,
            )}
          >
            <span className="size-1.5 shrink-0 rounded-full bg-[var(--chart-2)]" aria-hidden />
            <span className="truncate">{c.announcement.label}</span>
            <ArrowRight className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </motion.a>
        )}
        <motion.h1
          {...rise(0.08)}
          className="mx-auto mt-6 max-w-4xl text-[clamp(2.2rem,6vw,4.25rem)] leading-[1.05] font-semibold tracking-tight text-balance"
        >
          {c.headline}{" "}
          {c.highlight && (
            <span className="bg-gradient-to-r from-[var(--chart-2)] to-[var(--chart-3)] bg-clip-text text-transparent">{c.highlight}</span>
          )}
        </motion.h1>
        <motion.p {...rise(0.16)} className="mx-auto mt-5 max-w-2xl text-base text-pretty text-muted-foreground sm:text-lg">
          {c.subheadline}
        </motion.p>
        <motion.div {...rise(0.24)} className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href={c.primaryCta.href}
            className={cn(
              "group inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-lg shadow-primary/10 transition-opacity hover:opacity-90 sm:w-auto",
              focusRing,
            )}
          >
            {c.primaryCta.label}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </a>
          {c.secondaryCta && (
            <a
              href={c.secondaryCta.href}
              className={cn(
                "inline-flex w-full items-center justify-center rounded-full border border-border bg-background px-6 py-3 text-sm font-medium transition-colors hover:bg-muted sm:w-auto",
                focusRing,
              )}
            >
              {c.secondaryCta.label}
            </a>
          )}
        </motion.div>
        {c.bullets && (
          <motion.ul {...rise(0.3)} className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            {c.bullets.map((b) => (
              <li key={b} className="flex items-center gap-1.5">
                <Check className="size-4 text-foreground" aria-hidden />
                {b}
              </li>
            ))}
          </motion.ul>
        )}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 40, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto mt-14 max-w-5xl rounded-2xl border border-border bg-card p-2 shadow-2xl shadow-black/10"
        >
          <div className="flex items-center gap-1.5 px-2 pb-2" aria-hidden>
            <span className="size-2.5 rounded-full bg-muted-foreground/30" />
            <span className="size-2.5 rounded-full bg-muted-foreground/30" />
            <span className="size-2.5 rounded-full bg-muted-foreground/30" />
          </div>
          <img
            src={c.heroImage.src}
            alt={c.heroImage.alt}
            width={1600}
            height={1000}
            className="aspect-[16/10] w-full rounded-xl border border-border object-cover"
          />
        </motion.div>
      </div>
    </section>
  );
}

function LogoCloud({ logos }: { logos: string[] }) {
  return (
    <section aria-label="Trusted by" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-center text-sm text-muted-foreground">Trusted by fast-moving product teams</p>
      <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-6">
        {logos.map((l) => (
          <li key={l} className="text-center text-lg font-semibold tracking-tight text-muted-foreground/80">
            {l}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Features({ c, reduce }: { c: LaunchpadSaasLandingConfig; reduce: boolean }) {
  return (
    <section id="features" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-[clamp(1.8rem,3.6vw,2.6rem)] leading-tight font-semibold tracking-tight text-balance">{c.featuresTitle}</h2>
        <p className="mt-3 text-pretty text-muted-foreground">{c.featuresSubtitle}</p>
      </div>
      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {c.features.map((f, i) => {
          const Icon = f.icon ?? Sparkles;
          return (
            <motion.li
              key={f.title}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
              className="group rounded-2xl border border-border bg-card p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <span className="grid size-10 place-items-center rounded-xl border border-border bg-background text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-4 font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.description}</p>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}

function Stats({ stats }: { stats: LandingStat[] }) {
  return (
    <section aria-label="Results" className="border-y border-border bg-muted/40">
      <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 py-14 sm:px-6 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="text-center">
            <dt className="sr-only">{s.label}</dt>
            <dd className="text-3xl font-semibold tracking-tight sm:text-4xl">{s.value}</dd>
            <dd className="mt-1 text-sm text-muted-foreground">{s.label}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function CallToAction({ c }: { c: LaunchpadSaasLandingConfig }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-14 text-center text-primary-foreground sm:px-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,var(--chart-2),transparent)] opacity-50 blur-2xl"
        />
        <h2 className="relative mx-auto max-w-2xl text-[clamp(1.6rem,3.4vw,2.4rem)] leading-tight font-semibold tracking-tight text-balance">{c.ctaTitle}</h2>
        <p className="relative mx-auto mt-3 max-w-xl text-pretty opacity-75">{c.ctaText}</p>
        <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href={c.primaryCta.href}
            className={cn(
              "inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary-foreground px-6 py-3 text-sm font-medium text-primary transition-opacity hover:opacity-90 sm:w-auto",
              "outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary",
            )}
          >
            {c.primaryCta.label}
            <ArrowRight className="size-4" aria-hidden />
          </a>
          {c.secondaryCta && (
            <a
              href={c.secondaryCta.href}
              className="inline-flex w-full items-center justify-center rounded-full border border-primary-foreground/25 px-6 py-3 text-sm font-medium outline-none hover:bg-primary-foreground/10 focus-visible:ring-2 focus-visible:ring-primary-foreground sm:w-auto"
            >
              {c.secondaryCta.label}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

function SiteFooter({ c }: { c: LaunchpadSaasLandingConfig }) {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Logo brand={c.brand} />
          <p className="mt-4 max-w-xs text-sm text-muted-foreground">{c.subheadline.split(",")[0]}.</p>
        </div>
        {c.footerColumns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h3 className="text-sm font-semibold">{col.title}</h3>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className={cn("rounded text-sm text-muted-foreground transition-colors hover:text-foreground", focusRing)}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-6xl px-4 py-6 text-xs text-muted-foreground sm:px-6">{c.copyright}</p>
      </div>
    </footer>
  );
}

/** A complete SaaS landing page: sticky header with mobile menu, hero, logo cloud, features, stats, call to action and footer. */
export default function LaunchpadSaasLanding({ config, className }: LaunchpadSaasLandingProps) {
  const c: LaunchpadSaasLandingConfig = { ...DEFAULT_CONFIG, ...config };
  const reduce = useReducedMotion() ?? false;

  return (
    <div className={cn("min-h-screen w-full overflow-x-hidden bg-background text-foreground", className)}>
      <SiteHeader c={c} />
      <main>
        <Hero c={c} reduce={reduce} />
        {c.logos && c.logos.length > 0 && <LogoCloud logos={c.logos} />}
        <Features c={c} reduce={reduce} />
        {c.stats && c.stats.length > 0 && <Stats stats={c.stats} />}
        <CallToAction c={c} />
      </main>
      <SiteFooter c={c} />
    </div>
  );
}
