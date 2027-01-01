"use client";

import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface CallPerson {
  name: string;
  place: string;
  /** IANA name, such as "Europe/Lisbon". */
  timeZone: string;
  photo: string;
  /** Hours they work, on their own clock. */
  works: [number, number];
}
export interface CallTime {
  /** The start as an ISO date in UTC. */
  start: string;
  minutes: number;
}
export interface OverlapCallBookerProps {
  you: CallPerson;
  them: CallPerson;
  /** Days to choose from as "2027-03-15", read on your calendar. */
  days: string[];
  minutes?: number;
  onBook?: (time: CallTime) => Promise<void> | void;
  className?: string;
}

const HOUR = 3600000;
/** What a clock in that place shows at that moment. */
function clock(ms: number, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, weekday: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(ms);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { hour: Number(get("hour")) + Number(get("minute")) / 60, time: `${get("hour")}:${get("minute")}`, day: `${get("weekday")} ${get("day")}` };
}
/** Midnight of a day in a place, in milliseconds. */
function midnight(day: string, timeZone: string) {
  const guess = Date.parse(`${day}T00:00:00Z`);
  const wall = (ms: number) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(ms).map((q) => [q.type, q.value]));
    return Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`);
  };
  const once = guess - (wall(guess) - guess);
  // A second look, for the days on which the clocks change.
  return once - (wall(once) - guess);
}

/**
 * Books a call between two time zones. Both working days lie on one track, the hours that overlap
 * light up, and the slot you drag along always says what time it is for the other person.
 */
export default function OverlapCallBooker({ you, them, days, minutes = 30, onBook, className }: OverlapCallBookerProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const [day, setDay] = useState(days[0]);
  const [state, setState] = useState<"idle" | "busy" | "done" | "failed">("idle");
  const zero = midnight(day, you.timeZone);
  // Half hours of your day, from six to eleven at night.
  const slots = Array.from({ length: 34 }, (_, i) => zero + (6 + i / 2) * HOUR);
  const works = (p: CallPerson, ms: number) => {
    const { hour } = clock(ms, p.timeZone), end = clock(ms + minutes * 60000 - 1, p.timeZone).hour;
    return hour >= p.works[0] && end < p.works[1] && end >= hour;
  };
  const both = slots.map((s) => works(you, s) && works(them, s));
  const [picked, setPicked] = useState<number | null>(null);
  const at = picked ?? Math.max(0, both.indexOf(true));
  const start = slots[at], mine = clock(start, you.timeZone), theirs = clock(start, them.timeZone);
  const good = both[at];
  const long = new Intl.DateTimeFormat("en-GB", { timeZone: you.timeZone, weekday: "long", day: "numeric", month: "long" }).format(start);

  const choose = (i: number) => (setPicked(Math.max(0, Math.min(slots.length - 1, i))), setState("idle"));
  const drag = (e: PointerEvent) => {
    const r = track.current?.getBoundingClientRect();
    if (r && (e.type === "pointerdown" || e.buttons)) choose(Math.floor(((e.clientX - r.left) / r.width) * slots.length));
  };
  const key = (e: KeyboardEvent) => {
    const to = { ArrowRight: at + 1, ArrowUp: at + 1, ArrowLeft: at - 1, ArrowDown: at - 1, Home: both.indexOf(true), End: both.lastIndexOf(true) }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    if (to >= 0) choose(to);
  };
  const book = async () => {
    setState("busy");
    try {
      await onBook?.({ start: new Date(start).toISOString(), minutes });
      setState("done");
    } catch {
      setState("failed");
    }
  };

  const row = (p: CallPerson, color: string) => (
    <div className="grid grid-cols-[repeat(34,minmax(0,1fr))]" style={{ "--tone": color } as CSSProperties}>
      {slots.map((s, i) => {
        const c = clock(s, p.timeZone), on = works(p, s);
        return (
          <span key={s} className={cn("relative h-12", on ? "bg-[var(--tone)]" : "bg-muted", on && i < slots.length - 1 && works(p, slots[i + 1]) && "shadow-[1px_0_0_var(--tone)]", i === 0 && "rounded-l-xl", i === slots.length - 1 && "rounded-r-xl")}>
            {c.time.endsWith(":00") && Number(c.time.slice(0, 2)) % 3 === 0 && <span className={cn("absolute left-1 top-1/2 z-[1] -translate-y-1/2 text-xs font-medium tabular-nums", on ? "text-white" : "text-muted-foreground")}>{Number(c.time.slice(0, 2))}</span>}
          </span>
        );
      })}
    </div>
  );
  const face = (p: CallPerson, time: string, dayName: string) => (
    <div className="flex items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={p.photo} alt="" className="size-11 rounded-full object-cover" />
      <div>
        <p className="text-2xl font-semibold leading-none tracking-tight tabular-nums">{time}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {p.name} in {p.place}, {dayName}
        </p>
      </div>
    </div>
  );

  return (
    <section aria-label={`Book a call with ${them.name}`} className={cn("w-full max-w-3xl rounded-[28px] border bg-card p-5 text-card-foreground shadow-xl shadow-black/5 sm:p-8", className)}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">A call with {them.name}</h2>
        <p className="text-muted-foreground">{minutes} minutes</p>
      </div>
      <div role="radiogroup" aria-label="Day" className="mt-5 flex gap-1.5 overflow-x-auto pb-1">
        {days.map((d) => {
          const noon = Date.parse(`${d}T12:00:00Z`), on = d === day;
          return (
            <label key={d} className="relative shrink-0 flex-1">
              <input type="radio" name={`${id}-day`} checked={on} onChange={() => (setDay(d), setPicked(null), setState("idle"))} className="peer absolute inset-0 cursor-pointer opacity-0" />
              <span className={cn("block rounded-2xl px-3 py-2.5 text-center transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-ring", on ? "bg-foreground text-background" : "bg-muted hover:bg-foreground/10")}>
                <span className="block text-sm opacity-75">{new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "short" }).format(noon)}</span>
                <span className="block text-lg font-semibold tabular-nums">{new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric" }).format(noon)}</span>
              </span>
            </label>
          );
        })}
      </div>

      <div className="mt-7 flex flex-wrap justify-between gap-5">
        {face(you, mine.time, mine.day)}
        {face(them, theirs.time, theirs.day)}
      </div>
      <div
        ref={track}
        role="slider"
        tabIndex={0}
        aria-label="Start of the call"
        aria-valuemin={0}
        aria-valuemax={slots.length - 1}
        aria-valuenow={at}
        aria-valuetext={`${mine.time} for you, ${theirs.time} for ${them.name}${good ? "" : ", outside working hours"}`}
        onKeyDown={key}
        onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), drag(e))}
        onPointerMove={drag}
        className="group relative mt-5 cursor-ew-resize touch-pan-y select-none space-y-1 rounded-xl outline-none"
      >
        {row(you, "#3b6cf6")}
        {row(them, "#8a4fd3")}
        <motion.span aria-hidden="true" initial={false} animate={{ left: `${(at / slots.length) * 100}%` }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 700, damping: 42 }} style={{ width: `${((minutes / 30) * 100) / slots.length}%` }} className={cn("absolute -inset-y-2 box-content -translate-x-[3px] rounded-lg border-[3px] shadow-lg transition-colors group-focus-visible:ring-4 group-focus-visible:ring-ring/40", good ? "border-foreground bg-white/25" : "border-[#d8433b] bg-[#d8433b]/15")} />
      </div>
      {/* The overlap, once more as a line below, so it does not depend on the colours. */}
      <div aria-hidden="true" className="mt-3 grid grid-cols-[repeat(34,minmax(0,1fr))]">
        {both.map((b, i) => (
          <span key={i} className={cn("h-1.5", b ? "bg-[#1c9a5f]" : "bg-transparent", b && !both[i - 1] && "rounded-l-full", b && !both[i + 1] && "rounded-r-full")} />
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p key={`${good}${state}`} role="status" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }} className="min-h-6 flex-1 basis-60 text-pretty text-[15px]">
            {state === "done" ? `Booked for ${long}. ${them.name} gets the invitation now.` : state === "failed" ? "That did not go through. Please try once more." : good ? "Both of you are at work then." : works(you, start) ? `${them.name} is not at work at that hour.` : "That is outside your own hours."}
          </motion.p>
        </AnimatePresence>
        <button type="button" disabled={!good || state === "busy" || state === "done"} onClick={book} className="h-12 rounded-full bg-foreground px-6 font-semibold text-background outline-none transition-opacity hover:opacity-85 focus-visible:ring-4 focus-visible:ring-ring/40 disabled:opacity-35">
          {state === "done" ? "Booked" : state === "busy" ? "Booking" : `Book ${mine.time}`}
        </button>
      </div>
    </section>
  );
}
