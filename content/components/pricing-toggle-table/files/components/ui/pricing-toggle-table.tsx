"use client";

import { useState } from "react";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PricingTier {
  name: string;
  description: string;
  monthly: number;
  /** Price per month when billed yearly. */
  yearly: number;
  features: string[];
  highlighted?: boolean;
  cta: string;
}

export function PricingToggleTable({
  tiers,
  allFeatures,
  currency = "$",
  onSelect,
  className,
}: {
  tiers: PricingTier[];
  /** Every feature, in display order; each tier lists the ones it includes. */
  allFeatures: string[];
  currency?: string;
  onSelect?: (tier: string, billing: "monthly" | "yearly") => void;
  className?: string;
}) {
  const [yearly, setYearly] = useState(true);
  const best = Math.max(...tiers.map((t) => (t.monthly ? Math.round((1 - t.yearly / t.monthly) * 100) : 0)));

  return (
    <section className={cn("mx-auto w-full max-w-5xl px-4", className)}>
      <div className="flex justify-center">
        <div role="radiogroup" aria-label="Billing period" className="relative inline-flex rounded-full bg-muted p-1 text-sm font-medium">
          <span
            aria-hidden
            className={cn(
              "absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-full bg-background shadow-sm transition-transform duration-300 ease-[cubic-bezier(.3,.9,.3,1)]",
              yearly ? "translate-x-full" : "translate-x-0",
            )}
          />
          {(["monthly", "yearly"] as const).map((p) => (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={(p === "yearly") === yearly}
              onClick={() => setYearly(p === "yearly")}
              className={cn("relative z-10 h-9 w-32 rounded-full capitalize transition-colors", (p === "yearly") === yearly ? "text-foreground" : "text-muted-foreground")}
            >
              {p}
              {p === "yearly" && best > 0 && <span className="ml-1.5 text-xs text-emerald-600 dark:text-emerald-400">−{best}%</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {tiers.map((t) => {
          const price = yearly ? t.yearly : t.monthly;
          return (
            <article
              key={t.name}
              className={cn(
                "relative flex flex-col rounded-3xl border bg-card p-6",
                t.highlighted && "border-foreground shadow-xl md:-translate-y-2",
              )}
            >
              {t.highlighted && (
                <span className="absolute -top-3 left-6 rounded-full bg-foreground px-3 py-1 text-xs font-semibold text-background">Most popular</span>
              )}
              <h3 className="text-lg font-semibold">{t.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{t.description}</p>
              <p className="mt-6 flex items-baseline gap-1">
                <span className="text-4xl font-semibold tracking-tight tabular-nums">
                  {currency}
                  <span key={price} className="inline-block animate-in fade-in slide-in-from-bottom-2 duration-300">
                    {price}
                  </span>
                </span>
                <span className="text-sm text-muted-foreground">/ month</span>
              </p>
              <p className="h-5 text-xs text-muted-foreground">{yearly && t.monthly > 0 ? `${currency}${t.yearly * 12} billed yearly` : ""}</p>
              <button
                type="button"
                onClick={() => onSelect?.(t.name, yearly ? "yearly" : "monthly")}
                className={cn(
                  "mt-6 h-11 rounded-full text-sm font-medium transition-transform active:scale-[0.98]",
                  t.highlighted ? "bg-foreground text-background" : "border hover:bg-muted",
                )}
              >
                {t.cta}
              </button>
              <ul className="mt-6 space-y-2.5 text-sm">
                {allFeatures.map((f) => {
                  const has = t.features.includes(f);
                  return (
                    <li key={f} className={cn("flex items-start gap-2.5", !has && "text-muted-foreground/60")}>
                      {has ? <Check className="mt-0.5 size-4 shrink-0 text-emerald-500" /> : <Minus className="mt-0.5 size-4 shrink-0" />}
                      <span>
                        {f}
                        {!has && <span className="sr-only"> (not included)</span>}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default PricingToggleTable;
