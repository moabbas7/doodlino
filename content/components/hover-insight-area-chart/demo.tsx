"use client";

import HoverInsightAreaChart from "@/components/ui/hover-insight-area-chart";

export default function Demo() {
  return (
    <div className="flex w-full justify-center px-4 py-10">
      <HoverInsightAreaChart title="Website visitors" description="Unique visitors to the Ledgerly site by device" />
    </div>
  );
}
