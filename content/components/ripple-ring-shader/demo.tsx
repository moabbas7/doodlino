"use client";

import RippleRingShader from "@/components/ui/ripple-ring-shader";

export default function Demo() {
  return (
    <RippleRingShader speed={1.1} tint={[1, 0.95, 1.05]}>
      <div className="px-6 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/80 backdrop-blur">
          <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden />
          Resonance 2.0 is live
        </span>
        <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-balance text-white sm:text-6xl">
          Audio analytics that hear what your users feel
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-sm text-white/70 sm:text-base">
          Resonance turns 40,000 hours of support calls into clear, searchable insight. Set up in an afternoon.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href="#start"
            className="inline-flex h-11 items-center rounded-full bg-white px-6 text-sm font-medium text-black transition-transform hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black focus-visible:outline-none"
          >
            Start free trial
          </a>
          <a
            href="#demo"
            className="inline-flex h-11 items-center rounded-full border border-white/20 px-6 text-sm font-medium text-white transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
          >
            Watch the 2-minute demo
          </a>
        </div>
      </div>
    </RippleRingShader>
  );
}
