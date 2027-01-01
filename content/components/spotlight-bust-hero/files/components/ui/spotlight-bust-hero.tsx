"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, MousePointer2 } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A museum exhibition hero: the room is dark and a soft spotlight follows the pointer,
 * gliding back to rest on the sculpture when the pointer leaves.
 */
export function SpotlightBustHero({
  brand = "Galleria Nove",
  eyebrow = "Exhibition · Room 4, East Wing",
  title = ["The weight", "of marble"],
  body = "Forty portrait heads, lit the way their makers meant them to be seen: from one side, in a dark room.",
  dates = "12 March — 30 August 2027",
  caption = "Portrait head, marble. Loaned from a private collection.",
  image = "https://images.unsplash.com/photo-1560686930-c9f0bc1807cc?auto=format&fit=crop&w=2400&q=80",
  ratio = 1.5,
  focus = [30, 42],
  className,
}: {
  brand?: string;
  eyebrow?: string;
  /** Two lines; the second is set in italics. */
  title?: [string, string];
  body?: string;
  dates?: string;
  caption?: string;
  image?: string;
  /** Width ÷ height of the photo. */
  ratio?: number;
  /** Where the subject sits on the photo, in percent [x, y]. The light rests there. */
  focus?: [number, number];
  className?: string;
}) {
  const host = useRef<HTMLElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [fx, fy] = focus;

  useEffect(() => {
    const section = host.current;
    const el = box.current;
    if (!section || !el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cur = { x: fx, y: fy };
    let goal = { x: fx, y: fy };
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      goal = { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
    };
    const onLeave = () => (goal = { x: fx, y: fy });
    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerleave", onLeave);
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const k = still ? 1 : 0.08;
      cur.x += (goal.x - cur.x) * k;
      cur.y += (goal.y - cur.y) * k;
      el.style.setProperty("--sx", `${cur.x}%`);
      el.style.setProperty("--sy", `${cur.y}%`);
    };
    frame();
    return () => {
      cancelAnimationFrame(raf);
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
    };
  }, [fx, fy]);

  // A box with the photo's aspect ratio that covers the section and keeps the subject
  // at --at percent across (centred on phones, left of the text on wider screens).
  const W = `max(100cqw, calc(100cqh * ${ratio}))`;
  const H = `(${W} / ${ratio})`;
  const light = `radial-gradient(circle clamp(170px, 24vw, 380px) at var(--sx, ${fx}%) var(--sy, ${fy}%), #000 25%, transparent 100%)`;

  return (
    <section
      ref={host}
      className={cn(
        "relative flex h-svh min-h-[640px] w-full flex-col overflow-hidden bg-black text-[#ece6dc] [container-type:size] [--at:50] md:[--at:30]",
        className,
      )}
    >
      <style>{`
        @keyframes sl-on { 0% { opacity: 0 } 30% { opacity: .5 } 36% { opacity: .15 } 60%,100% { opacity: 1 } }
        @keyframes sl-rise { from { opacity: 0; transform: translateY(20px) } to { opacity: 1; transform: none } }
        .sl-on { animation: sl-on 2s ease-out .3s both }
        .sl-rise { animation: sl-rise 1s cubic-bezier(.2,.8,.2,1) both }
        @media (prefers-reduced-motion: reduce) { .sl-on, .sl-rise { animation: none } }
      `}</style>

      <div
        ref={box}
        aria-hidden
        className="absolute"
        style={{
          width: W,
          aspectRatio: ratio,
          left: `clamp(calc(100cqw - ${W}), calc(var(--at) * 1cqw - ${fx / 100} * ${W}), 0px)`,
          top: `clamp(calc(100cqh - ${H}), calc(50cqh - ${fy / 100} * ${H}), 0px)`,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt="" className="absolute inset-0 size-full object-cover brightness-[.2] saturate-[.5]" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt=""
          className="sl-on absolute inset-0 size-full object-cover"
          style={{ maskImage: light, WebkitMaskImage: light }}
        />
      </div>
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,.9),transparent_55%)] md:bg-[linear-gradient(to_left,rgba(0,0,0,.85),transparent_60%)]" />

      <header className="relative z-10 flex items-center justify-between px-6 py-5 md:px-10">
        <span className="font-serif text-xl italic">{brand}</span>
        <nav className="hidden gap-8 text-sm text-[#ece6dc]/65 md:flex">
          {["Exhibitions", "Collection", "Visit", "Members"].map((l) => (
            <a key={l} href="#" className="hover:text-[#ece6dc]">
              {l}
            </a>
          ))}
        </nav>
        <a href="#" className="rounded-full border border-[#ece6dc]/30 px-4 py-1.5 text-sm hover:bg-[#ece6dc]/10">
          Tickets
        </a>
      </header>

      <div className="relative z-10 mt-auto px-6 pb-8 md:mt-0 md:ml-auto md:flex md:flex-1 md:flex-col md:justify-center md:pr-14 md:pb-0 md:pl-0 md:w-[46%]">
        <p className="sl-rise text-xs tracking-[0.2em] text-[#ece6dc]/55 uppercase" style={{ animationDelay: "900ms" }}>
          {eyebrow}
        </p>
        <h1 className="mt-4 font-serif text-[clamp(3rem,7vw,6.5rem)] leading-[0.92] tracking-[-0.02em]">
          <span className="sl-rise block" style={{ animationDelay: "1000ms" }}>
            {title[0]}
          </span>
          <span className="sl-rise block italic" style={{ animationDelay: "1120ms" }}>
            {title[1]}
          </span>
        </h1>
        <p className="sl-rise mt-6 max-w-sm leading-relaxed text-[#ece6dc]/70" style={{ animationDelay: "1240ms" }}>
          {body}
        </p>
        <p className="sl-rise mt-6 border-t border-[#ece6dc]/15 pt-4 text-sm" style={{ animationDelay: "1300ms" }}>
          {dates}
        </p>
        <div className="sl-rise mt-6 flex flex-wrap items-center gap-6" style={{ animationDelay: "1400ms" }}>
          <a href="#" className="group inline-flex h-12 items-center gap-2 rounded-full bg-[#ece6dc] px-6 text-sm font-semibold text-black">
            Book tickets <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </a>
          <a href="#" className="text-sm underline underline-offset-4 hover:text-white">
            Plan your visit
          </a>
        </div>
      </div>

      <footer className="relative z-10 hidden items-center justify-between px-10 pb-8 text-xs text-[#ece6dc]/45 md:flex">
        <span className="max-w-xs">{caption}</span>
        <span className="inline-flex items-center gap-1.5">
          <MousePointer2 className="size-3.5" /> Move to light the room
        </span>
      </footer>
    </section>
  );
}

export default SpotlightBustHero;
