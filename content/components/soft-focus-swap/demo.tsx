"use client";

import { useEffect, useRef, useState } from "react";
import { Clock, LoaderCircle, RefreshCw } from "lucide-react";
import SoftFocusSwap from "@/components/ui/soft-focus-swap";

const POSTS = [
  {
    seed: "fieldnotes-tide",
    tag: "Design",
    title: "What a tide chart taught us about dashboards",
    author: "Maya Lindqvist",
    avatar: 44,
    read: "6 min",
  },
  {
    seed: "fieldnotes-kiln",
    tag: "Engineering",
    title: "Cutting our cold start from 2.4s to 380ms",
    author: "Theo Adeyemi",
    avatar: 13,
    read: "9 min",
  },
  {
    seed: "fieldnotes-orchard",
    tag: "Product",
    title: "Why we shipped fewer features this quarter",
    author: "Ines Carvalho",
    avatar: 25,
    read: "4 min",
  },
];

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="aspect-[16/10] animate-pulse bg-muted" />
      <div className="space-y-3 p-4">
        <div className="h-3 w-16 animate-pulse rounded-full bg-muted" />
        <div className="h-4 w-11/12 animate-pulse rounded-full bg-muted" />
        <div className="h-4 w-2/3 animate-pulse rounded-full bg-muted" />
        <div className="flex items-center gap-2 pt-2">
          <div className="size-6 animate-pulse rounded-full bg-muted" />
          <div className="h-3 w-24 animate-pulse rounded-full bg-muted" />
        </div>
      </div>
    </div>
  );
}

export default function Demo() {
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function refresh() {
    setLoading(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setLoading(false), 1400);
  }

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Field Notes</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">Latest from the team</h2>
        </div>
        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-medium outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
        >
          {loading ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <RefreshCw className="size-4" aria-hidden />}
          {loading ? "Refreshing" : "Refresh feed"}
        </button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {POSTS.map((p, i) => (
          <SoftFocusSwap key={p.seed} loading={loading} delay={0.1 + i * 0.12} fallback={<SkeletonCard />} loadingLabel="Loading post">
            <article className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
              <img
                src={`https://picsum.photos/seed/${p.seed}/640/400`}
                width={640}
                height={400}
                alt=""
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="p-4">
                <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">{p.tag}</span>
                <h3 className="mt-2.5 leading-snug font-semibold text-balance">
                  <a href="#" className="rounded outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    {p.title}
                  </a>
                </h3>
                <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-2">
                    <img
                      src={`https://i.pravatar.cc/48?img=${p.avatar}`}
                      width={24}
                      height={24}
                      alt=""
                      className="size-6 rounded-full object-cover"
                    />
                    {p.author}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="size-3.5" aria-hidden /> {p.read}
                  </span>
                </div>
              </div>
            </article>
          </SoftFocusSwap>
        ))}
      </div>
    </section>
  );
}
