"use client";

import ToastProvider, { useToast } from "@/components/ui/toast-stack";

function Buttons() {
  const toast = useToast();
  const btn = "h-10 rounded-full border bg-card px-4 text-sm font-medium hover:bg-muted";
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <button type="button" className={btn} onClick={() => toast({ kind: "success", title: "Changes saved", description: "Your profile is up to date." })}>
        Success
      </button>
      <button type="button" className={btn} onClick={() => toast({ kind: "error", title: "Upload failed", description: "The file is over 25 MB." })}>
        Error
      </button>
      <button type="button" className={btn} onClick={() => toast({ kind: "info", title: "New comment", description: "Sana replied to your design." })}>
        Info
      </button>
    </div>
  );
}

export default function Demo() {
  return (
    <ToastProvider>
      <div className="space-y-3 text-center">
        <Buttons />
        <p className="text-sm text-muted-foreground">Fire a few, then hover the stack to fan it out.</p>
      </div>
    </ToastProvider>
  );
}
