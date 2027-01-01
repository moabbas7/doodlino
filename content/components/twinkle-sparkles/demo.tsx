"use client";

import { useRef } from "react";
import TwinkleSparkles, { type TwinkleSparklesHandle } from "@/components/ui/twinkle-sparkles";

export default function Demo() {
  const sparkles = useRef<TwinkleSparklesHandle>(null);
  return (
    <div className="relative flex h-[420px] w-full items-center justify-center overflow-hidden rounded-2xl bg-card">
      <TwinkleSparkles ref={sparkles} count={110} size={3.2} colors={["var(--foreground)", "var(--chart-2)", "#f59e0b"]} />
      <div className="pointer-events-none relative grid justify-items-center gap-4 text-center">
        <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">You shipped it.</h2>
        <p className="max-w-sm text-sm text-muted-foreground">Click anywhere for a burst, or use the button.</p>
        <button type="button" onClick={() => sparkles.current?.burst(undefined, undefined, 60)} className="pointer-events-auto inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
          Celebrate
        </button>
      </div>
    </div>
  );
}
