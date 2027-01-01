"use client";

import { useState } from "react";
import DrumCounter from "@/components/ui/drum-counter";

const legs = [
  { to: "Ghent", km: 57.4 },
  { to: "Bruges", km: 49.8 },
  { to: "Lille", km: 74.6 },
];

export default function Demo() {
  const [km, setKm] = useState(48213.6);
  return (
    <div className="flex min-h-[460px] w-full flex-col items-center justify-center gap-10 p-6 text-center">
      <div>
        <h2 className="text-balance text-3xl font-semibold tracking-tight">The mobile library has driven</h2>
        <DrumCounter value={km} decimals={1} from={47000} unit="kilometres" className="my-7 text-[2.6rem] sm:text-7xl" />
        <p className="text-lg text-muted-foreground">kilometres since it left Brussels.</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {legs.map((l) => (
          <button key={l.to} type="button" onClick={() => setKm((n) => Math.round((n + l.km) * 10) / 10)} className="h-10 rounded-lg border bg-background px-4 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            Drive to {l.to}, {l.km} km
          </button>
        ))}
      </div>
    </div>
  );
}
