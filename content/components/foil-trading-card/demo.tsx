"use client";

import FoilTradingCard from "@/components/ui/foil-trading-card";

/** A moth is the same on both sides, so one wing is drawn and mirrored. */
function Moth({ sky, wing, spot, rim }: { sky: string; wing: string; spot: string; rim: string }) {
  const half = (
    <>
      <path d="M100 118C120 60 170 44 192 62S186 122 150 136 108 138 100 134Z" fill={wing} />
      <path d="M100 132C122 134 150 146 152 170S138 222 128 246 118 200 108 176 100 146 100 138Z" fill={wing} />
      <path d="M100 116C122 62 168 42 192 62" fill="none" stroke={rim} strokeWidth="5" strokeLinecap="round" />
      <circle cx="152" cy="94" r="10" fill={spot} />
      <circle cx="152" cy="94" r="4.5" fill={sky} />
      <circle cx="126" cy="166" r="8" fill={spot} />
      <circle cx="126" cy="166" r="3.5" fill={sky} />
      <path d="M106 104C108 84 118 72 130 68" fill="none" stroke={rim} strokeWidth="3" strokeLinecap="round" />
    </>
  );
  return (
    <svg viewBox="0 0 200 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="200" height="270" fill={sky} />
      <circle cx="100" cy="112" r="86" fill="#fff" opacity="0.1" />
      <circle cx="100" cy="112" r="60" fill="#fff" opacity="0.1" />
      {half}
      <g transform="translate(200 0) scale(-1 1)">{half}</g>
      <path d="M100 98c8 0 10 12 9 26s-4 36-9 40-8-26-9-40 1-26 9-26Z" fill={rim} />
    </svg>
  );
}

const facts = (rows: [string, string][]) => (
  <span className="flex h-full flex-col justify-between gap-3">
    {rows.map(([k, v]) => (
      <span key={k} className="block">
        <span className="block text-xs opacity-70">{k}</span>
        <span className="block text-[15px] font-medium leading-snug">{v}</span>
      </span>
    ))}
  </span>
);

export default function Demo() {
  return (
    <div className="flex min-h-[560px] w-full flex-wrap items-center justify-center gap-8 px-6 py-12 lg:gap-12">
      <FoilTradingCard color="#1f3d3a" name="Luna moth" number="14 / 60" line="Flies for one week, never eats" art={<Moth sky="#2d5a55" wing="#b9e3a4" spot="#f2d66b" rim="#6b3f5c" />} back={facts([["Wings", "Up to 11 cm across"], ["Seen", "Birch woods, after midnight"], ["Odd fact", "Its long tails confuse the ears of bats"], ["Found by", "Class 4b, on the school fence"]])} />
      <FoilTradingCard color="#5a2330" name="Rosy maple" number="15 / 60" line="Small, woolly, hard to believe" art={<Moth sky="#7c3140" wing="#ffd97a" spot="#ff9fb2" rim="#ff6f91" />} back={facts([["Wings", "Barely 4 cm across"], ["Seen", "Maple streets in June"], ["Odd fact", "Birds think the colours taste bad"], ["Found by", "Grandpa Ilves, in his sleeve"]])} />
    </div>
  );
}
