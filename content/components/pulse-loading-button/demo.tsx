"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Download, Plus, Rocket, Trash2 } from "lucide-react";
import PulseLoadingButton from "@/components/ui/pulse-loading-button";

type Phase = "idle" | "loading" | "done";

export default function Demo() {
  const [deploy, setDeploy] = useState<Phase>("idle");
  const [saving, setSaving] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  function later(fn: () => void, ms: number) {
    timers.current.push(window.setTimeout(fn, ms));
  }

  function runDeploy() {
    setDeploy("loading");
    later(() => setDeploy("done"), 1800);
    later(() => setDeploy("idle"), 3600);
  }

  function runSave() {
    setSaving(true);
    later(() => setSaving(false), 1500);
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 p-6 sm:p-10">
      <section className="space-y-3">
        <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Variants</h3>
        <div className="flex flex-wrap items-center gap-3">
          <PulseLoadingButton>
            Get started <ArrowRight />
          </PulseLoadingButton>
          <PulseLoadingButton variant="secondary">Invite team</PulseLoadingButton>
          <PulseLoadingButton variant="outline">
            <Download /> Export CSV
          </PulseLoadingButton>
          <PulseLoadingButton variant="ghost">Cancel</PulseLoadingButton>
          <PulseLoadingButton variant="glow">Upgrade to Pro</PulseLoadingButton>
          <PulseLoadingButton variant="destructive">
            <Trash2 /> Delete project
          </PulseLoadingButton>
          <PulseLoadingButton variant="link">Read the changelog</PulseLoadingButton>
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Sizes</h3>
        <div className="flex flex-wrap items-center gap-3">
          <PulseLoadingButton size="sm" variant="outline">Small</PulseLoadingButton>
          <PulseLoadingButton variant="outline">Default</PulseLoadingButton>
          <PulseLoadingButton size="lg" variant="outline">Large</PulseLoadingButton>
          <PulseLoadingButton size="icon" variant="outline" aria-label="Add workspace">
            <Plus />
          </PulseLoadingButton>
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">States</h3>
        <div className="flex flex-wrap items-center gap-3">
          <PulseLoadingButton
            variant="glow"
            size="lg"
            loading={deploy === "loading"}
            loadingText="Deploying to edge"
            onClick={runDeploy}
          >
            {deploy === "done" ? (
              <>
                <Check /> Live in 14 regions
              </>
            ) : (
              <>
                <Rocket /> Deploy v2.4.0
              </>
            )}
          </PulseLoadingButton>
          <PulseLoadingButton size="lg" loading={saving} onClick={runSave}>
            Save changes
          </PulseLoadingButton>
          <PulseLoadingButton size="lg" variant="secondary" disabled>
            Disabled
          </PulseLoadingButton>
        </div>
      </section>
    </div>
  );
}
