"use client";

import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Maximize, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";

export interface VideoChapter {
  /** Where the chapter starts, in seconds. */
  at: number;
  label: string;
}

export interface ChapterFilmstripPlayerProps {
  src: string;
  /** A picture for the thumbnail. Without one, the frame at `posterAt` is used. */
  poster?: string;
  /** Second of the film whose frame serves as the thumbnail. */
  posterAt?: number;
  title: string;
  subtitle?: string;
  chapters?: VideoChapter[];
  /** Length in seconds, shown until the file itself has told it. */
  duration: number;
  className?: string;
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

/**
 * A video thumbnail that turns into the player when it is pressed. The seek bar is cut into
 * chapters, and pointing at it shows the frame and the chapter that wait there.
 * Space plays, the arrow keys jump five seconds, M mutes.
 */
export default function ChapterFilmstripPlayer({ src, poster, posterAt = 0, title, subtitle, chapters = [], duration, className }: ChapterFilmstripPlayerProps) {
  const reduce = useReducedMotion();
  const id = useId();
  const video = useRef<HTMLVideoElement>(null);
  const peek = useRef<HTMLVideoElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(duration);
  const [point, setPoint] = useState<number | null>(null);

  const marks = chapters.length ? chapters : [{ at: 0, label: title }];
  const parts = marks.map((c, i) => ({ ...c, end: marks[i + 1]?.at ?? length }));
  const partAt = (t: number) => parts.findLast((p) => t >= p.at) ?? parts[0];

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    // Until now the film stood at the frame of its thumbnail.
    if (!started && !poster) v.currentTime = 0;
    setStarted(true);
    if (v.paused) void v.play().catch(() => setPlaying(false));
    else v.pause();
  };

  const seek = (t: number) => {
    const v = video.current;
    if (!v) return;
    const to = clamp(t, 0, length);
    v.currentTime = to;
    setTime(to);
    setStarted(true);
  };

  const mute = () => {
    if (video.current) video.current.muted = !muted;
    setMuted(!muted);
  };

  const onKey = (e: KeyboardEvent) => {
    const act: Record<string, () => void> = { " ": toggle, k: toggle, ArrowRight: () => seek(time + 5), ArrowLeft: () => seek(time - 5), m: mute };
    const run = act[e.key];
    if (!run || (e.key === " " && (e.target as HTMLElement).tagName === "BUTTON")) return;
    e.preventDefault();
    run();
  };

