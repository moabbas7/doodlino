"use client";

import PulseLineChart from "@/components/ui/pulse-line-chart";

const data = [
  { label: "Jan", mrr: 42800, expansion: 6100 },
  { label: "Feb", mrr: 45900, expansion: 7400 },
  { label: "Mar", mrr: 49200, expansion: 6900 },
  { label: "Apr", mrr: 51800, expansion: 8800 },
  { label: "May", mrr: 56400, expansion: 10200 },
  { label: "Jun", mrr: 61300, expansion: 9700 },
  { label: "Jul", mrr: 64900, expansion: 12100 },
  { label: "Aug", mrr: 70200, expansion: 13600 },
  { label: "Sep", mrr: 73800, expansion: 12900 },
  { label: "Oct", mrr: 79500, expansion: 15400 },
  { label: "Nov", mrr: 84100, expansion: 17200 },
  { label: "Dec", mrr: 91600, expansion: 19800 },
];

const usd = (n: number) => "$" + new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);

export default function Demo() {
  return (
    <div className="flex w-full justify-center p-4">
      <PulseLineChart
        title="Monthly recurring revenue"
        description="Ledgerly · fiscal year 2025"
        data={data}
        series={[
          { key: "mrr", label: "MRR", color: "var(--chart-2)" },
          { key: "expansion", label: "Expansion", color: "var(--chart-3)" },
        ]}
        format={usd}
      />
    </div>
  );
}
