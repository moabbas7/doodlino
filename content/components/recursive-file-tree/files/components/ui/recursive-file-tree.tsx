"use client";

import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronRight, File, FileCode2, FileJson, FileText, Folder, FolderOpen, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FsNode {
  name: string;
  children?: FsNode[];
}

export interface RecursiveFileTreeProps {
  tree: FsNode[];
  /** Paths ("src/app") opened at first. */
  defaultOpen?: string[];
  onSelect?: (path: string) => void;
  label?: string;
  className?: string;
}

function fileIcon(name: string) {
  if (/\.(tsx?|jsx?|css|mjs)$/.test(name)) return FileCode2;
  if (/\.json$/.test(name)) return FileJson;
  if (/\.(md|mdx|txt)$/.test(name)) return FileText;
  if (/\.(png|jpe?g|svg|webp|gif)$/.test(name)) return ImageIcon;
  return File;
}

type Flat = { path: string; node: FsNode; depth: number; parent: string | null };

/**
 * A file tree of any depth drawn by one recursive component, with the full WAI-ARIA tree
 * keyboard model: arrows move and open or close folders, Home and End jump, Enter selects.
 */
export default function RecursiveFileTree({ tree, defaultOpen = [], onSelect, label = "Files", className }: RecursiveFileTreeProps) {
  const [open, setOpen] = useState<Set<string>>(() => new Set(defaultOpen));
  const [focus, setFocus] = useState<string>(tree[0]?.name ?? "");
  const [selected, setSelected] = useState<string | null>(null);
  const refs = useRef(new Map<string, HTMLLIElement>());
  const reduce = useReducedMotion();

  // Rows a person can currently see, in order, for keyboard movement.
  const visible = useMemo(() => {
    const out: Flat[] = [];
    const walk = (nodes: FsNode[], depth: number, parent: string | null) => {
      for (const n of nodes) {
        const path = parent ? `${parent}/${n.name}` : n.name;
        out.push({ path, node: n, depth, parent });
        if (n.children && open.has(path)) walk(n.children, depth + 1, path);
      }
    };
    walk(tree, 0, null);
    return out;
  }, [tree, open]);

  const move = (path: string) => {
    setFocus(path);
    refs.current.get(path)?.focus();
  };
  const toggle = (path: string, to?: boolean) =>
    setOpen((cur) => {
      const n = new Set(cur);
      if (to ?? !n.has(path)) n.add(path);
      else n.delete(path);
      return n;
    });
  const choose = (f: Flat) => {
    if (f.node.children) toggle(f.path);
    else {
      setSelected(f.path);
      onSelect?.(f.path);
    }
  };

  const onKey = (e: KeyboardEvent, f: Flat) => {
    const i = visible.findIndex((v) => v.path === f.path);
    const isDir = Boolean(f.node.children);
    const handled = () => { e.preventDefault(); e.stopPropagation(); };
    switch (e.key) {
      case "ArrowDown": handled(); if (visible[i + 1]) move(visible[i + 1]!.path); break;
      case "ArrowUp": handled(); if (visible[i - 1]) move(visible[i - 1]!.path); break;
      case "Home": handled(); move(visible[0]!.path); break;
      case "End": handled(); move(visible[visible.length - 1]!.path); break;
      case "ArrowRight":
        handled();
        if (isDir && !open.has(f.path)) toggle(f.path, true);
        else if (isDir && visible[i + 1]?.parent === f.path) move(visible[i + 1]!.path);
        break;
      case "ArrowLeft":
        handled();
        if (isDir && open.has(f.path)) toggle(f.path, false);
        else if (f.parent) move(f.parent);
        break;
      case "Enter":
      case " ":
        handled();
        choose(f);
        break;
    }
  };

  const renderBranch = (nodes: FsNode[], depth: number, parent: string | null): React.ReactNode => (
    <>
      {nodes.map((n) => {
        const path = parent ? `${parent}/${n.name}` : n.name;
        const isDir = Boolean(n.children);
        const isOpen = open.has(path);
        const flat: Flat = { path, node: n, depth, parent };
        const Icon = isDir ? (isOpen ? FolderOpen : Folder) : fileIcon(n.name);
        return (
          <li
            key={path}
            ref={(el) => { if (el) refs.current.set(path, el); else refs.current.delete(path); }}
            role="treeitem"
            aria-expanded={isDir ? isOpen : undefined}
            aria-selected={!isDir ? selected === path : undefined}
            tabIndex={focus === path ? 0 : -1}
            onKeyDown={(e) => onKey(e, flat)}
            onClick={(e) => { e.stopPropagation(); setFocus(path); choose(flat); }}
            className="outline-none [&:focus-visible>div]:ring-2 [&:focus-visible>div]:ring-ring"
          >
            <div
              className={cn("flex h-7 cursor-pointer items-center gap-1.5 rounded-md pr-2 text-sm transition-colors hover:bg-muted", selected === path && "bg-muted font-medium text-foreground")}
              style={{ paddingLeft: depth * 14 + 6 }}
            >
              {isDir ? <ChevronRight className={cn("size-3.5 flex-none text-muted-foreground transition-transform", isOpen && "rotate-90")} aria-hidden="true" /> : <span className="w-3.5 flex-none" />}
              <Icon className={cn("size-4 flex-none", isDir ? "text-foreground/70" : "text-muted-foreground")} aria-hidden="true" />
              <span className="truncate">{n.name}</span>
            </div>
            <AnimatePresence initial={false}>
              {isDir && isOpen && (
                <motion.ul
                  role="group"
                  initial={reduce ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={reduce ? undefined : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.18, ease: [0.4, 0, 0.2, 1] }}
                  className="overflow-hidden"
                >
                  {renderBranch(n.children!, depth + 1, path)}
                </motion.ul>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </>
  );

  return (
    <ul role="tree" aria-label={label} className={cn("w-full max-w-xs rounded-2xl border bg-card p-2 font-mono text-card-foreground", className)}>
      {renderBranch(tree, 0, null)}
    </ul>
  );
}
