"use client";

import { useEffect } from "react";
import StackedPulseToasts, { toast } from "@/components/ui/stacked-pulse-toasts";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export default function Demo() {
  // Build a small stack on load so the deck is visible straight away.
  useEffect(() => {
    const ids: number[] = [];
    const timers = [
      setTimeout(() => ids.push(toast.info("Sync finished", { description: "214 contacts were imported from Pipeline CSV.", duration: 30000 })), 250),
      setTimeout(() => ids.push(toast.warning("Storage almost full", { description: "You have used 9.2 GB of your 10 GB plan.", duration: 30000 })), 750),
      setTimeout(
        () =>
          ids.push(
            toast.success("Invoice #1042 sent", {
              description: "Maple & Co. will receive it at 9:00 tomorrow.",
              duration: 30000,
              action: { label: "Undo", onClick: () => toast("Sending cancelled") },
            }),
          ),
        1250,
      ),
    ];
    return () => {
      timers.forEach(clearTimeout);
      ids.forEach((id) => toast.dismiss(id));
    };
  }, []);

  const buttons = [
    { label: "Success", run: () => toast.success("Changes saved", { description: "Your profile is up to date." }) },
    { label: "Error", run: () => toast.error("Payment failed", { description: "The card ending 4242 was declined." }) },
    { label: "Info", run: () => toast.info("New comment", { description: "Priya replied on the Q4 roadmap." }) },
    {
      label: "Promise",
      run: () =>
        toast.promise(wait(1800), {
          loading: "Publishing release v2.4.0...",
          success: "Release v2.4.0 is live",
          error: "Could not publish the release",
        }),
    },
  ];

  return (
    <div className="relative flex min-h-[460px] w-full items-start justify-center overflow-hidden px-4 pt-12">
      <div className="w-full max-w-sm rounded-3xl border bg-card p-6 text-card-foreground">
        <h3 className="text-base font-semibold">Notification playground</h3>
        <p className="mt-1 text-sm text-muted-foreground">Hover the stack to fan it out and pause the timers. Swipe a toast to dismiss it.</p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          {buttons.map((b) => (
            <button
              key={b.label}
              type="button"
              onClick={b.run}
              className="h-10 rounded-xl border bg-background text-sm font-medium outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>
      <StackedPulseToasts contained position="bottom-right" />
    </div>
  );
}
