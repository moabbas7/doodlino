"use client";

import type { ReactNode } from "react";
import PinnedStringSteps from "@/components/ui/pinned-string-steps";

/** Four small drawings of the same chair on its way home. */
function Scene({ sky, children }: { sky: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 200 120" aria-hidden="true" className="size-full" style={{ background: sky }}>
      <g fill="none" stroke="#23211c" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
    </svg>
  );
}
const chair = "M78 24V100M78 64H122M122 64V100M78 28H92M78 44H90M92 24V64";

export default function Demo() {
  return (
    <div className="grid min-h-[640px] w-full place-items-center overflow-hidden px-5 py-14 sm:px-10">
      <PinnedStringSteps
        title="How a broken chair comes home"
        text="We have done this about four thousand times. It goes like this."
        steps={[
          {
            title: "Send two photos",
            text: "One of the whole chair, one of the break. Your phone is good enough.",
            paper: "#fdfbf4",
            picture: (
              <Scene sky="#f4cf6b">
                <path d="M62 16H138V108H62Z" fill="#fffdf6" />
                <path d="M84 34V90M84 62H116M116 62V76M112 90l10-6M84 38H96V62" />
                <path d="M100 100h.1" strokeWidth="6" />
              </Scene>
            ),
          },
          {
            title: "Hear the price",
            text: "Fixed, within a day, and before anybody picks up a tool.",
            paper: "#e9f1f4",
            picture: (
              <Scene sky="#8fc1d4">
                <path d="M58 30H124L146 60 124 90H58Z" fill="#fffdf6" />
                <circle cx="122" cy="60" r="5" />
                <path d="M72 50H100M72 68H92" />
              </Scene>
            ),
          },
          {
            title: "We fetch it and fix it",
            text: "Glue, wood and patience. You get a picture of every joint we open.",
            paper: "#fdf1ea",
            picture: (
              <Scene sky="#e98f6c">
                <path d={chair} />
                <path d="M132 40 152 60M146 30 162 46 152 56 136 40ZM60 100H140" />
              </Scene>
            ),
          },
          {
            title: "Sit down",
            text: "Back in your kitchen within three weeks, with five years of guarantee.",
            paper: "#eef3e4",
            picture: (
              <Scene sky="#a9c78a">
                <path d={chair} />
                <path d="M20 100H180M140 100V74H172V100M150 74V62H162V74" />
                <path d="M98 52q8-10 18 0" />
              </Scene>
            ),
          },
        ]}
      />
    </div>
  );
}
