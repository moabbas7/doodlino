"use client";

import { useState } from "react";
import CookieConsentBar from "@/components/ui/cookie-consent-bar";

export default function Demo() {
  const [last, setLast] = useState("No choice yet");
  const [key, setKey] = useState(0);
  return (
    <div className="relative grid min-h-[420px] w-full place-content-center gap-3 p-8 text-center">
      <p className="text-sm text-muted-foreground">Page content stays usable while the bar is open.</p>
      <p className="text-sm font-medium">{last}</p>
      <button type="button" onClick={() => setKey((k) => k + 1)} className="mx-auto h-9 rounded-full border px-4 text-sm font-medium hover:bg-muted">Show the bar again</button>
      <CookieConsentBar
        key={key}
        forceShow
        storageKey="dd-demo-cookies"
        className="absolute"
        onAccept={() => setLast("Accepted all cookies")}
        onDecline={() => setLast("Only necessary cookies")}
        onCustomize={(c) => setLast(`Saved: analytics ${c.analytics ? "on" : "off"}, marketing ${c.marketing ? "on" : "off"}`)}
      />
    </div>
  );
}
