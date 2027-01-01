"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Maximize, Minimize, Pause, Play, RotateCcw, RotateCw, Volume1, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export interface GlassDeckVideoPlayerProps {
  /** Video file URL. Without it the player runs a silent preview clock over the poster. */
  src?: string;
  poster?: string;
  title?: string;
  subtitle?: string;
  /** Length in seconds used by the preview clock when no src is given. */
  previewDuration?: number;
  /** Seconds jumped by the arrow keys and skip buttons. */
  seekStep?: number;
  className?: string;
}

type Flash = { id: number; kind: "play" | "pause" | "back" | "forward" | "mute" | "volume" };

function formatTime(s: number) {
  if (!Number.isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, "0")}`;
}

const btn =
  "grid size-9 shrink-0 place-items-center rounded-full text-white/90 transition hover:bg-white/15 hover:text-white focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:outline-none";

export default function GlassDeckVideoPlayer({
  src,
  poster = "https://picsum.photos/seed/northern/1280/720",
  title = "Chasing the Northern Lights",
  subtitle = "Episode 3 · Tromsø after midnight",
  previewDuration = 154,
  seekStep = 5,
  className,
}: GlassDeckVideoPlayerProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hideTimer = useRef<number | undefined>(undefined);
  const reduce = useReducedMotion();

  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(src ? 0 : previewDuration);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [awake, setAwake] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [flash, setFlash] = useState<Flash | null>(null);

  const showControls = !playing || awake;
  const currentRef = useRef(0);
  useEffect(() => {
    currentRef.current = current;
  }, [current]);

  const ping = useCallback(() => {
    setAwake(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setAwake(false), 2600);
  }, []);

  const pop = (kind: Flash["kind"]) => setFlash({ id: Date.now(), kind });

  // Real video events.
  useEffect(() => {
    const v = videoRef.current;
    if (!src || !v) return;
    const onTime = () => setCurrent(v.currentTime);
    const onMeta = () => setDuration(v.duration || 0);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    v.addEventListener("timeupdate", onTime);
    v.addEventListener("loadedmetadata", onMeta);
    v.addEventListener("durationchange", onMeta);
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);
    v.addEventListener("ended", onPause);
    return () => {
      v.removeEventListener("timeupdate", onTime);
      v.removeEventListener("loadedmetadata", onMeta);
      v.removeEventListener("durationchange", onMeta);
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("ended", onPause);
    };
  }, [src]);

  // Preview clock when there is no video file.
  useEffect(() => {
    if (src || !playing) return;
    let raf = 0;
    let last = performance.now();
    let pos = currentRef.current >= duration ? 0 : currentRef.current;
    const tick = (now: number) => {
      pos = Math.min(pos + (now - last) / 1000, duration);
      last = now;
      setCurrent(pos);
      if (pos >= duration) {
        setPlaying(false);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [src, playing, duration]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.volume = volume;
    v.muted = muted;
  }, [volume, muted]);

  useEffect(() => {
    const onFs = () => setFullscreen(document.fullscreenElement === rootRef.current);
    document.addEventListener("fullscreenchange", onFs);
    return () => {
      document.removeEventListener("fullscreenchange", onFs);
      window.clearTimeout(hideTimer.current);
    };
  }, []);

  const togglePlay = () => {
    const v = videoRef.current;
    const willPlay = !playing;
    if (src && v) {
      if (willPlay) void v.play().catch(() => setPlaying(false));
      else v.pause();
    } else {
      if (willPlay && current >= duration) setCurrent(0);
      setPlaying(willPlay);
    }
    pop(willPlay ? "play" : "pause");
    ping();
  };

  const seekTo = (t: number) => {
    const next = Math.min(Math.max(t, 0), duration || 0);
    setCurrent(next);
    if (src && videoRef.current) videoRef.current.currentTime = next;
    ping();
  };

  const skip = (dir: 1 | -1) => {
    seekTo(current + dir * seekStep);
    pop(dir === 1 ? "forward" : "back");
  };

  const changeVolume = (v: number) => {
    const next = Math.min(Math.max(v, 0), 1);
    setVolume(next);
    setMuted(next === 0);
    ping();
  };

  const toggleMute = () => {
    setMuted((m) => !m);
    pop("mute");
    ping();
  };

  const toggleFullscreen = () => {
    const el = rootRef.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.().catch(() => undefined);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const t = e.target as HTMLElement;
    const inRange = t.tagName === "INPUT";
    const onButton = t.tagName === "BUTTON";
    switch (e.key) {
      case " ":
      case "k":
      case "K":
        if (onButton && e.key === " ") return;
        e.preventDefault();
        togglePlay();
        break;
      case "ArrowRight":
        if (inRange) return;
        e.preventDefault();
        skip(1);
        break;
      case "ArrowLeft":
        if (inRange) return;
        e.preventDefault();
        skip(-1);
        break;
      case "ArrowUp":
        if (inRange) return;
        e.preventDefault();
        changeVolume((muted ? 0 : volume) + 0.1);
        pop("volume");
        break;
      case "ArrowDown":
        if (inRange) return;
        e.preventDefault();
        changeVolume((muted ? 0 : volume) - 0.1);
        pop("volume");
        break;
      case "m":
      case "M":
        toggleMute();
        break;
      case "f":
      case "F":
        toggleFullscreen();
        break;
      default:
        return;
    }
  };

  const level = muted ? 0 : volume;
  const VolumeIcon = level === 0 ? VolumeX : level < 0.5 ? Volume1 : Volume2;
  const progress = duration ? (current / duration) * 100 : 0;
  const FlashIcon = flash
    ? { play: Play, pause: Pause, back: RotateCcw, forward: RotateCw, mute: level === 0 ? VolumeX : Volume2, volume: VolumeIcon }[flash.kind]
    : null;

  return (
    <div className={cn("mx-auto w-full max-w-4xl", className)}>
      <div
        ref={rootRef}
        role="region"
        aria-label={`Video player: ${title}`}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerMove={ping}
        onPointerLeave={() => playing && setAwake(false)}
        className={cn(
          "group/player relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-2xl shadow-black/20 ring-1 ring-border select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
          fullscreen && "rounded-none",
          playing && !showControls && "cursor-none",
        )}
      >
        {src ? (
          <video ref={videoRef} src={src} poster={poster} playsInline preload="metadata" className="absolute inset-0 size-full object-cover" onClick={togglePlay} />
        ) : (
          <motion.img
            src={poster}
            alt=""
            width={1280}
            height={720}
            onClick={togglePlay}
            className="absolute inset-0 size-full object-cover"
            animate={reduce ? undefined : { scale: playing ? 1.08 : 1 }}
            transition={{ duration: playing ? 12 : 0.8, ease: "linear" }}
          />
        )}

        {/* Shade */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/40"
          animate={{ opacity: showControls ? 1 : 0 }}
          transition={{ duration: reduce ? 0 : 0.35 }}
        />

        {/* Title */}
        <motion.div
          className="pointer-events-none absolute inset-x-0 top-0 p-4 sm:p-6"
          animate={{ opacity: showControls ? 1 : 0, y: showControls || reduce ? 0 : -10 }}
          transition={{ duration: reduce ? 0 : 0.35 }}
        >
          <p className="text-sm font-semibold text-white sm:text-base">{title}</p>
          <p className="mt-0.5 text-xs text-white/70 sm:text-sm">{subtitle}</p>
        </motion.div>

        {/* Big centre button */}
        <AnimatePresence>
          {!playing && (
            <motion.button
              type="button"
              aria-label="Play video"
              onClick={togglePlay}
              initial={reduce ? false : { opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.3 }}
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
              whileHover={reduce ? undefined : { scale: 1.06 }}
              whileTap={reduce ? undefined : { scale: 0.94 }}
              className="absolute top-1/2 left-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-white/15 text-white shadow-xl backdrop-blur-md focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none sm:size-20"
            >
              <Play className="ml-1 size-7 fill-current sm:size-8" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Keyboard / click feedback */}
        <AnimatePresence>
          {flash && FlashIcon && playing && (
            <motion.span
              key={flash.id}
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-1/2 grid size-16 place-items-center rounded-full bg-black/45 text-white backdrop-blur-sm"
              style={{ x: "-50%", y: "-50%" }}
              initial={{ opacity: 0.9, scale: 0.8 }}
              animate={{ opacity: 0, scale: reduce ? 0.8 : 1.35 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              onAnimationComplete={() => setFlash((f) => (f?.id === flash.id ? null : f))}
            >
              <FlashIcon className="size-7" />
            </motion.span>
          )}
        </AnimatePresence>

        {/* Control deck */}
        <motion.div
          className="absolute inset-x-2 bottom-2 sm:inset-x-4 sm:bottom-4"
          animate={{ opacity: showControls ? 1 : 0, y: showControls || reduce ? 0 : 16 }}
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 30 }}
          style={{ pointerEvents: showControls ? "auto" : "none" }}
        >
          <div className="rounded-xl border border-white/15 bg-black/35 px-3 pt-2 pb-1.5 shadow-lg backdrop-blur-xl sm:px-4">
            {/* Seek bar */}
            <div className="group/seek relative flex h-5 items-center">
              <div className="h-1 w-full overflow-hidden rounded-full bg-white/25 transition-[height] group-hover/seek:h-1.5">
                <div className="h-full rounded-full bg-white" style={{ width: `${progress}%` }} />
              </div>
              <span
                aria-hidden
                className="pointer-events-none absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 scale-0 rounded-full bg-white shadow transition-transform group-hover/seek:scale-100 group-focus-within/seek:scale-100"
                style={{ left: `${progress}%` }}
              />
              <input
                type="range"
                min={0}
                max={duration || 0}
                step={0.1}
                value={current}
                onChange={(e) => seekTo(Number(e.target.value))}
                aria-label="Seek"
                aria-valuetext={`${formatTime(current)} of ${formatTime(duration)}`}
                className="peer absolute inset-0 w-full cursor-pointer opacity-0"
              />
              <span aria-hidden className="pointer-events-none absolute -inset-x-1 inset-y-0 rounded-md ring-white/70 peer-focus-visible:ring-2" />
            </div>

            <div className="flex items-center gap-1 sm:gap-2">
              <button type="button" className={btn} onClick={togglePlay} aria-label={playing ? "Pause" : "Play"}>
                {playing ? <Pause className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}
              </button>
              <button type="button" className={cn(btn, "hidden sm:grid")} onClick={() => skip(-1)} aria-label={`Back ${seekStep} seconds`}>
                <RotateCcw className="size-4" />
              </button>
              <button type="button" className={cn(btn, "hidden sm:grid")} onClick={() => skip(1)} aria-label={`Forward ${seekStep} seconds`}>
                <RotateCw className="size-4" />
              </button>

              <div className="group/vol flex items-center">
                <button type="button" className={btn} onClick={toggleMute} aria-label={muted ? "Unmute" : "Mute"}>
                  <VolumeIcon className="size-4" />
                </button>
                <div className="relative flex h-5 w-16 items-center sm:w-0 sm:overflow-hidden sm:transition-[width] sm:duration-300 sm:group-focus-within/vol:w-20 sm:group-hover/vol:w-20">
                  <div className="mx-1 h-1 w-full overflow-hidden rounded-full bg-white/25">
                    <div className="h-full bg-white" style={{ width: `${level * 100}%` }} />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={level}
                    onChange={(e) => changeVolume(Number(e.target.value))}
                    aria-label="Volume"
                    aria-valuetext={`${Math.round(level * 100)}%`}
                    className="absolute inset-0 w-full cursor-pointer opacity-0"
                  />
                </div>
              </div>

              <span className="ml-1 text-xs font-medium text-white/85 tabular-nums">
                {formatTime(current)} <span className="text-white/50">/ {formatTime(duration)}</span>
              </span>

              <button type="button" className={cn(btn, "ml-auto")} onClick={toggleFullscreen} aria-label={fullscreen ? "Exit full screen" : "Full screen"}>
                {fullscreen ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px]">Space</kbd> play ·{" "}
        <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px]">←</kbd>
        <kbd className="ml-0.5 rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px]">→</kbd> seek ·{" "}
        <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px]">↑</kbd>
        <kbd className="ml-0.5 rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px]">↓</kbd> volume ·{" "}
        <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px]">M</kbd> mute ·{" "}
        <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px]">F</kbd> full screen
      </p>
    </div>
  );
}
