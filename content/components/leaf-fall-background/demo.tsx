"use client";

import LeafFallBackground from "@/components/ui/leaf-fall-background";

export default function Demo() {
  return (
    <LeafFallBackground className="flex min-h-screen w-full items-center bg-[#f6efe2] text-[#2c1d12] dark:bg-[#1b1410] dark:text-[#f3e6d3]" density={9}>
      <div className="mx-auto max-w-xl px-6 text-center">
        <h2 className="text-balance text-5xl font-semibold tracking-tight sm:text-6xl">The orchard opens on Saturday</h2>
        <p className="mx-auto mt-5 max-w-md text-pretty text-lg opacity-80">Pick your own apples until the end of October. Bring boots, we have the baskets.</p>
        <button type="button" className="mt-8 h-12 rounded-full bg-[#a63d2a] px-7 font-medium text-white transition-colors hover:bg-[#8d3221] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-2">
          Book a morning
        </button>
      </div>
    </LeafFallBackground>
  );
}
