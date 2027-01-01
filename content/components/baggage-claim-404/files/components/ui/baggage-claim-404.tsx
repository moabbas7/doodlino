"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

export interface BaggageLink {
  label: string;
  href: string;
  color: string;
  /** Shape of the bag. */
  kind?: "case" | "duffel" | "trunk";
}

export interface BaggageClaim404Props {
  /** The bags on the belt. Their tags are the links. */
  links: BaggageLink[];
  title?: string;
  message?: string;
  home?: { label: string; href: string };
  /** Seconds one bag needs for the whole belt. */
  duration?: number;
  className?: string;
}

const dark = (c: string) => `color-mix(in oklab, ${c}, black 22%)`;
const light = (c: string) => `color-mix(in oklab, ${c}, white 28%)`;

function Bag({ color, kind }: { color: string; kind: NonNullable<BaggageLink["kind"]> }) {
  if (kind === "duffel")
    return (
      <svg aria-hidden="true" viewBox="0 0 180 130" className="h-[104px] w-auto">
        <path d="M58 62c0-44 64-44 64 0" fill="none" stroke={dark(color)} strokeWidth="8" />
        <rect x="6" y="50" width="168" height="78" rx="36" fill={color} />
        <path d="M44 51v76M136 51v76" stroke={dark(color)} strokeWidth="9" />
        <path d="M58 60h64" stroke={light(color)} strokeWidth="4" strokeDasharray="5 3" />
      </svg>
    );
  if (kind === "trunk")
    return (
      <svg aria-hidden="true" viewBox="0 0 180 130" className="h-[112px] w-auto">
        <path d="M72 32V20a6 6 0 0 1 6-6h24a6 6 0 0 1 6 6v12" fill="none" stroke={dark(color)} strokeWidth="8" />
        <rect x="8" y="30" width="164" height="98" rx="12" fill={color} />
        <path d="M8 74h164" stroke={dark(color)} strokeWidth="4" />
        <path d="M44 30v98M136 30v98" stroke={light(color)} strokeWidth="12" />
        <rect x="36" y="66" width="16" height="16" rx="3" fill="#e9d7a6" />
        <rect x="128" y="66" width="16" height="16" rx="3" fill="#e9d7a6" />
      </svg>
    );
  return (
    <svg aria-hidden="true" viewBox="0 0 120 176" className="h-[158px] w-auto">
      <path d="M42 34V8h36v26" fill="none" stroke={dark(color)} strokeWidth="7" strokeLinejoin="round" />
      <rect x="8" y="32" width="104" height="134" rx="16" fill={color} />
      {[30, 50, 70, 90].map((x) => (
        <path key={x} d={`M${x} 46v106`} stroke={dark(color)} strokeWidth="5" strokeLinecap="round" />
      ))}
      <circle cx="28" cy="170" r="6" fill="#2b2b2f" />
      <circle cx="92" cy="170" r="6" fill="#2b2b2f" />
    </svg>
  );
}

/**
 * A 404 at the baggage claim. The missing page is the bag that never came, and the ones going round
 * are the way out: every luggage tag is a link. The belt stops while you point at it or tab
 * through it, and stands still for people who prefer less motion.
 */
