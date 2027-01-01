"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronRight, Copy, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue | undefined };

export interface JsonPathExplorerProps {
  data: JsonValue;
  /** What the path starts with: "order" gives order.items[0].price. */
  root?: string;
  /** How many levels are open at the start. */
  depth?: number;
  onCopy?: (path: string) => void;
  className?: string;
}

interface Row {
  path: string;
  parent: string;
  name: string;
  level: number;
  value: JsonValue;
  /** Number of entries of a list or an object. */
  size?: number;
}

const inside = (v: JsonValue): v is JsonValue[] | { [key: string]: JsonValue | undefined } => typeof v === "object" && v !== null;
const join = (path: string, key: string, list: boolean) => (list ? `${path}[${key}]` : /^[A-Za-z_$][\w$]*$/.test(key) ? `${path}.${key}` : `${path}[${JSON.stringify(key)}]`);

function walk(value: JsonValue, path: string, name: string, level: number, parent: string, out: Row[] = []): Row[] {
  const list = Array.isArray(value);
  const entries = inside(value) ? Object.entries(value).filter((e): e is [string, JsonValue] => e[1] !== undefined) : [];
  out.push({ path, parent, name, level, value, size: inside(value) ? entries.length : undefined });
  for (const [k, v] of entries) walk(v, join(path, k, list), k, level + 1, path, out);
  return out;
}
const color = (v: JsonValue) => (typeof v === "string" ? "text-[#0b6e4f] dark:text-[#7fdcb5]" : typeof v === "number" ? "text-[#1d4fd7] dark:text-[#9dbbff]" : "text-[#a3387a] dark:text-[#f5a3d3]");

/**
 * A JSON viewer made for finding things: search names and values, and the way to every match opens
 * by itself. The path of the current line is written at the top, one press away from the clipboard.
 */
