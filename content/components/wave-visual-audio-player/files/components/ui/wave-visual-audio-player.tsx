"use client";

import { Pause, Play, Rewind, FastForward, Volume1, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export interface WaveVisualAudioPlayerProps {
  /** Audio file URL. Without it the player runs a silent preview clock of `duration` seconds. */
  src?: string;
  title?: string;
  artist?: string;
  /** Cover image URL. */
  cover?: string;
  /** Length in seconds used before metadata loads, or for the silent preview. */
  duration?: number;
  /** Initial volume from 0 to 1. */
  defaultVolume?: number;
  /** Seconds moved by the arrow keys and skip buttons. */
  skipSeconds?: number;
  className?: string;
}

function formatTime(t: number) {
  if (!Number.isFinite(t) || t < 0) t = 0;
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Layered sine waves drawn on a canvas; they swell while playing and settle when paused. */
function WaveCanvas({ active, level }: { active: boolean; level: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({ active, level });

  useEffect(() => {
    stateRef.current = { active, level };
  }, [active, level]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let amp = 0.15;
    let phase = 0;
    let color = "rgb(99 102 241)";

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      color = getComputedStyle(canvas).color || color;
    };

    const draw = () => {
      const { active: on, level: lv } = stateRef.current;
      const target = on ? 0.35 + lv * 0.65 : 0.12;
      amp += (target - amp) * 0.05;
      if (on && !reduce) phase += 0.025;
      ctx.clearRect(0, 0, w, h);
      const layers = 4;
      for (let l = 0; l < layers; l++) {
        const k = l / layers;
        ctx.beginPath();
        const base = h * (0.55 + k * 0.1);
        const height = h * 0.22 * amp * (1 - k * 0.35);
        for (let x = 0; x <= w; x += 6) {
          const t = x / w;
          const y =
            base +
            Math.sin(t * Math.PI * (2 + l) + phase * (1 + l * 0.35) + l) * height +
            Math.sin(t * Math.PI * 7 - phase * 1.7 + l * 2) * height * 0.25;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.globalAlpha = 0.1 + (1 - k) * 0.12;
        ctx.fillStyle = color;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 size-full text-primary" />;
}

/** A compact music player over an animated wave background, with seek, volume and keyboard shortcuts. */
export default function WaveVisualAudioPlayer({
  src,
  title = "Low Tide Signals",
  artist = "Marlow & The Quiet Hours",
  cover = "https://picsum.photos/seed/lowtide/400/400",
  duration: durationProp = 214,
  defaultVolume = 0.8,
  skipSeconds = 5,
  className,
}: WaveVisualAudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const seekId = useId();
  const volId = useId();
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [loadedDuration, setLoadedDuration] = useState<number | null>(null);
  const [volume, setVolume] = useState(defaultVolume);
  const [muted, setMuted] = useState(false);
  const duration = loadedDuration ?? durationProp;
  const currentRef = useRef(0);

  useEffect(() => {
    currentRef.current = current;
  }, [current]);

  // Silent preview clock when no src is given.
  useEffect(() => {
    if (src || !playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const next = currentRef.current + dt;
      currentRef.current = next;
      if (next >= durationProp) {
        setCurrent(durationProp);
        setPlaying(false);
        return;
      }
      setCurrent(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [src, playing, durationProp]);

  // Keep the real element's volume in sync.
  useEffect(() => {
    const a = audioRef.current;
    if (a) a.volume = muted ? 0 : volume;
  }, [volume, muted]);

  const play = useCallback(() => {
    const a = audioRef.current;
    if (src && a) {
      a.play().catch(() => setPlaying(false));
    } else {
      setCurrent((c) => (c >= durationProp ? 0 : c));
      setPlaying(true);
    }
  }, [src, durationProp]);

  const pause = useCallback(() => {
    const a = audioRef.current;
    if (src && a) a.pause();
    else setPlaying(false);
  }, [src]);

  const toggle = () => (playing ? pause() : play());

  const seek = (t: number) => {
    const next = clamp(t, 0, duration);
    const a = audioRef.current;
    if (src && a) a.currentTime = next;
    setCurrent(next);
  };

  const changeVolume = (v: number) => {
    setVolume(clamp(v, 0, 1));
    setMuted(false);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const tag = (e.target as HTMLElement).tagName;
    const inRange = tag === "INPUT";
    if (e.key === " " || e.key === "k") {
      if (tag === "BUTTON" && e.key === " ") return; // buttons handle Space themselves
      e.preventDefault();
      toggle();
    } else if (!inRange && e.key === "ArrowRight") {
      e.preventDefault();
      seek(current + skipSeconds);
    } else if (!inRange && e.key === "ArrowLeft") {
      e.preventDefault();
      seek(current - skipSeconds);
    } else if (!inRange && e.key === "ArrowUp") {
      e.preventDefault();
      changeVolume(volume + 0.1);
    } else if (!inRange && e.key === "ArrowDown") {
      e.preventDefault();
      changeVolume(volume - 0.1);
    } else if (e.key === "m") {
      setMuted((m) => !m);
    }
  };

  const effectiveVolume = muted ? 0 : volume;
  const progress = duration ? (current / duration) * 100 : 0;
  const VolumeIcon = effectiveVolume === 0 ? VolumeX : effectiveVolume < 0.5 ? Volume1 : Volume2;

  return (
    <div
      role="region"
      aria-label={`Audio player: ${title} by ${artist}`}
      tabIndex={0}
      onKeyDown={onKeyDown}
      className={cn(
        "relative isolate w-full max-w-md overflow-hidden rounded-3xl border border-border bg-card p-5 text-card-foreground shadow-xl sm:p-6",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        className,
      )}
    >
      <WaveCanvas active={playing} level={effectiveVolume} />
      {src && (
        <audio
          ref={audioRef}
          src={src}
          preload="metadata"
          onLoadedMetadata={(e) => setLoadedDuration(e.currentTarget.duration)}
          onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
        />
      )}

      <div className="relative flex items-center gap-4">
        <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-muted shadow-md sm:size-24">
          <img
            src={cover}
            alt={`Cover art for ${title}`}
            width={96}
            height={96}
            className={cn(
              "size-full object-cover transition-transform duration-700 motion-reduce:transition-none",
              playing && "scale-105",
            )}
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium tracking-wide text-primary uppercase">{playing ? "Now playing" : "Paused"}</p>
          <h3 className="mt-1 truncate text-lg font-semibold">{title}</h3>
          <p className="truncate text-sm text-muted-foreground">{artist}</p>
        </div>
      </div>

      <div className="relative mt-6">
        <label className="sr-only" htmlFor={seekId}>
          Seek
        </label>
        <input
          id={seekId}
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={current}
          onChange={(e) => seek(Number(e.target.value))}
          aria-valuetext={`${formatTime(current)} of ${formatTime(duration)}`}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-muted accent-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-moz-range-thumb]:size-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-primary [&::-webkit-slider-thumb]:size-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:shadow"
          style={{
            background: `linear-gradient(to right, var(--primary) ${progress}%, var(--muted) ${progress}%)`,
          }}
        />
        <div className="mt-2 flex justify-between text-xs text-muted-foreground tabular-nums">
          <span>{formatTime(current)}</span>
          <span>-{formatTime(duration - current)}</span>
        </div>
      </div>

      <div className="relative mt-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => seek(current - skipSeconds)}
            aria-label={`Back ${skipSeconds} seconds`}
            className="inline-flex size-10 items-center justify-center rounded-full text-foreground transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <Rewind className="size-4" />
          </button>
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pause" : "Play"}
            aria-pressed={playing}
            className="inline-flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition hover:scale-105 active:scale-95 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none motion-reduce:transition-none"
          >
            {playing ? <Pause className="size-5 fill-current" /> : <Play className="ml-0.5 size-5 fill-current" />}
          </button>
          <button
            type="button"
            onClick={() => seek(current + skipSeconds)}
            aria-label={`Forward ${skipSeconds} seconds`}
            className="inline-flex size-10 items-center justify-center rounded-full text-foreground transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <FastForward className="size-4" />
          </button>
        </div>

        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Unmute" : "Mute"}
            aria-pressed={muted}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <VolumeIcon className="size-4" />
          </button>
          <label className="sr-only" htmlFor={volId}>
            Volume
          </label>
          <input
            id={volId}
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={effectiveVolume}
            onChange={(e) => changeVolume(Number(e.target.value))}
            aria-valuetext={`${Math.round(effectiveVolume * 100)}%`}
            className="h-1 w-16 cursor-pointer appearance-none rounded-full bg-muted accent-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:w-24 [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-foreground [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-foreground"
            style={{
              background: `linear-gradient(to right, var(--foreground) ${effectiveVolume * 100}%, var(--muted) ${effectiveVolume * 100}%)`,
            }}
          />
        </div>
      </div>

      <p className="relative mt-5 hidden text-center text-[11px] text-muted-foreground sm:block">
        Space to play or pause, arrows to seek and change volume, M to mute
      </p>
    </div>
  );
}
