"use client";

import { useState } from "react";
import { CreditCard, LifeBuoy, Lock, Users } from "lucide-react";
import StackedRevealAccordion from "@/components/ui/stacked-reveal-accordion";

export default function Demo() {
  const [mode, setMode] = useState<"single" | "multiple">("single");
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Billing and account</h2>
          <p className="mt-1 text-sm text-muted-foreground">Answers to the questions our support team hears most.</p>
        </div>
        <div role="radiogroup" aria-label="Open mode" className="inline-flex rounded-full border border-border bg-muted p-1 text-sm">
          {(["single", "multiple"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={mode === m}
              onClick={() => setMode(m)}
              className={`rounded-full px-3 py-1 capitalize transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
                mode === m ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
      <StackedRevealAccordion
        key={mode}
        type={mode}
        defaultValue={["plans"]}
        items={[
          {
            id: "plans",
            icon: <CreditCard className="size-4" />,
            title: "Can I switch plans in the middle of a billing cycle?",
            content:
              "Yes. Upgrades take effect right away and we charge only the prorated difference for the days left. Downgrades apply at your next renewal date, so you keep every feature you paid for.",
          },
          {
            id: "seats",
            icon: <Users className="size-4" />,
            title: "How are team seats counted?",
            content:
              "A seat is any member who signed in during the month. Guests with view-only access are free, and removed members stop counting from the next invoice.",
          },
          {
            id: "security",
            icon: <Lock className="size-4" />,
            title: "Do you support SSO and two-factor sign in?",
            content:
              "Two-factor sign in is available on every plan. SAML single sign-on and SCIM provisioning come with the Business plan and work with most identity providers.",
          },
          {
            id: "support",
            icon: <LifeBuoy className="size-4" />,
            title: "What response times can I expect from support?",
            content:
              "Starter questions get a reply within one business day. Business customers have a 4-hour response target, and Enterprise includes a named engineer on a shared channel.",
          },
        ]}
      />
    </div>
  );
}
