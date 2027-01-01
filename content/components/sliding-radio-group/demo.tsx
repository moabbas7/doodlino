"use client";

import { useState } from "react";
import { Bike, Car, Truck } from "lucide-react";
import SlidingRadioGroup from "@/components/ui/sliding-radio-group";

export default function Demo() {
  const [plan, setPlan] = useState("team");
  const [delivery, setDelivery] = useState("standard");

  return (
    <div className="mx-auto grid w-full max-w-2xl gap-10 p-6">
      <SlidingRadioGroup
        legend="Choose a plan"
        value={plan}
        onValueChange={setPlan}
        options={[
          { value: "solo", label: "Solo", description: "One person, 3 projects, community help." },
          { value: "team", label: "Team", description: "Up to 10 people, unlimited projects, priority help." },
          { value: "company", label: "Company", description: "SSO, audit log and a named contact." },
          { value: "legacy", label: "Legacy", description: "No longer offered to new accounts.", disabled: true },
        ]}
      />
      <SlidingRadioGroup
        legend="Delivery speed"
        variant="cards"
        value={delivery}
        onValueChange={setDelivery}
        options={[
          { value: "standard", label: "Standard", description: "3–5 days · Free", icon: <Truck className="size-4" aria-hidden="true" /> },
          { value: "express", label: "Express", description: "Next day · $9", icon: <Car className="size-4" aria-hidden="true" /> },
          { value: "courier", label: "Courier", description: "Within 2 hours · $19", icon: <Bike className="size-4" aria-hidden="true" /> },
        ]}
      />
      <p className="text-sm text-muted-foreground">
        Selected: <span className="font-medium text-foreground">{plan}</span> plan, <span className="font-medium text-foreground">{delivery}</span> delivery.
      </p>
    </div>
  );
}
