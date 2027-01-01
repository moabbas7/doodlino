"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import SlitRiseText from "@/components/ui/slit-rise-text";

export default function Demo() {
  const [run, setRun] = useState(0);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-5 py-14 sm:px-10">
      <div key={run} className="flex flex-col gap-10">
        <div>
          <SlitRiseText
            as="p"
            text="Field notes · Issue 07"
            splitBy="words"
            staggerDuration={0.08}
            className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase"
          />
          <SlitRiseText
            as="h2"
            text={"Slow software\nfor fast teams"}
            staggerFrom="first"
            staggerDuration={0.03}
            delay={0.15}
            className="mt-4 text-[clamp(2.6rem,8vw,6rem)] font-semibold tracking-tight"
          />
        </div>

        <SlitRiseText
          text="We cut 62% of our roadmap, shipped four tools that do one thing well, and our churn halved by spring."
          splitBy="words"
          staggerDuration={0.04}
          delay={0.6}
          className="max-w-2xl text-lg text-pretty text-muted-foreground sm:text-xl"
        />

        <div className="grid gap-6 border-t border-border pt-8 sm:grid-cols-3">
          {[
            { value: "2.4M", label: "requests a day", from: "center" as const },
            { value: "38 ms", label: "median response", from: "last" as const },
            { value: "99.98%", label: "uptime in 2025", from: "random" as const },
          ].map((s) => (
            <div key={s.label}>
              <SlitRiseText
                text={s.value}
                staggerFrom={s.from}
                staggerDuration={0.05}
                delay={0.9}
                reverse
                className="text-4xl font-semibold tracking-tight tabular-nums"
              />
              <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setRun((n) => n + 1)}
        className="inline-flex h-9 w-fit items-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-medium transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
      >
        <RotateCcw className="size-3.5" aria-hidden /> Replay
      </button>
    </div>
  );
}
