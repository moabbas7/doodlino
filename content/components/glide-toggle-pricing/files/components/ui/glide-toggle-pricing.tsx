"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, CircleHelp, Minus, Star } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/utils";

export interface PlanFeature {
  label: string;
  /** Short explanation shown in a tooltip. */
  hint?: string;
  included?: boolean;
}

export interface GlidePlan {
  name: string;
  description: string;
  monthly: number;
  /** Total price per year. */
  yearly: number;
  features: PlanFeature[];
  highlighted?: boolean;
  cta: string;
}

export type Billing = "monthly" | "yearly";

export interface GlideTogglePricingProps {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  plans?: GlidePlan[];
  currency?: string;
  defaultBilling?: Billing;
  onSelect?: (plan: GlidePlan, billing: Billing) => void;
  className?: string;
}

const DEFAULT_PLANS: GlidePlan[] = [
  {
    name: "Hobby",
    description: "Everything you need to launch a personal project.",
    monthly: 0,
    yearly: 0,
    cta: "Start for free",
    features: [
      { label: "1 workspace", included: true },
      { label: "5,000 events / month", hint: "Tracked page views, clicks and custom events.", included: true },
      { label: "7-day data history", included: true },
      { label: "Funnels and cohorts", included: false },
      { label: "Priority support", included: false },
    ],
  },
  {
    name: "Growth",
    description: "For product teams that ship and measure every week.",
    monthly: 49,
    yearly: 470,
    highlighted: true,
    cta: "Start 14-day trial",
    features: [
      { label: "Unlimited workspaces", included: true },
      { label: "2M events / month", hint: "Extra events are billed at $0.20 per 10,000.", included: true },
      { label: "2-year data history", included: true },
      { label: "Funnels and cohorts", hint: "Build conversion funnels and retention cohorts in seconds.", included: true },
      { label: "Priority support", included: false },
    ],
  },
  {
    name: "Enterprise",
    description: "Security, scale and a team that answers in minutes.",
    monthly: 199,
    yearly: 1910,
    cta: "Contact sales",
    features: [
      { label: "Unlimited workspaces", included: true },
      { label: "Custom event volume", hint: "Volume pricing agreed with your account manager.", included: true },
      { label: "Unlimited history", included: true },
      { label: "SSO, SCIM and audit log", hint: "SAML SSO with Okta, Azure AD and Google.", included: true },
      { label: "Priority support", hint: "15-minute response time, around the clock.", included: true },
    ],
  },
];

