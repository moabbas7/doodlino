"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { AnimatePresence, Reorder, motion, useDragControls, useReducedMotion } from "motion/react";
import { GripVertical, Pause, Play, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PlaylistTrack {
  id: string;
  title: string;
  artist: string;
  /** Length in seconds. */
  length: number;
  /** Two colours for the drawn cover. */
  cover: [string, string];
}

export interface PlaylistSorterProps {
  title: string;
  tracks: PlaylistTrack[];
  defaultPlaying?: string;
  onReorder?: (tracks: PlaylistTrack[]) => void;
  className?: string;
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** A drawn record sleeve: every track gets another arrangement of the same three shapes. */
function Sleeve({ track, className }: { track: PlaylistTrack; className?: string }) {
  const n = [...track.id + track.title].reduce((a, c) => a + c.charCodeAt(0), 0);
  const [a, b] = track.cover;
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className={className}>
      <rect width="48" height="48" fill={a} />
      <g transform={`rotate(${(n % 4) * 90} 24 24)`} fill={b}>
        {n % 3 === 0 && <><circle cx="24" cy="24" r="15" /><circle cx="24" cy="24" r="6" fill={a} /></>}
        {n % 3 === 1 && <><path d="M0 48V24a24 24 0 0 1 24 24z" /><path d="M24 24V0a24 24 0 0 1 24 24z" /></>}
        {n % 3 === 2 && [6, 18, 30, 42].map((x, i) => <rect key={x} x={x - 3} y={8 + i * 6} width="6" height={40 - i * 6} />)}
      </g>
    </svg>
  );
}

function Bars({ still }: { still: boolean }) {
  return (
    <span aria-hidden="true" className="flex h-4 items-end gap-[3px]">
      {[0.55, 1, 0.7].map((h, i) => (
        <motion.span key={i} className="w-[3px] origin-bottom rounded-full bg-current" style={{ height: 16 }} initial={{ scaleY: h }} animate={still ? { scaleY: h } : { scaleY: [h, 0.25, 0.9, 0.4, h] }} transition={still ? undefined : { duration: 1 + i * 0.22, repeat: Infinity, ease: "easeInOut" }} />
      ))}
    </span>
  );
}

interface RowProps {
  track: PlaylistTrack;
  index: number;
  total: number;
  on: boolean;
  onPlay: () => void;
  onRemove: () => void;
  onMove: (by: number) => void;
  onDrop: () => void;
  help: string;
}

function Row({ track, index, total, on, onPlay, onRemove, onMove, onDrop, help }: RowProps) {
  const drag = useDragControls();
  const reduce = useReducedMotion() ?? false;
  const [held, setHeld] = useState(false);
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    onMove(e.key === "ArrowUp" ? -1 : 1);
  };
  return (
    <Reorder.Item
      value={track}
      dragListener={false}
      dragControls={drag}
      onDragStart={() => setHeld(true)}
      onDragEnd={() => {
        setHeld(false);
        onDrop();
      }}
      initial={false}
      exit={{ opacity: 0, x: reduce ? 0 : -40 }}
      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 40 }}
      className={cn("group relative flex items-center gap-2 rounded-2xl p-2 transition-[background-color,box-shadow]", on ? "bg-muted" : "hover:bg-muted/60", held && "z-10 bg-background shadow-xl shadow-black/15 ring-1 ring-border")}
    >
      <button
        type="button"
        aria-label={`Move ${track.title}, position ${index + 1} of ${total}`}
        aria-describedby={help}
        onPointerDown={(e) => drag.start(e)}
        onKeyDown={onKey}
        className="grid h-10 w-6 shrink-0 cursor-grab touch-none place-items-center rounded-md text-muted-foreground/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
      >
        <GripVertical className="size-4" aria-hidden="true" />
      </button>
      <button type="button" onClick={onPlay} aria-label={`${on ? "Pause" : "Play"} ${track.title}`} className="relative size-11 shrink-0 overflow-hidden rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
        <Sleeve track={track} className="size-full" />
        <span className={cn("absolute inset-0 grid place-items-center bg-black/45 text-white transition-opacity", on ? "opacity-100" : "opacity-0 group-hover:opacity-100")}>
          {on ? <Pause className="size-4 fill-current" aria-hidden="true" /> : <Play className="size-4 fill-current" aria-hidden="true" />}
        </span>
      </button>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{track.title}</span>
        <span className="block truncate text-sm text-muted-foreground">{track.artist}</span>
      </span>
      {on && <Bars still={reduce} />}
      <span className="hidden w-9 shrink-0 text-right text-sm tabular-nums text-muted-foreground sm:block">{clock(track.length)}</span>
      <button type="button" onClick={onRemove} aria-label={`Remove ${track.title}`} className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-foreground/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <X className="size-4" aria-hidden="true" />
      </button>
    </Reorder.Item>
  );
}

