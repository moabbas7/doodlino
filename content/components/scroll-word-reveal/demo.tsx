"use client";

import ScrollWordReveal from "@/components/ui/scroll-word-reveal";

export default function Demo() {
  return (
    <div className="mx-auto w-full max-w-3xl px-6">
      <p className="pt-10 text-center text-sm text-muted-foreground">Scroll down</p>
      <div className="h-[45vh]" />
      <ScrollWordReveal text="We build tools for people who make things. Fewer meetings, clearer plans, and software that gets out of the way so the real work can happen." />
      <div className="h-[60vh]" />
    </div>
  );
}
