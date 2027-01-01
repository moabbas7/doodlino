"use client";

import { useState } from "react";
import AutoGrowTextarea from "@/components/ui/auto-grow-textarea";

export default function Demo() {
  const [text, setText] = useState("");
  return (
    <div className="w-full px-4">
      <AutoGrowTextarea className="mx-auto" label="What's new?" value={text} onChange={setText} maxLength={200} />
    </div>
  );
}
