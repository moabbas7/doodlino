"use client";

import SignalLostPage from "@/components/ui/signal-lost-page";

export default function Demo() {
  return (
    <SignalLostPage
      code="404"
      title="We lost the signal to this page"
      message="The report you were looking for may have been archived or moved during our March workspace update. Check the link, or start again from your dashboard."
      homeHref="#dashboard"
      homeLabel="Back to dashboard"
      links={[
        { label: "Help center", description: "142 articles on reports and exports", href: "#help" },
        { label: "System status", description: "All systems operational", href: "#status" },
        { label: "Contact support", description: "Average reply time: 1h 40m", href: "#support" },
      ]}
    />
  );
}
