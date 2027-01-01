"use client";

import type { ReactNode } from "react";
import PaperTheatreParallax from "@/components/ui/paper-theatre-parallax";

const Sheet = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice">
    {children}
  </svg>
);
const pine = (x: number, y: number, s: number) => `M${x} ${y}l${-34 * s} ${70 * s}h${18 * s}l${-34 * s} ${64 * s}h${20 * s}l${-36 * s} ${70 * s}h${132 * s}l${-36 * s} ${-70 * s}h${20 * s}l${-34 * s} ${-64 * s}h${18 * s}Z`;

export default function Demo() {
  return (
    <div className="w-full overflow-hidden px-4 py-16 sm:px-10 sm:py-24">
      <PaperTheatreParallax
        title="The Fox Who Kept the Lamp"
        text="A play for paper, one torch and two hands. Saturdays at four, and it is all right to whisper."
        layers={[
          {
            depth: 0,
            art: (
              <Sheet>
                <rect x="-100" y="-100" width="1400" height="900" fill="#f7c78b" />
                <circle cx="790" cy="300" r="250" fill="#fbdcae" />
                <circle cx="790" cy="300" r="160" fill="#fdeccb" />
                <circle cx="790" cy="300" r="82" fill="#fff8e8" />
              </Sheet>
            ),
          },
          {
            depth: 0.16,
            art: (
              <Sheet>
                <path d="M150 210q10-44 58-36 24-42 70-18 50-10 52 34 34 4 28 30H140q-14-4 10-10ZM930 150q8-32 44-26 18-30 52-12 36-8 38 24 26 4 20 24H922q-12-2 8-10Z" fill="#fff6e4" />
              </Sheet>
            ),
          },
          { depth: 0.3, art: <Sheet><path d="M-100 460 120 270 250 380 430 200 640 410 800 300 960 430 1110 310 1300 470V900H-100Z" fill="#d98a7b" /></Sheet> },
          { depth: 0.46, art: <Sheet><path d="M-100 520C120 400 260 520 440 500S760 400 930 470s270 10 370-10V900H-100Z" fill="#a95f6e" /><path d={[pine(330, 330, 0.8), pine(960, 300, 0.85), pine(1060, 340, 0.7)].join("")} fill="#8d4a5f" /></Sheet> },
          {
            depth: 0.64,
            art: (
              <Sheet>
                <path d="M-100 590C80 520 300 560 520 580S900 520 1300 580V900H-100Z" fill="#5e3a5c" />
                <path d="M566 580V430l78-66 78 66V580ZM690 390v-52h26v74Z" fill="#5e3a5c" />
                <path d="M602 470h34v42h-34ZM656 470h34v42h-34ZM626 580v-44q18-18 36 0v44Z" fill="#ffd56b" />
              </Sheet>
            ),
          },
          {
            depth: 0.82,
            art: (
              <Sheet>
                <path d="M-100 640C150 600 330 640 560 645S1000 610 1300 640V900H-100Z" fill="#3b2746" />
                <path d="M372 642c-6-40 12-70 44-80l-4-40 24 20 26-18 4 38c14 10 20 24 34 28-8 14-26 18-38 18 8 14 10 26 10 34ZM372 642c-60 6-92-20-84-62 14 24 40 22 62 18s36 14 34 44Z" fill="#e8672f" />
                <path d="M478 586c10 0 20 0 26 4-8 12-22 14-34 14Z" fill="#fff2dc" />
                <circle cx="456" cy="566" r="4.5" fill="#2b1a34" />
                <path d="M524 604v-22q16-18 32 0v22M518 604h44v42h-44Z" fill="none" stroke="#ffd56b" strokeWidth="6" />
                <circle cx="540" cy="626" r="11" fill="#ffe9a8" />
              </Sheet>
            ),
          },
          { depth: 1, art: <Sheet><path d={`${pine(96, 260, 2.1)}${pine(-40, 330, 1.9)}${pine(1130, 230, 2.2)}${pine(1010, 440, 1.3)}M-100 690C200 650 400 700 700 690S1100 670 1300 690V900H-100Z`} fill="#20152b" /></Sheet> },
        ]}
      />
    </div>
  );
}
