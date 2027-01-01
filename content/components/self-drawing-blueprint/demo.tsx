"use client";

import SelfDrawingBlueprint, { type BlueprintPart } from "@/components/ui/self-drawing-blueprint";

const ring = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 1 ${r * 2} 0a${r} ${r} 0 1 1 ${-r * 2} 0`;
const spokes = (x: number, y: number) =>
  Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI) / 6 + 0.2;
    return `M${(x + Math.cos(a) * 8).toFixed(1)} ${(y + Math.sin(a) * 8).toFixed(1)}L${(x + Math.cos(a) * 79).toFixed(1)} ${(y + Math.sin(a) * 79).toFixed(1)}`;
  }).join("");

const parts: BlueprintPart[] = [
  { name: "Frame", paths: ["M306 274 268 142 442 128 306 274", "M306 274H190L268 142", "M437 108 449 158"], note: "Steel tubes, brazed by hand. It weighs 1.9 kilos before paint." },
  { name: "Wheels", paths: [ring(190, 274, 88), ring(190, 274, 80), ring(510, 274, 88), ring(510, 274, 80), spokes(190, 274), spokes(510, 274), ring(190, 274, 8), ring(510, 274, 8)], note: "Thirty-two spokes and tyres wide enough for cobbles." },
  { name: "Fork", paths: ["M449 158C458 200 476 246 510 274"], note: "The curve takes the sting out of a rough road." },
  { name: "Drive", paths: [ring(306, 274, 26), ring(306, 274, 5), "M306 248 190 260M306 300 190 288", ring(190, 274, 14), "M306 274 334 316M324 318H346"], note: "One gear, and a belt that never needs oil." },
  { name: "Saddle", paths: ["M268 142 260 112", "M228 104C244 98 270 106 302 108 300 116 276 114 262 116 246 118 230 116 228 104Z"], note: "Leather. It takes a month to know you." },
  { name: "Handlebar", paths: ["M437 108 432 90", "M432 90H462C484 90 486 120 464 122", "M462 90 474 78"], note: "Turned down for the wind, up for the town." },
];

export default function Demo() {
  return (
    <div className="flex w-full justify-center p-4 sm:p-8">
      <SelfDrawingBlueprint title="The Harbour, a bicycle for one city" viewBox="60 40 600 380" parts={parts} measures={[{ from: [190, 392], to: [510, 392], text: "1 020 mm" }, { from: [622, 362], to: [622, 90], text: "870 mm" }]} />
    </div>
  );
}
