"use client";

import ShufflePhotoGrid from "@/components/ui/shuffle-photo-grid";

const TILES = Array.from({ length: 16 }, (_, i) => ({ id: `t${i}`, src: `https://picsum.photos/seed/dd-shuffle-${i}/300/300`, alt: `Customer photo ${i + 1}` }));

export default function Demo() {
  return (
    <div className="w-full">
      <ShufflePhotoGrid tiles={TILES}>
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">Trusted by makers</p>
        <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">12,000 studios plan their week here</h2>
        <p className="mt-4 max-w-md text-muted-foreground">From two-person shops to 400-seat agencies, teams use it to keep clients, work and invoices in one place.</p>
        <a href="#start" className="mt-6 inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground">Join them</a>
      </ShufflePhotoGrid>
    </div>
  );
}
