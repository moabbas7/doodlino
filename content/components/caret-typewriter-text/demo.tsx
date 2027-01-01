"use client";

import CaretTypewriterText from "@/components/ui/caret-typewriter-text";

export default function Demo() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-start gap-10 px-6 py-16 sm:px-10">
      <div>
        <p className="text-sm font-medium text-muted-foreground">Halcyon Studio, product design for fintech</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
          We build{" "}
          <CaretTypewriterText
            className="text-primary"
            text={["onboarding that converts.", "dashboards people trust.", "checkout flows in a week."]}
          />
        </h2>
      </div>
      <div className="w-full rounded-xl border border-border bg-card p-5 font-mono text-sm text-card-foreground shadow-sm">
        <span className="text-muted-foreground">~/halcyon $ </span>
        <CaretTypewriterText text="pnpm deploy --env production" loop={false} speed={70} delay={900} />
      </div>
    </div>
  );
}
