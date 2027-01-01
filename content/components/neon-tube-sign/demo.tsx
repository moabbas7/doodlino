"use client";

import { useState } from "react";
import NeonTubeSign from "@/components/ui/neon-tube-sign";

export default function Demo() {
  const [on, setOn] = useState(true);
  return (
    <div className="grid min-h-screen w-full place-items-center bg-[#231a26] bg-[radial-gradient(ellipse_at_50%_45%,var(--wall),transparent_65%)] p-6 transition-colors duration-500" style={{ ["--wall" as string]: on ? "rgb(255 77 109 / 0.24)" : "transparent" }}>
      <div className="w-full max-w-2xl text-center">
        <NeonTubeSign
          onToggle={setOn}
          tired={["1-6"]}
          lines={[
            { text: "Rosie's", color: "#ff4d6d", scale: 1.5 },
            { text: "Late night noodles", color: "#ffc94d", scale: 0.62 },
            { text: "Open", color: "#4dd8ff", scale: 0.85 },
          ]}
        />
        <p className="mt-6 text-white/75">{on ? "Press the sign to close for tonight." : "Closed. Press the sign to open up."}</p>
      </div>
    </div>
  );
}
