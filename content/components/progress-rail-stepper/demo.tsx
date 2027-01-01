"use client";

import { useState } from "react";
import ProgressRailStepper from "@/components/ui/progress-rail-stepper";

const STEPS = [
  { title: "Cart", description: "3 items · $248.00" },
  { title: "Shipping", description: "Address and speed" },
  { title: "Payment", description: "Card or wallet" },
  { title: "Review", description: "Confirm your order" },
];

const BODY = [
  "Your cart has the Atlas desk lamp, two linen cushions and a ceramic mug set.",
  "Ship to 42 Harbour Street, Leeds. Standard delivery arrives Thursday, 12 June.",
  "Pay with the Visa ending 4421 or choose a digital wallet at the next step.",
  "Everything looks good. Place the order to get a confirmation email right away.",
];

export default function Demo() {
  const [step, setStep] = useState(1);
  return (
    <div className="flex w-full justify-center p-6">
      <div className="w-full max-w-3xl rounded-2xl border bg-card p-6 text-card-foreground shadow-sm sm:p-8">
        <ProgressRailStepper steps={STEPS} current={step} onChange={setStep} label="Checkout progress" />
        <p className="mt-6 rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">{BODY[step]}</p>
      </div>
    </div>
  );
}
