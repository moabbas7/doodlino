"use client";

import DotSpotlightBackground from "@/components/ui/dot-spotlight-background";

export default function Demo() {
  return (
    <DotSpotlightBackground className="min-h-svh">
      <div className="px-6 text-center">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">Move your cursor.</h1>
        <p className="mx-auto mt-4 max-w-md text-muted-foreground">The dot grid lights up wherever you point.</p>
      </div>
    </DotSpotlightBackground>
  );
}
