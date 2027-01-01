"use client";

import ActivityRingsCard from "@/components/ui/activity-rings-card";

export default function Demo() {
  return (
    <div className="flex w-full justify-center px-4 py-10">
      <ActivityRingsCard
        title="Maya's activity"
        subtitle="Sunday, 14 September"
        metrics={[
          { id: "move", label: "Move", unit: "kcal", value: 512, goal: 650, step: 50 },
          { id: "exercise", label: "Exercise", unit: "min", value: 42, goal: 40, step: 5 },
          { id: "steps", label: "Steps", unit: "steps", value: 8932, goal: 10000, step: 500 },
        ]}
      />
    </div>
  );
}
