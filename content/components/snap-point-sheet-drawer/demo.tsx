"use client";

import { useState } from "react";
import { MapPin, SlidersHorizontal, Star } from "lucide-react";
import SnapPointSheetDrawer from "@/components/ui/snap-point-sheet-drawer";

const AMENITIES = ["Free Wi-Fi", "Pool", "Pet friendly", "Breakfast included", "Parking", "Gym"];

export default function Demo() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [picked, setPicked] = useState<string[]>(["Free Wi-Fi", "Breakfast included"]);

  const btn =
    "inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

  return (
    <div className="flex min-h-[480px] w-full items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-sm overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-lg">
        <img
          src="https://picsum.photos/seed/lisbonhotel/800/480"
          alt="Sunlit hotel terrace overlooking the city"
          width={800}
          height={480}
          className="aspect-[5/3] w-full object-cover"
        />
        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold">Casa Alfama Rooftop</h3>
              <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="size-3.5" aria-hidden /> Lisbon, Portugal
              </p>
            </div>
            <span className="flex items-center gap-1 text-sm font-medium">
              <Star className="size-4 fill-current" aria-hidden /> 4.92
            </span>
          </div>
          <div className="mt-5 flex gap-2">
            <button type="button" onClick={() => setSheetOpen(true)} className={`${btn} flex-1 bg-primary text-primary-foreground hover:bg-primary/90`}>
              View details
            </button>
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              aria-label="Open filters"
              className={`${btn} border border-border bg-background hover:bg-muted`}
            >
              <SlidersHorizontal className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      </div>

      <SnapPointSheetDrawer
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        triggerLabel={null}
        snapPoints={[0.45, 0.92]}
        title="Casa Alfama Rooftop"
        description="Deluxe double · 3 nights · Jan 14 to 17"
        footer={
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm">
              <span className="text-lg font-semibold">€486</span> <span className="text-muted-foreground">total</span>
            </p>
            <button type="button" onClick={() => setSheetOpen(false)} className={`${btn} bg-primary text-primary-foreground hover:bg-primary/90`}>
              Reserve
            </button>
          </div>
        }
      >
        <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            A restored 1890s townhouse with 14 rooms, a rooftop terrace facing the river and breakfast from the bakery next door.
            Five minutes on foot to the 28 tram.
          </p>
          <ul className="grid grid-cols-2 gap-2 text-foreground">
            {AMENITIES.map((a) => (
              <li key={a} className="rounded-xl bg-muted px-3 py-2">
                {a}
              </li>
            ))}
          </ul>
          <p>Check-in from 3 PM, check-out by 11 AM. Free cancellation until January 10.</p>
        </div>
      </SnapPointSheetDrawer>

      <SnapPointSheetDrawer
        open={filtersOpen}
        onOpenChange={setFiltersOpen}
        triggerLabel={null}
        side="right"
        title="Filters"
        description="Narrow down 214 stays in Lisbon."
        footer={
          <div className="flex gap-2">
            <button type="button" onClick={() => setPicked([])} className={`${btn} flex-1 border border-border bg-background hover:bg-muted`}>
              Clear
            </button>
            <button type="button" onClick={() => setFiltersOpen(false)} className={`${btn} flex-1 bg-primary text-primary-foreground hover:bg-primary/90`}>
              Show stays
            </button>
          </div>
        }
      >
        <fieldset>
          <legend className="mb-3 text-sm font-medium">Amenities</legend>
          <div className="space-y-2">
            {AMENITIES.map((a) => (
              <label key={a} className="flex cursor-pointer items-center gap-3 rounded-xl border border-border px-3 py-2.5 text-sm hover:bg-muted">
                <input
                  type="checkbox"
                  checked={picked.includes(a)}
                  onChange={() => setPicked((p) => (p.includes(a) ? p.filter((x) => x !== a) : [...p, a]))}
                  className="size-4 accent-current"
                />
                {a}
              </label>
            ))}
          </div>
        </fieldset>
      </SnapPointSheetDrawer>
    </div>
  );
}
