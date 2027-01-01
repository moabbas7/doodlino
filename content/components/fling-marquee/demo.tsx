"use client";

import FlingMarquee from "@/components/ui/fling-marquee";

const paints = [
  ["Harbour Fog", "#b9c4c6"], ["Brick Kiln", "#b0492f"], ["Wet Slate", "#3d4a52"], ["Lemon Rind", "#e9c83c"], ["Garden Gate", "#2f5d46"], ["Oyster", "#e6dfd3"], ["Night Ferry", "#1c2a44"], ["Coral Reef", "#ef7d62"],
  ["Pistachio", "#b8c98a"], ["Terrace", "#d2925c"], ["Swimming Pool", "#3aa6b9"], ["Plum Skin", "#5b2a44"], ["Chalk", "#f3f1ea"], ["Rust Belt", "#8c3b22"], ["Heather", "#a59bb5"], ["Fern", "#5f8a4e"],
];

const Chip = ({ name, colour, n }: { name: string; colour: string; n: number }) => (
  <a href="#stage" draggable={false} className="block w-36 overflow-hidden rounded-md border bg-white text-neutral-900 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
    <span className="block h-32" style={{ background: colour }} />
    <span className="block px-3 pt-2 text-sm font-semibold">{name}</span>
    <span className="block px-3 pb-3 text-xs tabular-nums text-neutral-500">No. {n}</span>
  </a>
);

export default function Demo() {
  return (
    <div className="flex w-full flex-col gap-3 py-10">
      <div className="mb-5 px-6 text-center">
        <h2 className="text-3xl font-semibold tracking-tight">Sixteen paints, mixed to order</h2>
        <p className="mt-2 text-muted-foreground">Grab a row and throw it.</p>
      </div>
      <FlingMarquee label="Paints, first row">
        {paints.slice(0, 8).map(([name, colour], i) => (
          <Chip key={name} name={name} colour={colour} n={201 + i * 7} />
        ))}
      </FlingMarquee>
      <FlingMarquee label="Paints, second row" speed={-40}>
        {paints.slice(8).map(([name, colour], i) => (
          <Chip key={name} name={name} colour={colour} n={262 + i * 7} />
        ))}
      </FlingMarquee>
    </div>
  );
}
