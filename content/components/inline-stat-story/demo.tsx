"use client";

import InlineStatStory from "@/components/ui/inline-stat-story";

const story = [
  "Last year ",
  { value: 48200, note: "People who borrowed at least one thing. Most of them came back within a month.", color: "#2f5fd0", trend: [9, 14, 21, 30, 38, 48.2], span: ["2021", "2026"] as [string, string] },
  " neighbours shared tools instead of buying them. A drill now goes out ",
  { value: 37, suffix: " times", note: "How often one drill is lent before it needs a repair. In a private cellar it is used about twice a year.", color: "#d9482b", trend: [11, 16, 19, 25, 31, 37], span: ["2021", "2026"] as [string, string] },
  " a year, and that kept ",
  { value: 212.5, suffix: " t", decimals: 1, note: "Weight of the tools nobody had to buy, counted from their packing lists.", color: "#8a4bc4", trend: [31, 58, 92, 130, 171, 212.5], span: ["2021", "2026"] as [string, string] },
  " of metal and plastic out of the shops.",
];

export default function Demo() {
  return (
    <div className="mx-auto w-full max-w-4xl p-6 sm:p-10">
      <InlineStatStory story={story} />
    </div>
  );
}
