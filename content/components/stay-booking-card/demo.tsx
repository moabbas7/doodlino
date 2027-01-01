"use client";

import { useMemo } from "react";
import StayBookingCard from "@/components/ui/stay-booking-card";

const img = (id: string) => `https://images.unsplash.com/photo-${id}?w=1000&q=80&auto=format&fit=crop`;

export default function Demo() {
  // Book out a few nights near today so the calendar always shows taken dates.
  const booked = useMemo(() => {
    const out: string[] = [];
    const base = new Date();
    for (const add of [5, 6, 12, 13, 14]) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + add);
      out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
    }
    return out;
  }, []);

  return (
    <div className="w-full p-4 sm:p-6">
      <StayBookingCard
        listing={{
          title: "Lakeside cabin with a wood stove",
          location: "Hallstatt, Austria",
          photos: [
            { src: img("1501785888041-af3ef285b470"), alt: "Turquoise lake with a rowing boat below mountains" },
            { src: img("1464822759023-fed622ff2c3b"), alt: "Pine forest and snowy peaks" },
            { src: img("1476610182048-b716b8518aae"), alt: "Waterfall above a green valley" },
          ],
          rating: 4.93,
          reviews: 128,
          nightly: 184,
          cleaningFee: 45,
          serviceRate: 0.12,
          maxGuests: 4,
          currency: "EUR",
          booked,
        }}
      />
    </div>
  );
}