  const spot = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return clamp((e.clientX - r.left) / r.width, 0, 1);
  };
  const look = (ratio: number | null) => {
    setPoint(ratio);
    if (ratio !== null && peek.current) peek.current.currentTime = ratio * length;
  };

  return (
    <div
      ref={root}
      role="group"
      aria-label={`Video: ${title}`}
      onKeyDown={onKey}
      className={cn("group/player relative aspect-video w-full overflow-hidden rounded-2xl bg-black text-white shadow-2xl shadow-black/20", className)}
    >
      <video
        ref={video}
        src={poster ? src : `${src}#t=${posterAt}`}
        poster={poster}
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => started && setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => Number.isFinite(e.currentTarget.duration) && setLength(e.currentTarget.duration)}
        onClick={toggle}
        className={cn("absolute inset-0 size-full cursor-pointer object-cover transition-transform duration-700 ease-out motion-reduce:transform-none", !started && "group-hover/player:scale-[1.03]")}
      />

      <AnimatePresence>
        {!started && (
          <motion.button
            type="button"
            aria-label={`Play ${title}`}
            onClick={toggle}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.35 }}
            className="group/thumb absolute inset-0 text-left focus-visible:outline-none"
          >
            <span className="absolute inset-0 bg-linear-to-t from-black/75 via-black/10 to-transparent" />
            <span className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4 sm:inset-x-7 sm:bottom-7">
              <span className="grid gap-1">
                <span className="text-balance text-xl font-semibold leading-tight tracking-tight sm:text-3xl">{title}</span>
                {subtitle && <span className="text-sm text-white/75">{subtitle}</span>}
              </span>
              <span className="flex shrink-0 items-center gap-2 rounded-full bg-white py-2 pl-3 pr-4 text-sm font-semibold tabular-nums text-black transition-transform duration-300 group-hover/thumb:scale-105 group-focus-visible/thumb:ring-4 group-focus-visible/thumb:ring-white/50">
                <Play className="size-4 fill-current" aria-hidden="true" />
                {clock(length)}
              </span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <div
        aria-hidden={!started}
        className={cn(
          "absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 to-transparent px-4 pb-3 pt-16 transition-opacity duration-300 sm:px-5",
          !started && "pointer-events-none invisible opacity-0",
          started && playing && "opacity-0 focus-within:opacity-100 group-hover/player:opacity-100",
        )}
      >
        <div
          role="slider"
          tabIndex={started ? 0 : -1}
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={Math.round(length)}
          aria-valuenow={Math.round(time)}
          aria-valuetext={`${clock(time)}, ${partAt(time).label}`}
          aria-describedby={`${id}-keys`}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            seek(spot(e) * length);
          }}
          onPointerMove={(e) => {
            const r = spot(e);
            look(r);
            if (e.buttons === 1) seek(r * length);
          }}
          onPointerLeave={() => look(null)}
          className="relative flex h-6 cursor-pointer touch-none items-center gap-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          {parts.map((p) => {
            const span = Math.max(0.01, p.end - p.at);
            const here = point !== null && point * length >= p.at && point * length < p.end;
            return (
              <span key={p.at} style={{ flexGrow: span }} className={cn("relative basis-0 overflow-hidden rounded-full bg-white/30 transition-[height] duration-150", here ? "h-2" : "h-1")}>
                <span className="absolute inset-y-0 left-0 bg-white" style={{ width: `${clamp((time - p.at) / span, 0, 1) * 100}%` }} />
              </span>
            );
          })}
          <span
            aria-hidden="true"
            className={cn("pointer-events-none absolute bottom-8 w-36 -translate-x-1/2 transition-opacity duration-150 sm:w-44", point === null ? "opacity-0" : "opacity-100")}
            style={{ left: `clamp(4.5rem, ${(point ?? 0) * 100}%, calc(100% - 4.5rem))` }}
          >
            {started && <video ref={peek} src={src} muted playsInline preload="metadata" tabIndex={-1} className="aspect-video w-full rounded-lg object-cover ring-2 ring-white" />}
            <span className="mt-1.5 block truncate text-center text-xs font-medium">
              {partAt((point ?? 0) * length).label} <span className="tabular-nums text-white/70">{clock((point ?? 0) * length)}</span>
            </span>
          </span>
        </div>
        <div className="mt-1 flex items-center gap-1 text-sm">
          <button type="button" tabIndex={started ? 0 : -1} onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="grid size-9 place-items-center rounded-full hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
            {playing ? <Pause className="size-5 fill-current" aria-hidden="true" /> : <Play className="size-5 fill-current" aria-hidden="true" />}
          </button>
          <button type="button" tabIndex={started ? 0 : -1} onClick={mute} aria-pressed={muted} aria-label="Mute" className="grid size-9 place-items-center rounded-full hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
            {muted ? <VolumeX className="size-5" aria-hidden="true" /> : <Volume2 className="size-5" aria-hidden="true" />}
          </button>
          <span className="ml-1 tabular-nums">
            {clock(time)} <span className="text-white/60">/ {clock(length)}</span>
          </span>
          <span className="ml-3 hidden min-w-0 truncate text-white/80 sm:block">{partAt(time).label}</span>
          <button
            type="button"
            tabIndex={started ? 0 : -1}
            aria-label="Full screen"
            onClick={() => (document.fullscreenElement ? document.exitFullscreen() : root.current?.requestFullscreen?.())}
            className="ml-auto grid size-9 place-items-center rounded-full hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Maximize className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>
      <span id={`${id}-keys`} className="sr-only">
        Space plays and pauses, left and right arrows move five seconds, M mutes.
      </span>
    </div>
  );
}
