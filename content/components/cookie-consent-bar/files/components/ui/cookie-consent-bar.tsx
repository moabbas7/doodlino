"use client";

import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Cookie } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CookieChoice {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
}

export interface CookieConsentBarProps {
  /** localStorage key for the saved choice. */
  storageKey?: string;
  policyHref?: string;
  onAccept?: (c: CookieChoice) => void;
  onDecline?: (c: CookieChoice) => void;
  onCustomize?: (c: CookieChoice) => void;
  /** Show even if a choice was saved (for demos). */
  forceShow?: boolean;
  className?: string;
}

function read(key: string): CookieChoice | null {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as CookieChoice) : null;
  } catch {
    return null;
  }
}
function save(key: string, c: CookieChoice) {
  try { localStorage.setItem(key, JSON.stringify(c)); } catch { /* private mode: keep it for this visit only */ }
}

/**
 * A slim cookie bar floating at the bottom. It never covers the page with a backdrop. Accept,
 * decline, or open the two toggles; the choice is saved and the bar stays gone on the next visit.
 */
export default function CookieConsentBar({ storageKey = "cookie-choice", policyHref = "#", onAccept, onDecline, onCustomize, forceShow, className }: CookieConsentBarProps) {
  const [show, setShow] = useState(false);
  const [custom, setCustom] = useState(false);
  const [c, setC] = useState<CookieChoice>({ necessary: true, analytics: false, marketing: false });
  const reduce = useReducedMotion();
  const id = useId();

  useEffect(() => {
    const t = setTimeout(() => setShow(forceShow || !read(storageKey)), 400);
    return () => clearTimeout(t);
  }, [storageKey, forceShow]);

  const finish = (choice: CookieChoice, cb?: (c: CookieChoice) => void) => {
    save(storageKey, choice);
    cb?.(choice);
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.section
          role="region"
          aria-labelledby={`${id}-t`}
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
          transition={{ type: "spring", stiffness: 320, damping: 30 }}
          className={cn("fixed inset-x-3 bottom-3 z-40 mx-auto max-w-3xl rounded-2xl border bg-card/95 p-4 text-card-foreground shadow-xl backdrop-blur sm:p-5", className)}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Cookie className="hidden size-6 flex-none text-muted-foreground sm:block" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <h2 id={`${id}-t`} className="text-sm font-semibold">We use cookies</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Necessary cookies keep the site working. With your OK we also measure visits and show relevant offers. <a href={policyHref} className="font-medium text-foreground underline underline-offset-4">Cookie policy</a>
              </p>
            </div>
            <div className="flex flex-wrap gap-2 sm:flex-none">
              <button type="button" onClick={() => setCustom((v) => !v)} aria-expanded={custom} aria-controls={`${id}-opts`} className="h-9 rounded-full px-3 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Customize</button>
              <button type="button" onClick={() => finish({ necessary: true, analytics: false, marketing: false }, onDecline)} className="h-9 rounded-full border px-4 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Decline</button>
              <button type="button" onClick={() => finish({ necessary: true, analytics: true, marketing: true }, onAccept)} className="h-9 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">Accept all</button>
            </div>
          </div>
          <AnimatePresence initial={false}>
            {custom && (
              <motion.div id={`${id}-opts`} initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }} className="overflow-hidden">
                <fieldset className="mt-4 grid gap-2 border-t pt-4 sm:grid-cols-3">
                  <legend className="sr-only">Cookie types</legend>
                  {([["necessary", "Necessary", "Always on"], ["analytics", "Analytics", "Count visits"], ["marketing", "Marketing", "Relevant offers"]] as const).map(([k, label, hint]) => (
                    <label key={k} className={cn("flex items-center justify-between gap-3 rounded-xl border p-3 text-sm", k === "necessary" ? "opacity-70" : "cursor-pointer hover:bg-muted/50")}>
                      <span><span className="block font-medium">{label}</span><span className="text-xs text-muted-foreground">{hint}</span></span>
                      <input type="checkbox" role="switch" checked={c[k]} disabled={k === "necessary"} onChange={(e) => setC((x) => ({ ...x, [k]: e.target.checked }))} className="size-4 accent-foreground" />
                    </label>
                  ))}
                </fieldset>
                <div className="mt-3 flex justify-end">
                  <button type="button" onClick={() => finish(c, onCustomize)} className="h-9 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">Save choices</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
