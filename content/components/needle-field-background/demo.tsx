"use client";

import NeedleFieldBackground from "@/components/ui/needle-field-background";

export default function Demo() {
  return (
    <NeedleFieldBackground className="grid min-h-[560px] w-full place-items-center px-6 py-16">
      <div className="max-w-xl bg-[radial-gradient(closest-side,var(--background)_60%,transparent)] p-10 text-center">
        <h2 className="text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">Everything points your way</h2>
        <p className="mx-auto mt-4 max-w-sm text-pretty text-muted-foreground">Move the pointer through the field, then click it.</p>
        <a href="#start" className="mt-7 inline-flex h-12 items-center rounded-full bg-foreground px-7 text-sm font-semibold text-background transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
          Plan a route
        </a>
      </div>
    </NeedleFieldBackground>
  );
}
