"use client";

import { useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import DriftParticleField, { type DriftParticleFieldHandle } from "@/components/ui/drift-particle-field";

const COLORS = ["#818cf8", "#38bdf8", "#f472b6", "#a78bfa", "#34d399"];

export default function Demo() {
  const field = useRef<DriftParticleFieldHandle>(null);
  const [launches, setLaunches] = useState(0);

  return (
    <DriftParticleField ref={field} colors={COLORS} count={160} trigger={launches} className="flex min-h-[560px] items-center justify-center px-6">
      <div className="mx-auto max-w-xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
          <Sparkles className="size-3.5" aria-hidden /> Orbit 3.0 is live
        </span>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">Ship releases your users actually notice</h1>
        <p className="mt-4 text-pretty text-muted-foreground">
          Changelogs, in-app announcements and release emails from one place. Click anywhere to celebrate.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setLaunches((n) => n + 1)}
            className="inline-flex h-11 items-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm transition-opacity outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Launch a release
          </button>
          <button
            type="button"
            onClick={() => field.current?.burst(80, 80)}
            className="inline-flex h-11 items-center rounded-lg border border-border bg-background/70 px-5 text-sm font-medium backdrop-blur transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Burst from corner
          </button>
        </div>
      </div>
    </DriftParticleField>
  );
}
