"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronsUpDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface City {
  name: string;
  country: string;
  /** IANA name, e.g. "Asia/Tokyo". */
  zone: string;
}

export interface TimeZoneComboboxProps {
  label: string;
  cities: City[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (zone: string) => void;
  className?: string;
}

/** One tick a minute, shared by everything that shows the time. */
const tick = (cb: () => void) => {
  const t = setInterval(cb, 5000);
  return () => clearInterval(t);
};
const useMinute = () => useSyncExternalStore(tick, () => Math.floor(Date.now() / 60000), () => 0);

/** Minutes the zone is ahead of UTC at this moment, daylight saving included. */
function offset(zone: string, at: Date) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(at).map((x) => [x.type, +x.value]));
  return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - at.getTime()) / 60000);
}

const SKY: [hour: number, top: string, bottom: string][] = [
  [0, "#0b1033", "#1d2558"],
  [5, "#2a2f6b", "#d98a8a"],
  [7, "#6aa5e8", "#ffd9a8"],
  [10, "#3f8fe8", "#a9d6ff"],
  [16, "#4b93df", "#ffe2b0"],
  [18, "#6a4c9c", "#ff9a62"],
  [20, "#1f2559", "#6b4a86"],
  [22, "#0b1033", "#1d2558"],
];

/** The sky over a city at its own hour. The sun, or the moon at night, travels across it. */
function Sky({ minutes, className }: { minutes: number; className?: string }) {
  const h = minutes / 60;
  const [, top, bottom] = SKY.findLast(([from]) => h >= from)!;
  const day = h >= 6 && h < 19;
  const way = day ? (h - 6) / 13 : ((h + 24 - 19) % 24) / 11;
  return (
    <span aria-hidden="true" className={cn("relative block overflow-hidden rounded-md", className)} style={{ background: `linear-gradient(${top}, ${bottom})` }}>
      <span
        className={cn("absolute size-[22%] min-w-2 -translate-x-1/2 -translate-y-1/2 rounded-full [aspect-ratio:1]", day ? "bg-[#fff3c4] shadow-[0_0_10px_2px_#fff3c4aa]" : "bg-[#e6e9ff]")}
        style={{ left: `${12 + way * 76}%`, top: `${72 - Math.sin(way * Math.PI) * 46}%`, height: "auto" }}
      />
    </span>
  );
}

/**
 * A searchable time zone picker. Every city shows its own time, how far it is from yours and the
 * sky it has right now, so nobody has to know what "UTC+9" means.
 */
export default function TimeZoneCombobox({ label, cities, value: outer, defaultValue, onValueChange, className }: TimeZoneComboboxProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const minute = useMinute();
  const [inner, setInner] = useState(defaultValue ?? cities[0]?.zone);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const value = outer ?? inner;
  const now = new Date(minute * 60000);
  const here = -now.getTimezoneOffset();

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const facts = (zone: string) => {
    const off = offset(zone, now);
    const local = (((now.getTime() / 60000 + off) % 1440) + 1440) % 1440;
    const gap = (off - here) / 60;
    return {
      local,
      time: new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "2-digit" }).format(now),
      day: new Intl.DateTimeFormat("en-US", { timeZone: zone, weekday: "long" }).format(now),
      gap: gap === 0 ? "Same time as you" : `${Math.abs(gap)} ${Math.abs(gap) === 1 ? "hour" : "hours"} ${gap > 0 ? "ahead" : "behind"}`,
    };
  };

  const q = text.trim().toLowerCase();
  const list = cities.filter((c) => `${c.name} ${c.country} ${c.zone}`.toLowerCase().includes(q));
  const chosen = cities.find((c) => c.zone === value);
  const top = chosen && facts(chosen.zone);

  const show = () => {
    setText("");
    setActive(Math.max(0, cities.findIndex((c) => c.zone === value)));
    setOpen(true);
  };
  const pick = (c: City) => {
    if (outer === undefined) setInner(c.zone);
    onValueChange?.(c.zone);
    setOpen(false);
    trigger.current?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!list.length) return;
      const to = (active + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length;
      setActive(to);
      document.getElementById(`${id}-o${to}`)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && list[active]) {
      e.preventDefault();
      pick(list[active]);
    } else if (e.key === "Escape" || e.key === "Tab") {
      if (e.key === "Escape") e.preventDefault();
      setOpen(false);
      trigger.current?.focus();
    }
  };

  return (
    <div ref={root} className={cn("w-full max-w-sm", className)}>
      <p id={`${id}-l`} className="mb-2 text-sm font-medium">
        {label}
      </p>
      <div className="relative">
        <button
          ref={trigger}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby={`${id}-l ${id}-v`}
          onClick={() => (open ? setOpen(false) : show())}
          className="flex w-full items-center gap-3 rounded-2xl border bg-background p-2 pr-3.5 text-left transition-colors hover:border-foreground/25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-foreground/10"
        >
          {top && <Sky minutes={top.local} className="h-12 w-[4.5rem] shrink-0 rounded-xl" />}
          <span id={`${id}-v`} className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{chosen ? chosen.name : "Choose a city"}</span>
            {top && (
              <span className="block truncate text-sm text-muted-foreground">
                {top.day}, {top.time}
              </span>
            )}
          </span>
          <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </button>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={reduce ? false : { opacity: 0, y: -6, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="absolute inset-x-0 top-full z-20 mt-2 origin-top overflow-hidden rounded-2xl border bg-popover shadow-xl shadow-black/10"
            >
              <div className="flex items-center gap-2 border-b px-4">
                <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <input
                  autoFocus
                  value={text}
                  role="combobox"
                  aria-expanded="true"
                  aria-controls={`${id}-list`}
                  aria-autocomplete="list"
                  aria-activedescendant={list[active] ? `${id}-o${active}` : undefined}
                  aria-label="Search a city or country"
                  placeholder="City or country"
                  onChange={(e) => {
                    setText(e.target.value);
                    setActive(0);
                  }}
                  onKeyDown={onKey}
                  className="h-11 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground sm:text-sm"
                />
              </div>
              <ul id={`${id}-list`} role="listbox" aria-labelledby={`${id}-l`} className="max-h-72 overflow-y-auto p-1.5">
                {list.map((c, i) => {
                  const f = facts(c.zone);
                  return (
                    <li
                      key={c.zone + c.name}
                      id={`${id}-o${i}`}
                      role="option"
                      aria-selected={c.zone === value}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => pick(c)}
                      onMouseMove={() => setActive(i)}
                      className={cn("flex cursor-pointer items-center gap-3 rounded-xl p-2 text-sm", i === active && "bg-accent")}
                    >
                      <Sky minutes={f.local} className="h-9 w-14 shrink-0 rounded-lg" />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5 font-medium">
                          <span className="truncate">{c.name}</span>
                          {c.zone === value && <Check className="size-3.5 shrink-0" aria-hidden="true" />}
                        </span>
                        <span className="block truncate text-muted-foreground">{f.gap}</span>
                      </span>
                      <span className="shrink-0 tabular-nums">{f.time}</span>
                    </li>
                  );
                })}
              </ul>
              {!list.length && <p className="px-4 pb-5 pt-2 text-sm text-muted-foreground">No city matches “{text}”. Try its country.</p>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
