"use client";

import { useEffect, useState } from "react";
import SegmentSpinner from "@/components/ui/segment-spinner";

export default function Demo() {
  const [progress, setProgress] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const t = window.setInterval(() => setProgress((p) => (p >= 100 ? 0 : p + 4)), 220);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    if (!saving) return;
    const t = window.setTimeout(() => setSaving(false), 2200);
    return () => window.clearTimeout(t);
  }, [saving]);

  return (
    <div className="mx-auto grid w-full max-w-lg gap-6 p-6">
      <div className="flex items-end justify-center gap-8 rounded-2xl border bg-card p-6">
        <SegmentSpinner size={16} />
        <SegmentSpinner size={24} />
        <SegmentSpinner size={36} color="#2563eb" />
        <SegmentSpinner size={48} color="#16a34a" speed={1.4} />
      </div>

      <div className="flex items-center gap-4 rounded-2xl border bg-card p-5">
        <SegmentSpinner size={40} value={progress} label="Uploading photos" color="#7c3aed" />
        <div className="grid flex-1 gap-1">
          <p className="text-sm font-medium">Uploading 18 photos</p>
          <p className="text-xs tabular-nums text-muted-foreground">{progress}% done</p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setSaving(true)}
        disabled={saving}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-foreground px-5 text-sm font-medium text-background transition disabled:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        {saving && <SegmentSpinner size={16} label="Saving" />}
        {saving ? "Saving changes" : "Save changes"}
      </button>
    </div>
  );
}
