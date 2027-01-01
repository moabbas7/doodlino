"use client";

import { AnimatePresence, motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import { ArrowRight, Check, Minus } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/utils";

export type Billing = "monthly" | "yearly";

export interface TabPricingPlan {
  name: string;
  description: string;
  /** Price per month on monthly billing. */
  monthly: number;
  /** Price per month on yearly billing. */
  yearly: number;
  features: string[];
  /** Features shown struck out, to compare with higher plans. */
  missing?: string[];
  highlighted?: boolean;
  cta: string;
  /** Short line under the button, e.g. "No card required". */
  note?: string;
}

export interface SlidingTabPricingProps {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  plans?: TabPricingPlan[];
  currency?: string;
  defaultBilling?: Billing;
  onSelect?: (plan: TabPricingPlan, billing: Billing) => void;
  className?: string;
}

const DEFAULT_PLANS: TabPricingPlan[] = [
  {
    name: "Hobby",
    description: "For personal sites and weekend experiments.",
    monthly: 0,
    yearly: 0,
    features: ["1 project", "10k monthly page views", "Community forum", "Shared SSL"],
    missing: ["Custom domains", "Team seats", "Priority support"],
    cta: "Start for free",
    note: "Free forever, no card needed",
  },
  {
    name: "Pro",
    description: "For freelancers and small teams shipping weekly.",
    monthly: 29,
    yearly: 23,
    features: ["Unlimited projects", "500k monthly page views", "Custom domains", "5 team seats", "Email support in 24h"],
    missing: ["Priority support"],
    highlighted: true,
    cta: "Start 14-day trial",
    note: "Cancel any time",
  },
  {
    name: "Business",
    description: "For companies that need control and scale.",
    monthly: 89,
    yearly: 71,
    features: ["Everything in Pro", "5M monthly page views", "SSO and audit log", "Unlimited seats", "Priority support, 1h SLA"],
    cta: "Contact sales",
    note: "Volume discounts available",
  },
];

const TABS: { id: Billing; label: string }[] = [
  { id: "monthly", label: "Monthly" },
  { id: "yearly", label: "Yearly" },
];

function RollingPrice({ value, currency }: { value: number; currency: string }) {
  const reduce = useReducedMotion();
  const spring = useSpring(value, { stiffness: 140, damping: 22, mass: 0.8 });
  const text = useTransform(spring, (v) => `${currency}${Math.round(v)}`);

  useEffect(() => {
    if (reduce) spring.jump(value);
    else spring.set(value);
  }, [value, reduce, spring]);

  return <motion.span className="tabular-nums">{text}</motion.span>;
}

function PlanCard({
  plan,
  billing,
  currency,
  index,
  onSelect,
}: {
  plan: TabPricingPlan;
  billing: Billing;
  currency: string;
  index: number;
  onSelect?: (plan: TabPricingPlan, billing: Billing) => void;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const price = billing === "yearly" ? plan.yearly : plan.monthly;
  const free = plan.monthly === 0;
  const hot = plan.highlighted;

  const onMove = (e: PointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <motion.article
      ref={ref}
      onPointerMove={onMove}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-[28px] border p-6 sm:p-7",
        hot
          ? "border-transparent bg-primary text-primary-foreground shadow-[0_30px_70px_-30px_rgba(0,0,0,0.55)] lg:-my-4 lg:py-10"
          : "bg-card text-card-foreground",
      )}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(320px circle at var(--mx, 50%) var(--my, 0%), color-mix(in oklab, ${
            hot ? "var(--primary-foreground) 14%" : "var(--foreground) 7%"
          }, transparent), transparent 70%)`,
        }}
      />

      <div className="relative flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">{plan.name}</h3>
        {hot && (
          <span className="rounded-full bg-primary-foreground/15 px-2.5 py-1 text-[11px] font-semibold tracking-wide uppercase">
            Recommended
          </span>
        )}
      </div>
      <p className={cn("relative mt-1.5 text-sm", hot ? "text-primary-foreground/70" : "text-muted-foreground")}>
        {plan.description}
      </p>

      <div className="relative mt-7 flex items-end gap-1.5">
        <span className="text-5xl leading-none font-semibold tracking-tight">
          {free ? `${currency}0` : <RollingPrice value={price} currency={currency} />}
        </span>
        <span className={cn("pb-1 text-sm", hot ? "text-primary-foreground/70" : "text-muted-foreground")}>
          {free ? "forever" : "/ month"}
        </span>
      </div>
      <div className={cn("relative mt-2 h-5 text-xs", hot ? "text-primary-foreground/70" : "text-muted-foreground")}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={free ? "free" : billing}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            {free
              ? "No time limit"
              : billing === "yearly"
                ? `${currency}${plan.yearly * 12} billed yearly, save ${currency}${(plan.monthly - plan.yearly) * 12}`
                : "Billed monthly"}
          </motion.p>
        </AnimatePresence>
      </div>

      <button
        type="button"
        onClick={() => onSelect?.(plan, billing)}
        className={cn(
          "relative mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold outline-none transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.98]",
          hot
            ? "bg-primary-foreground text-primary hover:opacity-90 focus-visible:ring-offset-primary"
            : "border bg-background text-foreground hover:bg-accent focus-visible:ring-offset-card",
        )}
      >
        {plan.cta}
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </button>
      {plan.note && (
        <p className={cn("relative mt-2.5 text-center text-xs", hot ? "text-primary-foreground/60" : "text-muted-foreground")}>
          {plan.note}
        </p>
      )}

      <ul className={cn("relative mt-7 space-y-3 border-t pt-6 text-sm", hot ? "border-primary-foreground/15" : "border-border")}>
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-2.5">
            <span
              className={cn(
                "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full",
                hot ? "bg-primary-foreground text-primary" : "bg-foreground text-background",
              )}
              aria-hidden
            >
              <Check className="size-2.5" strokeWidth={3} />
            </span>
            <span>{f}</span>
          </li>
        ))}
        {plan.missing?.map((f) => (
          <li key={f} className={cn("flex items-start gap-2.5", hot ? "text-primary-foreground/45" : "text-muted-foreground/70")}>
            <Minus className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span className="line-through decoration-1">
              <span className="sr-only">Not included: </span>
              {f}
            </span>
          </li>
        ))}
      </ul>
    </motion.article>
  );
}

/** A pricing section with a sliding billing tab, rolling prices, a spotlight hover on each card and a highlighted plan. */
export default function SlidingTabPricing({
  eyebrow = "Pricing",
  title = "Pick a plan, switch whenever you like",
  subtitle = "Every plan includes global CDN, automatic backups and analytics. Pay yearly and get two and a half months free.",
  plans = DEFAULT_PLANS,
  currency = "$",
  defaultBilling = "monthly",
  onSelect,
  className,
}: SlidingTabPricingProps) {
  const reduce = useReducedMotion();
  const [billing, setBilling] = useState<Billing>(defaultBilling);
  const uid = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const best = plans.reduce((m, p) => (p.monthly > 0 ? Math.max(m, Math.round((1 - p.yearly / p.monthly) * 100)) : m), 0);

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % TABS.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TABS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    setBilling(TABS[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <section className={cn("mx-auto w-full max-w-6xl px-4 py-16 sm:py-20", className)} aria-labelledby={`${uid}-title`}>
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">{eyebrow}</p>
        <h2
          id={`${uid}-title`}
          className="mt-3 text-[clamp(1.9rem,4vw,2.9rem)] leading-tight font-semibold tracking-tight text-balance"
        >
          {title}
        </h2>
        <p className="mt-4 text-pretty text-muted-foreground">{subtitle}</p>
      </div>

      <div className="mt-10 flex justify-center">
        <div role="tablist" aria-label="Billing period" className="relative inline-flex rounded-full border bg-muted p-1">
          {TABS.map((t, i) => {
            const on = billing === t.id;
            return (
              <button
                key={t.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                id={`${uid}-tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls={`${uid}-panel`}
                tabIndex={on ? 0 : -1}
                onClick={() => setBilling(t.id)}
                onKeyDown={(e) => onTabKey(e, i)}
                className={cn(
                  "relative inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                  on ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {on && (
                  <motion.span
                    layoutId={`${uid}-pill`}
                    className="absolute inset-0 rounded-full bg-primary shadow-sm"
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative">{t.label}</span>
                {t.id === "yearly" && best > 0 && (
                  <span
                    className={cn(
                      "relative rounded-full px-2 py-0.5 text-[11px] font-semibold transition-colors",
                      on ? "bg-primary-foreground/15 text-primary-foreground" : "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
                    )}
                  >
                    -{best}%
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div
        id={`${uid}-panel`}
        role="tabpanel"
        aria-labelledby={`${uid}-tab-${billing}`}
        className={cn(
          "mt-12 grid gap-5 md:items-stretch",
          plans.length >= 3 ? "md:grid-cols-2 lg:grid-cols-3" : plans.length === 2 ? "mx-auto max-w-3xl md:grid-cols-2" : "mx-auto max-w-md",
        )}
      >
        {plans.map((plan, i) => (
          <PlanCard key={plan.name} plan={plan} billing={billing} currency={currency} index={i} onSelect={onSelect} />
        ))}
      </div>
    </section>
  );
}
