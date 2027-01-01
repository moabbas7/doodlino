"use client";

import { useState } from "react";
import SpectrumColorPicker from "@/components/ui/spectrum-color-picker";

export default function Demo() {
  const [brand, setBrand] = useState("#6366f1");

  return (
    <div className="flex w-full flex-col items-center justify-center gap-6 p-6 sm:flex-row sm:items-start">
      <SpectrumColorPicker value={brand} onChange={setBrand} label="Brand colour" />
      <div className="w-full max-w-[260px] rounded-2xl border border-border bg-card p-5 shadow-sm">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Live preview</p>
        <div className="mt-4 rounded-xl p-4 text-white" style={{ background: brand }}>
          <p className="text-sm font-semibold">Fieldnote</p>
          <p className="mt-1 text-xs opacity-80">Your workspace accent colour</p>
        </div>
        <button
          type="button"
          className="mt-4 w-full rounded-lg px-4 py-2 text-sm font-medium text-white shadow-sm"
          style={{ background: brand }}
        >
          Save theme
        </button>
        <p className="mt-3 font-mono text-xs text-muted-foreground">{brand.toUpperCase()}</p>
      </div>
    </div>
  );
}
