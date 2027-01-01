"use client";

import AuthCard from "@/components/ui/auth-card";

export default function Demo() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-muted/40 p-4">
      <AuthCard
        onSubmit={async (mode, v) => {
          await new Promise((r) => setTimeout(r, 900));
          if (!v.email.endsWith("@acme.com")) return "Use an @acme.com address in this demo.";
        }}
      />
    </div>
  );
}
