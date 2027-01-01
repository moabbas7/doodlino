"use client";

import FoldingPaperMap from "@/components/ui/folding-paper-map";

/** A made-up harbour town, 800 by 400. */
const streets = ["M0 92 210 118 420 96 610 140 800 120", "M0 212 180 206 330 224", "M452 240 640 226 800 236", "M0 318 170 300 300 330", "M498 338 660 318 800 338", "M96 0 112 200 88 400", "M232 0 214 214 236 400", "M560 0 566 232 548 400", "M700 0 690 230 712 400", "M420 0 420 96"];
const lanes = ["M40 0V400", "M160 0 164 400", "M285 0 280 120", "M500 0 505 120", "M630 0V400", "M760 0 756 400", "M0 45H400", "M0 160 205 162", "M0 262 228 258", "M0 362 235 366", "M470 45H800", "M560 184H800", "M560 284H800", "M560 372H800"];

function Town() {
  return (
    <svg viewBox="0 0 800 400" preserveAspectRatio="none">
      <rect width="800" height="400" fill="var(--land)" />
      <path d="M255 118 402 112 396 196 300 214 262 190Z" fill="var(--park)" />
      <path d="M640 246 748 250 752 312 652 306Z" fill="var(--park)" />
      <path d="M8 268 82 264 80 312 6 314Z" fill="var(--park)" />
      <g fill="none" strokeLinecap="round">
        {lanes.map((d) => (
          <path key={d} d={d} stroke="var(--lane)" strokeWidth="5" />
        ))}
        <path d="M470-20C440 60 500 130 440 200S330 300 380 420" stroke="var(--water)" strokeWidth="92" />
        <path d="M380 420C330 380 300 400 260 420" stroke="var(--water)" strokeWidth="70" />
        {streets.map((d) => (
          <path key={d} d={d} stroke="var(--edge)" strokeWidth="15" />
        ))}
        {streets.map((d) => (
          <path key={d} d={d} stroke="var(--road)" strokeWidth="11" />
        ))}
        <path d="M330 224 452 240M300 330 498 338M420 96 610 140" stroke="var(--edge)" strokeWidth="17" />
        <path d="M330 224 452 240M300 330 498 338M420 96 610 140" stroke="var(--road)" strokeWidth="12" />
        <path d="M0 384 250 344 520 300 800 268" stroke="var(--rail)" strokeWidth="4" />
        <path d="M0 384 250 344 520 300 800 268" stroke="var(--rail)" strokeWidth="11" strokeDasharray="2 12" strokeLinecap="butt" />
        <path d="M446 60C452 110 470 130 440 186S368 260 372 330" stroke="var(--rail)" strokeWidth="2" strokeDasharray="7 7" />
      </g>
      <g fill="var(--tree)">
        {[[290, 140], [312, 168], [340, 134], [366, 160], [334, 188], [384, 136], [674, 268], [706, 288], [728, 264], [30, 284], [58, 296]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="8" />
        ))}
      </g>
      <g fontSize="15" fontWeight="600" fill="var(--ink)">
        <text x="280" y="106">Mill Park</text>
        <text x="595" y="216">Old Harbour</text>
        <text x="20" y="80">Hillside</text>
        <text x="646" y="110">Lantern Quarter</text>
      </g>
      <text fontSize="15" fontStyle="italic" fill="var(--ink)" opacity="0.7" transform="translate(372 300) rotate(-62)">River Alder</text>
    </svg>
  );
}

export default function Demo() {
  return (
    <div className="grid min-h-[600px] w-full place-items-center overflow-hidden px-4 py-10">
      <FoldingPaperMap
        map={<Town />}
        defaultOpen
        cover={{ title: "Alderhaven on foot", text: "One sheet, six good places" }}
        places={[
          { name: "Mill Park", note: "The benches by the water wheel get the evening sun.", x: 40, y: 42 },
          { name: "The Net Loft", note: "Soup from the morning's catch. Closed when it is gone.", x: 72, y: 60 },
          { name: "Hill Steps", note: "214 steps, and you can see both bridges from the top.", x: 13, y: 26 },
          { name: "Bellwether Books", note: "Second-hand upstairs, new downstairs, a cat on both floors.", x: 88, y: 34 },
          { name: "Ferry stairs", note: "The small ferry crosses every ten minutes and costs a coin.", x: 57, y: 82 },
          { name: "Bakery Tomas", note: "Opens at five. Ask for the bread with the burnt crust.", x: 21, y: 72 },
        ]}
        looks={[
          { name: "Day", colors: { "--land": "#f1eee6", "--water": "#a9d3e6", "--park": "#cfe3b4", "--tree": "#a3c57d", "--road": "#ffffff", "--lane": "#e4dfd3", "--edge": "#d8d1c1", "--rail": "#8d8778", "--ink": "#3d3a33", "--pin": "#e0452b" } },
          { name: "Night", colors: { "--land": "#1f2536", "--water": "#101624", "--park": "#24382f", "--tree": "#335443", "--road": "#e0a94a", "--lane": "#333c55", "--edge": "#5a4626", "--rail": "#7d86a3", "--ink": "#d5dbee", "--pin": "#e0452b" } },
          { name: "Ink", colors: { "--land": "#ffffff", "--water": "#d9d9d9", "--park": "#efefef", "--tree": "#cfcfcf", "--road": "#1a1a1a", "--lane": "#c9c9c9", "--edge": "#1a1a1a", "--rail": "#1a1a1a", "--ink": "#1a1a1a", "--pin": "#e0452b" } },
        ]}
      />
    </div>
  );
}
