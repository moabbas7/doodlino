"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import { asset, still } from "@/lib/site";
import { Doodlino } from "@/components/doodlino/Doodlino";

type Row = [slug: string, name: string, category: string, tags: string, description: string];
const OPEN = "doodlino:search";
export const openSearch = () => window.dispatchEvent(new Event(OPEN));

let rowsPromise: Promise<Row[]> | null = null;
const loadRows = () => (rowsPromise ||= fetch(asset("/data/search.json")).then((r) => r.json()).catch(() => { rowsPromise = null; return []; }));

/** Small, forgiving match: every word must appear in the name, category, tags or description (one typo allowed in longer words). */
export function searchRows(rows: Row[], q: string): Row[] {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const near = (w: string, hay: string[]) => w.length >= 5 && hay.some((h) => Math.abs(h.length - w.length) <= 1 && distance(w, h) <= 1);
  const scored: [number, Row][] = [];
  for (const r of rows) {
    const name = r[1].toLowerCase(), cat = r[2].toLowerCase(), tags = r[3], desc = r[4].toLowerCase();
    const tokens = `${name} ${cat} ${tags}`.split(/[^a-z0-9]+/);
    let score = 0, ok = true;
    for (const w of words) {
      const s = w.replace(/s$/, "");
      if (name.includes(w) || name.includes(s)) score += name.startsWith(w) ? 12 : 8;
      else if (cat.includes(s)) score += 6;
      else if (tags.includes(s)) score += 5;
      else if (desc.includes(w)) score += 2;
      else if (near(w, tokens)) score += 3;
      else { ok = false; break; }
    }
    if (ok) scored.push([score, r]);
  }
  return scored.sort((a, b) => b[0] - a[0] || a[1][1].localeCompare(b[1][1])).map((x) => x[1]);
}
function distance(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

export function SearchPalette({ total }: { total: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    const show = () => { opener.current = document.activeElement; setOpen(true); loadRows().then(setRows); };
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
      if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) { e.preventDefault(); show(); }
      else if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); show(); }
    };
    window.addEventListener(OPEN, show);
    document.addEventListener("keydown", key);
    return () => { window.removeEventListener(OPEN, show); document.removeEventListener("keydown", key); };
  }, []);

  const close = () => { setOpen(false); setQ(""); setActive(0); (opener.current as HTMLElement | null)?.focus?.(); };
  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const results = useMemo(() => (rows && q.trim() ? searchRows(rows, q).slice(0, 30) : []), [rows, q]);
  useEffect(() => { setActive(0); }, [q]);
  useEffect(() => { list.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" }); }, [active]);

  if (!open) return null;
  const go = (slug: string) => { close(); router.push(`/components/${slug}/`); };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter" && results[active]) { e.preventDefault(); go(results[active][0]); }
    else if (e.key === "Tab") {
      const f = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("input,a[href],button"));
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center px-3 pt-[10vh]" onKeyDown={onKey}>
      <div className="absolute inset-0 bg-black/40" onClick={close} />
      <div role="dialog" aria-modal="true" aria-label="Search components" className="relative flex max-h-[70vh] w-full max-w-[640px] flex-col overflow-hidden rounded-3xl border border-line bg-bg shadow-2xl">
        <div className="flex items-center gap-3 border-b border-line px-5">
          <Search className="size-5 shrink-0 text-soft" aria-hidden />
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder={`Search ${total} components`} aria-label="Search components"
            role="combobox" aria-expanded={results.length > 0} aria-controls="search-results" aria-activedescendant={results[active] ? `sr-${results[active][0]}` : undefined}
            autoComplete="off" spellCheck={false} className="h-14 flex-1 bg-transparent text-[1.0625rem] outline-none placeholder:text-soft [&::-webkit-search-cancel-button]:hidden" />
          <button type="button" onClick={close} className="rounded-md border border-line px-2 py-1 text-xs text-soft hover:text-ink">Esc</button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2" aria-live="polite">
          {!q.trim() && <p className="px-3 py-6 text-center text-[0.9375rem] text-soft">Type a name, a category or a tag. Try &ldquo;pricing&rdquo;, &ldquo;glass&rdquo; or &ldquo;toggle&rdquo;.</p>}
          {q.trim() && !rows && <div className="space-y-2 p-2">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-14" />)}</div>}
          {q.trim() && rows && results.length === 0 && (
            <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
              <Doodlino pose="none" size={96} />
              <p className="font-semibold">Nothing called &ldquo;{q.trim()}&rdquo;.</p>
              <p className="text-[0.9375rem] text-soft">Try a shorter word, or look around instead.</p>
              <div className="mt-2 flex gap-2">
                <Link href="/categories/" onClick={close} className="btn btn-main !h-10">Browse categories</Link>
                <Link href="/components/" onClick={close} className="btn btn-soft !h-10">All components</Link>
              </div>
            </div>
          )}
          <ul ref={list} id="search-results" role="listbox" aria-label="Results">
            {results.map((r, i) => (
              <li key={r[0]} id={`sr-${r[0]}`} role="option" aria-selected={i === active} data-i={i}>
                <Link href={`/components/${r[0]}/`} onClick={close} onMouseMove={() => setActive(i)} tabIndex={-1}
                  className={`flex items-center gap-3 rounded-2xl p-2 ${i === active ? "bg-panel" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={still(r[0])} alt="" width={72} height={45} loading="lazy" className="h-[45px] w-[72px] shrink-0 rounded-lg border border-line bg-stage object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold tracking-[-0.01em]">{r[1]}</span>
                    <span className="block truncate text-[0.8125rem] text-soft">{r[4]}</span>
                  </span>
                  <span className="shrink-0 text-[0.8125rem] text-soft">{r[2]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
