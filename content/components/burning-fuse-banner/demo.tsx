"use client";

import { useState } from "react";
import BurningFuseBanner, { type BurningFuseBannerProps } from "@/components/ui/burning-fuse-banner";

type Kind = "deleted" | "saved" | "failed";

export default function Demo() {
  const [show, setShow] = useState<{ kind: Kind; n: number } | null>({ kind: "deleted", n: 0 });
  const [back, setBack] = useState(false);
  const says: Record<Kind, Omit<BurningFuseBannerProps, "open" | "onClose">> = {
    deleted: { title: "Album deleted", text: "Lake house, 214 photos", tone: "info", seconds: 9, action: { label: "Undo", onClick: () => setBack(true) } },
    saved: { title: "Everything is saved", text: "On this phone and in the cloud", tone: "success", seconds: 5 },
    failed: { title: "The upload stopped", text: "12 photos are still waiting for the network", tone: "error", seconds: 12, action: { label: "Try again", onClick: () => {} } },
  };
  const say = (kind: Kind) => (setBack(false), setShow({ kind, n: (show?.n ?? 0) + 1 }));
  return (
    <div className="flex min-h-[460px] w-full flex-col items-center px-5 py-14">
      <div className="flex h-32 w-full items-start justify-center">
        <BurningFuseBanner key={show?.n ?? "none"} open={show !== null} onClose={() => setShow(null)} {...says[show?.kind ?? "saved"]} />
      </div>
      <p className="mt-6 h-6 text-muted-foreground">{back ? "The album is back." : show ? "Point at it and the fuse waits." : "Gone. Light another one:"}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {([["deleted", "Delete an album"], ["saved", "Save"], ["failed", "Upload without a network"]] as [Kind, string][]).map(([k, l]) => (
          <button key={k} type="button" onClick={() => say(k)} className="h-11 rounded-full border bg-background px-5 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}
