"use client";

import { useCallback, useId, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface ConsentKind {
  id: string;
  name: string;
  text: string;
  /** Colour of its chips on the cookie. */
  color: string;
  /** Needed for the site to work: always on. */
  needed?: boolean;
}
export interface CookieChipConsentProps {
  title?: string;
  text: string;
  kinds: ConsentKind[];
  /** Name the choice is kept under in this browser. */
  storageKey?: string;
  onChoice?: (allowed: string[]) => void;
  /** Label of the small button that brings the box back. */
  reopen?: string;
  className?: string;
}

/** Places for the chips, spread so that every kind gets some in different corners. */
const SPOTS = [[62, 58], [118, 74], [84, 118], [136, 122], [96, 40], [46, 96], [104, 92], [70, 144], [146, 92], [38, 72], [116, 148], [128, 46], [66, 88], [90, 70], [92, 160]];

/**
 * A consent box with a cookie that shows what you agree to: every kind of cookie is a colour of
 * chips, and switching it off takes them out. The choice stays in the browser and can be changed.
 */
export default function CookieChipConsent({ title = "Pick your cookie", text, kinds, storageKey = "cookie-choice", onChoice, reopen = "Cookies", className }: CookieChipConsentProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const event = `choice:${storageKey}`;
  const saved = useSyncExternalStore(
    useCallback((tell) => (window.addEventListener(event, tell), () => window.removeEventListener(event, tell)), [event]),
    () => {
      try {
        return localStorage.getItem(storageKey) ?? "";
      } catch {
        return "";
      }
    },
    // The server cannot know, so it shows nothing instead of a box that jumps away.
    () => null,
  );
  const [asked, setAsked] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [on, setOn] = useState<string[] | null>(null);
  const allowed = on ?? (saved ? saved.split(",") : kinds.filter((k) => k.needed).map((k) => k.id));
  const open = saved !== null && !hidden && (asked || !saved);

  const decide = (ids: string[]) => {
    setOn(ids);
    // One look at the finished cookie before it goes.
    setTimeout(
      () => {
        try {
          localStorage.setItem(storageKey, ids.join());
        } catch {
          setHidden(true);
        }
        window.dispatchEvent(new Event(event));
        setAsked(false);
        onChoice?.(ids);
      },
      reduce ? 0 : 420,
    );
  };
  const button = "h-11 rounded-full px-4 text-sm font-semibold outline-none transition focus-visible:ring-4 focus-visible:ring-ring/35";

  return (
    <div className={cn("fixed inset-x-3 bottom-3 z-50 sm:inset-x-auto sm:bottom-6 sm:left-6", className)}>
      <AnimatePresence mode="wait" initial={false}>
        {open ? (
          <motion.section
            key="box"
            aria-labelledby={`${id}-title`}
            initial={{ opacity: 0, y: reduce ? 0 : 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : 30 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className="max-h-[calc(100svh-1.5rem)] w-full overflow-y-auto rounded-[28px] border bg-popover p-5 text-popover-foreground shadow-2xl shadow-black/20 sm:w-[420px] sm:p-6"
          >
            <div className="flex items-center gap-5">
              <svg viewBox="0 0 184 184" aria-hidden="true" className="w-24 shrink-0 overflow-visible sm:w-28">
                <path d="M92 8c18-3 30 6 42 13s26 14 32 30 2 26 6 40-4 32-14 44-20 24-36 30-26 4-40 5-30-8-42-18S20 130 15 114 12 90 14 74s10-30 22-42S74 11 92 8Z" fill="#b87a3d" transform="translate(0 4)" />
                <path d="M92 8c18-3 30 6 42 13s26 14 32 30 2 26 6 40-4 32-14 44-20 24-36 30-26 4-40 5-30-8-42-18S20 130 15 114 12 90 14 74s10-30 22-42S74 11 92 8Z" fill="#e3b06f" />
                <path d="M50 44q10-12 26-16M34 116q4 12 12 20M150 128q-6 12-18 18" fill="none" stroke="#f3cd97" strokeWidth="6" strokeLinecap="round" />
                {SPOTS.map(([x, y], i) => {
                  const kind = kinds[i % kinds.length];
                  const there = allowed.includes(kind.id);
                  return (
                    <motion.g key={`${x}-${y}`} initial={false} animate={there ? { scale: 1, opacity: 1, y: 0 } : { scale: 0.2, opacity: 0, y: reduce ? 0 : -26 }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 480, damping: 20, delay: (i % 5) * 0.035 }} style={{ transformOrigin: `${x}px ${y}px` }}>
                      <ellipse cx={x} cy={y + 2} rx="9.5" ry="8.5" fill="#00000030" />
                      <rect x={x - 9} y={y - 8} width="18" height="16" rx="7" fill={kind.color} transform={`rotate(${(i * 47) % 90} ${x} ${y})`} />
                      <circle cx={x - 3} cy={y - 3} r="2.4" fill="#fff" opacity="0.4" />
                    </motion.g>
                  );
                })}
              </svg>
              <div>
                <h2 id={`${id}-title`} className="text-xl font-semibold tracking-tight">
                  {title}
                </h2>
                <p className="mt-1 text-pretty text-sm text-muted-foreground">{text}</p>
              </div>
            </div>
            <ul className="mt-5 space-y-1">
              {kinds.map((k) => {
                const yes = allowed.includes(k.id);
                return (
                  <li key={k.id}>
                    <label className={cn("flex items-center gap-3 rounded-2xl px-2 py-2", !k.needed && "cursor-pointer hover:bg-muted")}>
                      <span aria-hidden="true" className="size-4 shrink-0 rounded-[6px]" style={{ background: k.color }} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium">{k.name}</span>
                        <span className="block text-[13px] text-muted-foreground">{k.text}</span>
                      </span>
                      {k.needed ? (
                        <span className="text-[13px] text-muted-foreground">Always on</span>
                      ) : (
                        <span className="relative">
                          <input type="checkbox" role="switch" checked={yes} onChange={() => setOn(yes ? allowed.filter((a) => a !== k.id) : [...allowed, k.id])} className="peer absolute inset-0 cursor-pointer opacity-0" />
                          <span className="block h-7 w-12 rounded-full bg-foreground/15 p-1 transition-colors peer-checked:bg-foreground peer-focus-visible:ring-4 peer-focus-visible:ring-ring/35 [&>span]:peer-checked:translate-x-5">
                            <span className="block size-5 rounded-full bg-background shadow-sm transition-transform" />
                          </span>
                        </span>
                      )}
                    </label>
                  </li>
                );
              })}
            </ul>
            {/* Yes and no weigh the same, on purpose. */}
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => decide(kinds.filter((k) => k.needed).map((k) => k.id))} className={cn(button, "bg-muted hover:bg-foreground/10")}>
                Only needed
              </button>
              <button type="button" onClick={() => decide(kinds.map((k) => k.id))} className={cn(button, "bg-muted hover:bg-foreground/10")}>
                All of them
              </button>
              <button type="button" onClick={() => decide(allowed)} className={cn(button, "col-span-2 bg-foreground text-background hover:opacity-85")}>
                Save this cookie
              </button>
            </div>
          </motion.section>
        ) : (
          saved !== null && (
            <motion.button key="again" type="button" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => (setHidden(false), setAsked(true))} className="h-10 rounded-full border bg-popover px-4 text-sm font-medium text-popover-foreground shadow-lg shadow-black/10 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
              {reopen}
            </motion.button>
          )
        )}
      </AnimatePresence>
    </div>
  );
}
