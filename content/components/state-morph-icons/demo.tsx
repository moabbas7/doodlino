"use client";

import { useState } from "react";
import StateMorphIcon, { MORPH_LABELS, type MorphIconName } from "@/components/ui/state-morph-icons";

const names = Object.keys(MORPH_LABELS) as MorphIconName[];

export default function Demo() {
  const [on, setOn] = useState<MorphIconName[]>(["lock", "heart"]);
  const flip = (n: MorphIconName) => setOn((o) => (o.includes(n) ? o.filter((x) => x !== n) : [...o, n]));
  return (
    <div className="mx-auto w-full max-w-2xl p-4 sm:p-8">
      <div className="grid grid-cols-3 gap-px overflow-hidden rounded-3xl border bg-border sm:grid-cols-4">
        {names.map((n) => {
          const active = on.includes(n);
          return (
            <button key={n} type="button" aria-pressed={active} aria-label={MORPH_LABELS[n].join(" / ")} onClick={() => flip(n)} className="grid aspect-[1.15] place-content-center justify-items-center gap-3 bg-background transition-colors hover:bg-accent focus-visible:relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
              <StateMorphIcon name={n} on={active} size={32} />
              <span className="text-sm text-muted-foreground">{MORPH_LABELS[n][active ? 1 : 0]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
