"use client";

import ExpandMapCard from "@/components/ui/expand-map-card";

export default function Demo() {
  return (
    <div className="flex w-full justify-center p-8">
      <ExpandMapCard place={{ name: "Northwind Studio", address: "Rua das Flores 42, 1200-195 Lisbon", hours: "Open today 9:00–18:00", pin: { x: 46, y: 52 }, directionsHref: "#directions" }} />
    </div>
  );
}
