"use client";

import { useState } from "react";
import RollingDigitCountdown from "@/components/ui/rolling-digit-countdown";

export default function Demo() {
  // Three days, four hours and a bit from when the page opened.
  const [target] = useState(() => new Date(Date.now() + ((3 * 24 + 4) * 3600 + 17 * 60 + 42) * 1000));
  return (
    <div className="flex w-full justify-center p-8">
      <RollingDigitCountdown target={target} label="Product launch in" />
    </div>
  );
}
