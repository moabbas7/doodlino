"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

export interface SlidingDigitCountdownProps {
  /** Target moment as an ISO string with offset, e.g. "2027-03-01T09:00:00-05:00", or a timestamp in ms. */
  target?: string | number;
  /** IANA time zone used to show the target, e.g. "America/New_York". */
  timeZone?: string;
  eyebrow?: string;
  title?: string;
  /** Shown once the target has passed. */
  doneLabel?: string;
  className?: string;
}

/* One shared clock that ticks on each whole second, re-aligning every tick so it never drifts. */
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | undefined;
function schedule() {
  timer = setTimeout(() => {
    listeners.forEach((l) => l());
    schedule();
  }, 1000 - (Date.now() % 1000) + 5);
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  if (listeners.size === 1) schedule();
  return () => {
    listeners.delete(cb);
    if (listeners.size === 0 && timer) {
      clearTimeout(timer);
      timer = undefined;
    }
  };
}
const getSnapshot = () => Math.floor(Date.now() / 1000);
const getServerSnapshot = () => null;

function Digit({ d, reduce }: { d: string; reduce: boolean | null }) {
  return (
    <span className="relative inline-block h-[1.15em] w-[0.62em] overflow-hidden text-center">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={d}
          className="absolute inset-0 flex items-center justify-center"
          initial={reduce ? { opacity: 0 } : { y: "-100%", opacity: 0, filter: "blur(4px)" }}
          animate={reduce ? { opacity: 1 } : { y: "0%", opacity: 1, filter: "blur(0px)" }}
          exit={reduce ? { opacity: 0 } : { y: "100%", opacity: 0, filter: "blur(4px)" }}
          transition={reduce ? { duration: 0.15 } : { type: "spring", stiffness: 280, damping: 26 }}
        >
          {d}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function Unit({ value, label, reduce }: { value: string; label: string; reduce: boolean | null }) {
  return (
    <div className="flex flex-col items-center">
      <div className="flex rounded-2xl border border-border bg-card px-2 py-2 text-4xl font-semibold tabular-nums tracking-tight text-card-foreground shadow-sm sm:px-3 sm:py-3 sm:text-6xl">
        {value.split("").map((c, i) => (
          <Digit key={`${value.length}-${i}`} d={c} reduce={reduce} />
        ))}
      </div>
      <span className="mt-2 text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground sm:text-xs">{label}</span>
    </div>
  );
}

/** A live countdown to a target date where each digit slides into place, ticking on the second without drift. */
export default function SlidingDigitCountdown({
  target = "2027-03-01T09:00:00-05:00",
  timeZone = "America/New_York",
  eyebrow = "Launch week",
  title = "Fernway 5.0 goes live in",
  doneLabel = "We're live. Thanks for waiting.",
  className,
}: SlidingDigitCountdownProps) {
  const now = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const reduce = useReducedMotion();
  const targetMs = typeof target === "number" ? target : Date.parse(target);
  const left = now === null ? null : Math.max(0, Math.floor(targetMs / 1000) - now);

  const parts =
    left === null
      ? null
      : {
          days: Math.floor(left / 86400),
          hours: Math.floor((left % 86400) / 3600),
          minutes: Math.floor((left % 3600) / 60),
          seconds: left % 60,
        };

  const pad = (n: number) => String(n).padStart(2, "0");
  const units = [
    { label: "Days", value: parts ? pad(parts.days) : "--" },
    { label: "Hours", value: parts ? pad(parts.hours) : "--" },
    { label: "Minutes", value: parts ? pad(parts.minutes) : "--" },
    { label: "Seconds", value: parts ? pad(parts.seconds) : "--" },
  ];

  let when = "";
  if (!Number.isNaN(targetMs)) {
    when = new Intl.DateTimeFormat("en-US", {
      timeZone,
      weekday: "long",
      month: "long",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
    }).format(new Date(targetMs));
  }

  const finished = left === 0;
  const spoken = parts
    ? `${parts.days} days, ${parts.hours} hours and ${parts.minutes} minutes left`
    : "Loading countdown";

  return (
    <section className={cn("w-full px-4 py-12 text-center text-foreground", className)} aria-label={title}>
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">{eyebrow}</p>
      <h2 className="mt-2 text-balance text-2xl font-semibold tracking-tight sm:text-3xl">{finished ? doneLabel : title}</h2>
      {!finished && (
        <div className="mt-8 flex items-start justify-center gap-2 sm:gap-4" aria-hidden>
          {units.map((u, i) => (
            <div key={u.label} className="flex items-start gap-2 sm:gap-4">
              <Unit value={u.value} label={u.label} reduce={reduce} />
              {i < units.length - 1 && (
                <span className="pt-3 text-3xl font-semibold text-muted-foreground/50 sm:pt-5 sm:text-5xl">:</span>
              )}
            </div>
          ))}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {finished ? doneLabel : spoken}
      </p>
      {when && (
        <p className="mt-6 text-sm text-muted-foreground">
          <time dateTime={new Date(targetMs).toISOString()}>{when}</time>
        </p>
      )}
    </section>
  );
}
