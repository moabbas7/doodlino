"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";
import TextEffect from "@/components/ui/text-effect";

export default function Demo() {
  const [run, setRun] = useState(0);
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-10">
      <TextEffect as="h2" preset="rise" trigger={run} className="text-[clamp(2rem,5vw,3.25rem)] leading-tight font-semibold tracking-tight">
        Ship interfaces people remember
      </TextEffect>
      <TextEffect preset="blur" per="word" delay={0.4} trigger={run} className="max-w-xl text-lg text-muted-foreground">
        Words drift in from a soft blur, one after another, so your message lands at reading speed.
      </TextEffect>
      <div className="grid gap-4 sm:grid-cols-3">
        {(["fade", "slide", "scale"] as const).map((p, i) => (
          <div key={p} className="rounded-2xl border bg-card p-5">
            <p className="text-xs font-medium text-muted-foreground uppercase">{p} · per char</p>
            <TextEffect preset={p} per="char" delay={0.8 + i * 0.2} trigger={run} className="mt-2 text-xl font-semibold">
              Hello, world
            </TextEffect>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setRun((r) => r + 1)}
        className="inline-flex h-10 w-fit items-center gap-2 rounded-full border bg-card px-4 text-sm font-medium hover:bg-accent"
      >
        <RotateCcw className="size-4" /> Replay
      </button>
    </div>
  );
}
