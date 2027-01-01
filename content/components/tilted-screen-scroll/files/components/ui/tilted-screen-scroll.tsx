"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight, BarChart3, Bell, Home, Inbox, Search, Settings, Users } from "lucide-react";
import { useRef, useSyncExternalStore, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TiltedScreenScrollProps {
  /** Small label above the title. */
  eyebrow?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  /** What sits inside the tilted screen. Defaults to a built-in analytics dashboard. */
  children?: ReactNode;
  /** Starting tilt in degrees; it settles to 0 as you scroll. */
  tilt?: number;
  className?: string;
}

const MOBILE_QUERY = "(max-width: 767px)";

function subscribe(cb: () => void) {
  const mq = window.matchMedia(MOBILE_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function useIsMobile() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false,
  );
}

const BARS = [38, 52, 44, 61, 57, 72, 66, 80, 74, 88, 83, 96];
const MONTHS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

const ROWS = [
  { name: "Halcyon Labs", plan: "Scale", mrr: "$4,820", status: "Active", avatar: 12 },
  { name: "Brightpath Co.", plan: "Studio", mrr: "$1,240", status: "Active", avatar: 32 },
  { name: "Northbeam", plan: "Studio", mrr: "$980", status: "Trial", avatar: 47 },
  { name: "Okto Systems", plan: "Scale", mrr: "$3,610", status: "Active", avatar: 5 },
];

function DashboardMock() {
  const nav = [Home, BarChart3, Inbox, Users, Settings];
  return (
    <div className="flex h-full w-full bg-background text-foreground">
      <aside className="hidden w-14 shrink-0 flex-col items-center gap-2 border-r border-border bg-card py-4 sm:flex">
        <span className="mb-3 grid size-8 place-items-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">L</span>
        {nav.map((Icon, i) => (
          <span
            key={i}
            className={cn(
              "grid size-9 place-items-center rounded-lg text-muted-foreground",
              i === 1 && "bg-muted text-foreground",
            )}
          >
            <Icon className="size-4" aria-hidden />
          </span>
        ))}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">Revenue overview</p>
            <p className="truncate text-xs text-muted-foreground">Ledgerly workspace · Last 12 months</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden h-8 items-center gap-2 rounded-lg border border-border bg-card px-3 text-xs text-muted-foreground md:inline-flex">
              <Search className="size-3.5" aria-hidden /> Search accounts
            </span>
            <span className="grid size-8 place-items-center rounded-lg border border-border bg-card text-muted-foreground">
              <Bell className="size-3.5" aria-hidden />
            </span>
            <img
              src="https://i.pravatar.cc/64?img=15"
              width={32}
              height={32}
              alt=""
              className="size-8 rounded-full object-cover"
            />
          </div>
        </div>

        <div className="grid min-h-0 flex-1 gap-3 overflow-hidden p-3 sm:gap-4 sm:p-6">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {[
              { label: "MRR", value: "$84,210", delta: "+12.4%" },
              { label: "Active accounts", value: "1,284", delta: "+86" },
              { label: "Net retention", value: "118%", delta: "+3.1%" },
              { label: "Churn", value: "1.9%", delta: "-0.4%" },
            ].map((k, i) => (
              <div key={k.label} className={cn("rounded-xl border border-border bg-card p-3 sm:p-4", i > 1 && "hidden lg:block")}>
                <p className="text-[11px] font-medium text-muted-foreground sm:text-xs">{k.label}</p>
                <p className="mt-1 text-lg font-semibold tracking-tight tabular-nums sm:text-2xl">{k.value}</p>
                <p className="mt-1 inline-flex items-center gap-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  <ArrowUpRight className="size-3" aria-hidden />
                  {k.delta}
                </p>
              </div>
            ))}
          </div>

          <div className="grid min-h-0 gap-3 sm:gap-4 lg:grid-cols-5">
            <div className="flex min-h-0 flex-col rounded-xl border border-border bg-card p-4 lg:col-span-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Monthly recurring revenue</p>
                <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">2026</span>
              </div>
              <div className="mt-4 flex h-32 items-end gap-1.5 sm:h-44 sm:gap-2">
                {BARS.map((h, i) => (
                  <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                    <div
                      className={cn("w-full rounded-t-md", i === BARS.length - 1 ? "bg-primary" : "bg-primary/20")}
                      style={{ height: `${h}%` }}
                    />
                    <span className="text-[10px] text-muted-foreground">{MONTHS[i]}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="hidden min-h-0 rounded-xl border border-border bg-card p-4 lg:col-span-2 lg:block">
              <p className="text-sm font-medium">Top accounts</p>
              <ul className="mt-3 divide-y divide-border">
                {ROWS.map((r) => (
                  <li key={r.name} className="flex items-center gap-3 py-2.5">
                    <img
                      src={`https://i.pravatar.cc/64?img=${r.avatar}`}
                      width={28}
                      height={28}
                      alt=""
                      className="size-7 rounded-full object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium">{r.name}</p>
                      <p className="text-[11px] text-muted-foreground">{r.plan} plan</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold tabular-nums">{r.mrr}</p>
                      <p
                        className={cn(
                          "text-[10px]",
                          r.status === "Trial" ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground",
                        )}
                      >
                        {r.status}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * A headline with a big product screen below it. The screen starts tilted back in 3D and
 * straightens and settles as the section scrolls by, while the headline drifts up.
 */
export default function TiltedScreenScroll({
  eyebrow = "New in 3.0",
  title = "Every number your team needs, in one calm screen",
  description = "Scroll down. The dashboard tilts up to meet you.",
  children,
  tilt = 20,
  className,
}: TiltedScreenScrollProps) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const isMobile = useIsMobile();
  const { scrollYProgress } = useScroll({ target: ref });

  const rotate = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [tilt, 0]);
  const scale = useTransform(
    scrollYProgress,
    [0, 1],
    reduce ? [1, 1] : isMobile ? [0.78, 0.92] : [1.05, 1],
  );
  const translate = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, -100]);

  return (
    <section
      ref={ref}
      className={cn(
        "relative flex h-[52rem] w-full items-center justify-center overflow-x-clip bg-background p-2 text-foreground sm:h-[64rem] md:h-[80rem] md:p-16",
        className,
      )}
    >
      <div className="relative w-full py-10 md:py-32" style={{ perspective: "1000px" }}>
        <motion.header style={{ translateY: translate }} className="mx-auto max-w-3xl px-4 text-center">
          {eyebrow && (
            <span className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              {eyebrow}
            </span>
          )}
          <h2 className="mt-4 text-[clamp(2rem,5.5vw,4rem)] leading-[1.05] font-semibold tracking-tight text-balance">
            {title}
          </h2>
          {description && <p className="mx-auto mt-4 max-w-xl text-pretty text-muted-foreground md:text-lg">{description}</p>}
        </motion.header>

        <motion.div
          style={{
            rotateX: rotate,
            scale,
            boxShadow:
              "0 0 #0000004d, 0 9px 20px #0000004a, 0 37px 37px #00000042, 0 84px 50px #00000026, 0 149px 60px #0000000a, 0 233px 65px #00000003",
          }}
          className="mx-auto mt-10 h-[26rem] w-full max-w-5xl rounded-[28px] border-4 border-border bg-card p-2 sm:h-[32rem] md:-mt-4 md:h-[40rem] md:p-5"
        >
          <div className="h-full w-full overflow-hidden rounded-2xl border border-border">{children ?? <DashboardMock />}</div>
        </motion.div>
      </div>
    </section>
  );
}
