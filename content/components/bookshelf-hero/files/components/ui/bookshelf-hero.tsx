"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ShelfBook {
  title: string;
  author: string;
  color: string;
  /** Text colour on the spine. */
  ink?: string;
  /** Spine height as a share of the shelf, 0.6–1. */
  height: number;
  /** Spine width in pixels. */
  width: number;
  pattern?: "plain" | "stripes" | "dots" | "band";
  blurb: string;
}

function spineBg(b: ShelfBook) {
  const ink = b.ink ?? "#fff";
  switch (b.pattern) {
    case "stripes":
      return `repeating-linear-gradient(0deg, ${b.color} 0 14px, color-mix(in oklab, ${b.color}, ${ink} 18%) 14px 18px)`;
    case "dots":
      return `radial-gradient(color-mix(in oklab, ${b.color}, ${ink} 30%) 1.5px, transparent 1.6px) 0 0/10px 10px, ${b.color}`;
    case "band":
      return `linear-gradient(${b.color} 0 14%, ${ink} 14% 17%, ${b.color} 17% 80%, ${ink} 80% 83%, ${b.color} 83%)`;
    default:
      return b.color;
  }
}

export function BookshelfHero({
  books,
  brand = "Margins",
  title = "One shelf for every curious mind.",
  description = "A hand-picked library of books on design, type and craft. Pull one off the shelf.",
  onBorrow,
  className,
}: {
  books: ShelfBook[];
  brand?: string;
  title?: string;
  description?: string;
  onBorrow?: (book: ShelfBook) => void;
  className?: string;
}) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<number | null>(null);
  const query = q.trim().toLowerCase();
  const match = (b: ShelfBook) => !query || `${b.title} ${b.author}`.toLowerCase().includes(query);
  const book = open === null ? null : books[open];

  return (
    <section className={cn("relative flex h-svh min-h-[680px] w-full flex-col overflow-hidden bg-[#f3efe6] text-[#1d1b17]", className)}>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_55%_at_22%_8%,rgba(255,214,150,.45),transparent_70%),radial-gradient(70%_50%_at_50%_100%,rgba(60,40,20,.14),transparent_70%)]" />
      <header className="relative flex items-center justify-between px-6 py-5 md:px-10">
        <span className="font-serif text-2xl font-semibold">{brand}</span>
        <nav className="hidden gap-7 text-sm text-black/60 md:flex">
          {["Browse", "Collections", "Reading lists", "Membership"].map((l) => (
            <a key={l} href="#" className="hover:text-black">
              {l}
            </a>
          ))}
        </nav>
        <a href="#" className="rounded-full bg-[#1d1b17] px-4 py-1.5 text-sm text-[#f3efe6]">
          Join
        </a>
      </header>

      <div className="relative mx-auto mt-4 flex max-w-2xl flex-col items-center px-6 text-center md:mt-8">
        <h1 className="font-serif text-[clamp(2.5rem,6vw,4.75rem)] leading-[0.98] tracking-tight text-balance">{title}</h1>
        <p className="mt-4 max-w-md text-black/60">{description}</p>
        <label className="mt-6 flex h-12 w-full max-w-md items-center gap-2 rounded-full border border-black/15 bg-white px-4 shadow-sm focus-within:ring-4 focus-within:ring-black/10">
          <Search className="size-4 text-black/40" />
          <span className="sr-only">Search the shelf</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search titles or authors…" className="flex-1 bg-transparent text-sm outline-none" />
        </label>
      </div>

      <div className="relative mt-auto px-4 pb-10 md:px-10">
        {book && (
          <div className="absolute bottom-[calc(100%+12px)] left-1/2 z-20 flex w-[min(92vw,520px)] -translate-x-1/2 animate-in gap-5 rounded-3xl bg-white p-4 shadow-2xl fade-in slide-in-from-bottom-3">
            <div
              className="flex aspect-[2/3] w-28 shrink-0 flex-col justify-between rounded-lg p-3 shadow-md"
              style={{ background: spineBg(book), color: book.ink ?? "#fff" }}
            >
              <span className="font-serif text-lg leading-tight font-semibold">{book.title}</span>
              <span className="text-[10px] tracking-widest uppercase opacity-80">{book.author}</span>
            </div>
            <div className="min-w-0 flex-1 py-1">
              <p className="text-xs tracking-widest text-black/40 uppercase">{book.author}</p>
              <h2 className="mt-1 font-serif text-2xl leading-tight">{book.title}</h2>
              <p className="mt-2 text-sm text-black/60">{book.blurb}</p>
              <button type="button" onClick={() => onBorrow?.(book)} className="mt-4 rounded-full bg-[#1d1b17] px-4 py-2 text-sm text-white">
                Borrow this book
              </button>
            </div>
            <button type="button" aria-label="Close" onClick={() => setOpen(null)} className="absolute top-3 right-3 inline-flex size-8 items-center justify-center rounded-full hover:bg-black/5">
              <X className="size-4" />
            </button>
          </div>
        )}

        <div className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <ul className="mx-auto flex h-[min(38vh,300px)] w-max items-end gap-[3px] px-2 pt-8" aria-label="Bookshelf">
            {books.map((b, i) => {
              const on = open === i;
              const hit = match(b);
              return (
                <li key={b.title} className="h-full" style={{ display: "flex", alignItems: "flex-end" }}>
                  <button
                    type="button"
                    aria-label={`${b.title} by ${b.author}`}
                    aria-expanded={on}
                    onClick={() => setOpen(on ? null : i)}
                    className={cn(
                      "group relative flex origin-bottom flex-col items-center justify-between overflow-hidden rounded-t-[3px] rounded-b-[2px] py-4 shadow-[3px_0_6px_-2px_rgba(0,0,0,.35)] transition-all duration-300 ease-out outline-none focus-visible:ring-2 focus-visible:ring-black",
                      on ? "-translate-y-8 -rotate-3 shadow-[0_18px_30px_-10px_rgba(0,0,0,.45)]" : "hover:-translate-y-4 hover:shadow-[0_14px_24px_-10px_rgba(0,0,0,.4)]",
                      !on && i === books.length - 1 && "translate-x-2 rotate-[7deg] hover:-translate-y-2",
                      !hit && "opacity-25 saturate-0",
                    )}
                    style={{ height: `${b.height * 100}%`, width: b.width, background: spineBg(b), color: b.ink ?? "#fff" }}
                  >
                    <span aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.28),rgba(255,255,255,.22)_16%,rgba(255,255,255,.04)_38%,transparent_60%,rgba(0,0,0,.1)_82%,rgba(0,0,0,.34))]" />
                    <span aria-hidden className="pointer-events-none absolute inset-x-0 top-[7px] h-px bg-current opacity-30" />
                    <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[7px] h-px bg-current opacity-30" />
                    <span className="relative truncate font-serif text-sm font-semibold [writing-mode:vertical-rl]" style={{ maxHeight: "78%" }}>
                      {b.title}
                    </span>
                    <span className="relative text-[9px] tracking-widest uppercase opacity-80 [writing-mode:vertical-rl]">{b.author.split(" ").pop()}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mx-auto w-full min-w-max">
            <div className="h-2.5 bg-[linear-gradient(180deg,#c99b6a,#b3814f)] [clip-path:polygon(1.2%_0,98.8%_0,100%_100%,0_100%)]" />
            <div className="h-5 rounded-b-[3px] bg-[repeating-linear-gradient(90deg,rgba(0,0,0,.05)_0_2px,transparent_2px_37px),repeating-linear-gradient(90deg,rgba(255,255,255,.06)_0_1px,transparent_1px_23px),linear-gradient(180deg,#9a6a3e,#7a4f2a)] shadow-[0_22px_30px_-12px_rgba(60,35,10,.55)]" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default BookshelfHero;
