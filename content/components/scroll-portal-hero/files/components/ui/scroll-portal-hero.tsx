"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A scroll-driven hero: a giant word is cut out of a solid wall so a photograph shows
 * through its letters, and scrolling zooms through one letter into the scene behind it.
 */
export function ScrollPortalHero({
  brand = "Outpost",
  eyebrow = "Field trips for people who sit at desks",
  word = "OPEN",
  /** Index of the letter to fly through. */
  portal = 0,
  wall = "#f1ece3",
  ink = "#16130f",
  scene = "url(https://images.unsplash.com/photo-1577791834190-2859ca032e55?auto=format&fit=crop&w=2400&q=80) center/cover",
  title = "Welcome to the other side.",
  description = "Small-group walks through the quiet valleys of the Dolomites. Six people, five days, no signal.",
  className,
}: {
  brand?: string;
  eyebrow?: string;
  word?: string;
  portal?: number;
  /** Colour of the wall the word is cut out of. */
  wall?: string;
  /** Text colour on the wall. */
  ink?: string;
  /** Any CSS background for the world behind the wall, such as a photo. */
  scene?: string;
  title?: string;
  description?: string;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const outer = useRef<HTMLElement>(null);
  const text = useRef<SVGTextElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [progress, setProgress] = useState(0);
  const [origin, setOrigin] = useState("50% 50%");

  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    let raf = 0;
    const measure = () => {
      const t = text.current;
      const s = svg.current;
      if (t && s && t.getNumberOfChars() > portal) {
        // The word is fitted ("meet") into the viewport; map the letter's centre to pixels.
        const box = t.getExtentOfChar(portal);
        const W = s.clientWidth;
        const H = s.clientHeight;
        const k = Math.min(W / 1000, H / 400) * 0.9;
        const ox = (W - 1000 * k) / 2;
        const oy = (H - 400 * k) / 2;
        // Aim at the letter's left stem, not its middle: the middle of an O or P is solid wall.
        setOrigin(`${ox + (box.x + box.width * 0.13) * k}px ${oy + (box.y + box.height * 0.6) * k}px`);
      }
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const total = r.height - window.innerHeight;
        setProgress(Math.min(1, Math.max(0, -r.top / Math.max(1, total))));
      });
    };
    const first = requestAnimationFrame(measure);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(first);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
    };
  }, [portal, word]);

  const zoom = 1 + Math.pow(Math.min(1, progress / 0.75), 3) * 70;
  const reveal = Math.min(1, Math.max(0, (progress - 0.7) / 0.25));

  return (
    <section ref={outer} className={cn("relative h-[320vh] w-full", className)} style={{ background: wall }}>
      <div className="sticky top-0 h-svh w-full overflow-hidden">
        <div className="absolute inset-0 will-change-transform" style={{ background: scene, transform: `scale(${1.18 - Math.min(1, progress / 0.8) * 0.18})` }}>
          <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/45" style={{ opacity: reveal }} />
        </div>

        <svg
          ref={svg}
          aria-hidden
          viewBox="-55.5 -22.2 1111 444.4"
          preserveAspectRatio="xMidYMid meet"
          overflow="visible"
          className="absolute inset-0 size-full overflow-visible will-change-transform"
          style={{ transform: `scale(${zoom})`, transformOrigin: origin }}
        >
          <defs>
            <mask id={`portal-${id}`} maskUnits="userSpaceOnUse" x="-6000" y="-6000" width="13000" height="12400">
              <rect x="-6000" y="-6000" width="13000" height="12400" fill="white" />
              <text ref={text} x="500" y="318" textAnchor="middle" fontSize="330" fontWeight="900" letterSpacing="-10" fontFamily="ui-sans-serif, system-ui, sans-serif" fill="black">
                {word}
              </text>
            </mask>
          </defs>
          <rect x="-6000" y="-6000" width="13000" height="12400" fill={wall} mask={`url(#portal-${id})`} />
        </svg>

        <div className="absolute inset-x-0 top-0 z-10 transition-opacity duration-300" style={{ opacity: progress > 0.04 ? 0 : 1, color: ink }}>
          <header className="flex items-center justify-between px-6 py-5 md:px-10">
            <span className="text-lg font-semibold tracking-tight">{brand}</span>
            <nav className="hidden gap-8 text-sm opacity-70 md:flex">
              {["Trips", "Guides", "Journal", "About"].map((l) => (
                <a key={l} href="#" className="hover:opacity-100">
                  {l}
                </a>
              ))}
            </nav>
            <a href="#" className="rounded-full px-4 py-1.5 text-sm font-medium" style={{ background: ink, color: wall }}>
              Book a trip
            </a>
          </header>
          <p className="mt-[8vh] text-center text-[11px] tracking-[0.28em] uppercase opacity-60">{eyebrow}</p>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-8 flex flex-col items-center gap-1 text-xs transition-opacity" style={{ opacity: progress > 0.04 ? 0 : 0.6, color: ink }}>
          Scroll to step inside
          <ChevronDown className="size-4 animate-bounce" />
        </div>

        <div
          className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white"
          style={{ opacity: reveal, transform: `translateY(${(1 - reveal) * 30}px)` }}
        >
          <h1 className="text-[clamp(2.5rem,7vw,5.5rem)] leading-[1] font-semibold tracking-[-0.035em] text-balance [text-shadow:0_2px_30px_rgba(0,0,0,.35)]">{title}</h1>
          <p className="mt-4 max-w-md text-lg text-white/90 [text-shadow:0_1px_12px_rgba(0,0,0,.4)]">{description}</p>
          <a href="#" className="pointer-events-auto mt-7 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-black">
            See this season&apos;s trips
          </a>
        </div>
      </div>
    </section>
  );
}

export default ScrollPortalHero;