export default function JsonPathExplorer({ data, root = "data", depth = 2, onCopy, className }: JsonPathExplorerProps) {
  const tree = useRef<HTMLDivElement>(null);
  const rows = walk(data, root, root, 0, "");
  const [open, setOpen] = useState<Set<string>>(() => new Set(rows.filter((r) => r.size && r.level < depth).map((r) => r.path)));
  const [at, setAt] = useState(root);
  const [find, setFind] = useState("");
  const [copied, setCopied] = useState(false);

  const word = find.trim().toLowerCase();
  const hit = (r: Row) => word !== "" && r.level > 0 && (r.name.toLowerCase().includes(word) || (!inside(r.value) && String(r.value).toLowerCase().includes(word)));
  const parents = new Map(rows.map((r) => [r.path, r.parent]));
  const hits = rows.filter(hit);
  // While searching, only the matches and everything on the way to them is shown.
  const way = new Set<string>();
  for (const h of hits) for (let p: string | undefined = h.path; p; p = parents.get(p)) way.add(p);
  const isOpen = (path: string) => (word ? way.has(path) : open.has(path));
  const shown = rows.filter((r) => {
    if (word && !way.has(r.path)) return false;
    for (let p = r.parent; p; p = parents.get(p) ?? "") if (!isOpen(p)) return false;
    return true;
  });
  const here = shown.some((r) => r.path === at) ? at : (shown[0]?.path ?? root);

  const toggle = (path: string, to = !open.has(path)) => {
    const next = new Set(open);
    if (to) next.add(path);
    else next.delete(path);
    setOpen(next);
  };
  const copy = async (path: string) => {
    try {
      await navigator.clipboard.writeText(path);
      onCopy?.(path);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  };
  const focus = (path?: string) => {
    if (!path) return;
    setAt(path);
    tree.current?.querySelector<HTMLElement>(`[data-path="${CSS.escape(path)}"]`)?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    const i = shown.findIndex((r) => r.path === here), row = shown[i];
    if (!row) return;
    if (e.key === "ArrowDown") focus(shown[i + 1]?.path);
    else if (e.key === "ArrowUp") focus(shown[i - 1]?.path);
    else if (e.key === "Home") focus(shown[0].path);
    else if (e.key === "End") focus(shown[shown.length - 1].path);
    else if (e.key === "ArrowRight") {
      if (row.size && !isOpen(row.path)) toggle(row.path, true);
      else if (row.size) focus(shown[i + 1]?.path);
    } else if (e.key === "ArrowLeft") {
      if (row.size && isOpen(row.path) && !word) toggle(row.path, false);
      else focus(row.parent);
    } else if (e.key === "Enter" || e.key === " ") copy(row.path);
    else return;
    e.preventDefault();
  };

  return (
    <div className={cn("w-full max-w-2xl overflow-hidden rounded-2xl border bg-background", className)}>
      <div className="flex items-center gap-2 border-b p-2">
        <label className="flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2.5 focus-within:ring-2 focus-within:ring-ring">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input value={find} onChange={(e) => setFind(e.target.value)} onKeyDown={(e) => e.key === "Escape" && setFind("")} aria-label="Search names and values" placeholder="Search names and values" className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
        </label>
        <span role="status" className="shrink-0 pr-2 text-sm tabular-nums text-muted-foreground">
          {word ? `${hits.length} found` : ""}
        </span>
      </div>
      <button type="button" onClick={() => copy(here)} aria-label={`Copy the path ${here}`} className="flex h-11 w-full items-center gap-3 border-b bg-muted/50 px-4 text-left font-mono text-[13px] transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
        <span className="min-w-0 flex-1 truncate">{here}</span>
        {copied ? <Check className="size-4 text-emerald-600" aria-hidden="true" /> : <Copy className="size-4 text-muted-foreground" aria-hidden="true" />}
        <span role="status" className="sr-only">
          {copied && "Path copied"}
        </span>
      </button>
      <div ref={tree} role="tree" aria-label={root} onKeyDown={onKey} className="max-h-[26rem] overflow-auto py-2 font-mono text-[13px] leading-7">
        {shown.map((r) => (
          <div
            key={r.path}
            role="treeitem"
            data-path={r.path}
            aria-level={r.level + 1}
            aria-expanded={r.size ? isOpen(r.path) : undefined}
            aria-selected={r.path === here}
            tabIndex={r.path === here ? 0 : -1}
            onFocus={() => setAt(r.path)}
            onClick={() => {
              setAt(r.path);
              if (r.size && !word) toggle(r.path);
            }}
            onDoubleClick={() => !r.size && copy(r.path)}
            style={{ paddingLeft: 12 + r.level * 20 }}
            className={cn("relative flex w-max min-w-full cursor-pointer items-center pr-4 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring", r.path === here ? "bg-accent" : "hover:bg-accent/50")}
          >
            {Array.from({ length: r.level }, (_, i) => (
              <span key={i} aria-hidden="true" className="absolute inset-y-0 w-px bg-border" style={{ left: 20 + i * 20 }} />
            ))}
            <span className="grid w-5 shrink-0 place-items-center">{r.size ? <ChevronRight className={cn("size-3.5 text-muted-foreground transition-transform duration-150", isOpen(r.path) && "rotate-90")} aria-hidden="true" /> : null}</span>
            <span className={cn("rounded-[3px]", word && r.level > 0 && r.name.toLowerCase().includes(word) && "bg-[#ffe27a] text-black")}>{r.name}</span>
            <span className="mr-2 text-muted-foreground">:</span>
            {inside(r.value) ? (
              <span className="text-muted-foreground">{Array.isArray(r.value) ? `[ ${r.size} ]` : `{ ${r.size} }`}</span>
            ) : (
              <span className={cn("whitespace-pre rounded-[3px]", word && String(r.value).toLowerCase().includes(word) ? "bg-[#ffe27a] text-black" : color(r.value))}>{JSON.stringify(r.value)}</span>
            )}
          </div>
        ))}
        {!shown.length && <p className="px-4 py-6 font-sans text-sm text-muted-foreground">Nothing is called “{find.trim()}” and no value contains it.</p>}
      </div>
    </div>
  );
}
