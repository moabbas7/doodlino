"use client";

import TiltedScreenScroll from "@/components/ui/tilted-screen-scroll";

export default function Demo() {
  return (
    <TiltedScreenScroll
      eyebrow="Ledgerly 3.0 is here"
      title={
        <>
          Revenue, retention and churn.
          <br className="hidden sm:block" /> <span className="text-muted-foreground">One screen, zero spreadsheets.</span>
        </>
      }
      description="Connect your billing in two minutes and watch your MRR, top accounts and churn update live."
    />
  );
}
