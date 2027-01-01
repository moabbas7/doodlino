import DottedSpinGlobe from "@/components/ui/dotted-spin-globe";

const STATS = [
  { value: "38", label: "edge regions" },
  { value: "14 ms", label: "median latency" },
  { value: "99.99%", label: "uptime last 90 days" },
];

export default function Demo() {
  return (
    <section className="w-full bg-background px-4 py-12 text-foreground sm:px-8">
      <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-2">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">Global network</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Your app, a few milliseconds from everyone
          </h2>
          <p className="mt-4 text-muted-foreground">
            Requests are routed to the closest healthy region and replicated across continents in under a second.
            Drag the globe to explore.
          </p>
          <dl className="mt-8 grid grid-cols-3 gap-4">
            {STATS.map((s) => (
              <div key={s.label} className="rounded-xl border border-border bg-card p-3">
                <dt className="text-xs text-muted-foreground">{s.label}</dt>
                <dd className="mt-1 text-lg font-semibold tabular-nums">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <DottedSpinGlobe />
      </div>
    </section>
  );
}
