"use client";

import { useEffect, useState } from "react";
import OrbitRingSpinner from "@/components/ui/orbit-ring-spinner";

const files = ["brand-guide.pdf", "q3-report.xlsx", "hero-video.mp4"];

export default function Demo() {
  const [progress, setProgress] = useState(12);

  useEffect(() => {
    const id = setInterval(() => setProgress((p) => (p >= 100 ? 8 : Math.min(100, p + 7))), 600);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="grid w-full max-w-3xl gap-4 p-4 sm:grid-cols-2">
      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
        <h3 className="text-sm font-semibold">Variants</h3>
        <div className="mt-5 flex flex-wrap items-center gap-8">
          <OrbitRingSpinner size="lg" label="Syncing" />
          <OrbitRingSpinner size="lg" variant="twin" label="Building" />
          <OrbitRingSpinner size="lg" variant="dots" label="Thinking" />
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-5 border-t border-border pt-5">
          <OrbitRingSpinner size="xs" tone="muted" />
          <OrbitRingSpinner size="sm" tone="success" />
          <OrbitRingSpinner size="md" tone="warning" variant="twin" />
          <OrbitRingSpinner size="md" tone="destructive" variant="dots" />
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
        <h3 className="text-sm font-semibold">Uploading 3 files</h3>
        <div className="mt-4 flex items-center gap-4">
          <OrbitRingSpinner size="xl" value={progress} label="Upload progress" />
          <ul className="min-w-0 space-y-1.5 text-sm">
            {files.map((f, i) => (
              <li key={f} className="flex items-center gap-2 truncate text-muted-foreground">
                <OrbitRingSpinner size="xs" tone={progress > (i + 1) * 30 ? "success" : "muted"} value={progress > (i + 1) * 30 ? 100 : undefined} label={f} />
                <span className="truncate">{f}</span>
              </li>
            ))}
          </ul>
        </div>
        <button
          type="button"
          disabled
          className="mt-6 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground disabled:opacity-80"
        >
          <OrbitRingSpinner size="sm" tone="current" label="Saving changes" /> Saving changes
        </button>
      </section>
    </div>
  );
}
