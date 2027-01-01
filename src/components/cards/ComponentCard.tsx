"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Play, Square } from "lucide-react";
import { still } from "@/lib/site";
import { ScaledPreview } from "./LivePreview";
import type { Item } from "@/lib/data";
import { Rise } from "@/components/Rise";

type Props = { item: Pick<Item, "slug" | "name" | "category" | "isNew">; eager?: boolean; showCategory?: boolean; note?: string; children?: React.ReactNode };

/** One component in a grid. The whole card is the link. The still picture swaps for the live preview on hover, or on tap of the play button on touch screens. */
export function ComponentCard({ item, eager = false, showCategory = true, note, children }: Props) {
  const [live, setLive] = useState(false);
  const [ready, setReady] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stop = () => { if (timer.current) clearTimeout(timer.current); setLive(false); setReady(false); };
  const hover = (e: React.PointerEvent) => { if (e.pointerType === "mouse") { timer.current = setTimeout(() => setLive(true), 180); } };
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  return (
    <article className="group relative flex min-w-0 flex-col" onPointerEnter={hover} onPointerLeave={(e) => { if (e.pointerType === "mouse") stop(); }}>
      <div className="card-pic relative aspect-[16/10] overflow-hidden rounded-[14px] border border-line bg-stage">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={still(item.slug)} alt="" width={800} height={500} loading={eager ? "eager" : "lazy"} decoding="async" className="absolute inset-0 size-full object-cover dark:hidden" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={still(item.slug, true)} alt="" width={800} height={500} loading="lazy" decoding="async" className="absolute inset-0 hidden size-full object-cover dark:block" />
        {live && <div className={`absolute inset-0 transition-opacity duration-300 ${ready ? "opacity-100" : "opacity-0"}`}><ScaledPreview slug={item.slug} title={item.name} onReady={() => setReady(true)} /></div>}
        <button type="button" onClick={() => (live ? stop() : setLive(true))} aria-pressed={live} aria-label={live ? `Stop the ${item.name} preview` : `Play the ${item.name} preview`}
          className="absolute right-2 top-2 z-[2] hidden size-9 place-items-center rounded-full bg-bg/90 text-ink shadow-raised backdrop-blur [@media(hover:none)]:grid">
          {live ? <Square className="size-3.5 fill-current" aria-hidden /> : <Play className="size-4 fill-current" aria-hidden />}
        </button>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-3">
        <h3 className="flex min-w-0 items-center gap-2 text-[0.9375rem] font-semibold tracking-[-0.015em]">
          <Link href={`/components/${item.slug}/`} className="truncate outline-none after:absolute after:inset-0 after:z-[1] after:rounded-[14px] focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-ink">{item.name}</Link>
          {item.isNew && <span className="shrink-0 rounded-full bg-main px-2 py-0.5 text-[0.6875rem] font-bold leading-4 text-main-ink">New</span>}
        </h3>
        {showCategory && <span className="shrink-0 text-[0.8125rem] text-soft">{item.category}</span>}
      </div>
      {note && <p className="mt-1 text-[0.8125rem] leading-snug text-soft">{note}</p>}
      {children && <div className="relative z-[2] mt-2 flex gap-2">{children}</div>}
    </article>
  );
}

export function CardGrid({ children, cols = 3 }: { children: React.ReactNode; cols?: 3 | 4 }) {
  return <div className={`grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 ${cols === 4 ? "lg:grid-cols-3 xl:grid-cols-4" : "xl:grid-cols-3"}`}>{children}</div>;
}
