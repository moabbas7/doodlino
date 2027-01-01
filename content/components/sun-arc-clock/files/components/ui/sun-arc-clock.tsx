"use client";

import { useId, useState, useSyncExternalStore, type PointerEvent } from "react";
import { cn } from "@/lib/utils";

export interface SunArcClockProps {
  place: string;
  /** "Europe/Lisbon" */
  timeZone: string;
  latitude: number;
  longitude: number;
  /** 24 hour clock or am and pm. */
  hour12?: boolean;
  className?: string;
}

const W = 360, SKYLINE = 118, RAD = Math.PI / 180;
const second = {
  subscribe: (tell: () => void) => {
    const t = window.setInterval(tell, 1000);
    return () => window.clearInterval(t);
  },
  now: () => Math.floor(Date.now() / 1000),
  server: () => 0,
};

/** Where the sun is that day at that place, from the usual almanac formulas. Good to a minute or two. */
function sunDay(date: Date, timeZone: string, lat: number, lon: number) {
  const part = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(date).map((p) => [p.type, +p.value]));
  const local = part.hour * 60 + part.minute;
  const midnight = Date.UTC(part.year, part.month - 1, part.day);
  const ahead = Math.round((midnight + local * 60000 - Math.floor(date.getTime() / 60000) * 60000) / 60000);
  const turn = ((2 * Math.PI) / 365) * ((midnight - Date.UTC(part.year, 0, 1)) / 86400000);
  const tilt = 0.006918 - 0.399912 * Math.cos(turn) + 0.070257 * Math.sin(turn) - 0.006758 * Math.cos(2 * turn) + 0.000907 * Math.sin(2 * turn);
  const drift = 229.18 * (0.000075 + 0.001868 * Math.cos(turn) - 0.032077 * Math.sin(turn) - 0.014615 * Math.cos(2 * turn) - 0.040849 * Math.sin(2 * turn));
  const noon = 720 - 4 * lon - drift + ahead;
  const height = (min: number) => Math.asin(Math.sin(lat * RAD) * Math.sin(tilt) + Math.cos(lat * RAD) * Math.cos(tilt) * Math.cos(((min - noon) / 4) * RAD)) / RAD;
  const half = Math.cos(90.833 * RAD) / (Math.cos(lat * RAD) * Math.cos(tilt)) - Math.tan(lat * RAD) * Math.tan(tilt);
  // Near the poles there are days without a sunrise.
  const span = Math.abs(half) > 1 ? null : (Math.acos(half) / RAD) * 4;
  return { local, height, rise: span === null ? null : noon - span, set: span === null ? null : noon + span };
}
const words = (min: number) => {
  const m = Math.max(0, Math.round(min)), h = Math.floor(m / 60);
  return h ? `${h} h ${m % 60} min` : `${m} min`;
};
const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(" ")})`;
/** The sky for a height of the sun in degrees: night, dusk, day. */
const SKY: [number, number[], number[]][] = [[-18, [13, 19, 43], [33, 40, 82]], [-5, [44, 52, 105], [196, 112, 112]], [4, [104, 146, 196], [248, 196, 140]], [16, [74, 148, 214], [186, 222, 240]], [60, [48, 128, 208], [160, 212, 242]]];
function sky(deg: number) {
  const i = Math.min(SKY.length - 2, Math.max(0, SKY.findLastIndex((s) => s[0] <= deg)));
  const [a, b] = [SKY[i], SKY[i + 1]];
  const t = Math.min(1, Math.max(0, (deg - a[0]) / (b[0] - a[0])));
  return `linear-gradient(${mix(a[1], b[1], t)}, ${mix(a[2], b[2], t)})`;
}

/**
 * The time in a place, told by its sun: the curve is the real path of the sun there today, and the
 * sky has the colour it should have now. Slide along the curve to see any other hour.
 */
export default function SunArcClock({ place, timeZone, latitude, longitude, hour12 = false, className }: SunArcClockProps) {
  const id = `sun-${useId().replace(/[^\w-]/g, "")}`;
  const now = useSyncExternalStore(second.subscribe, second.now, second.server);
  const [look, setLook] = useState<number | null>(null);
  const day = sunDay(new Date(now * 1000), timeZone, latitude, longitude);
  const min = look ?? day.local;
  const high = day.height(min);
  // Below the horizon the curve is flatter, so that even a deep winter night stays in the picture.
  const y = (m: number) => SKYLINE - day.height(m) * (day.height(m) > 0 ? 1.25 : 0.5);
  const x = (min / 1440) * W;
  const show = (m: number) => {
    const all = ((Math.round(m) % 1440) + 1440) % 1440, h = Math.floor(all / 60);
    return `${hour12 ? h % 12 || 12 : String(h).padStart(2, "0")}:${String(all % 60).padStart(2, "0")}${hour12 ? (h < 12 ? " am" : " pm") : ""}`;
  };
  const curve = "M" + Array.from({ length: 49 }, (_, i) => `${(i * W) / 48} ${y(i * 30).toFixed(1)}`).join("L");
  const { rise, set } = day;
  const says =
    rise === null || set === null
      ? high > 0 ? "The sun does not set today" : "The sun does not rise today"
      : min < rise ? `Sun rises in ${words(rise - min)}` : min < set ? `Sun sets in ${words(set - min)}` : `Sun set ${words(min - set)} ago`;

  const slide = (e: PointerEvent<HTMLInputElement>) => e.pointerType === "mouse" && setLook(null);

  return (
    <figure className={cn("relative isolate overflow-hidden rounded-3xl text-white", !now && "opacity-0", className)} style={{ background: now ? sky(high) : undefined }}>
      <div className="flex items-start justify-between gap-3 px-6 pt-5">
        <figcaption className="text-lg font-semibold [text-shadow:0_1px_8px_rgb(0_0_0/0.35)]">{place}</figcaption>
        {rise !== null && set !== null && <span className="min-w-0 truncate text-sm tabular-nums [text-shadow:0_1px_6px_rgb(0_0_0/0.45)]">{words(set - rise)} of sun</span>}
      </div>
      <p className="px-6 text-6xl font-semibold leading-tight tracking-tight tabular-nums [text-shadow:0_2px_16px_rgb(0_0_0/0.3)]" suppressHydrationWarning>
        <time>{show(min)}</time>
      </p>
      <p className="px-6 font-medium [text-shadow:0_1px_6px_rgb(0_0_0/0.45)]">{look === null ? says : `The sun at ${show(min)}`}</p>
      <div className="relative mt-1">
        <svg viewBox={`0 0 ${W} 190`} className="block w-full" aria-hidden="true">
          <defs>
            <radialGradient id={`${id}-halo`}>
              <stop stopColor="#fff" stopOpacity="0.75" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path d={curve} fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="2" />
          {high > -6 && <circle cx={x} cy={y(min)} r="34" fill={`url(#${id}-halo)`} />}
          <circle cx={x} cy={y(min)} r={high > -1 ? 10 : 7} fill={high > -1 ? "#fff6d8" : "#c6cdec"} stroke="#fff" strokeWidth="2" />
          <path d={`M0 ${SKYLINE}C40 ${SKYLINE - 7} 74 ${SKYLINE + 3} 118 ${SKYLINE - 3}S214 ${SKYLINE + 5} 260 ${SKYLINE - 2} 330 ${SKYLINE - 6} ${W} ${SKYLINE}V190H0Z`} fill="#0d1530" fillOpacity="0.62" />
          {high <= -1 && <circle cx={x} cy={y(min)} r="7" fill="#c6cdec" />}
          {rise !== null && set !== null && (
            <g fill="#fff" fontSize="12" textAnchor="middle" className="tabular-nums">
              {[rise, set].map((m, i) => (
                <g key={i}>
                  <path d={`M${(m / 1440) * W} ${SKYLINE}V168`} stroke="#fff" strokeOpacity="0.6" strokeWidth="1.5" strokeDasharray="0.1 4" strokeLinecap="round" />
                  <text x={(m / 1440) * W} y={183}>{show(m)}</text>
                </g>
              ))}
            </g>
          )}
        </svg>
        <input
          type="range"
          min={0}
          max={1439}
          step={5}
          value={min}
          aria-label={`Hour of the day in ${place}`}
          aria-valuetext={show(min)}
          onChange={(e) => setLook(+e.target.value)}
          onPointerUp={slide}
          onBlur={() => setLook(null)}
          className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
        />
      </div>
    </figure>
  );
}