export default function BaggageClaim404({ links, title = "This page missed its flight", message = "We looked under the belt too. Take one of these instead, or go back home.", home = { label: "Back to home", href: "/" }, duration = 26, className }: BaggageClaim404Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const kinds = ["case", "duffel", "trunk"] as const;

  return (
    <main className={cn("flex min-h-[max(40rem,100svh)] w-full flex-col overflow-hidden bg-[#eceef2] text-[#17181c] dark:bg-[#17191f] dark:text-[#f1f2f5]", className)}>
      <style>{`
        @keyframes ${id}-ride { from { left: -12rem } to { left: max(100cqw, 44rem) } }
        @keyframes ${id}-belt { to { background-position-x: round(max(100cqw, 44rem) + 12rem, 56px) } }
        .${id}-bag { animation: ${id}-ride ${duration}s linear infinite }
        .${id}-belt { animation: ${id}-belt ${duration}s linear infinite }
        .${id}-stage:is(:hover, :focus-within) :is(.${id}-bag, .${id}-belt) { animation-play-state: paused }
        @media (prefers-reduced-motion: reduce) {
          .${id}-row { display: flex; justify-content: safe center; gap: 1.5rem; overflow-x: auto; padding-inline: 1.5rem }
          .${id}-bag { animation: none; position: static; flex-shrink: 0 }
          .${id}-belt { animation: none }
        }
      `}</style>

      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-start justify-center gap-8 px-6 py-12 sm:px-10 md:flex-row md:items-center md:justify-between">
        <div className="max-w-md">
          <h1 className="text-balance text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-4 text-pretty text-base opacity-70">{message}</p>
          <a href={home.href} className="mt-6 inline-flex h-12 items-center rounded-full bg-[#17181c] px-6 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current motion-reduce:transform-none dark:bg-white dark:text-[#17181c]">
            {home.label}
          </a>
        </div>
        {/* The sign over the belt. */}
        <div aria-hidden="true" className="w-full max-w-sm overflow-hidden rounded-2xl bg-[#17181c] text-white shadow-2xl shadow-black/20 ring-1 ring-white/10">
          <div className="flex items-center justify-between bg-[#ffc931] px-5 py-3 text-[#17181c]">
            <span className="text-lg font-bold">Baggage claim</span>
            <svg viewBox="0 0 24 24" className="size-7" fill="currentColor">
              <path d="M9 3h6a1 1 0 0 1 1 1v2h2a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2V4a1 1 0 0 1 1-1zm1 3h4V5h-4z" />
            </svg>
          </div>
          <div className="flex items-end justify-between px-5 py-5">
            <div>
              <p className="text-sm text-white/60">Flight</p>
              <p className="text-6xl font-bold leading-none tracking-tight tabular-nums">404</p>
            </div>
            <p className="pb-1 text-right text-sm font-medium text-[#ffc931]">Not on this belt</p>
          </div>
        </div>
      </div>

      <nav aria-label="Other pages" className={cn(`${id}-stage`, "relative [container-type:inline-size]")}>
        <ul className={cn(`${id}-row`, "relative h-52")}>
          {links.map((l, i) => (
            <li key={l.label} className={cn(`${id}-bag`, "absolute bottom-0")} style={{ animationDelay: `${-(duration * (i + 0.35)) / links.length}s` }}>
              <a href={l.href} className="group relative flex h-52 items-end justify-center outline-none">
                <span className="origin-bottom transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:-rotate-2 group-focus-visible:-translate-y-1.5 motion-reduce:transform-none">
                  <Bag color={l.color} kind={l.kind ?? kinds[i % 3]} />
                </span>
                <span className="absolute left-1/2 top-[46%] -translate-x-1/2 whitespace-nowrap rounded-md bg-white px-3 py-1.5 text-sm font-semibold text-[#17181c] shadow-md shadow-black/20 transition-transform duration-300 group-hover:scale-110 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-[#17181c] dark:group-focus-visible:outline-white">
                  <span aria-hidden="true" className="absolute -top-2.5 left-1/2 h-3 w-0.5 bg-white" />
                  {l.label}
                </span>
              </a>
            </li>
          ))}
        </ul>
        <div aria-hidden="true" className={cn(`${id}-belt`, "h-9 border-t-4 border-[#4b4e57] bg-[#2c2e35]")} style={{ backgroundImage: "repeating-linear-gradient(105deg, transparent 0 52px, #41444d 52px 56px)", backgroundSize: "56px 100%" }} />
        <div aria-hidden="true" className="h-10 bg-linear-to-b from-[#9ba0ab] to-[#c3c7cf] dark:from-[#3a3d46] dark:to-[#24262d]" />
      </nav>
    </main>
  );
}
