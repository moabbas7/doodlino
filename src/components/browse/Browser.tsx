"use client";
import { Count } from "@/components/Count";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronDown, Search, X } from "lucide-react";
import { CardGrid, ComponentCard } from "@/components/cards/ComponentCard";
import { EmptyState } from "@/components/EmptyState";
import { searchRows } from "@/components/shell/SearchPalette";
import { openFinder } from "@/components/finder/open";
import type { Category, Item } from "@/lib/data";

type Props = { items: Item[]; categories: Category[]; title: string; intro?: string; onlyNew?: boolean };
type State = { q: string; category: string; sort: "newest" | "az"; isNew: boolean };

const PAGE = 48;
/** How many cards each view had open, so coming Back shows the same list at the same scroll position. */
const openCounts = new Map<string, number>();

const read = (p: URLSearchParams | null, onlyNew: boolean): State => ({
  q: p?.get("q") || "", category: p?.get("category") || "", sort: p?.get("sort") === "az" ? "az" : "newest", isNew: onlyNew || p?.get("new") === "1",
});

/** The filterable grid. Search, category, sorting and "new" live in the address, so links can be shared and Back restores them. */
export function Browser(props: Props) {
  // The fallback is the same grid without filters, so the first paint already has every card and nothing jumps.
  return <Suspense fallback={<View {...props} state={read(null, !!props.onlyNew)} set={() => {}} />}><WithParams {...props} /></Suspense>;
}

function WithParams(props: Props) {
  const params = useSearchParams();
  const pathname = usePathname();
  const state = read(params, !!props.onlyNew);
  const set = (patch: Partial<State>) => {
    const next = { ...state, ...patch };
    const sp = new URLSearchParams();
    if (next.q) sp.set("q", next.q);
    if (next.category) sp.set("category", next.category);
    if (next.sort === "az") sp.set("sort", "az");
    if (next.isNew && !props.onlyNew) sp.set("new", "1");
    const qs = sp.toString();
    // replaceState keeps the scroll position and does not add history entries while typing.
    window.history.replaceState(null, "", `${process.env.NEXT_PUBLIC_BASE_PATH || ""}${pathname.replace(/\/?$/, "/")}${qs ? `?${qs}` : ""}`);
  };
  return <View {...props} state={state} set={set} />;
}

