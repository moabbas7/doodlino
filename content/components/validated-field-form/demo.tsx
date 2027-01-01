"use client";

import ValidatedFieldForm from "@/components/ui/validated-field-form";

export default function Demo() {
  return (
    <div className="w-full px-4 py-10">
      <ValidatedFieldForm
        title="Start your Cobalt workspace"
        description="Free for 14 days on the Team plan. No credit card required."
        submitLabel="Create workspace"
        domainPrefix="cobalt.so/"
        teamSizes={["Just me", "2–10", "11–50", "51+"]}
        onSubmit={() => new Promise<void>((resolve) => setTimeout(resolve, 1400))}
      />
    </div>
  );
}
