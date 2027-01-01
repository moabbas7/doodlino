"use client";

import { useState } from "react";
import AnimatedSelect from "@/components/ui/animated-select";

const dot = (c: string) => <span className="size-2.5 rounded-full" style={{ background: c }} />;

export default function Demo() {
  const [v, setV] = useState<string | null>("progress");
  return (
    <div className="h-80 w-full px-4 pt-6">
      <AnimatedSelect
        className="mx-auto"
        label="Status"
        value={v}
        onChange={setV}
        options={[
          { value: "backlog", label: "Backlog", description: "Not planned yet", icon: dot("#a1a1aa") },
          { value: "todo", label: "To do", description: "Planned for this cycle", icon: dot("#60a5fa") },
          { value: "progress", label: "In progress", description: "Someone is on it", icon: dot("#f59e0b") },
          { value: "review", label: "In review", description: "Waiting for approval", icon: dot("#a855f7") },
          { value: "done", label: "Done", description: "Shipped", icon: dot("#10b981") },
        ]}
      />
    </div>
  );
}
