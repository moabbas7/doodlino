"use client";

import { useState } from "react";
import SearchableComboSelect from "@/components/ui/searchable-combo-select";

export default function Demo() {
  const [region, setRegion] = useState<string | null>("fra");
  return (
    <div className="flex min-h-[420px] w-full items-start justify-center px-4 pt-16">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-sm">
        <h3 className="text-base font-semibold">Deploy settings</h3>
        <p className="mt-1 mb-5 text-sm text-muted-foreground">Pick where your database and functions run.</p>
        <SearchableComboSelect
          value={region}
          onChange={(v) => setRegion(v)}
          helperText="Latency is lowest when the region is close to most of your users."
        />
      </div>
    </div>
  );
}
