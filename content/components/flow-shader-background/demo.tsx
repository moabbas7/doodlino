"use client";

import FlowShaderBackground from "@/components/ui/flow-shader-background";

export default function Demo() {
  return (
    <FlowShaderBackground className="grid min-h-[480px] w-full place-items-center rounded-3xl p-8">
      <div className="max-w-lg text-center text-white">
        <p className="text-sm uppercase tracking-[0.25em] text-white/70">Now in beta</p>
        <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Ideas, in motion</h2>
        <p className="mt-4 text-white/80">A live WebGL layer behind any content. It pauses off screen and holds still for reduced motion.</p>
        <a href="#start" className="mt-6 inline-flex h-11 items-center rounded-full bg-white px-6 text-sm font-medium text-neutral-900">Get started</a>
      </div>
    </FlowShaderBackground>
  );
}
