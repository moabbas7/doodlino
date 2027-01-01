"use client";

import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function CtaGlowBanner({
  title = "Ready to build something people remember?",
  description = "Start free, invite your team, and ship your first page this afternoon.",
  primaryLabel = "Get started",
  secondaryLabel = "Talk to sales",
  onPrimary,
  onSecondary,
  className,
}: {
  title?: string;
  description?: string;
  primaryLabel?: string;
  secondaryLabel?: string;
  onPrimary?: () => void;
  onSecondary?: () => void;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - r.left}px`);
    el.style.setProperty("--y", `${e.clientY - r.top}px`);
  }

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      className={cn(
        "group relative isolate mx-auto w-full max-w-4xl overflow-hidden rounded-3xl border bg-zinc-950 px-6 py-14 text-center text-white sm:px-12",
        className,
      )}
      style={{ ["--x" as string]: "50%", ["--y" as string]: "0%" }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-60 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(420px circle at var(--x) var(--y), rgba(129,140,248,.45), transparent 60%), radial-gradient(600px circle at 50% 120%, rgba(56,189,248,.25), transparent 60%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 [background-image:linear-gradient(rgba(255,255,255,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.06)_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
      />
      <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h2>
      <p className="mx-auto mt-4 max-w-lg text-pretty text-white/70">{description}</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onPrimary}
          className="group/btn inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-medium text-zinc-950 transition-transform hover:scale-[1.03] active:scale-[0.98]"
        >
          {primaryLabel}
          <ArrowRight className="size-4 transition-transform group-hover/btn:translate-x-0.5" />
        </button>
        <button
          type="button"
          onClick={onSecondary}
          className="inline-flex h-11 items-center rounded-full border border-white/20 px-6 text-sm font-medium text-white transition-colors hover:bg-white/10"
        >
          {secondaryLabel}
        </button>
      </div>
    </div>
  );
}

export default CtaGlowBanner;
