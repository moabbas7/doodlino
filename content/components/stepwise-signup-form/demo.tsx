"use client";

import StepwiseSignupForm from "@/components/ui/stepwise-signup-form";

export default function Demo() {
  return (
    <div className="flex w-full justify-center p-6">
      <StepwiseSignupForm onSubmit={() => new Promise((r) => setTimeout(r, 1200))} />
    </div>
  );
}
