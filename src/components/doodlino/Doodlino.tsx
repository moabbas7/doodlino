"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  BODY,
  CORE,
  EYES,
  EYES_CLOSED_D,
  EYE_R,
  EYE_RING,
  FACE_VIEWBOX,
  LEGS_D,
  LIMB_WIDTH,
  MOUTH_WIDTH,
  POSES,
  POSE_NAMES,
  PUPIL_R,
  PUPIL_TRAVEL,
  SCRIBBLE_D,
  SCRIBBLE_WIDTH,
  VIEW,
  ZZ,
} from "./shapes.mjs";

export type Pose = "hello" | "idle" | "thinking" | "found" | "none" | "copied" | "sleeping";

const INK = "currentColor";
const EYE = "var(--doodle-eye, #fff)";

// All motion lives here. The last rule switches every bit of it off for people
// who ask for reduced motion (the script side checks the same setting).
const CSS = `
.ddl-fade{transition:opacity .22s ease}
.ddl-off{opacity:0}
.ddl-pupils{transition:transform .16s ease-out}
.ddl-eyes{transform-origin:60px 50px;transition:transform .08s ease-in}
.ddl-blink{transform:scaleY(.08)}
.ddl-scribble{transform-origin:${BODY.cx}px ${BODY.cy}px;animation:ddl-wobble 5s ease-in-out infinite}
.ddl-spin{animation:ddl-spin 6s linear infinite}
.ddl-snooze{animation:ddl-snooze 3.6s ease-in-out infinite}
.ddl-wave{animation:ddl-wave 1.2s ease-in-out infinite}
.ddl-cheer{animation:ddl-cheer .55s ease-in-out infinite alternate}
.ddl-cheer2{animation:ddl-cheer .55s ease-in-out infinite alternate-reverse}
.ddl-scratch{animation:ddl-scratch .45s ease-in-out infinite alternate}
.ddl-pop{animation:ddl-pop .32s cubic-bezier(.3,1.6,.5,1) both}
.ddl-z{animation:ddl-z 2.8s ease-in-out infinite}
.ddl-z2{animation-delay:.9s}
@keyframes ddl-wobble{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}
@keyframes ddl-spin{to{transform:rotate(360deg)}}
@keyframes ddl-snooze{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}
@keyframes ddl-wave{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(15deg)}}
@keyframes ddl-cheer{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
@keyframes ddl-scratch{from{transform:rotate(-3deg)}to{transform:rotate(4deg)}}
@keyframes ddl-pop{from{transform:scale(.4)}to{transform:scale(1)}}
@keyframes ddl-z{0%{opacity:0;transform:translate(-3px,4px)}35%,70%{opacity:1}100%{opacity:0;transform:translate(3px,-4px)}}
@media (prefers-reduced-motion:reduce){.ddl-root *{animation:none!important;transition:none!important}}
`;

const ARM_MOTION: Record<Pose, string[]> = {
  hello: ["ddl-wave"],
  idle: [],
  thinking: [],
  found: ["ddl-cheer", "ddl-cheer2"],
  none: ["ddl-scratch"],
  copied: ["ddl-pop"],
  sleeping: [],
};

// Mouth shapes, without repeats (hello and copied share the same smile).
const MOUTHS = POSE_NAMES.map((p) => POSES[p].mouth).filter((m, i, all) => all.findIndex((o) => o.d === m.d) === i);

const round = { strokeLinecap: "round", strokeLinejoin: "round" } as const;

// --- reduced motion -------------------------------------------------------

const RM_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(RM_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(RM_QUERY).matches,
    () => false,
  );
}

// --- pointer: one window listener for every Doodlino on the page ----------

type PointerFn = (x: number, y: number) => void;
const pointerSubs = new Set<PointerFn>();
let pointerFrame = 0;
let pointerX = 0;
let pointerY = 0;

function onPointerMove(e: PointerEvent) {
  pointerX = e.clientX;
  pointerY = e.clientY;
  if (pointerFrame) return;
  pointerFrame = requestAnimationFrame(() => {
    pointerFrame = 0;
    pointerSubs.forEach((fn) => fn(pointerX, pointerY));
  });
}

function watchPointer(fn: PointerFn) {
  if (pointerSubs.size === 0) window.addEventListener("pointermove", onPointerMove, { passive: true });
  pointerSubs.add(fn);
  return () => {
    pointerSubs.delete(fn);
    if (pointerSubs.size === 0) {
      window.removeEventListener("pointermove", onPointerMove);
      if (pointerFrame) cancelAnimationFrame(pointerFrame);
      pointerFrame = 0;
    }
  };
}

// --- the character ---------------------------------------------------------

