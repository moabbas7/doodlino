"use client";

import { useState } from "react";
import StepProgress from "@/components/ui/step-progress";

const STEPS = [
  { title: "Account", description: "Email and password" },
  { title: "Profile", description: "Name and photo" },
  { title: "Workspace", description: "Invite your team" },
  { title: "Done", description: "Start building" },
];

export default function Demo() {
  const [step, setStep] = useState(1);
  return (
    <div className="flex w-full flex-col items-center gap-8 px-4">
      <StepProgress steps={STEPS} current={step} onStepClick={setStep} />
      <div className="flex gap-2">
        <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)} className="h-10 rounded-full border px-5 text-sm font-medium hover:bg-muted disabled:opacity-40">
          Back
        </button>
        <button
          type="button"
          disabled={step === STEPS.length}
          onClick={() => setStep(step + 1)}
          className="h-10 rounded-full bg-foreground px-5 text-sm font-medium text-background disabled:opacity-40"
        >
          {step >= STEPS.length - 1 ? "Finish" : "Continue"}
        </button>
      </div>
    </div>
  );
}
