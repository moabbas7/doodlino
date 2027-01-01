"use client";

import { useEffect, useId, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ComparePlan {
  name: string;
  description: string;
  monthly: number;
  yearly: number;
  cta: { label: string; href: string };
  featured?: boolean;
}

export interface CompareFeature {
  label: string;
  /** One value per plan: true shows a tick, false a dash, text is shown as is. */
  values: (boolean | string)[];
}

export interface CompareGroup {
  title: string;
  features: CompareFeature[];
}

export interface FeatureComparePricingProps {
  plans: ComparePlan[];
  groups: CompareGroup[];
  currency?: string;
  /** Label for the yearly saving, e.g. "Save 20%". */
  yearlyNote?: string;
  className?: string;
}

function Price({ value, currency }: { value: number; currency: string }) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => `${currency}${Math.round(v)}`);
  useEffect(() => {
    if (reduce) { mv.set(value); return; }
    const c = animate(mv, value, { duration: 0.6, ease: [0.16, 1, 0.3, 1] });
    return () => c.stop();
  }, [value, mv, reduce]);
  return <motion.span className="tabular-nums">{text}</motion.span>;
}

/**
 * Plan columns over a full feature table. The monthly / yearly switch slides,
 * prices count to their new value, and the featured plan's column stays tinted down the table.
 */
export default function FeatureComparePricing({ plans, groups, currency = "$", yearlyNote = "Save 20%", className }: FeatureComparePricingProps) {
  const [yearly, setYearly] = useState(false);
  const pill = useId();
  const cols = { gridTemplateColumns: `minmax(10rem,1.4fr) repeat(${plans.length}, minmax(9rem,1fr))` };

  return (
    <div className={cn("w-full", className)}>
      <div className="mb-8 flex justify-center">
        <div role="radiogroup" aria-label="Billing period" className="relative inline-flex rounded-full border bg-muted p-1 text-sm">
          {[
            { v: false, label: "Monthly" },
            { v: true, label: "Yearly" },
          ].map((o) => (
            <button
              key={o.label}
              type="button"
              role="radio"
              aria-checked={yearly === o.v}
              onClick={() => setYearly(o.v)}
              className="relative z-10 inline-flex h-9 items-center gap-2 rounded-full px-4 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {yearly === o.v && <motion.span layoutId={pill} className="absolute inset-0 -z-10 rounded-full bg-background shadow-sm" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
              {o.label}
              {o.v && <span className="rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">{yearlyNote}</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[40rem]">
          {/* plan heads */}
          <div className="grid gap-x-3" style={cols}>
            <div />
            {plans.map((p) => (
              <div key={p.name} className={cn("rounded-t-2xl p-4", p.featured && "bg-primary/[0.06] ring-1 ring-inset ring-primary/15")}>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-semibold">{p.name}</h3>
                  {p.featured && <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground">Popular</span>}
                </div>
                <p className="mt-1 min-h-10 text-xs text-muted-foreground">{p.description}</p>
                <p className="mt-3 flex items-baseline gap-1">
                  <span className="text-3xl font-semibold tracking-tight"><Price value={yearly ? p.yearly : p.monthly} currency={currency} /></span>
                  <span className="text-xs text-muted-foreground">/ month</span>
                </p>
                <p className="h-4 text-[11px] text-muted-foreground">{yearly ? `${currency}${p.yearly * 12} billed yearly` : "Billed monthly"}</p>
                <a
                  href={p.cta.href}
                  className={cn(
                    "mt-4 inline-flex h-9 w-full items-center justify-center rounded-full text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    p.featured ? "bg-primary text-primary-foreground hover:opacity-90" : "border bg-background hover:bg-accent",
                  )}
                >
                  {p.cta.label}
                </a>
              </div>
            ))}
          </div>

          {/* feature rows */}
          {groups.map((g) => (
            <div key={g.title} role="table" aria-label={g.title}>
              <div role="row" className="grid gap-x-3" style={cols}>
                <p role="rowheader" className="pb-2 pt-6 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{g.title}</p>
                {plans.map((p) => <span key={p.name} role="cell" className={cn(p.featured && "bg-primary/[0.06] ring-1 ring-inset ring-primary/15 [clip-path:inset(0_-1px)]")} />)}
              </div>
              {g.features.map((f) => (
                <div key={f.label} role="row" className="group grid gap-x-3" style={cols}>
                  <p role="rowheader" className="border-t py-3 text-sm transition-colors group-hover:text-foreground">{f.label}</p>
                  {plans.map((p, i) => {
                    const v = f.values[i];
                    return (
                      <div key={p.name} role="cell" className={cn("grid place-items-center border-t py-3 text-sm transition-colors group-hover:bg-muted/50", p.featured && "bg-primary/[0.06] ring-1 ring-inset ring-primary/15 [clip-path:inset(0_-1px)]")}>
                        {v === true ? (
                          <Check className="size-4 text-emerald-600 dark:text-emerald-400" aria-label="Included" />
                        ) : v === false || v === undefined ? (
                          <Minus className="size-4 text-muted-foreground/50" aria-label="Not included" />
                        ) : (
                          <span className="text-muted-foreground">{v}</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
