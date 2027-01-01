"use client";

import HoverBarChart from "@/components/ui/hover-bar-chart";

const money = (v: number) => (v >= 1000 ? `$${(v / 1000).toFixed(v % 1000 ? 1 : 0)}k` : `$${v}`);

export default function Demo() {
  return (
    <div className="mx-auto w-full max-w-2xl p-6">
      <HoverBarChart
        title="Revenue, 2026"
        format={money}
        data={[
          { label: "Jan", value: 18400 }, { label: "Feb", value: 21200 }, { label: "Mar", value: 19800 },
          { label: "Apr", value: 26500 }, { label: "May", value: 31200 }, { label: "Jun", value: 28900 },
          { label: "Jul", value: 34100 }, { label: "Aug", value: 36800 }, { label: "Sep", value: 33400 },
          { label: "Oct", value: 39700 }, { label: "Nov", value: 42300 }, { label: "Dec", value: 47900 },
        ]}
      />
    </div>
  );
}
