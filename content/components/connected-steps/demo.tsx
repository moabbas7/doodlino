"use client";

import { CreditCard, Package, Truck, UserPlus } from "lucide-react";
import ConnectedSteps from "@/components/ui/connected-steps";

export default function Demo() {
  return (
    <div className="w-full">
      <ConnectedSteps
        eyebrow="How it works"
        title="Fresh groceries at your door in four steps"
        steps={[
          { title: "Create an account", description: "Sign up in a minute and tell us your postcode.", icon: UserPlus },
          { title: "Fill your basket", description: "Pick from 3,000 local products, updated every morning.", icon: Package },
          { title: "Pay securely", description: "Card or wallet. You're only charged when we pack.", icon: CreditCard },
          { title: "Get it delivered", description: "Choose a one-hour slot, as soon as this evening.", icon: Truck },
        ]}
      />
    </div>
  );
}
