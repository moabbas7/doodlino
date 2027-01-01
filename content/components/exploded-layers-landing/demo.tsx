"use client";

import ExplodedLayersLanding from "@/components/ui/exploded-layers-landing";

/** The faces are drawn in a 100 by 100 square. */
const holes = Array.from({ length: 81 }, (_, i) => ({ x: 18 + (i % 9) * 8, y: 18 + Math.floor(i / 9) * 8 })).filter((h) => Math.hypot(h.x - 50, h.y - 50) < 35);

export default function Demo() {
  return (
    <ExplodedLayersLanding
      brand="Tern"
      links={[
        { label: "Inside", href: "#inside" },
        { label: "Spare parts", href: "#parts" },
        { label: "Repair guide", href: "#repair" },
      ]}
      title="The speaker you are meant to open"
      text="Four screws, no glue. When a part wears out, you change that part and keep the rest."
      action={{ label: "Order for €190", href: "#order" }}
      second={{ label: "See the spare parts", href: "#parts" }}
      layers={[
        {
          name: "Steel grille",
          text: "Powder-coated and dishwasher safe. Comes off without a tool.",
          color: "#f05a28",
          height: 16,
          face: (
            <svg viewBox="0 0 100 100" className="size-full">
              {holes.map((h) => (
                <circle key={`${h.x}-${h.y}`} cx={h.x} cy={h.y} r="2.1" fill="#7a2408" />
              ))}
              {[[7, 7], [93, 7], [7, 93], [93, 93]].map(([x, y]) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" fill="#ffd9c9" />
              ))}
            </svg>
          ),
        },
        {
          name: "Paper cone",
          text: "One full-range driver, made in the same town for sixty years. It is the part you will hear.",
          color: "#e9e5db",
          height: 26,
          face: (
            <svg viewBox="0 0 100 100" className="size-full">
              <circle cx="50" cy="50" r="42" fill="#2a2a2e" />
              <circle cx="50" cy="50" r="35" fill="#46464d" />
              <circle cx="50" cy="50" r="28" fill="#38383e" />
              <circle cx="50" cy="50" r="13" fill="#c9c3b4" />
              <circle cx="46" cy="46" r="4" fill="#efeadf" />
            </svg>
          ),
        },
        {
          name: "Amplifier board",
          text: "Every component has its name printed next to it, and the drawings are public.",
          color: "#1f7a5a",
          height: 12,
          face: (
            <svg viewBox="0 0 100 100" className="size-full">
              <path d="M12 24H40V40H64M12 60H30V76H54M88 18V34H74M88 70H72V88M36 12V20M64 60V88" fill="none" stroke="#7fd3ae" strokeWidth="1.6" />
              <rect x="40" y="44" width="24" height="18" rx="1.5" fill="#17171a" />
              <rect x="68" y="34" width="14" height="10" rx="1" fill="#17171a" />
              <circle cx="22" cy="80" r="7" fill="#d9d9de" />
              <circle cx="40" cy="84" r="5" fill="#d9d9de" />
              <rect x="10" y="10" width="20" height="8" rx="1" fill="#f3d36b" />
              <circle cx="82" cy="82" r="3" fill="#ff5a3c" />
            </svg>
          ),
        },
        {
          name: "Battery",
          text: "Twenty hours. Ordinary cells in an ordinary tray, sold in ordinary shops.",
          color: "#f2c230",
          height: 34,
          face: (
            <svg viewBox="0 0 100 100" className="size-full">
              {[10, 32, 54, 76].map((y) => (
                <g key={y}>
                  <rect x="10" y={y} width="76" height="16" rx="8" fill="#2a2a2e" />
                  <rect x="86" y={y + 5} width="4" height="6" rx="1" fill="#8d8d95" />
                  <rect x="18" y={y + 3} width="26" height="3" rx="1.5" fill="#fff" opacity="0.35" />
                </g>
              ))}
            </svg>
          ),
        },
        { name: "Ash wood base", text: "Heavy enough to stay put, warm enough to leave out. Sand it when it gets old.", color: "#d3ab78", height: 30 },
      ]}
      facts={[
        { value: "4", label: "screws hold the whole thing together" },
        { value: "11 min", label: "to change the battery the first time" },
        { value: "2041", label: "we promise parts at least until then" },
      ]}
      closing={{ title: "Buy it once. Fix it on a Sunday.", text: "Built in batches of three hundred. The next one leaves the workshop on 14 April." }}
      footer="Tern Sound, Dockside 9, Gothenburg"
    />
  );
}
