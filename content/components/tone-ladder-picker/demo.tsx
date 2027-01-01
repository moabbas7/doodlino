"use client";

import { useState } from "react";
import ToneLadderPicker, { toneLadder } from "@/components/ui/tone-ladder-picker";

export default function Demo() {
  const [tones, setTones] = useState(() => toneLadder(32, 0.85));
  const at = (step: number) => tones.find((t) => t.step === step)!;
  return (
    <div className="flex w-full flex-col items-center gap-10 p-6 sm:p-10">
      <ToneLadderPicker name="clay" onChange={setTones} />
      <div className="flex w-full max-w-2xl flex-wrap items-center justify-between gap-4 rounded-2xl p-5" style={{ background: at(100).hex, color: at(900).hex }}>
        <p className="font-medium">Your trial ends on Friday.</p>
        <button type="button" className="h-10 rounded-lg px-4 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-2" style={{ background: at(700).hex, color: at(700).ink }}>
          Keep my plan
        </button>
      </div>
    </div>
  );
}
