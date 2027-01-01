"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, CloudUpload, Plus, Trash2 } from "lucide-react";
import SpinnerStateButton from "@/components/ui/spinner-state-button";

export default function Demo() {
  const [saving, setSaving] = useState(false);
  const [deploying, setDeploying] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  const run = (set: (v: boolean) => void, ms: number) => {
    set(true);
    timers.current.push(setTimeout(() => set(false), ms));
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-8 p-6 sm:p-10">
      <section className="space-y-3">
        <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Variants</h3>
        <div className="flex flex-wrap items-center gap-3">
          <SpinnerStateButton>Save changes</SpinnerStateButton>
          <SpinnerStateButton variant="secondary">Duplicate</SpinnerStateButton>
          <SpinnerStateButton variant="outline">Export CSV</SpinnerStateButton>
          <SpinnerStateButton variant="ghost">Cancel</SpinnerStateButton>
          <SpinnerStateButton variant="destructive" leftIcon={<Trash2 />}>
            Delete project
          </SpinnerStateButton>
          <SpinnerStateButton variant="link">View billing history</SpinnerStateButton>
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Sizes</h3>
        <div className="flex flex-wrap items-center gap-3">
          <SpinnerStateButton size="sm">Small</SpinnerStateButton>
          <SpinnerStateButton>Default</SpinnerStateButton>
          <SpinnerStateButton size="lg" rightIcon={<ArrowRight />}>
            Start trial
          </SpinnerStateButton>
          <SpinnerStateButton size="icon" variant="outline" aria-label="Add teammate">
            <Plus />
          </SpinnerStateButton>
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Loading and disabled</h3>
        <div className="flex flex-wrap items-center gap-3">
          <SpinnerStateButton loading={saving} loadingText="Saving..." onClick={() => run(setSaving, 1800)}>
            Save draft
          </SpinnerStateButton>
          <SpinnerStateButton
            variant="outline"
            leftIcon={<CloudUpload />}
            loading={deploying}
            loadingText="Deploying to eu-west-1"
            onClick={() => run(setDeploying, 2600)}
          >
            Deploy build #482
          </SpinnerStateButton>
          <SpinnerStateButton disabled variant="secondary">
            Archived
          </SpinnerStateButton>
        </div>
      </section>
    </div>
  );
}
