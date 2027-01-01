"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { still } from "@/lib/site";
import { useReducedMotion } from "@/lib/theme";
import { ScaledPreview } from "@/components/cards/LivePreview";

export type SpotlightItem = { slug: string; name: string; description: string; tab: string };

// One colour per tab, in order: orange, pink, mustard, rose, beige, then round again.
const COLOURS = ["var(--main)", "var(--pink)", "var(--mustard)", "var(--rose)", "var(--beige)"];
const colour = (i: number) => COLOURS[i % COLOURS.length];

/** A paper folder with one tab per featured component. Picking a tab brings it to the front and its card slides up out of the folder.
 *  Nothing moves on by itself. Only the open card's live preview plays; it joins in once the page is idle and the folder is near the screen. */
export function Spotlight({ items }: { items: SpotlightItem[] }) {
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(0);
  const [moved, setMoved] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [near, setNear] = useState(false);
  const [idle, setIdle] = useState(false);
  const [readySlug, setReadySlug] = useState("");

  const go = (to: number, focus = false) => {
    const i = (to + items.length) % items.length;
    if (i === index) return;
    setIndex(i); setMoved(true);
    const list = tabs.current; const tab = list?.children[i] as HTMLElement | undefined;
    if (!list || !tab) return;
    if (focus) tab.focus({ preventScroll: true });
    // Keep the open tab in view when the row scrolls sideways (phones). Only the row moves, never the page.
    list.scrollTo({ left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2, behavior: reduced ? "auto" : "smooth" });
  };

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    const el = root.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "200px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The live preview starts by itself, once the page has loaded and the browser has a quiet moment.
  useEffect(() => {
    if (!near || idle) return;
    let ric = 0; let timer: ReturnType<typeof setTimeout> | undefined;
    const start = () => {
      if (typeof window.requestIdleCallback === "function") ric = window.requestIdleCallback(() => setIdle(true), { timeout: 1500 });
      else timer = setTimeout(() => setIdle(true), 800);
    };
    if (document.readyState === "complete") start(); else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      if (ric && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(ric);
      if (timer) clearTimeout(timer);
    };
  }, [near, idle]);

  if (!items.length) return null;
  const cur = items[index];
  const live = idle && near && !hidden && !reduced;
  const href = `/components/${cur.slug}/`;

  const onKey = (e: React.KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const to = e.key === "ArrowRight" ? index + 1 : e.key === "ArrowLeft" ? index - 1 : e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : null;
    if (to === null) return;
    e.preventDefault();
    go(to, true);
  };

  return (
    <div ref={root} role="group" aria-label="Spotlight" className="mx-auto w-full max-w-[64rem]" onKeyDown={onKey}>
      <div ref={tabs} role="tablist" aria-label="Spotlight components" className="folder-tabs">
        {items.map((it, i) => (
          <button key={it.slug} type="button" role="tab" id={`spot-tab-${i}`} aria-selected={i === index} aria-controls="spot-panel" tabIndex={i === index ? 0 : -1}
            title={it.name} onClick={() => go(i)} className="folder-tab" style={{ "--tab": colour(i) } as React.CSSProperties}>
            {it.tab}
          </button>
        ))}
      </div>

      <div id="spot-panel" role="tabpanel" aria-labelledby={`spot-tab-${index}`} className="folder-body" style={{ "--tab": colour(index) } as React.CSSProperties}
        onTouchStart={(e) => { const t = e.touches[0]; touch.current = { x: t.clientX, y: t.clientY }; }}
        onTouchEnd={(e) => {
          const from = touch.current; touch.current = null; if (!from) return;
          const t = e.changedTouches[0]; const dx = t.clientX - from.x; const dy = t.clientY - from.y;
          if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.5) go(index + (dx < 0 ? 1 : -1));
        }}>
        <div key={cur.slug} className={`folder-card${moved ? " is-moved" : ""}`}>
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-t-[18px] bg-stage">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={still(cur.slug)} alt="" width={800} height={500} loading={index === 0 && !moved ? "eager" : undefined} decoding="async" className="absolute inset-0 size-full object-cover dark:hidden" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={still(cur.slug, true)} alt="" width={800} height={500} loading={moved ? undefined : "lazy"} decoding="async" className="absolute inset-0 hidden size-full object-cover dark:block" />
            {live && (
              <div className={`absolute inset-0 z-[2] transition-opacity duration-500 ${readySlug === cur.slug ? "opacity-100" : "opacity-0"}`}>
                <ScaledPreview slug={cur.slug} title={cur.name} onReady={() => setReadySlug(cur.slug)} />
              </div>
            )}
            {/* The whole stage is clickable; the named link below is the one keyboards and screen readers use. */}
            <Link href={href} tabIndex={-1} aria-hidden className="absolute inset-0 z-[3]" />
          </div>

          <div className="flex flex-col gap-x-6 gap-y-3 border-t-2 border-ink px-4 py-3.5 sm:px-5 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0 md:flex-1">
              <p className="truncate text-[0.9375rem]">
                <span className="text-soft">Spotlight</span>{" "}
                <Link href={href} className="font-semibold tracking-[-0.015em] underline-offset-4 hover:underline">{cur.name}</Link>
              </p>
              <p className="mt-0.5 truncate text-[0.875rem] text-soft">{cur.description}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <Link href={href} className="grid size-9 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-panel" aria-label={`Open ${cur.name}`}><ArrowUpRight className="size-[18px]" aria-hidden /></Link>
              <Link href={href} className="btn btn-soft ml-1 h-10">Get the code<span className="sr-only"> for {cur.name}</span></Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