/**
 * A playlist you put in order by hand. Drag the grip, or focus it and use the up and down arrow
 * keys. The running time follows as songs leave, and the one that plays keeps playing.
 */
export default function PlaylistSorter({ title, tracks: given, defaultPlaying, onReorder, className }: PlaylistSorterProps) {
  const help = useId();
  const [tracks, setTracks] = useState(given);
  const [playing, setPlaying] = useState(defaultPlaying ?? null);
  const [said, setSaid] = useState("");
  const minutes = Math.round(tracks.reduce((n, t) => n + t.length, 0) / 60);
  const lead = tracks.find((t) => t.id === playing) ?? tracks[0];

  const save = (next: PlaylistTrack[]) => {
    setTracks(next);
    onReorder?.(next);
  };
  const move = (from: number, by: number) => {
    const to = from + by;
    if (!tracks[to]) return;
    const next = [...tracks];
    next.splice(to, 0, ...next.splice(from, 1));
    save(next);
    setSaid(`${tracks[from].title} is now number ${to + 1}`);
  };

  return (
    <section className={cn("w-full max-w-md rounded-3xl border bg-background p-3 shadow-xl shadow-black/5 sm:p-5", className)}>
      <header className="mb-4 flex items-center gap-4 px-1">
        <div className="size-20 shrink-0 overflow-hidden rounded-2xl shadow-md shadow-black/15">
          {lead ? <Sleeve track={lead} className="size-full" /> : <span className="block size-full bg-muted" />}
        </div>
        <div className="min-w-0">
          <h3 className="text-balance text-xl leading-tight font-semibold tracking-tight">{title}</h3>
          <p className="text-sm text-muted-foreground">
            {tracks.length} {tracks.length === 1 ? "song" : "songs"}, {minutes} min
          </p>
        </div>
      </header>
      <Reorder.Group axis="y" values={tracks} onReorder={setTracks} className="grid grid-cols-1 gap-0.5">
        <AnimatePresence initial={false}>
          {tracks.map((t, i) => (
            <Row
              key={t.id}
              track={t}
              index={i}
              total={tracks.length}
              on={playing === t.id}
              help={help}
              onPlay={() => setPlaying(playing === t.id ? null : t.id)}
              onMove={(by) => move(i, by)}
              onDrop={() => onReorder?.(tracks)}
              onRemove={() => {
                save(tracks.filter((x) => x.id !== t.id));
                setSaid(`${t.title} removed`);
              }}
            />
          ))}
        </AnimatePresence>
      </Reorder.Group>
      {!tracks.length && (
        <div className="grid justify-items-center gap-3 rounded-2xl border border-dashed py-10 text-sm">
          <p className="text-muted-foreground">No songs left in this playlist.</p>
          <button type="button" onClick={() => save(given)} className="h-9 rounded-full bg-foreground px-4 font-medium text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
            Bring them back
          </button>
        </div>
      )}
      <span id={help} className="sr-only">
        Use the up and down arrow keys to move this song.
      </span>
      <span role="status" className="sr-only">
        {said}
      </span>
    </section>
  );
}
