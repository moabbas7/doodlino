import GlowPillNavbar from "@/components/ui/glow-pill-navbar";

const FEATURES = [
  { title: "Live dashboards", body: "Every metric your team cares about, refreshed in under two seconds." },
  { title: "Smart alerts", body: "Get pinged when revenue, churn or latency drift outside normal ranges." },
  { title: "Shared notebooks", body: "Explore data together with comments, versions and one-click charts." },
];

export default function Demo() {
  return (
    <div className="relative min-h-screen w-full bg-background text-foreground">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(60%_60%_at_50%_0%,var(--glow),transparent)]"
      />
      <GlowPillNavbar />
      <main className="relative mx-auto max-w-3xl px-4 pt-20 pb-24 text-center sm:pt-28">
        <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
          <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden />
          Lumora 3.2 is out with realtime alerts
        </p>
        <h1 className="mt-6 text-4xl font-semibold tracking-tight text-balance sm:text-6xl">Analytics your whole team will actually open</h1>
        <p className="mx-auto mt-5 max-w-xl text-base text-pretty text-muted-foreground sm:text-lg">
          Connect your warehouse in five minutes and give everyone from support to finance answers without writing SQL.
        </p>
        <div className="mt-16 grid gap-4 text-left sm:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-2xl border border-border bg-card p-5">
              <h2 className="text-sm font-semibold">{f.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
