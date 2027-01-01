"use client";

import GoalProgressMetric from "@/components/ui/goal-progress-metric";

export default function Demo() {
  return (
    <div className="w-full max-w-5xl p-4 sm:p-6">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight">Q3 at a glance</h2>
        <p className="text-sm text-muted-foreground">Updated 9:00 today</p>
      </div>
      <GoalProgressMetric period="Q3 2026" />
    </div>
  );
}