function Hint({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <span className="relative inline-flex">
      <button
        type="button"
        aria-label="More info"
        aria-describedby={open ? id : undefined}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        className="grid size-5 place-items-center rounded-full text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <CircleHelp className="size-3.5" aria-hidden />
      </button>
      <AnimatePresence>
        {open && (
          <motion.span
            id={id}
            role="tooltip"
            initial={{ opacity: 0, y: 4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute bottom-full left-1/2 z-20 mb-2 w-52 -translate-x-1/2 rounded-lg bg-foreground px-3 py-2 text-xs leading-snug text-background shadow-lg"
          >
            {text}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

function RollingNumber({ value }: { value: number }) {
  const reduce = useReducedMotion();
  return (
    <span className="relative inline-flex overflow-hidden tabular-nums">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={reduce ? { opacity: 0 } : { y: "70%", opacity: 0, filter: "blur(4px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={reduce ? { opacity: 0 } : { y: "-70%", opacity: 0, filter: "blur(4px)" }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export default function GlideTogglePricing({
  eyebrow = "Pricing",
  title = "Plans that scale with your product",
  subtitle = "Every plan includes unlimited seats, real-time dashboards and a 99.9% uptime SLA.",
  plans = DEFAULT_PLANS,
  currency = "$",
  defaultBilling = "monthly",
  onSelect,
  className,
}: GlideTogglePricingProps) {
  const [billing, setBilling] = useState<Billing>(defaultBilling);
  const reduce = useReducedMotion();
  const headingId = useId();
  const pillId = useId();

  const bestSaving = plans.reduce((best, p) => {
    if (!p.monthly) return best;
    return Math.max(best, Math.round((1 - p.yearly / (p.monthly * 12)) * 100));
  }, 0);

  const options: { value: Billing; label: string }[] = [
    { value: "monthly", label: "Monthly" },
    { value: "yearly", label: "Yearly" },
  ];

  return (
    <section aria-labelledby={headingId} className={cn("mx-auto w-full max-w-6xl px-4 py-16 sm:py-20", className)}>
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">{eyebrow}</p>
        <h2 id={headingId} className="mt-3 text-[clamp(1.9rem,4vw,2.75rem)] leading-tight font-semibold tracking-tight text-balance">
          {title}
        </h2>
        <p className="mt-3 text-pretty text-muted-foreground">{subtitle}</p>
      </div>

      <div className="mt-9 flex flex-col items-center gap-3">
        <div role="radiogroup" aria-label="Billing period" className="relative inline-flex rounded-full border border-border bg-muted p-1">
          {options.map((o) => {
            const on = billing === o.value;
            return (
              <button
                key={o.value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setBilling(o.value)}
                onKeyDown={(e) => {
                  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
                    e.preventDefault();
                    setBilling((b) => (b === "monthly" ? "yearly" : "monthly"));
                  }
                }}
                tabIndex={on ? 0 : -1}
                className={cn(
                  "relative z-10 h-9 rounded-full px-5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  on ? "text-background" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {on && (
                  <motion.span
                    layoutId={pillId}
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 480, damping: 34 }}
                    className="absolute inset-0 -z-10 rounded-full bg-foreground shadow-sm"
                  />
                )}
                {o.label}
              </button>
            );
          })}
        </div>
        <p className="h-5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          {bestSaving > 0 && (billing === "yearly" ? `You save up to ${bestSaving}% with yearly billing` : `Save up to ${bestSaving}% with yearly billing`)}
        </p>
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-3 lg:items-stretch">
        {plans.map((plan, i) => {
          const perMonth = billing === "monthly" ? plan.monthly : Math.round(plan.yearly / 12);
          return (
            <motion.article
              key={plan.name}
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              whileHover={reduce ? undefined : { y: -4 }}
              className={cn(
                "relative flex flex-col rounded-3xl p-px",
                plan.highlighted
                  ? "bg-gradient-to-b from-chart-2 via-chart-3/60 to-border shadow-[0_30px_70px_-35px_var(--chart-2)]"
                  : "bg-border",
              )}
            >
              <div className="flex h-full flex-col rounded-[calc(1.5rem-1px)] bg-card p-6 text-card-foreground sm:p-7">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold">{plan.name}</h3>
                  {plan.highlighted && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-chart-2/12 px-2.5 py-1 text-xs font-semibold text-chart-2">
                      <Star className="size-3 fill-current" aria-hidden /> Recommended
                    </span>
                  )}
                </div>
                <p className="mt-1.5 min-h-10 text-sm text-muted-foreground">{plan.description}</p>

                <p className="mt-6 flex items-end gap-1">
                  <span className="text-5xl leading-none font-semibold tracking-tight">
                    {currency}
                    <RollingNumber value={perMonth} />
                  </span>
                  <span className="pb-1 text-sm text-muted-foreground">/ month</span>
                </p>
                <p className="mt-2 h-5 text-xs text-muted-foreground">
                  {plan.monthly === 0
                    ? "Free forever"
                    : billing === "yearly"
                      ? `${currency}${plan.yearly.toLocaleString("en-US")} billed yearly`
                      : "Billed monthly, cancel any time"}
                </p>

                <button
                  type="button"
                  onClick={() => onSelect?.(plan, billing)}
                  className={cn(
                    "group mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-[0.98]",
                    plan.highlighted ? "bg-primary text-primary-foreground hover:opacity-90" : "border border-border bg-background hover:bg-accent",
                  )}
                >
                  {plan.cta}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </button>

                <ul className="mt-7 space-y-3 border-t border-border pt-6 text-sm">
                  {plan.features.map((f) => (
                    <li key={f.label} className={cn("flex items-center gap-2.5", f.included === false && "text-muted-foreground")}>
                      {f.included === false ? (
                        <Minus className="size-4 shrink-0 opacity-60" aria-hidden />
                      ) : (
                        <Check className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
                      )}
                      <span className={cn(f.included === false && "line-through decoration-muted-foreground/40")}>
                        {f.label}
                        {f.included === false && <span className="sr-only"> (not included)</span>}
                      </span>
                      {f.hint && <Hint text={f.hint} />}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
