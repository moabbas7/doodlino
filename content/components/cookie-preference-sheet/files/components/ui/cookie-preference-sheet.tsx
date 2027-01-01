"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, Cookie, Lock } from "lucide-react";
import { useCallback, useId, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

export interface CookieCategory {
  id: string;
  label: string;
  description: string;
  /** Always on and cannot be switched off. */
  required?: boolean;
  defaultEnabled?: boolean;
}

export type CookiePreferences = Record<string, boolean>;

export interface CookieChoice {
  decision: "accepted" | "declined" | "custom";
  preferences: CookiePreferences;
  savedAt: string;
}

export interface CookiePreferenceSheetProps {
  title?: string;
  description?: string;
  policyHref?: string;
  categories?: CookieCategory[];
  storageKey?: string;
  /** Position inside the nearest positioned parent instead of the viewport. */
  inline?: boolean;
  /** Show a small button to reopen the settings after a choice is saved. */
  showReopenButton?: boolean;
  onAccept?: (prefs: CookiePreferences) => void;
  onDecline?: (prefs: CookiePreferences) => void;
  onCustomize?: (prefs: CookiePreferences) => void;
  className?: string;
}

const DEFAULT_CATEGORIES: CookieCategory[] = [
  { id: "necessary", label: "Strictly necessary", description: "Keep you signed in, remember your cart and protect forms from spam.", required: true },
  { id: "preferences", label: "Preferences", description: "Remember your language, region and display settings between visits.", defaultEnabled: true },
  { id: "analytics", label: "Analytics", description: "Anonymous usage stats that help us find slow pages and broken flows." },
  { id: "marketing", label: "Marketing", description: "Measure campaigns and show relevant offers on partner sites." },
];

const CHANGE_EVENT = "cookie-preference-sheet:change";

// Fallback for when localStorage is blocked, so a choice still holds for this page view.
const memory = new Map<string, string | null>();

function readChoice(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memory.get(key) ?? null;
  }
}

function writeChoice(key: string, value: string | null) {
  memory.set(key, value);
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // storage unavailable (private mode, blocked): the choice lives for this page view only
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(CHANGE_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CHANGE_EVENT, cb);
  };
}

function Switch({ checked, disabled, onChange, labelledBy, describedBy }: { checked: boolean; disabled?: boolean; onChange: () => void; labelledBy: string; describedBy: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      disabled={disabled}
      onClick={onChange}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-transparent transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-60",
        checked ? "bg-primary" : "bg-muted-foreground/30",
      )}
    >
      <span className={cn("block size-5 rounded-full bg-background shadow-sm transition-transform duration-200", checked ? "translate-x-5" : "translate-x-0.5")} />
    </button>
  );
}

