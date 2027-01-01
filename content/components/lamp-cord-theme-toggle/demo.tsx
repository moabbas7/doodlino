"use client";

import LampCordThemeToggle from "@/components/ui/lamp-cord-theme-toggle";

export default function Demo() {
  return (
    <div className="flex min-h-[460px] w-full flex-col items-center">
      <div className="h-10 w-0.5 bg-foreground" />
      <LampCordThemeToggle size={190} />
      <p className="mt-10 text-center text-muted-foreground">Pull the cord to turn the lights out.</p>
    </div>
  );
}
