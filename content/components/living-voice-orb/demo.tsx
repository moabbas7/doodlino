"use client";

import { useEffect, useState } from "react";
import { Mic, Square } from "lucide-react";
import LivingVoiceOrb, { type VoiceState } from "@/components/ui/living-voice-orb";

const talk: { state: VoiceState; text: string; ms: number }[] = [
  { state: "listening", text: "When does the last ferry leave tonight?", ms: 3400 },
  { state: "thinking", text: "Looking at tonight's timetable", ms: 2200 },
  { state: "speaking", text: "At 22:40 from pier two. You can still buy a ticket on board.", ms: 4600 },
];

export default function Demo() {
  const [at, setAt] = useState(0);
  const step = at < 0 ? undefined : talk[at];

  useEffect(() => {
    if (!step) return;
    const t = window.setTimeout(() => setAt((n) => (n === talk.length - 1 ? -1 : n + 1)), step.ms);
    return () => window.clearTimeout(t);
  }, [step]);

  return (
    <div className="flex min-h-[560px] w-full flex-col items-center justify-center gap-8 p-6 text-center">
      <LivingVoiceOrb state={step?.state ?? "idle"} size={280} />
      <p aria-live="polite" className="min-h-16 max-w-md text-balance text-2xl font-medium tracking-tight">
        {step?.text ?? "Ask about ferries, tickets or tides."}
      </p>
      <button
        type="button"
        onClick={() => setAt(step ? -1 : 0)}
        aria-label={step ? "Stop" : "Start talking"}
        className="grid size-14 place-items-center rounded-full bg-foreground text-background transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background active:scale-95"
      >
        {step ? <Square className="size-4 fill-current" /> : <Mic className="size-5" />}
      </button>
    </div>
  );
}
