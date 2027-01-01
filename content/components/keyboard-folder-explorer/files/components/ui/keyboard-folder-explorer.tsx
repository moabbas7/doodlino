"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronRight, FileCode2, FileJson, FileText, Folder, FolderOpen, Image as ImageIcon } from "lucide-react";
import { useCallback, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export interface TreeNode {
  name: string;
  children?: TreeNode[];
  /** Small note shown on the right, e.g. a size or "modified". */
  meta?: string;
}

export interface KeyboardFolderExplorerProps {
  /** Label shown in the header bar, usually the repo or folder name. */
  rootLabel?: string;
  nodes?: TreeNode[];
  /** Paths (joined with "/") of folders open at first render. */
  defaultExpanded?: string[];
  /** Path selected at first render. */
  defaultSelected?: string;
  onSelect?: (path: string, node: TreeNode) => void;
  className?: string;
}

const DEFAULT_NODES: TreeNode[] = [
  {
    name: "app",
    children: [
      { name: "(marketing)", children: [{ name: "page.tsx", meta: "4.2 KB" }, { name: "layout.tsx", meta: "1.1 KB" }] },
      { name: "dashboard", children: [{ name: "page.tsx", meta: "6.8 KB" }, { name: "loading.tsx", meta: "0.4 KB" }] },
      { name: "globals.css", meta: "2.3 KB" },
      { name: "layout.tsx", meta: "1.6 KB" },
    ],
  },
  {
    name: "components",
    children: [
      { name: "ui", children: [{ name: "button.tsx", meta: "2.0 KB" }, { name: "dialog.tsx", meta: "3.7 KB" }] },
      { name: "site-header.tsx", meta: "M" },
    ],
  },
  { name: "lib", children: [{ name: "utils.ts", meta: "0.2 KB" }, { name: "db.ts", meta: "1.4 KB" }] },
  { name: "public", children: [{ name: "og-image.png", meta: "86 KB" }, { name: "favicon.svg", meta: "1 KB" }] },
  { name: "package.json", meta: "1.9 KB" },
  { name: "tsconfig.json", meta: "0.6 KB" },
  { name: "README.md", meta: "3.1 KB" },
];

interface FlatRow {
  path: string;
  node: TreeNode;
  depth: number;
  parent: string | null;
  isFolder: boolean;
  posInSet: number;
  setSize: number;
}

function flatten(nodes: TreeNode[], expanded: Set<string>, depth = 0, parent: string | null = null, out: FlatRow[] = []) {
  nodes.forEach((node, i) => {
    const path = parent ? `${parent}/${node.name}` : node.name;
    const isFolder = Array.isArray(node.children);
    out.push({ path, node, depth, parent, isFolder, posInSet: i + 1, setSize: nodes.length });
    if (isFolder && expanded.has(path)) flatten(node.children!, expanded, depth + 1, path, out);
  });
  return out;
}

function FileIcon({ name }: { name: string }) {
  const ext = name.split(".").pop() ?? "";
  const cls = "size-4 shrink-0";
  if (["ts", "tsx", "js", "jsx", "css"].includes(ext)) return <FileCode2 className={cn(cls, "text-sky-500")} aria-hidden />;
  if (ext === "json") return <FileJson className={cn(cls, "text-amber-500")} aria-hidden />;
  if (["png", "jpg", "svg", "webp"].includes(ext)) return <ImageIcon className={cn(cls, "text-fuchsia-500")} aria-hidden />;
  return <FileText className={cn(cls, "text-muted-foreground")} aria-hidden />;
}

/** An accessible file tree with full arrow-key navigation, type-ahead and animated folders. */
export default function KeyboardFolderExplorer({
  rootLabel = "acme-web",
  nodes = DEFAULT_NODES,
  defaultExpanded = ["app", "app/dashboard", "components"],
  defaultSelected = "app/dashboard/page.tsx",
  onSelect,
  className,
}: KeyboardFolderExplorerProps) {
  const reduce = useReducedMotion();
  const [expanded, setExpanded] = useState(() => new Set(defaultExpanded));
  const [selected, setSelected] = useState(defaultSelected);
  const [focused, setFocused] = useState(defaultSelected);
  const itemRefs = useRef(new Map<string, HTMLLIElement>());
  const typeahead = useRef({ text: "", at: 0 });

  const rows = useMemo(() => flatten(nodes, expanded), [nodes, expanded]);
  const activePath = rows.some((r) => r.path === focused) ? focused : rows[0]?.path;

  const focusPath = useCallback((path: string) => {
    setFocused(path);
    itemRefs.current.get(path)?.focus();
  }, []);

  const toggle = (path: string, open?: boolean) =>
    setExpanded((cur) => {
      const next = new Set(cur);
      const shouldOpen = open ?? !next.has(path);
      if (shouldOpen) next.add(path);
      else next.delete(path);
      return next;
    });

  const choose = (row: FlatRow) => {
    setSelected(row.path);
    setFocused(row.path);
    if (row.isFolder) toggle(row.path);
    onSelect?.(row.path, row.node);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const idx = rows.findIndex((r) => r.path === activePath);
    const row = rows[idx];
    if (!row) return;
    const go = (i: number) => {
      const r = rows[Math.max(0, Math.min(rows.length - 1, i))];
      if (r) focusPath(r.path);
    };
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        go(idx + 1);
        break;
      case "ArrowUp":
        e.preventDefault();
        go(idx - 1);
        break;
      case "Home":
        e.preventDefault();
        go(0);
        break;
      case "End":
        e.preventDefault();
        go(rows.length - 1);
        break;
      case "ArrowRight":
        e.preventDefault();
        if (row.isFolder && !expanded.has(row.path)) toggle(row.path, true);
        else if (row.isFolder) go(idx + 1);
        break;
      case "ArrowLeft":
        e.preventDefault();
        if (row.isFolder && expanded.has(row.path)) toggle(row.path, false);
        else if (row.parent) focusPath(row.parent);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        choose(row);
        break;
      default:
        if (e.key.length === 1 && /\S/.test(e.key)) {
          const now = e.timeStamp;
          const t = typeahead.current;
          t.text = now - t.at > 600 ? e.key.toLowerCase() : t.text + e.key.toLowerCase();
          t.at = now;
          const ordered = [...rows.slice(idx + 1), ...rows.slice(0, idx + 1)];
          const hit = ordered.find((r) => r.node.name.toLowerCase().startsWith(t.text));
          if (hit) focusPath(hit.path);
        }
    }
  };

  const crumbs = selected.split("/");

  return (
    <div
      className={cn(
        "w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card font-mono text-card-foreground shadow-sm",
        className,
      )}
    >
      <div className="flex items-center gap-2 border-b border-border bg-muted/50 px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-red-400/80" />
          <span className="size-2.5 rounded-full bg-amber-400/80" />
          <span className="size-2.5 rounded-full bg-emerald-400/80" />
        </span>
        <span className="ml-2 truncate text-xs font-medium text-muted-foreground">{rootLabel}</span>
        <span className="ml-auto rounded-md border border-border bg-background px-1.5 py-0.5 text-[10px] text-muted-foreground">
          {rows.length} visible
        </span>
      </div>

      <ul
        role="tree"
        aria-label={`${rootLabel} files`}
        onKeyDown={onKeyDown}
        className="max-h-[420px] overflow-y-auto p-2 text-[13px]"
      >
        <AnimatePresence initial={false}>
          {rows.map((row) => {
            const isSelected = row.path === selected;
            const isOpen = row.isFolder && expanded.has(row.path);
            return (
              <motion.li
                key={row.path}
                ref={(el) => {
                  if (el) itemRefs.current.set(row.path, el);
                  else itemRefs.current.delete(row.path);
                }}
                role="treeitem"
                aria-level={row.depth + 1}
                aria-posinset={row.posInSet}
                aria-setsize={row.setSize}
                aria-selected={isSelected}
                aria-expanded={row.isFolder ? isOpen : undefined}
                tabIndex={row.path === activePath ? 0 : -1}
                onClick={() => choose(row)}
                onFocus={() => setFocused(row.path)}
                initial={reduce ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div
                  className={cn(
                    "relative flex cursor-pointer items-center gap-1.5 rounded-lg py-1.5 pr-2 transition-colors",
                    isSelected ? "bg-primary/10 text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                  style={{ paddingLeft: 8 + row.depth * 16 }}
                >
                  {Array.from({ length: row.depth }, (_, d) => (
                    <span
                      key={d}
                      aria-hidden
                      className="absolute top-0 bottom-0 w-px bg-border"
                      style={{ left: 15 + d * 16 }}
                    />
                  ))}
                  {row.isFolder ? (
                    <>
                      <ChevronRight
                        className={cn("size-3.5 shrink-0 transition-transform duration-200", isOpen && "rotate-90")}
                        aria-hidden
                      />
                      {isOpen ? (
                        <FolderOpen className="size-4 shrink-0 text-primary" aria-hidden />
                      ) : (
                        <Folder className="size-4 shrink-0 text-primary" aria-hidden />
                      )}
                    </>
                  ) : (
                    <>
                      <span className="w-3.5 shrink-0" aria-hidden />
                      <FileIcon name={row.node.name} />
                    </>
                  )}
                  <span className={cn("truncate", isSelected && "font-medium")}>{row.node.name}</span>
                  {row.node.meta && (
                    <span
                      className={cn(
                        "ml-auto shrink-0 pl-3 text-[11px]",
                        row.node.meta === "M" ? "font-semibold text-amber-500" : "text-muted-foreground/70",
                      )}
                    >
                      {row.node.meta}
                    </span>
                  )}
                  {isSelected && (
                    <motion.span
                      layoutId="kfe-selected"
                      aria-hidden
                      className="absolute top-1 bottom-1 left-0 w-0.5 rounded-full bg-primary"
                      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 40 }}
                    />
                  )}
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      <div className="flex flex-wrap items-center gap-x-1 gap-y-1 border-t border-border px-4 py-2.5 text-[11px] text-muted-foreground">
        <nav aria-label="Selected path" className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden">
          {crumbs.map((c, i) => (
            <span key={i} className="flex min-w-0 items-center gap-1">
              {i > 0 && <ChevronRight className="size-3 shrink-0" aria-hidden />}
              <span className={cn("truncate", i === crumbs.length - 1 && "text-foreground")}>{c}</span>
            </span>
          ))}
        </nav>
        <span className="hidden shrink-0 sm:inline">
          <kbd className="rounded border border-border bg-muted px-1">↑↓</kbd>{" "}
          <kbd className="rounded border border-border bg-muted px-1">←→</kbd>
        </span>
      </div>
    </div>
  );
}
