"use client";

import { useState } from "react";
import SwipeEdgeDrawer, { type DrawerSide } from "@/components/ui/swipe-edge-drawer";

export default function Demo() {
  const [side, setSide] = useState<DrawerSide>("right");
  const [open, setOpen] = useState(false);
  const [inner, setInner] = useState(false);
  return (
    <div className="flex w-full flex-col items-center gap-4 p-10">
      <div role="radiogroup" aria-label="Side" className="inline-flex rounded-full border bg-muted p-1">
        {(["left", "right", "bottom", "top"] as const).map((s) => (
          <button key={s} type="button" role="radio" aria-checked={side === s} onClick={() => setSide(s)} className={`h-8 rounded-full px-4 text-sm capitalize ${side === s ? "bg-background font-medium shadow-sm" : "text-muted-foreground"}`}>{s}</button>
        ))}
      </div>
      <button type="button" onClick={() => setOpen(true)} className="h-11 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground">Open drawer</button>
      <p className="text-xs text-muted-foreground">Drag it back to its edge, press Escape or click outside to close.</p>
      <SwipeEdgeDrawer open={open} onOpenChange={setOpen} side={side} title="Filters" description="Narrow down 1,284 products.">
        <div className="grid gap-5 text-sm">
          {["Price", "Brand", "Rating", "Availability"].map((g) => (
            <fieldset key={g} className="grid gap-2">
              <legend className="mb-1 font-medium">{g}</legend>
              {["Option one", "Option two", "Option three"].map((o) => <label key={o} className="flex items-center gap-2"><input type="checkbox" className="accent-foreground" /> {o}</label>)}
            </fieldset>
          ))}
          <button type="button" onClick={() => setInner(true)} className="h-10 rounded-full border text-sm font-medium hover:bg-muted">More filters…</button>
        </div>
      </SwipeEdgeDrawer>
      <SwipeEdgeDrawer open={inner} onOpenChange={setInner} side={side} title="More filters" description="A drawer opened from inside another.">
        <p className="text-sm text-muted-foreground">Close this one and you land back in Filters, right where you were.</p>
      </SwipeEdgeDrawer>
    </div>
  );
}
