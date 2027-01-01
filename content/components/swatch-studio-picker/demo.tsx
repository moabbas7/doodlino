"use client";

import { useState } from "react";
import SwatchStudioPicker from "@/components/ui/swatch-studio-picker";

export default function Demo() {
  const [color, setColor] = useState("#6366f1");
  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-8 p-6">
      <SwatchStudioPicker value={color} onChange={setColor} label="Brand colour" />
      <div className="grid w-64 gap-3">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Live preview</p>
        <button type="button" className="h-10 rounded-xl text-sm font-medium text-white shadow-sm" style={{ background: color }}>Get started</button>
        <div className="rounded-xl border border-border p-4">
          <span className="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold" style={{ background: `${color}22`, color }}>New</span>
          <p className="mt-2 text-sm">Accent colours flow into badges, buttons and charts.</p>
        </div>
      </div>
    </div>
  );
}
