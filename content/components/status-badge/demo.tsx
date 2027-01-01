"use client";

import StatusBadge from "@/components/ui/status-badge";

export default function Demo() {
  return (
    <div className="flex max-w-md flex-wrap items-center justify-center gap-2 px-4">
      <StatusBadge status="online" />
      <StatusBadge status="busy">In a meeting</StatusBadge>
      <StatusBadge status="away" />
      <StatusBadge status="offline" />
      <StatusBadge status="info">Beta</StatusBadge>
      <StatusBadge status="new">New</StatusBadge>
      <StatusBadge status="online" size="sm">
        Live
      </StatusBadge>
    </div>
  );
}
