"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

const noop = () => () => {};

export interface ArcImage {
  src: string;
  alt: string;
  title?: string;
}

export interface ArcWheelGalleryProps {
  images: ArcImage[];
  /** Degrees between neighbouring cards. */
  spacing?: number;
  /** Radius of the wheel in px; larger means a flatter arc. */
  radius?: number;
  cardWidth?: number;
  /** Photo in front at the start; defaults to the middle one. */
  startIndex?: number;
  className?: string;
}

/** Photos set on the rim of a big wheel: drag, scroll or use the arrows to turn it; click a photo to open it large. */
export default function ArcWheelGallery({ images, spacing = 14, radius = 900, cardWidth = 220, startIndex, className }: ArcWheelGalleryProps) {
  const reduce = useReducedMotion();
  const first = Math.min(images.length - 1, Math.max(0, startIndex ?? Math.floor((images.length - 1) / 2)));
  const angle = useMotionValue(-first * spacing);
  const [active, setActive] = useState(first);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const drag = useRef<{ x: number; a: number; moved: boolean } | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const n = images.length;
  const max = (n - 1) * spacing;
  useEffect(() => angle.on("change", (v) => setActive(Math.min(n - 1, Math.max(0, Math.round(-v / spacing))))), [angle, n, spacing]);

  const snapTo = useCallback(
    (i: number) => {
      const target = -Math.min(n - 1, Math.max(0, i)) * spacing;
      if (reduce) angle.set(target);
      else animate(angle, target, { type: "spring", stiffness: 160, damping: 26 });
    },
    [angle, n, spacing, reduce],
  );

  // Wheel / trackpad turns the gallery; settle on the nearest photo once it stops.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let t: number | undefined;
    const onWheel = (e: WheelEvent) => {
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (!d) return;
      e.preventDefault();
      angle.stop();
      angle.set(Math.min(0, Math.max(-max, angle.get() - d * 0.05)));
      window.clearTimeout(t);
      t = window.setTimeout(() => snapTo(Math.round(-angle.get() / spacing)), 140);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      window.clearTimeout(t);
    };
  }, [angle, max, snapTo, spacing]);

  const endDrag = () => {
    if (!drag.current) return;
    dragged.current = drag.current.moved;
    drag.current = null;
    if (dragged.current) snapTo(Math.round(-angle.get() / spacing));
  };

  return (
    <div className={cn("relative w-full select-none", className)}>
      <div
        ref={stage}
        role="region"
        aria-roledescription="carousel"
        aria-label="Photo gallery"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") snapTo(active + 1);
          if (e.key === "ArrowLeft") snapTo(active - 1);
          if (e.key === "Enter") setLightbox(active);
        }}
        onPointerDown={(e) => {
          angle.stop();
          drag.current = { x: e.clientX, a: angle.get(), moved: false };
          dragged.current = false;
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const dx = e.clientX - drag.current.x;
          if (Math.abs(dx) > 4) drag.current.moved = true;
          angle.set(Math.min(spacing * 0.6, Math.max(-max - spacing * 0.6, drag.current.a + dx * 0.06)));
        }}
        onPointerUp={() => endDrag()}
        onPointerLeave={() => endDrag()}
        className="relative h-[420px] touch-pan-y cursor-grab overflow-hidden rounded-3xl outline-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-ring"
      >
        {images.map((img, i) => (
          <ArcCard key={img.src + i} img={img} i={i} angle={angle} spacing={spacing} radius={radius} width={cardWidth} active={i === active} onOpen={() => (dragged.current ? (dragged.current = false) : i === active ? setLightbox(i) : snapTo(i))} />
        ))}
      </div>

      <div className="mt-4 flex items-center justify-center gap-4">
        <button type="button" onClick={() => snapTo(active - 1)} disabled={active === 0} aria-label="Previous photo" className="grid size-10 place-items-center rounded-full border bg-card disabled:opacity-30 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
        <p className="min-w-40 text-center text-sm" aria-live="polite">
          <span className="font-medium">{images[active]?.title ?? images[active]?.alt}</span>
          <span className="ml-2 tabular-nums text-muted-foreground">{active + 1}/{n}</span>
        </p>
        <button type="button" onClick={() => snapTo(active + 1)} disabled={active === n - 1} aria-label="Next photo" className="grid size-10 place-items-center rounded-full border bg-card disabled:opacity-30 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {lightbox !== null && (
              <Lightbox img={images[lightbox]} onClose={() => setLightbox(null)} reduce={!!reduce} />
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}

function ArcCard({ img, i, angle, spacing, radius, width, active, onOpen }: { img: ArcImage; i: number; angle: MotionValue<number>; spacing: number; radius: number; width: number; active: boolean; onOpen: () => void }) {
  const rot = useTransform(angle, (a) => a + i * spacing);
  const opacity = useTransform(rot, (r) => Math.max(0, 1 - Math.abs(r) / 70));
  const z = useTransform(rot, (r) => 100 - Math.round(Math.abs(r)));
  return (
    <motion.button
      type="button"
      tabIndex={-1}
      onClick={onOpen}
      aria-label={`${img.title ?? img.alt}${active ? ", open" : ""}`}
      className="absolute left-1/2 top-10 overflow-hidden rounded-2xl bg-muted shadow-xl ring-1 ring-black/5"
      style={{ width, height: width * 1.3, marginLeft: -width / 2, rotate: rot, opacity, zIndex: z, transformOrigin: `50% ${radius}px` }}
    >
      <img src={img.src} alt={img.alt} loading="lazy" draggable={false} className="size-full object-cover" />
      {img.title && <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-3 text-left text-sm font-medium text-white">{img.title}</span>}
    </motion.button>
  );
}

function Lightbox({ img, onClose, reduce }: { img: ArcImage; onClose: () => void; reduce: boolean }) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    close.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Tab") {
        e.preventDefault();
        if (e.key === "Escape") onClose();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
      back?.focus();
    };
  }, [onClose]);
  return (
    <motion.div className="fixed inset-0 z-[100] grid place-items-center bg-black/85 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} role="dialog" aria-modal="true" aria-label={img.title ?? img.alt}>
      <motion.figure initial={{ scale: reduce ? 1 : 0.92 }} animate={{ scale: 1 }} exit={{ scale: reduce ? 1 : 0.95 }} className="grid max-h-full gap-3" onClick={(e) => e.stopPropagation()}>
        <img src={img.src.replace(/w=\d+/, "w=1600")} alt={img.alt} className="max-h-[80vh] w-auto rounded-2xl object-contain" />
        {img.title && <figcaption className="text-center text-sm text-white/80">{img.title}</figcaption>}
      </motion.figure>
      <button ref={close} type="button" onClick={onClose} aria-label="Close photo" className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
        <X className="size-5" aria-hidden="true" />
      </button>
    </motion.div>
  );
}