/** A non-blocking cookie banner with accept, decline and a per-category settings view. The choice is saved to localStorage. */
export default function CookiePreferenceSheet({
  title = "We value your privacy",
  description = "We use cookies to keep the site working, understand how it's used and improve your experience. You can change your mind at any time.",
  policyHref = "#cookie-policy",
  categories = DEFAULT_CATEGORIES,
  storageKey = "cookie-consent",
  inline = false,
  showReopenButton = true,
  onAccept,
  onDecline,
  onCustomize,
  className,
}: CookiePreferenceSheetProps) {
  const reduce = useReducedMotion();
  const id = useId();
  const getSnapshot = useCallback(() => readChoice(storageKey), [storageKey]);
  // "pending" on the server so nothing flashes before we know the stored choice.
  const stored = useSyncExternalStore(subscribe, getSnapshot, () => "pending");
  const [reopened, setReopened] = useState(false);
  const [view, setView] = useState<"banner" | "settings">("banner");
  const [prefs, setPrefs] = useState<CookiePreferences>(() =>
    Object.fromEntries(categories.map((c) => [c.id, !!(c.required || c.defaultEnabled)])),
  );

  const visible = stored !== "pending" && (stored === null || reopened);

  const save = (decision: CookieChoice["decision"], next: CookiePreferences) => {
    const choice: CookieChoice = { decision, preferences: next, savedAt: new Date().toISOString() };
    writeChoice(storageKey, JSON.stringify(choice));
    setPrefs(next);
    setReopened(false);
    setView("banner");
  };

  const all = (on: boolean) => Object.fromEntries(categories.map((c) => [c.id, c.required ? true : on]));

  const accept = () => {
    const next = all(true);
    save("accepted", next);
    onAccept?.(next);
  };
  const decline = () => {
    const next = all(false);
    save("declined", next);
    onDecline?.(next);
  };
  const saveCustom = () => {
    save("custom", prefs);
    onCustomize?.(prefs);
  };

  const reopen = () => {
    if (stored && stored !== "pending") {
      try {
        const parsed = JSON.parse(stored) as CookieChoice;
        setPrefs((p) => ({ ...p, ...parsed.preferences }));
      } catch {
        // ignore a corrupt value
      }
    }
    setView("settings");
    setReopened(true);
  };

  const pos = inline ? "absolute" : "fixed";
  const motionProps = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { opacity: 0, y: 40, scale: 0.98 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: 40, scale: 0.98 } };

  const btn =
    "inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card";

  return (
    <>
      <AnimatePresence>
        {visible && (
          <motion.section
            key="sheet"
            role="region"
            aria-labelledby={`${id}-title`}
            {...motionProps}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className={cn(
              pos,
              "inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-2xl border border-border bg-card text-card-foreground shadow-2xl shadow-black/15 sm:right-4 sm:bottom-4 sm:left-auto sm:mx-0 sm:w-[26rem]",
              className,
            )}
          >
            <AnimatePresence mode="wait" initial={false}>
              {view === "banner" ? (
                <motion.div
                  key="banner"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, x: -16 }}
                  transition={{ duration: 0.2 }}
                  className="p-5"
                >
                  <div className="flex items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted">
                      <Cookie className="size-5" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <h2 id={`${id}-title`} className="font-semibold">
                        {title}
                      </h2>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {description}{" "}
                        <a href={policyHref} className="font-medium text-foreground underline underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-ring">
                          Cookie policy
                        </a>
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:justify-end">
                    <button type="button" onClick={() => setView("settings")} className={cn(btn, "col-span-2 text-muted-foreground hover:bg-muted hover:text-foreground sm:mr-auto sm:px-2")}>
                      Customize
                    </button>
                    <button type="button" onClick={decline} className={cn(btn, "border border-border bg-background hover:bg-muted")}>
                      Decline
                    </button>
                    <button type="button" onClick={accept} className={cn(btn, "bg-primary text-primary-foreground hover:opacity-90")}>
                      Accept all
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="settings"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, x: 16 }}
                  transition={{ duration: 0.2 }}
                  className="flex max-h-[min(34rem,80vh)] flex-col"
                >
                  <div className="flex items-center gap-2 border-b border-border px-3 py-3">
                    <button
                      type="button"
                      onClick={() => setView("banner")}
                      aria-label="Back"
                      className="grid size-8 place-items-center rounded-lg text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <ChevronLeft className="size-4" aria-hidden />
                    </button>
                    <h2 id={`${id}-title`} className="font-semibold">
                      Cookie settings
                    </h2>
                  </div>
                  <ul className="flex-1 divide-y divide-border overflow-y-auto px-5">
                    {categories.map((c) => (
                      <li key={c.id} className="flex items-start justify-between gap-4 py-4">
                        <div className="min-w-0">
                          <p id={`${id}-${c.id}-l`} className="flex items-center gap-1.5 text-sm font-medium">
                            {c.label}
                            {c.required && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                                <Lock className="size-3" aria-hidden />
                                Always on
                              </span>
                            )}
                          </p>
                          <p id={`${id}-${c.id}-d`} className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            {c.description}
                          </p>
                        </div>
                        <Switch
                          checked={!!prefs[c.id]}
                          disabled={c.required}
                          labelledBy={`${id}-${c.id}-l`}
                          describedBy={`${id}-${c.id}-d`}
                          onChange={() => setPrefs((p) => ({ ...p, [c.id]: !p[c.id] }))}
                        />
                      </li>
                    ))}
                  </ul>
                  <div className="grid grid-cols-2 gap-2 border-t border-border p-4">
                    <button type="button" onClick={decline} className={cn(btn, "border border-border bg-background hover:bg-muted")}>
                      Reject all
                    </button>
                    <button type="button" onClick={saveCustom} className={cn(btn, "bg-primary text-primary-foreground hover:opacity-90")}>
                      Save choices
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showReopenButton && stored !== "pending" && !visible && (
          <motion.button
            key="reopen"
            type="button"
            onClick={reopen}
            aria-label="Cookie settings"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            className={cn(
              pos,
              "bottom-4 left-4 z-50 grid size-11 place-items-center rounded-full border border-border bg-card text-card-foreground shadow-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
            )}
          >
            <Cookie className="size-5" aria-hidden />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
