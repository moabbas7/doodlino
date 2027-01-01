"use client";

import { useState } from "react";
import { KeyRound, LifeBuoy, Plug, ShieldCheck } from "lucide-react";
import SoftStackAccordion from "@/components/ui/soft-stack-accordion";

export default function Demo() {
  const [mode, setMode] = useState<"single" | "multiple">("single");
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">Help center</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">Security &amp; access</h2>
        </div>
        <div role="group" aria-label="Open mode" className="inline-flex rounded-full border border-border bg-muted p-1 text-xs font-medium">
          {(["single", "multiple"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
              className={
                "rounded-full px-3 py-1.5 capitalize transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none " +
                (mode === m ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")
              }
            >
              {m}
            </button>
          ))}
        </div>
      </div>
      <SoftStackAccordion
        key={mode}
        type={mode}
        defaultValue={["sso"]}
        items={[
          { id: "sso", icon: KeyRound, title: "Single sign-on with SAML", subtitle: "Okta-style and Azure-style providers", content: "Connect any SAML 2.0 identity provider in about five minutes. Once enforced, members sign in through your provider and passwords are disabled for the workspace." },
          { id: "audit", icon: ShieldCheck, title: "Audit log retention", subtitle: "Up to 400 days on Enterprise", content: "Every sign-in, permission change and export is recorded with the actor, IP address and timestamp. Stream events to your SIEM or download them as CSV." },
          { id: "api", icon: Plug, title: "Scoped API tokens", subtitle: "Read, write or admin", content: "Create tokens limited to a single project and a set of scopes. Tokens expire after 90 days by default and can be revoked instantly from the dashboard." },
          { id: "support", icon: LifeBuoy, title: "Incident response", subtitle: "Under 1 hour for critical issues", content: "Our on-call security team triages reports around the clock. Critical incidents get a first response within one hour and a written report within five days." },
        ]}
      />
    </div>
  );
}
