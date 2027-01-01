"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronLeft, ChevronRight, MapPin, Minus, Plus, Star } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StayListing {
  title: string;
  location: string;
  photos: { src: string; alt: string }[];
  rating: number;
  reviews: number;
  nightly: number;
  cleaningFee: number;
  serviceRate: number;
  maxGuests: number;
  currency?: string;
  /** ISO dates (yyyy-mm-dd) that are already booked. */
  booked?: string[];
}

export interface StayBookingCardProps {
  listing: StayListing;
  /** First month shown in the calendar; defaults to the current month. */
  month?: Date;
  onReserve?: (booking: { checkIn: string; checkOut: string; guests: number; total: number }) => void;
  className?: string;
}

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

/** A stay listing with photos, a date-range calendar, a guest stepper and a live price breakdown. */
export default function StayBookingCard({ listing, month, onReserve, className }: StayBookingCardProps) {
  const reduce = useReducedMotion();
  const today = useMemo(() => {
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    return t;
  }, []);
  const [view, setView] = useState(() => {
    const m = month ?? today;
    return new Date(m.getFullYear(), m.getMonth(), 1);
  });
  const [photo, setPhoto] = useState(0);
  const [range, setRange] = useState<{ from: string | null; to: string | null }>({ from: null, to: null });
  const [guests, setGuests] = useState(2);
  const [done, setDone] = useState(false);
  const booked = useMemo(() => new Set(listing.booked ?? []), [listing.booked]);
  const money = new Intl.NumberFormat("en-US", { style: "currency", currency: listing.currency ?? "USD", maximumFractionDigits: 0 });

  const cells = useMemo(() => {
    const first = (view.getDay() + 6) % 7;
    const count = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
    return [...Array.from({ length: first }, () => null), ...Array.from({ length: count }, (_, i) => new Date(view.getFullYear(), view.getMonth(), i + 1))];
  }, [view]);

  const nights = range.from && range.to ? Math.round((new Date(range.to + "T00:00").getTime() - new Date(range.from + "T00:00").getTime()) / 86400000) : 0;
  const base = nights * listing.nightly;
  const service = Math.round(base * listing.serviceRate);
  const total = nights ? base + listing.cleaningFee + service : 0;

  const pick = (d: Date) => {
    const key = iso(d);
    setDone(false);
    if (!range.from || range.to || key <= range.from) return setRange({ from: key, to: null });
    // A stay can't run across a booked night.
    for (let t = new Date(range.from + "T00:00"); iso(t) < key; t.setDate(t.getDate() + 1)) if (booked.has(iso(t))) return setRange({ from: key, to: null });
    setRange({ from: range.from, to: key });
  };

  const fmt = (k: string | null) => (k ? new Date(k + "T00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "Add date");

  return (
    <article className={cn("mx-auto grid w-full max-w-4xl overflow-hidden rounded-3xl border bg-card shadow-sm md:grid-cols-[1.1fr_1fr]", className)}>
      <div className="relative aspect-[4/3] bg-muted md:aspect-auto">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.img
            key={photo}
            src={listing.photos[photo]?.src}
            alt={listing.photos[photo]?.alt}
            initial={{ opacity: 0, scale: reduce ? 1 : 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.4 }}
            className="absolute inset-0 size-full object-cover"
          />
        </AnimatePresence>
        {listing.photos.length > 1 && (
          <>
            <button type="button" aria-label="Previous photo" onClick={() => setPhoto((p) => (p - 1 + listing.photos.length) % listing.photos.length)} className="absolute left-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-neutral-900 shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <button type="button" aria-label="Next photo" onClick={() => setPhoto((p) => (p + 1) % listing.photos.length)} className="absolute right-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-neutral-900 shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
              {listing.photos.map((p, i) => (
                <span key={p.src} className={cn("h-1.5 rounded-full bg-white transition-all", i === photo ? "w-5" : "w-1.5 opacity-60")} />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="grid gap-5 p-5 sm:p-6">
        <header className="grid gap-1">
          <h3 className="text-lg font-semibold leading-tight">{listing.title}</h3>
          <p className="flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="size-3.5" aria-hidden="true" /> {listing.location}
          </p>
          <p className="flex items-center gap-1 text-sm">
            <Star className="size-3.5 fill-current" aria-hidden="true" /> {listing.rating.toFixed(2)} <span className="text-muted-foreground">· {listing.reviews} reviews</span>
          </p>
        </header>

        <div className="grid grid-cols-2 overflow-hidden rounded-xl border text-sm">
          <div className="border-r p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Check-in</p>
            <p className={cn(!range.from && "text-muted-foreground")}>{fmt(range.from)}</p>
          </div>
          <div className="p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Check-out</p>
            <p className={cn(!range.to && "text-muted-foreground")}>{fmt(range.to)}</p>
          </div>
        </div>

        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <button type="button" aria-label="Previous month" disabled={view <= new Date(today.getFullYear(), today.getMonth(), 1)} onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))} className="grid size-8 place-items-center rounded-full hover:bg-accent disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <p className="text-sm font-medium" aria-live="polite">{view.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</p>
            <button type="button" aria-label="Next month" onClick={() => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))} className="grid size-8 place-items-center rounded-full hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
          <div className="grid grid-cols-7 text-center text-[11px] text-muted-foreground">
            {DAYS.map((d) => <span key={d}>{d}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-y-1 text-sm">
            {cells.map((d, i) => {
              if (!d) return <span key={`e${i}`} />;
              const k = iso(d);
              const off = d < today || booked.has(k);
              const edge = k === range.from || k === range.to;
              const inside = range.from && range.to && k > range.from && k < range.to;
              return (
                <button
                  key={k}
                  type="button"
                  disabled={off}
                  onClick={() => pick(d)}
                  aria-pressed={edge || !!inside}
                  aria-label={d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) + (booked.has(k) ? ", booked" : "")}
                  className={cn(
                    "mx-auto grid size-9 place-items-center rounded-full tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    off && "cursor-not-allowed text-muted-foreground/40 line-through",
                    !off && !edge && "hover:bg-accent",
                    inside && "rounded-none bg-foreground/10",
                    edge && "bg-foreground font-semibold text-background",
                  )}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border p-3">
          <div>
            <p className="text-sm font-medium">Guests</p>
            <p className="text-xs text-muted-foreground">Up to {listing.maxGuests}</p>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Fewer guests" disabled={guests <= 1} onClick={() => setGuests((g) => g - 1)} className="grid size-8 place-items-center rounded-full border disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Minus className="size-3.5" aria-hidden="true" />
            </button>
            <span className="w-4 text-center text-sm tabular-nums" aria-live="polite">{guests}</span>
            <button type="button" aria-label="More guests" disabled={guests >= listing.maxGuests} onClick={() => setGuests((g) => g + 1)} className="grid size-8 place-items-center rounded-full border disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Plus className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {nights > 0 && (
            <motion.dl
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: reduce ? 0 : 0.25 }}
              className="grid gap-1.5 overflow-hidden text-sm"
            >
              <div className="flex justify-between"><dt className="text-muted-foreground">{money.format(listing.nightly)} × {nights} night{nights > 1 ? "s" : ""}</dt><dd className="tabular-nums">{money.format(base)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Cleaning fee</dt><dd className="tabular-nums">{money.format(listing.cleaningFee)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Service fee</dt><dd className="tabular-nums">{money.format(service)}</dd></div>
              <div className="mt-1 flex justify-between border-t pt-2 font-semibold"><dt>Total</dt><dd className="tabular-nums">{money.format(total)}</dd></div>
            </motion.dl>
          )}
        </AnimatePresence>

        <button
          type="button"
          disabled={!nights}
          onClick={() => {
            if (!range.from || !range.to) return;
            onReserve?.({ checkIn: range.from, checkOut: range.to, guests, total });
            setDone(true);
          }}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-foreground text-sm font-semibold text-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {done ? <><Check className="size-4" aria-hidden="true" /> Requested</> : nights ? `Reserve · ${money.format(total)}` : "Pick your dates"}
        </button>
        <p className="text-center text-xs text-muted-foreground" aria-live="polite">{done ? "The host will confirm within 24 hours." : "You won't be charged yet."}</p>
      </div>
    </article>
  );
}
