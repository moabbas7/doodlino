"use client";

import { useState } from "react";
import AnimatedCheckbox from "@/components/ui/animated-checkbox";

const TASKS = [
  { label: "Design the onboarding screens", description: "Figma, 3 frames" },
  { label: "Write the launch email" },
  { label: "Record a 30-second demo", description: "Loom or screen capture" },
  { label: "Ship it" },
];

export default function Demo() {
  const [done, setDone] = useState([true, false, false, false]);
  return (
    <div className="w-full max-w-sm rounded-2xl border bg-card p-3">
      <p className="px-2 pt-1 pb-2 text-sm font-semibold">
        Launch checklist <span className="font-normal text-muted-foreground">· {done.filter(Boolean).length}/{TASKS.length}</span>
      </p>
      {TASKS.map((t, i) => (
        <AnimatedCheckbox
          key={t.label}
          label={t.label}
          description={t.description}
          checked={done[i]}
          onCheckedChange={(c) => setDone((d) => d.map((x, k) => (k === i ? c : x)))}
        />
      ))}
    </div>
  );
}
