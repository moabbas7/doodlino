"use client";

import HoverShuffleText from "@/components/ui/hover-shuffle-text";

const LINKS = ["WORK", "STUDIO", "JOURNAL", "CONTACT"];

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-8 p-8 text-center">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">Move the pointer across the letters</p>
      <HoverShuffleText as="h2" text="SIGNAL OVER NOISE" className="text-4xl font-bold sm:text-6xl" />
      <nav aria-label="Studio" className="flex flex-wrap justify-center gap-6 text-sm">
        {LINKS.map((l) => (
          <HoverShuffleText key={l} as="a" href={`#${l.toLowerCase()}`} text={l} spread={0} frames={7} className="text-muted-foreground transition-colors hover:text-foreground" />
        ))}
      </nav>
    </div>
  );
}