export function Doodlino({
  pose = "hello",
  size = 120,
  track = false,
  className,
  title,
}: {
  pose?: Pose;
  size?: number;
  track?: boolean;
  className?: string;
  title?: string;
}) {
  const shape = POSES[pose] ?? POSES.hello;
  const reduced = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const pupilsRef = useRef<SVGGElement>(null);
  const [blink, setBlink] = useState(false);

  const asleep = !!shape.closed;
  const [lookX, lookY] = shape.look;
  const follows = track && !reduced && !asleep && pose !== "thinking";

  // Pupils: rest where the pose looks, or follow the pointer.
  useEffect(() => {
    const pupils = pupilsRef.current;
    if (!pupils) return;
    pupils.style.transform = `translate(${lookX}px,${lookY}px)`;
    if (!follows) return;
    return watchPointer((x, y) => {
      const svg = svgRef.current;
      if (!svg) return;
      const box = svg.getBoundingClientRect();
      if (!box.width) return;
      const unit = box.width / VIEW;
      const dx = x - (box.left + BODY.cx * unit);
      const dy = y - (box.top + EYES[0].cy * unit);
      const far = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, far / (box.width * 0.9)) * PUPIL_TRAVEL;
      pupils.style.transform = `translate(${((dx / far) * reach).toFixed(2)}px,${((dy / far) * reach).toFixed(2)}px)`;
    });
  }, [follows, lookX, lookY]);

  // Blink now and then (every 3 to 6 seconds).
  useEffect(() => {
    if (reduced || asleep) return;
    let timer: ReturnType<typeof setTimeout>;
    const wait = () => {
      timer = setTimeout(() => {
        setBlink(true);
        timer = setTimeout(() => {
          setBlink(false);
          wait();
        }, 130);
      }, 3000 + Math.random() * 3000);
    };
    wait();
    return () => {
      clearTimeout(timer);
      setBlink(false);
    };
  }, [reduced, asleep]);

  const scribbleMotion = pose === "thinking" ? " ddl-spin" : asleep ? " ddl-snooze" : "";

  return (
    <>
      <style href="ddl-doodlino" precedence="default">
        {CSS}
      </style>
      <svg
        ref={svgRef}
        width={size}
        height={size}
        viewBox={`0 0 ${VIEW} ${VIEW}`}
        className={className ? `ddl-root ${className}` : "ddl-root"}
        role={title ? "img" : undefined}
        aria-label={title}
        aria-hidden={title ? undefined : true}
        focusable="false"
        data-pose={pose}
        fill="none"
      >
        <path d={LEGS_D} stroke={INK} strokeWidth={LIMB_WIDTH} {...round} />

        <g className={`ddl-scribble${scribbleMotion}`}>
          <circle cx={CORE.cx} cy={CORE.cy} r={CORE.r} fill={INK} />
          <path d={SCRIBBLE_D} stroke={INK} strokeWidth={SCRIBBLE_WIDTH} {...round} />
        </g>

        {POSE_NAMES.map((name) =>
          POSES[name].arms.map((arm, i) => {
            const on = name === pose;
            return (
              <g key={`${name}${i}`} className={on ? "ddl-fade" : "ddl-fade ddl-off"}>
                <g className={on ? ARM_MOTION[name][i] : undefined} style={{ transformOrigin: `${arm.pivot[0]}px ${arm.pivot[1]}px` }}>
                  <path d={arm.d} stroke={INK} strokeWidth={LIMB_WIDTH} {...round} />
                  {arm.hand ? <path d={arm.hand.d} stroke={INK} strokeWidth={arm.hand.width} {...round} /> : null}
                </g>
              </g>
            );
          }),
        )}

        <g className={asleep ? "ddl-fade" : "ddl-fade ddl-off"}>
          {ZZ.map((d, i) => (
            <path key={d} d={d} className={asleep ? (i ? "ddl-z ddl-z2" : "ddl-z") : undefined} stroke={INK} strokeWidth={3} {...round} />
          ))}
        </g>

        <g className={asleep ? "ddl-fade ddl-off" : "ddl-fade"}>
          <g className={blink ? "ddl-eyes ddl-blink" : "ddl-eyes"}>
            {EYES.map((e) => (
              <circle key={e.cx} cx={e.cx} cy={e.cy} r={EYE_R} fill={EYE} stroke={INK} strokeWidth={EYE_RING} />
            ))}
            <g ref={pupilsRef} className="ddl-pupils" style={{ transform: `translate(${lookX}px,${lookY}px)` }}>
              {EYES.map((e) => (
                <circle key={e.cx} cx={e.cx} cy={e.cy} r={PUPIL_R} fill={INK} />
              ))}
            </g>
          </g>
        </g>
        <path d={EYES_CLOSED_D} className={asleep ? "ddl-fade" : "ddl-fade ddl-off"} stroke={EYE} strokeWidth={MOUTH_WIDTH} {...round} />

        {MOUTHS.map((m) => (
          <path
            key={m.d}
            d={m.d}
            className={m.d === shape.mouth.d ? "ddl-fade" : "ddl-fade ddl-off"}
            fill={m.fill ? EYE : "none"}
            stroke={EYE}
            strokeWidth={MOUTH_WIDTH}
            {...round}
          />
        ))}
      </svg>
    </>
  );
}

/** Just the face (scribble, eyes, smile): for the logo, the menu marker and the round chat button. With `blink` the eyes close now and then (CSS only). */
export function DoodlinoFace({ size = 28, className, blink = false }: { size?: number; className?: string; blink?: boolean }) {
  const { mouth, look } = POSES.hello;
  return (
    <svg width={size} height={size} viewBox={FACE_VIEWBOX} className={className} aria-hidden focusable="false" fill="none">
      <circle cx={CORE.cx} cy={CORE.cy} r={CORE.r} fill={INK} />
      <path d={SCRIBBLE_D} stroke={INK} strokeWidth={SCRIBBLE_WIDTH} {...round} />
      <g className={blink ? "face-blink" : undefined}>
        {EYES.map((e) => (
          <circle key={e.cx} cx={e.cx} cy={e.cy} r={EYE_R} fill={EYE} stroke={INK} strokeWidth={EYE_RING} />
        ))}
        {EYES.map((e) => (
          <circle key={`p${e.cx}`} cx={e.cx + look[0]} cy={e.cy + look[1]} r={PUPIL_R} fill={INK} />
        ))}
      </g>
      <path d={mouth.d} stroke={EYE} strokeWidth={MOUTH_WIDTH} {...round} />
    </svg>
  );
}
