"use client";

import { ArrowRight } from "lucide-react";
import LightBeamsBackground from "@/components/ui/light-beams-background";

export default function Demo() {
  return (
    <LightBeamsBackground className="flex min-h-svh items-center justify-center">
      <div className="max-w-2xl px-6 text-center">
        <p className="inline-flex rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/80 backdrop-blur">
          Now in public beta
        </p>
        <h1 className="mt-6 text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.05] font-semibold tracking-tight">
          Light the way to your next launch
        </h1>
        <p className="mx-auto mt-5 max-w-lg text-lg text-white/70">
          Soft beams of light drift behind your words. One canvas, no video, and it rests when nobody is looking.
        </p>
        <a
          href="#start"
          className="mt-8 inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-neutral-950 transition-opacity hover:opacity-90"
        >
          Get started <ArrowRight className="size-4" />
        </a>
      </div>
    </LightBeamsBackground>
  );
}
