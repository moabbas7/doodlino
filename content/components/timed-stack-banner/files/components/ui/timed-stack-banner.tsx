"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export type BannerVariant = "success" | "error" | "info";

export interface BannerOptions {
  title: string;
  description?: string;
  variant?: BannerVariant;
  /** Time on screen in ms before it closes by itself. 0 keeps it open. */
  duration?: number;
  action?: { label: string; onClick: () => void };
}

interface BannerEntry extends Required<Omit<BannerOptions, "action" | "description">> {
  id: number;
  description?: string;
  action?: BannerOptions["action"];
}

export interface TimedStackBannerProps {
  children?: ReactNode;
  /** Banners shown on first render. */
  initial?: BannerOptions[];
  /** Default auto-dismiss time in ms. */
  duration?: number;
  /** Most banners visible at once; older ones are dropped. */
  max?: number;
  className?: string;
}

interface BannerApi {
  banner: (options: BannerOptions) => number;
  dismiss: (id: number) => void;
}

const BannerContext = createContext<BannerApi | null>(null);

/** Call banner({ title, variant }) from any child of TimedStackBanner. */
export function useBanner() {
  const ctx = useContext(BannerContext);
  if (!ctx) throw new Error("useBanner must be used inside <TimedStackBanner>");
  return ctx;
}

const VARIANTS: Record<BannerVariant, { icon: typeof Info; tone: string; bar: string; label: string }> = {
  success: {
    icon: CheckCircle2,
    tone: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
    bar: "bg-emerald-500",
    label: "Success",
  },
  error: {
    icon: AlertTriangle,
    tone: "text-destructive bg-destructive/10",
    bar: "bg-destructive",
    label: "Error",
  },
  info: {
    icon: Info,
    tone: "text-chart-3 bg-chart-3/10",
    bar: "bg-chart-3",
    label: "Info",
  },
};

function BannerItem({ entry, onDismiss }: { entry: BannerEntry; onDismiss: (id: number) => void }) {
  const barRef = useRef<HTMLSpanElement>(null);
  const animRef = useRef<Animation | null>(null);
  const reduce = useReducedMotion();
  const v = VARIANTS[entry.variant];
  const Icon = v.icon;

  useEffect(() => {
    const el = barRef.current;
    if (!el || entry.duration <= 0) return;
    const anim = el.animate([{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], {
      duration: entry.duration,
      easing: "linear",
      fill: "forwards",
    });
    anim.onfinish = () => onDismiss(entry.id);
    animRef.current = anim;
    return () => {
      anim.onfinish = null;
      anim.cancel();
      animRef.current = null;
    };
  }, [entry.duration, entry.id, onDismiss]);

  const pause = () => animRef.current?.pause();
  const resume = () => animRef.current?.play();

  return (
    <motion.li
      layout={!reduce}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.98, transition: { duration: 0.18 } }}
      transition={{ type: "spring", stiffness: 420, damping: 34 }}
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocus={pause}
      onBlur={resume}
      role={entry.variant === "error" ? "alert" : "status"}
      aria-live={entry.variant === "error" ? "assertive" : "polite"}
      className="pointer-events-auto relative overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-[0_12px_32px_-16px_rgba(0,0,0,0.35)]"
    >
      <div className="flex items-start gap-3 p-4 pr-12">
        <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", v.tone)}>
          <Icon className="size-[18px]" aria-hidden />
        </span>
        <div className="min-w-0 flex-1 pt-0.5">
          <p className="text-sm font-semibold leading-tight">
            <span className="sr-only">{v.label}: </span>
            {entry.title}
          </p>
          {entry.description && <p className="mt-1 text-sm text-pretty text-muted-foreground">{entry.description}</p>}
          {entry.action && (
            <button
              type="button"
              onClick={() => {
                entry.action?.onClick();
                onDismiss(entry.id);
              }}
              className="mt-2.5 inline-flex h-8 items-center rounded-lg border border-border bg-background px-3 text-xs font-semibold transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
            >
              {entry.action.label}
            </button>
          )}
        </div>
      </div>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(entry.id)}
        className="absolute top-3 right-3 grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X className="size-4" aria-hidden />
      </button>
      {entry.duration > 0 && (
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] bg-muted">
          <span ref={barRef} className={cn("block h-full origin-left", v.bar)} />
        </span>
      )}
    </motion.li>
  );
}

export default function TimedStackBanner({
  children,
  initial = [],
  duration = 5000,
  max = 4,
  className,
}: TimedStackBannerProps) {
  const nextId = useRef(initial.length + 1);
  const [items, setItems] = useState<BannerEntry[]>(() =>
    initial.map((o, i) => ({
      id: i + 1,
      title: o.title,
      description: o.description,
      variant: o.variant ?? "info",
      duration: o.duration ?? duration,
      action: o.action,
    })),
  );

  const dismiss = useCallback((id: number) => setItems((list) => list.filter((b) => b.id !== id)), []);

  const banner = useCallback(
    (o: BannerOptions) => {
      const id = nextId.current++;
      setItems((list) =>
        [
          {
            id,
            title: o.title,
            description: o.description,
            variant: o.variant ?? "info",
            duration: o.duration ?? duration,
            action: o.action,
          },
          ...list,
        ].slice(0, max),
      );
      return id;
    },
    [duration, max],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setItems((list) => list.slice(1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const api = useMemo(() => ({ banner, dismiss }), [banner, dismiss]);

  return (
    <BannerContext.Provider value={api}>
      <div className={cn("relative w-full", className)}>
        {children}
        <section
          aria-label="Notifications"
          className="pointer-events-none absolute inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:px-4 sm:pt-4"
        >
          <ol className="flex w-full max-w-md flex-col gap-2.5">
            <AnimatePresence initial={false}>
              {items.map((entry) => (
                <BannerItem key={entry.id} entry={entry} onDismiss={dismiss} />
              ))}
            </AnimatePresence>
          </ol>
        </section>
      </div>
    </BannerContext.Provider>
  );
}
