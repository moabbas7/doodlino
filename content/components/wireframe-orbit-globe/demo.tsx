"use client";

import WireframeOrbitGlobe, { type OrbitGlobeMarker } from "@/components/ui/wireframe-orbit-globe";

const REGIONS: OrbitGlobeMarker[] = [
  { lat: 37.77, lon: -122.42, label: "San Francisco" },
  { lat: 40.71, lon: -74.0, label: "New York" },
  { lat: 50.11, lon: 8.68, label: "Frankfurt" },
  { lat: 51.51, lon: -0.13, label: "London" },
  { lat: 1.35, lon: 103.82, label: "Singapore" },
  { lat: 35.68, lon: 139.69, label: "Tokyo" },
  { lat: -33.87, lon: 151.21, label: "Sydney" },
  { lat: -23.55, lon: -46.63, label: "São Paulo" },
  { lat: 19.08, lon: 72.88, label: "Mumbai" },
];

const STATS = [
  { value: "9", label: "Edge regions" },
  { value: "38 ms", label: "Median latency" },
  { value: "99.99%", label: "Uptime, last 90 days" },
];

export default function Demo() {
  return (
    <section className="mx-auto grid w-full max-w-5xl items-center gap-10 px-6 py-12 md:grid-cols-[1fr_1.1fr]">
      <div>
        <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">Global network</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">
          Your app, a few milliseconds from everyone.
        </h2>
        <p className="mt-4 text-pretty text-muted-foreground">
          Drag the globe to explore our edge regions. Scroll or use the buttons to zoom in on a continent.
        </p>
        <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-border pt-6">
          {STATS.map((s) => (
            <div key={s.label}>
              <dt className="text-xs text-muted-foreground">{s.label}</dt>
              <dd className="mt-1 text-xl font-semibold tabular-nums text-foreground">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <WireframeOrbitGlobe markers={REGIONS} className="mx-auto" />
    </section>
  );
}