function View({ items, categories, title, intro, onlyNew, state, set }: Props & { state: State; set: (p: Partial<State>) => void }) {
  const base = useMemo(() => (onlyNew ? items.filter((i) => i.isNew) : items), [items, onlyNew]);
  const shown = useMemo(() => {
    let list = base;
    if (state.isNew) list = list.filter((i) => i.isNew);
    if (state.category) list = list.filter((i) => i.categorySlug === state.category);
    if (state.q.trim()) {
      const rows = list.map((i) => [i.slug, i.name, i.category, i.tags.join(" "), i.description] as [string, string, string, string, string]);
      const order = searchRows(rows, state.q).map((r) => r[0]);
      const map = new Map(list.map((i) => [i.slug, i]));
      return order.map((s) => map.get(s)!);
    }
    return [...list].sort(state.sort === "az" ? (a, b) => a.name.localeCompare(b.name) : (a, b) => b.added.localeCompare(a.added) || Number(b.isNew) - Number(a.isNew) || a.name.localeCompare(b.name));
  }, [base, state]);

  // Cards are added as you scroll, 48 at a time, so the page stays light.
  const viewKey = `${title}|${state.q}|${state.category}|${state.sort}|${state.isNew}`;
  const [limit, setLimit] = useState(() => openCounts.get(viewKey) || PAGE);
  const lastKey = useRef(viewKey);
  if (lastKey.current !== viewKey) { lastKey.current = viewKey; setLimit(openCounts.get(viewKey) || PAGE); }
  const more = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = more.current; if (!el) return;
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) setLimit((n) => { const next = n + PAGE; openCounts.set(viewKey, next); return next; }); }, { rootMargin: "1400px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [viewKey, limit]);

  const counts = useMemo(() => { const m = new Map<string, number>(); for (const i of base) m.set(i.categorySlug, (m.get(i.categorySlug) || 0) + 1); return m; }, [base]);
  const cats = categories.filter((c) => counts.get(c.slug));
  const pills = [...cats].sort((a, b) => counts.get(b.slug)! - counts.get(a.slug)!).slice(0, 6);
  const newCount = base.filter((i) => i.isNew).length;
  const filtered = !!(state.q || state.category || (state.isNew && !onlyNew));
  const pill = (on: boolean) => `inline-flex h-9 shrink-0 items-center rounded-full px-3.5 text-[0.9375rem] font-[550] transition-colors ${on ? "on-ink bg-ink text-bg" : "text-ink hover:bg-panel"}`;

  return (
    <div className="px-4 pb-8 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      <h1 className="type-title text-[2.1rem] sm:text-[2.75rem]">{title}<Count n={filtered ? shown.length : base.length} live draw /></h1>
      {intro && <p className="mt-3 text-[1.0625rem] text-soft">{intro}</p>}

      <div className="relative mt-5 max-w-[520px]">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-[17px] -translate-y-1/2 text-soft" aria-hidden />
        <input type="search" value={state.q} onChange={(e) => set({ q: e.target.value })} placeholder="Search buttons, heroes, folders, glass" aria-label={`Search in ${title}`} autoComplete="off" spellCheck={false}
          className="h-10 w-full rounded-full bg-panel pl-11 pr-10 text-[0.9375rem] outline-none placeholder:text-soft focus-visible:outline-2 focus-visible:outline-ink [&::-webkit-search-cancel-button]:hidden" />
        {state.q && <button type="button" onClick={() => set({ q: "" })} aria-label="Clear search" className="absolute right-1.5 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full hover:bg-bg"><X className="size-4" aria-hidden /></button>}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-1 gap-y-2">
        <div className="-mx-1 flex min-w-0 items-center gap-1 overflow-x-auto px-1 py-1 [scrollbar-width:none]" role="group" aria-label="Filter by category">
          <button type="button" className={pill(!state.category && (!state.isNew || !!onlyNew))} aria-pressed={!state.category && (!state.isNew || !!onlyNew)} onClick={() => set({ category: "", isNew: false })}>All<Count n={base.length ?? 0} /></button>
          {!onlyNew && newCount > 0 && <button type="button" className={pill(state.isNew && !state.category)} aria-pressed={state.isNew} onClick={() => set({ isNew: !state.isNew, category: "" })}>New<Count n={newCount ?? 0} /></button>}
          {pills.map((c) => (
            <button key={c.slug} type="button" className={pill(state.category === c.slug)} aria-pressed={state.category === c.slug} onClick={() => set({ category: state.category === c.slug ? "" : c.slug })}>
              {c.name}<Count n={counts.get(c.slug) ?? 0} />
            </button>
          ))}
        </div>
        <label className="relative inline-flex h-9 shrink-0 items-center rounded-full pl-3.5 pr-8 text-[0.9375rem] font-semibold hover:bg-panel">
          <span className="sr-only">Category</span>
          <span aria-hidden>{cats.find((c) => c.slug === state.category)?.name || `All ${cats.length} categories`}</span>
          <ChevronDown className="pointer-events-none absolute right-2.5 size-4" aria-hidden />
          <select value={state.category} onChange={(e) => set({ category: e.target.value })} className="absolute inset-0 cursor-pointer opacity-0">
            <option value="">All {cats.length} categories</option>
            {[...cats].sort((a, b) => a.name.localeCompare(b.name)).map((c) => <option key={c.slug} value={c.slug}>{c.name} ({counts.get(c.slug)})</option>)}
          </select>
        </label>
        <div className="ml-auto flex shrink-0 items-center gap-4 pl-2 text-[0.9375rem]" role="group" aria-label="Sort">
          {state.q.trim() ? <span className="py-1 font-semibold text-soft">Best match first</span> : (["newest", "az"] as const).map((s) => (
            <button key={s} type="button" onClick={() => set({ sort: s })} aria-pressed={state.sort === s}
              className={`py-1 font-semibold ${state.sort === s ? "border-b-2 border-ink text-ink" : "border-b-2 border-transparent text-soft hover:text-ink"}`}>
              {s === "newest" ? "Newest" : "A to Z"}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6">
        {shown.length ? (
          <>
            <h2 className="sr-only">Results</h2>
            <CardGrid>{shown.slice(0, limit).map((i, n) => <ComponentCard key={i.slug} item={i} eager={n < 3} />)}</CardGrid>
            {shown.length > limit && (
              <div ref={more} className="mt-10 flex justify-center">
                <button type="button" className="btn btn-soft" onClick={() => setLimit((n) => { const next = n + PAGE; openCounts.set(viewKey, next); return next; })}>Show more ({shown.length - limit} left)</button>
              </div>
            )}
          </>
        ) : (
          <EmptyState title="Nothing matches that." text="Try fewer words, clear the filters, or just tell Doodlino what you are making.">
            <button type="button" className="btn btn-main" onClick={() => set({ q: "", category: "", isNew: false })}>Clear filters</button>
            <button type="button" className="btn btn-soft" onClick={() => openFinder(state.q)}>Ask Doodlino</button>
          </EmptyState>
        )}
      </div>
    </div>
  );
}
