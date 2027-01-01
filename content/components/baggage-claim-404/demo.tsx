"use client";

import BaggageClaim404 from "@/components/ui/baggage-claim-404";

export default function Demo() {
  return (
    <BaggageClaim404
      home={{ label: "Back to home", href: "#home" }}
      links={[
        { label: "Destinations", href: "#destinations", color: "#e2553f", kind: "case" },
        { label: "Your bookings", href: "#bookings", color: "#3565c9", kind: "duffel" },
        { label: "Travel guides", href: "#guides", color: "#8a5a34", kind: "trunk" },
        { label: "Help desk", href: "#help", color: "#efb23a", kind: "case" },
        { label: "Gift cards", href: "#gifts", color: "#8b5bb5", kind: "duffel" },
      ]}
    />
  );
}
