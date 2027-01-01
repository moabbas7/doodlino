"use client";

import "./menu-doodle.css";
import type { JSX, ReactNode } from "react";

/* Wobbly shapes, drawn slightly off on purpose. */
const PILL =
  "M10 8.5C18 7.6 27 7.8 34 8.4C39.6 8.9 39.7 19 34 19.6C26 20.3 17 20.2 10 19.7C4.5 19.2 4.4 9 10 8.5Z";
const box = (x: number, y: number, w: number, h: number): string =>
  `M${x} ${y}q${w / 2}-.7 ${w} 0q.7 ${h / 2} 0 ${h}q-${w / 2} .7-${w} 0q-.7-${h / 2} 0-${h}Z`;
const bar = (x: number, h: number): string => `M${x} 21.6l.2-${h}q2-.5 4 0l.2 ${h}Z`;
const DELAY = ["", " md-d1", " md-d2", " md-d3"];
const DOT_FILL = ["md-ink", "md-ink", "md-f-main", "md-ink", "md-f-pink", "md-ink", "md-ink", "md-f-mustard"];

function Star({ x, y, s = 1, className }: { x: number; y: number; s?: number; className?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path className={className} strokeWidth={1.5 / s} d="M0-3.3L1-1.1L3.3 0L1 1L0 3.3L-1 1L-3.3 0L-1.1-1Z" />
    </g>
  );
}

const FALLBACK: ReactNode = (
  <>
    <Star x={21} y={14} s={2.3} className="md-wiggle md-f-mustard" />
    <path className="md-pop md-d1 md-thin" d="M34 7.4l1.8-1.6M35.4 12h2.4M8.6 20.4l-1.8 1.6" />
  </>
);

