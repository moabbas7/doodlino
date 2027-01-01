"use client";

import ScrambleText from "@/components/ui/scramble-text";

export default function Demo() {
  return (
    <div className="space-y-3 text-center">
      <ScrambleText text="ACCESS GRANTED" className="text-4xl font-bold tracking-widest sm:text-5xl" />
      <p className="text-sm text-muted-foreground">Hover the text to scramble it again.</p>
    </div>
  );
}
