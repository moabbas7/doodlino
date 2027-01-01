"use client";

import { useState } from "react";
import PeekingBoxEmptyState from "@/components/ui/peeking-box-empty-state";

export default function Demo() {
  const [asked, setAsked] = useState(false);
  return (
    <div className="grid min-h-[560px] w-full place-items-center px-6 py-12">
      <PeekingBoxEmptyState title="No parcels yet" text={asked ? "We sent the label to your email. The cat stays where it is." : "Your first delivery shows up here. Until then, somebody has moved in."}>
        <button type="button" onClick={() => setAsked(true)} className="h-11 rounded-full bg-foreground px-5 text-sm font-semibold text-background outline-none transition-opacity hover:opacity-85 focus-visible:ring-4 focus-visible:ring-ring/40">
          Send a parcel
        </button>
        <a href="#track" className="grid h-11 place-items-center rounded-full border bg-background px-5 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
          Track by number
        </a>
      </PeekingBoxEmptyState>
    </div>
  );
}
