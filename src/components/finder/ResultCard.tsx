"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { still } from "@/lib/site";
import { promptOf } from "@/lib/copy";
import { CopyButton } from "@/components/CopyButton";
import { ScaledPreview } from "@/components/cards/LivePreview";
import type { Card } from "@/lib/finder";

/**
 * One answer card: a live preview, the name, one line on why it fits, Open and Copy prompt.
 * The still picture sits underneath from the start, so nothing jumps. The live preview is only mounted
 * while the card is on or near the screen, and taken away again when it scrolls far off.
 */
export function ResultCard({ card, number, onOpen }: { card: Card; number: number; onOpen?: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => {
      setNear(entry.isIntersecting);
      if (!entry.isIntersecting) setReady(false);
    }, { rootMargin: "160px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const hide = (e: React.SyntheticEvent<HTMLImageElement>) => { e.currentTarget.style.visibility = "hidden"; }; // a picture that is not there yet
  const href = `/components/${card.slug}/`;

  return (
    <article className="flex min-w-0 flex-col" aria-label={`${number}. ${card.name}`}>
      <div ref={box} className="relative aspect-[16/10] overflow-hidden rounded-[14px] border border-line bg-stage">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={still(card.slug)} alt="" width={800} height={500} loading="lazy" decoding="async" onError={hide} className="absolute inset-0 size-full object-cover dark:hidden" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={still(card.slug, true)} alt="" width={800} height={500} loading="lazy" decoding="async" onError={hide} className="absolute inset-0 hidden size-full object-cover dark:block" />
        {near && (
          <div className={`absolute inset-0 transition-opacity duration-300 motion-reduce:transition-none ${ready ? "opacity-100" : "opacity-0"}`}>
            <ScaledPreview slug={card.slug} title={card.name} onReady={() => setReady(true)} />
          </div>
        )}
        <span aria-hidden className="absolute left-2 top-2 grid size-6 place-items-center rounded-full bg-bg/90 text-[0.75rem] font-bold tabular-nums text-ink shadow-raised">{number}</span>
      </div>
      <div className="mt-2.5 flex items-baseline justify-between gap-3">
        <h3 className="min-w-0 truncate text-[0.9375rem] font-semibold tracking-[-0.015em]">{card.name}</h3>
        <span className="shrink-0 text-[0.8125rem] text-soft">{card.category}</span>
      </div>
      <p className="mt-1 text-[0.875rem] leading-snug text-soft">{card.reason}</p>
      <div className="mt-2.5 flex flex-wrap gap-2">
        <Link href={href} onClick={onOpen} aria-label={`Open ${card.name}`} className="btn btn-soft h-9 px-4 text-[0.875rem]">Open</Link>
        <CopyButton text={() => promptOf(card.slug)} label="Copy prompt" what="Prompt" onHover={() => { void promptOf(card.slug).catch(() => {}); }} className="btn btn-plain h-9 px-3 text-[0.875rem]" />
      </div>
    </article>
  );
}