const DOODLES: Record<string, ReactNode> = {
  Heroes: (
    <>
      <path className="md-drop md-k-main" strokeWidth={3.5} d="M8 8.5q14-1.6 28 .2" />
      <path className="md-drop md-d1 md-thin" d="M12 14q10-.9 20 .1" />
      <path className="md-drop md-d2 md-f-pink md-thin" d={box(16, 18.4, 12, 4.6)} />
    </>
  ),
  Buttons: (
    <g className="md-press">
      <path className="md-f-pink" d={PILL} />
      <path d="M15 14.2q7-1 14 0" />
    </g>
  ),
  Inputs: (
    <>
      <path d={box(6, 8.4, 32, 11)} />
      <circle className="md-t1 md-ink md-ns" cx={11.6} cy={14} r={1.4} />
      <circle className="md-t2 md-ink md-ns" cx={16.6} cy={14.1} r={1.4} />
      <circle className="md-t3 md-ink md-ns" cx={21.6} cy={13.9} r={1.4} />
      <path className="md-blink md-k-main" d="M26.4 10.6q.3 3.5-.1 6.9" />
    </>
  ),
  Backgrounds: (
    <>
      {Array.from({ length: 12 }, (_, i) => (
        <circle
          key={i}
          className={`md-twinkle md-ns ${DOT_FILL[i % 8]}${DELAY[(i * 3) % 4]}`}
          cx={8 + (i % 4) * 9.3 + (i % 3) * 0.3}
          cy={7 + Math.floor(i / 4) * 7 + (i % 2) * 0.4}
          r={1.7}
        />
      ))}
    </>
  ),
  Notifications: (
    <>
      <g className="md-ring">
        <path className="md-f-mustard" d="M14.5 19.4C17 17 15.6 9.4 22 8.2C28.4 9.4 27 17 29.6 19.3Q22 20.2 14.5 19.4Z" />
        <path d="M22 8v-2.2M20.4 22.6q1.6 1.5 3.2 0" />
      </g>
      <path className="md-pop md-d1 md-thin" d="M33 8.5l2.4-1.6M34 13h2.8M11 8.5L8.6 6.9M10 13H7.2" />
    </>
  ),
  "AI Chats": (
    <>
      <g className="md-pop">
        <path d="M6.5 5.4q7.5-.9 14.6 0q.9 3.8 0 7.6q-4.6.6-9.4.3L8 16.3l.3-3.3l-1.8-.2q-.8-3.7 0-7.4Z" />
        <path className="md-thin" d="M10.4 9.2q3.4-.5 6.6 0" />
      </g>
      <path
        className="md-pop md-d3 md-f-pink"
        d="M23 12.6q7.4-.8 14.6 0q.9 3.9 0 7.7l-1.8.2l.3 3.2l-3.7-3q-4.8.3-9.4-.3q-.9-3.9 0-7.8Z"
      />
    </>
  ),
  Texts: (
    <>
      <path className="md-t1" d="M7 21.5L12.2 7.5L17.6 21.3M9.3 16.6q3-.6 6.2-.1" />
      <path className="md-t2" d="M22 7.6q-.4 7 .1 13.6M22.2 16q3.6-3.6 6.2-.4q1.4 4.6-3 5.6q-2 .2-3.1-1" />
      <path className="md-t3" d="M37.6 15.2q-4.4-2.6-5.8 1.6q-.4 5 5.9 3.6" />
      <path className="md-blink md-k-main" d="M41 8q.4 6.8-.1 13.6" />
    </>
  ),
  Pricing: (
    <>
      <g className="md-flip">
        <path
          className="md-f-mustard"
          d="M22 5.3C27.6 5.2 30.8 9 30.7 14C30.6 19.4 27 22.8 21.8 22.7C16.6 22.6 13.2 19 13.3 13.8C13.4 8.8 17 5.4 22 5.3Z"
        />
        <path className="md-thin" d="M24.6 11.2q-2.6-1.8-4.6.2q-.6 2.2 2.2 2.7q3 .7 2.2 3q-2 1.8-4.8.1M22 8.4v11.3" />
      </g>
      <path className="md-pop md-d2 md-thin" d="M35 8l1.8-1.6M36 13.6h2.4" />
    </>
  ),
  Navigation: (
    <>
      <circle className="md-mark md-f-main md-ns" cx={8.4} cy={8} r={2} />
      <path className="md-shift" d="M14 8q10-1 21 0" />
      <path className="md-shift md-d1" d="M14 14q8-.8 16 .1" />
      <path className="md-shift md-d2" d="M14 20q10-.9 19 0" />
    </>
  ),
  Dashboards: (
    <>
      <path d={box(6, 5.4, 32, 17.2)} />
      <path className="md-thin" d="M13.6 6q.4 8-.1 16M31.4 11.6q2-.4 4 0M31.4 15.6q2-.4 4 0" />
      <path className="md-grow md-k-main" strokeWidth={2.6} d="M18.4 19.4v-4" />
      <path className="md-grow md-d1 md-k-main" strokeWidth={2.6} d="M22.6 19.4v-8.6" />
      <path className="md-grow md-d2 md-k-main" strokeWidth={2.6} d="M26.8 19.4v-6" />
    </>
  ),
  Features: (
    <>
      <path className="md-pop md-f-main" d={box(11, 4.8, 9, 7.2)} />
      <path className="md-pop md-d1" d={box(24, 5, 9, 7.2)} />
      <path className="md-pop md-d2" d={box(11, 16, 9, 7.2)} />
      <path className="md-pop md-d3 md-f-pink" d={box(24, 15.8, 9, 7.2)} />
    </>
  ),
  Cards: (
    <g className="md-tilt">
      <path d={box(12, 4.4, 20, 19.2)} />
      <path className="md-f-pink md-thin" d={box(15, 7.4, 14, 6)} />
      <path className="md-thin" d="M15.4 17.2q5-.5 9 0M15.4 20.4q3-.4 6 0" />
    </g>
  ),
  Loaders: (
    <>
      <circle className="md-faint" cx={22} cy={14} r={8.4} />
      <path className="md-spin md-vb md-k-main" strokeWidth={2.8} d="M22 5.6A8.4 8.4 0 0 1 30.4 14" />
    </>
  ),
  Toggles: (
    <>
      <path d={PILL} />
      <circle className="md-slide md-f-main" cx={31.5} cy={14} r={3.9} />
    </>
  ),
  Forms: (
    <>
      <path d={box(8, 5.6, 7, 7)} />
      <path className="md-draw md-k-main" pathLength={1} d="M9.8 9.2l2 2.4l4.6-6" />
      <path className="md-thin" d="M20 9.2q8-.8 16 0M20 19.4q6-.7 12 0" />
      <path d={box(8, 16, 7, 6.6)} />
    </>
  ),
  Charts: (
    <>
      <path d="M5 22.8q17-.9 34 0" />
      <path className="md-grow" d={bar(8, 6)} />
      <path className="md-grow md-d1 md-f-pink" d={bar(16, 10)} />
      <path className="md-grow md-d2" d={bar(24, 8)} />
      <path className="md-grow md-d3 md-f-main" d={bar(32, 14.4)} />
    </>
  ),
  Testimonials: (
    <>
      <path className="md-bounce md-k-main" strokeWidth={3} d="M8.5 13.5q-.6-4.6 3.4-6M15 13.5q-.6-4.6 3.4-6" />
      <path className="md-thin" d="M24 8.4q7-.8 13 0M24 13q5-.6 10 0" />
      <Star x={11} y={21.4} className="md-pop md-f-mustard" />
      <Star x={20} y={21.6} className="md-pop md-d1 md-f-mustard" />
      <Star x={29} y={21.3} className="md-pop md-d2 md-f-mustard" />
    </>
  ),
  Stats: (
    <>
      <circle className="md-faint" cx={13} cy={14} r={6.5} />
      <path className="md-draw md-k-main" pathLength={1} strokeWidth={2.8} d="M13 7.5A6.5 6.5 0 1 1 7.4 17.3" />
      <path className="md-draw md-d1" pathLength={1} d="M24 20l4.6-5.2l3.2 2.4L37.4 9.4" />
      <path className="md-pop md-d2" d="M33.4 8.6l4.3.3l-.3 4.3" />
    </>
  ),
  Dialogs: (
    <g className="md-pop">
      <path d={box(8, 5.4, 28, 17.2)} />
      <path className="md-thin" d="M8.4 10.4q14-.6 27.2 0M12 14.6q6-.5 11 0" />
      <circle className="md-f-rose md-ns" cx={32.4} cy={8} r={1.1} />
      <path className="md-f-main md-thin" d={box(24, 17, 8, 3.2)} />
    </g>
  ),
  Carousels: (
    <>
      <g className="md-carousel">
        <path d={box(4, 5.6, 10, 11.4)} />
        <path className="md-f-pink" d={box(17, 5.4, 10, 11.4)} />
        <path d={box(30, 5.6, 10, 11.4)} />
        <path className="md-f-main" d={box(43, 5.4, 10, 11.4)} />
      </g>
      <path className="md-ink md-ns" d="M17 22.6a1.1 1.1 0 1 0 .1 0ZM22 22.4a1.1 1.1 0 1 0 .1 0ZM27 22.6a1.1 1.1 0 1 0 .1 0Z" />
    </>
  ),
  Galleries: (
    <>
      <g className="md-shuf-a">
        <path d={box(9, 5.4, 16, 12)} />
      </g>
      <g className="md-shuf-b">
        <path className="md-f-pink" d={box(19, 10.2, 16, 12)} />
        <path className="md-thin" d="M21 20.4l4-4.6l3 3l2-1.8l3.4 3.6" />
        <circle className="md-f-mustard md-ns" cx={31} cy={13.6} r={1.3} />
      </g>
    </>
  ),
  Accordions: (
    <>
      <path d="M7 6q15-.9 30 0" />
      <path className="md-open md-thin md-k-main" d="M10 10.4q11-.6 22 0M10 14q8-.6 16 0" />
      <path className="md-follow" d="M7 18.8q15-.9 30 0M7 23.4q15-.8 30 .1" />
    </>
  ),
  CTAs: (
    <>
      <path className="md-press md-f-main" d="M8 6.5q12-.9 24 0q2.6 4.5 0 9q-12 .8-24 0q-2.6-4.5 0-9Z" />
      <path className="md-click md-ink md-thin" d="M26.6 12.4l1.6 10.2l2.4-3.2l3.6 3.4l1.8-1.8l-3.5-3.4l3.9-1.2Z" />
    </>
  ),
  Pages: (
    <>
      <path d={box(11, 3.4, 22, 21.2)} />
      <g className="md-scroll">
        <path className="md-k-main" strokeWidth={2.6} d="M14.6 9.6q5-.6 9 0" />
        <path className="md-thin" d="M14.6 13.6q6-.5 12 0M14.6 17q5-.5 10 0M14.6 20.4q4-.5 8 0" />
      </g>
      <path className="md-thumb md-thin" d="M30 7.2q.3 2-.1 4" />
    </>
  ),
  "+": <path className="md-quarter" strokeWidth={2.4} d="M22 7.4q.5 6.6-.1 13.2M15.4 14.1q6.6-.6 13.2-.1" />,
};

export function MenuDoodle({
  name,
  play,
  className,
}: {
  name: string;
  play: boolean;
  className?: string;
}): JSX.Element {
  const doodle = Object.prototype.hasOwnProperty.call(DOODLES, name) ? DOODLES[name] : FALLBACK;
  const cls = ["menu-doodle", play ? "is-playing" : "", className ?? ""].filter(Boolean).join(" ");
  return (
    <svg
      viewBox="0 0 44 28"
      width="44"
      height="28"
      aria-hidden="true"
      className={cls}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {doodle}
    </svg>
  );
}
