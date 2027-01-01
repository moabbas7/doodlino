"use client";

import { useState } from "react";
import OtpInput from "@/components/ui/otp-input";

export default function Demo() {
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<"idle" | "ok" | "bad">("idle");
  return (
    <div className="flex flex-col items-center gap-4 px-4 text-center">
      <div>
        <h2 className="text-lg font-semibold">Check your email</h2>
        <p className="text-sm text-muted-foreground">Enter the 6-digit code. Hint: 123456</p>
      </div>
      <OtpInput
        value={code}
        onChange={(v) => {
          setCode(v);
          setStatus("idle");
        }}
        onComplete={(v) => setStatus(v === "123456" ? "ok" : "bad")}
        error={status === "bad"}
      />
      <p className="h-5 text-sm" aria-live="polite">
        {status === "ok" && <span className="text-emerald-600 dark:text-emerald-400">Verified!</span>}
        {status === "bad" && <span className="text-red-500">That code doesn&rsquo;t match.</span>}
      </p>
    </div>
  );
}
