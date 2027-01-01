"use client";

import PulseMetricStats from "@/components/ui/pulse-metric-stats";

export default function Demo() {
  return (
    <PulseMetricStats
      title="Northwind Storefront"
      subtitle="Performance for November, compared with October."
      stats={[
        { value: 128450, label: "Gross sales", prefix: "$", trend: 14.2, trendLabel: "vs Oct", series: [40, 44, 42, 51, 49, 58, 61, 67] },
        { value: 3912, label: "Orders", trend: 9.6, trendLabel: "vs Oct", series: [30, 31, 35, 33, 38, 40, 41, 45] },
        { value: 3.4, label: "Conversion rate", suffix: "%", decimals: 1, trend: 0.3, trendLabel: "vs Oct", series: [28, 29, 28, 30, 31, 31, 32, 33] },
        { value: 1.8, label: "Refund rate", suffix: "%", decimals: 1, trend: 0.4, trendLabel: "vs Oct", invertTrend: true, series: [20, 21, 20, 22, 23, 24, 24, 26] },
      ]}
    />
  );
}
