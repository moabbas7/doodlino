"use client";

import SnapCarousel from "@/components/ui/snap-carousel";

const SLIDES = [
  { title: "Mountains", from: "#0ea5e9", to: "#6366f1" },
  { title: "Desert", from: "#f59e0b", to: "#ef4444" },
  { title: "Forest", from: "#10b981", to: "#0d9488" },
  { title: "Ocean", from: "#06b6d4", to: "#3b82f6" },
  { title: "Aurora", from: "#a855f7", to: "#22d3ee" },
  { title: "Sunset", from: "#fb7185", to: "#f97316" },
];

export default function Demo() {
  return (
    <div className="w-full max-w-4xl px-6">
      <SnapCarousel label="Destinations">
        {SLIDES.map((s) => (
          <article
            key={s.title}
            className="flex aspect-[4/5] flex-col justify-end rounded-3xl p-6 text-white"
            style={{ background: `linear-gradient(160deg, ${s.from}, ${s.to})` }}
          >
            <p className="text-sm text-white/80">Trip idea</p>
            <h3 className="text-2xl font-semibold">{s.title}</h3>
          </article>
        ))}
      </SnapCarousel>
    </div>
  );
}
