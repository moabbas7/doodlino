"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Sparkles } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/utils";

export interface PricingPlan {
  name: string;
  blurb: string;
  monthly: number;
  /** Price per month when billed yearly. */
  yearly: number;
  features: string[];
  cta: string;
  popular?: boolean;
}

export interface ConfettiPricingProps {
  title?: string;
  subtitle?: string;
  plans?: PricingPlan[];
  currency?: string;
  /** Shown on the yearly side of the switch, e.g. "Save 20%". */
  yearlyNote?: string;
  onSelect?: (plan: PricingPlan, billing: "monthly" | "yearly") => void;
  className?: string;
}

const DEFAULT_PLANS: PricingPlan[] = [
  {
    name: "Starter",
    blurb: "For side projects and first launches.",
    monthly: 12,
    yearly: 9,
    features: ["3 projects", "Unlimited previews", "Community support", "Basic analytics"],
    cta: "Start free trial",
  },
  {
    name: "Studio",
    blurb: "For small teams that ship every week.",
    monthly: 39,
    yearly: 31,
    features: ["Unlimited projects", "Team workspaces", "Priority support", "Advanced analytics", "Custom domains"],
    cta: "Get Studio",
    popular: true,
  },
  {
    name: "Scale",
    blurb: "For companies with real traffic.",
    monthly: 99,
    yearly: 79,
    features: ["Everything in Studio", "SSO and audit log", "99.99% uptime SLA", "Dedicated manager"],
    cta: "Talk to sales",
  },
];

const PIECES = Array.from({ length: 26 }, (_, i) => {
  const angle = (i / 26) * Math.PI * 2;
  const r = 70 + ((i * 37) % 60);
  return {
    x: Math.cos(angle) * r,
    y: Math.sin(angle) * r - 30,
    rotate: (i * 47) % 360,
    hue: [10, 45, 160, 205, 280, 330][i % 6],
    round: i % 3 === 0,
  };
});

function Confetti({ burst }: { burst: number }) {
  return (
    <AnimatePresence>
      {burst > 0 && (
        <motion.span key={burst} className="pointer-events-none absolute top-1/2 left-1/2" aria-hidden>
          {PIECES.map((p, i) => (
            <motion.span
              key={i}
              className={cn("absolute block size-2", p.round ? "rounded-full" : "rounded-[2px]")}
              style={{ background: `hsl(${p.hue} 90% 60%)` }}
              initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.6 }}
              animate={{ x: p.x, y: [0, p.y, p.y + 90], opacity: [1, 1, 0], rotate: p.rotate + 180, scale: 1 }}
              transition={{ duration: 1.1, ease: "easeOut", times: [0, 0.45, 1] }}
            />
          ))}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

function Price({ value, currency }: { value: number; currency: string }) {
  return (
    <span className="relative inline-flex overflow-hidden align-bottom">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
          className="tabular-nums"
        >
          {currency}
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export default function ConfettiPricing({
  title = "Simple pricing that grows with you",
  subtitle = "Start free for 14 days. No card needed. Switch plans any time.",
  plans = DEFAULT_PLANS,
  currency = "$",
  yearlyNote = "Save 20%",
  onSelect,
  className,
}: ConfettiPricingProps) {
  const [yearly, setYearly] = useState(false);
  const [burst, setBurst] = useState(0);
  const reduce = useReducedMotion();
  const labelId = useId();

  function toggle(next: boolean) {
    setYearly(next);
    if (next && !reduce) setBurst((b) => b + 1);
  }

  return (
    <section className={cn("mx-auto w-full max-w-6xl px-4 py-16 sm:py-20", className)} aria-labelledby={labelId}>
      <div className="mx-auto max-w-2xl text-center">
        <h2 id={labelId} className="text-[clamp(1.9rem,4vw,2.75rem)] leading-tight font-semibold tracking-tight text-balance">
          {title}
        </h2>
        <p className="mt-3 text-pretty text-muted-foreground">{subtitle}</p>
      </div>

      <div className="mt-9 flex items-center justify-center gap-3 text-sm font-medium">
        <span className={cn("transition-colors", yearly ? "text-muted-foreground" : "text-foreground")}>Monthly</span>
        <button
          type="button"
          role="switch"
          aria-checked={yearly}
          aria-label="Bill yearly"
          onClick={() => toggle(!yearly)}
          className="relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border bg-muted p-0.5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-[on=true]:bg-foreground"
          data-on={yearly}
        >
          <motion.span
            layout
            transition={{ type: "spring", stiffness: 500, damping: 32 }}
            className={cn("block size-[22px] rounded-full bg-background shadow-sm", yearly && "ml-auto")}
          />
          <Confetti burst={burst} />
        </button>
        <span className={cn("transition-colors", yearly ? "text-foreground" : "text-muted-foreground")}>Yearly</span>
        <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
          {yearlyNote}
        </span>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-3 md:items-stretch">
        {plans.map((plan, i) => {
          const price = yearly ? plan.yearly : plan.monthly;
          return (
            <motion.article
              key={plan.name}
              initial={reduce ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "relative flex flex-col rounded-3xl border bg-card p-6 sm:p-7",
                plan.popular
                  ? "border-foreground/80 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.45)] md:-my-3 md:py-9 dark:shadow-[0_24px_60px_-28px_rgba(255,255,255,0.18)]"
                  : "border-border",
              )}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-foreground px-3 py-1 text-xs font-semibold text-background">
                  <Sparkles className="size-3" /> Most popular
                </span>
              )}
              <h3 className="text-lg font-semibold">{plan.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{plan.blurb}</p>
              <p className="mt-6 flex items-end gap-1.5">
                <span className="text-5xl leading-none font-semibold tracking-tight">
                  <Price value={price} currency={currency} />
                </span>
                <span className="pb-1 text-sm text-muted-foreground">/ month</span>
              </p>
              <p className="mt-2 h-5 text-xs text-muted-foreground">
                {yearly ? `${currency}${price * 12} billed once a year` : "Billed every month"}
              </p>
              <button
                type="button"
                onClick={() => onSelect?.(plan, yearly ? "yearly" : "monthly")}
                className={cn(
                  "mt-6 inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-semibold transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]",
                  plan.popular ? "bg-foreground text-background hover:opacity-90" : "border bg-background hover:bg-accent",
                )}
              >
                {plan.cta}
              </button>
              <ul className="mt-7 space-y-3 border-t pt-6 text-sm">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
